import requests
from bs4 import BeautifulSoup
import csv
import time
import random
from pathlib import Path
from pydantic import BaseModel


CITIES = ["Toronto ON", "Vancouver BC", "Montreal QC", "Calgary AB", "Ottawa ON"]
CATEGORIES = ["Restaurants", "Gyms", "Salons", "Hospitals", "Electronics"]


PAGES_PER_COMBO = 1

OUTPUT_FILE = Path(__file__).parent / "real_business_listings.csv"

def get_page_soup(city: str, category: str, page: int):
    #
    city_formatted = city.replace(" ", "+")
    url = f"https://www.yellowpages.ca/search/si/{page}/{category}/{city_formatted}"
    
    headers = {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.5',
        'Referer': 'https://www.yellowpages.ca/'
    }
    
    try:
        response = requests.get(url, headers=headers, timeout=15)
        response.raise_for_status()
        return BeautifulSoup(response.text, 'html.parser')
    except Exception as e:
        print(f"    [Error fetching {url}] -> {e}")
        return None

def extract_listings(soup, city, category):
    results = []
    if not soup:
        return results
        
    cards = soup.select('.listing__content__wrapper')
    for card in cards:
        
        name_el = card.select_one('.listing__name--link')
        if not name_el:
            continue
        name = name_el.text.strip()
        
        
        address = ""
        addr_el = card.select_one('.listing__address--full')
        if addr_el:
            address = addr_el.text.strip().replace('\n', ', ')
            
        
        phone = ""
        phone_el = card.find(attrs={'class': lambda x: x and 'phone' in x})
        if phone_el:
            phone_text = phone_el.text.strip().replace('Phone Number', '').strip()
            
            if any(char.isdigit() for char in phone_text):
                phone = phone_text
                
        results.append({
            "business_name": name,
            "category": category,
            "city": city.split(' ')[0], 
            "address": address,
            "phone": phone,
            "source": "YellowPages.ca"
        })
    return results

def main():
    all_results = []
    
    for city in CITIES:
        for category in CATEGORIES:
            print(f"Scraping {category} in {city}...")
            
            for page in range(1, PAGES_PER_COMBO + 1):
                soup = get_page_soup(city, category, page)
                rows = extract_listings(soup, city, category)
                print(f"  -> Extracted {len(rows)} listings.")
                all_results.extend(rows)
                
                
                time.sleep(random.uniform(1.0, 2.5))

    
    seen = set()
    deduped = []
    for row in all_results:
        key = (row["business_name"], row["address"])
        if key not in seen:
            seen.add(key)
            deduped.append(row)
            
    print(f"\nTotal real listings extracted and de-duplicated: {len(deduped)}")
    
    if deduped:
        with open(OUTPUT_FILE, 'w', newline='', encoding='utf-8') as f:
            writer = csv.DictWriter(f, fieldnames=["business_name", "category", "city", "address", "phone", "source"])
            writer.writeheader()
            writer.writerows(deduped)
        print(f"Saved successfully to {OUTPUT_FILE}")

class Listing(BaseModel):
    business_name: str
    category: str
    city: str
    address: Optional[str] = None
    phone: Optional[str] = None
    source: str

@app.post("/api/listings/bulk")
def insert_listings(listings: List[Listing]):
    connection = get_db_connection()
    if not connection:
        raise HTTPException(status_code=500, detail="Database connection failed")

    try:
        cursor = connection.cursor()
        insert_query = """
            INSERT INTO listing_master (business_name, category, city, address, phone, source)
            VALUES (%s, %s, %s, %s, %s, %s)
        """
        values = [
            (l.business_name, l.category, l.city, l.address, l.phone, l.source)
            for l in listings
        ]
        cursor.executemany(insert_query, values)
        connection.commit()
        return {"inserted": cursor.rowcount}
    except Error as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        if connection and connection.is_connected():
            cursor.close()
            connection.close()


@app.get("/api/stats/by-city")
def stats_by_city():
    connection = get_db_connection()
    if not connection:
        raise HTTPException(status_code=500, detail="Database connection failed")
    try:
        cursor = connection.cursor(dictionary=True)
        cursor.execute("""
            SELECT city, COUNT(*) as count 
            FROM listing_master 
            GROUP BY city 
            ORDER BY count DESC
        """)
        return cursor.fetchall()
    except Error as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        if connection and connection.is_connected():
            cursor.close()
            connection.close()


@app.get("/api/stats/by-category")
def stats_by_category():
    connection = get_db_connection()
    if not connection:
        raise HTTPException(status_code=500, detail="Database connection failed")
    try:
        cursor = connection.cursor(dictionary=True)
        cursor.execute("""
            SELECT category, COUNT(*) as count 
            FROM listing_master 
            GROUP BY category 
            ORDER BY count DESC
        """)
        return cursor.fetchall()
    except Error as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        if connection and connection.is_connected():
            cursor.close()
            connection.close()


@app.get("/api/stats/by-source")
def stats_by_source():
    connection = get_db_connection()
    if not connection:
        raise HTTPException(status_code=500, detail="Database connection failed")
    try:
        cursor = connection.cursor(dictionary=True)
        cursor.execute("""
            SELECT source, COUNT(*) as count 
            FROM listing_master 
            GROUP BY source 
            ORDER BY count DESC
        """)
        return cursor.fetchall()
    except Error as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        if connection and connection.is_connected():
            cursor.close()
            connection.close()

if __name__ == "__main__":
    main()
