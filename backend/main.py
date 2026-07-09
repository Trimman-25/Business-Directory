from fastapi import FastAPI, Query, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import mysql.connector
from mysql.connector import Error
from typing import List, Optional

app = FastAPI(title="Business Listings API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

DB_CONFIG = {
    "host": "localhost",
    "user": "root",
    "password": "trimman",  
    "database": "business_listings_db"
}

def get_db_connection():
    try:
        connection = mysql.connector.connect(**DB_CONFIG)
        return connection
    except Error as e:
        print(f"Error connecting to MySQL: {e}")
        return None

@app.get("/health")
def health_check():
    connection = get_db_connection()
    if connection and connection.is_connected():
        connection.close()
        return {"status": "ok", "db": "connected"}
    return {"status": "error", "db": "disconnected"}

@app.get("/api/listings")
def get_listings(
    category: Optional[str] = None,
    city: Optional[str] = None,
    query: Optional[str] = None,
    limit: int = Query(20, ge=1, le=100),
    offset: int = Query(0, ge=0)
):
    connection = get_db_connection()
    if not connection:
        raise HTTPException(status_code=500, detail="Database connection failed")

    cursor = None
    try:
        cursor = connection.cursor(dictionary=True)
        
        # Base query
        sql = "SELECT * FROM listing_master WHERE 1=1"
        params = []
        
        # Apply filters
        if category:
            sql += " AND category = %s"
            params.append(category)
        if city:
            sql += " AND city = %s"
            params.append(city)
        if query:
            sql += " AND business_name LIKE %s"
            params.append(f"%{query}%")
            
        # Count total records for the frontend's pagination
        count_sql = sql.replace("SELECT *", "SELECT COUNT(*) as total")
        cursor.execute(count_sql, params)
        total_count = cursor.fetchone()['total']
        
       
        sql += " ORDER BY id LIMIT %s OFFSET %s"
        params.extend([limit, offset])
        
        cursor.execute(sql, params)
        listings = cursor.fetchall()
        
        return {
            "total": total_count,
            "limit": limit,
            "offset": offset,
            "data": listings
        }
        
    except Error as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        if cursor:
            cursor.close()
        if connection and connection.is_connected():
            connection.close()

@app.get("/api/dashboard/stats")
def get_dashboard_stats():
    connection = get_db_connection()
    if not connection:
        raise HTTPException(status_code=500, detail="Database connection failed")
    
    cursor = None
    try:
        cursor = connection.cursor(dictionary=True)
        
        # Category distribution
        cursor.execute("SELECT category, COUNT(*) as count FROM listing_master GROUP BY category")
        by_category = cursor.fetchall()
        
        # City distribution
        cursor.execute("SELECT city, COUNT(*) as count FROM listing_master GROUP BY city")
        by_city = cursor.fetchall()
        
        return {
            "by_category": by_category,
            "by_city": by_city
        }
    except Error as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        if cursor:
            cursor.close()
        if connection and connection.is_connected():
            connection.close()

@app.get("/api/categories")
def get_categories():
    connection = get_db_connection()
    if not connection:
        raise HTTPException(status_code=500, detail="Database connection failed")

    cursor = None
    try:
        cursor = connection.cursor()
        cursor.execute("SELECT DISTINCT category FROM listing_master ORDER BY category")
        categories = [row[0] for row in cursor.fetchall()]
        return {"categories": categories}
    except Error as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        if cursor:
            cursor.close()
        if connection and connection.is_connected():
            connection.close()

@app.get("/api/cities")
def get_cities():
    connection = get_db_connection()
    if not connection:
        raise HTTPException(status_code=500, detail="Database connection failed")

    cursor = None
    try:
        cursor = connection.cursor()
        cursor.execute("SELECT DISTINCT city FROM listing_master ORDER BY city")
        cities = [row[0] for row in cursor.fetchall()]
        return {"cities": cities}
    except Error as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        if cursor:
            cursor.close()
        if connection and connection.is_connected():
            connection.close()


# ── Dashboard aggregation endpoints ──────────────────────────────────────────

@app.get("/api/stats/cities")
def stats_by_city():
    """City-wise business count — used by CityChart."""
    connection = get_db_connection()
    if not connection:
        raise HTTPException(status_code=500, detail="Database connection failed")
    cursor = None
    try:
        cursor = connection.cursor(dictionary=True)
        cursor.execute(
            "SELECT city AS name, COUNT(*) AS count "
            "FROM listing_master GROUP BY city ORDER BY count DESC LIMIT 20"
        )
        return {"data": cursor.fetchall()}
    except Error as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        if cursor:
            cursor.close()
        if connection and connection.is_connected():
            connection.close()


@app.get("/api/stats/categories")
def stats_by_category():
    """Category-wise business count — used by CategoryChart."""
    connection = get_db_connection()
    if not connection:
        raise HTTPException(status_code=500, detail="Database connection failed")
    cursor = None
    try:
        cursor = connection.cursor(dictionary=True)
        cursor.execute(
            "SELECT category AS name, COUNT(*) AS count "
            "FROM listing_master GROUP BY category ORDER BY count DESC LIMIT 15"
        )
        return {"data": cursor.fetchall()}
    except Error as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        if cursor:
            cursor.close()
        if connection and connection.is_connected():
            connection.close()


@app.get("/api/stats/sources")
def stats_by_source():
    """Source-wise business count — used by SourceChart (pie)."""
    connection = get_db_connection()
    if not connection:
        raise HTTPException(status_code=500, detail="Database connection failed")
    cursor = None
    try:
        cursor = connection.cursor(dictionary=True)
        cursor.execute(
            "SELECT source AS name, COUNT(*) AS count "
            "FROM listing_master GROUP BY source ORDER BY count DESC"
        )
        return {"data": cursor.fetchall()}
    except Error as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        if cursor:
            cursor.close()
        if connection and connection.is_connected():
            connection.close()


@app.get("/api/stats/summary")
def stats_summary():
    """Stat-card numbers: total listings, cities, categories, sources."""
    connection = get_db_connection()
    if not connection:
        raise HTTPException(status_code=500, detail="Database connection failed")
    cursor = None
    try:
        cursor = connection.cursor(dictionary=True)
        cursor.execute(
            "SELECT "
            "COUNT(*) AS total_listings, "
            "COUNT(DISTINCT city) AS total_cities, "
            "COUNT(DISTINCT category) AS total_categories, "
            "COUNT(DISTINCT source) AS total_sources "
            "FROM listing_master"
        )
        return cursor.fetchone()
    except Error as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        if cursor:
            cursor.close()
        if connection and connection.is_connected():
            connection.close()


@app.get("/")
def root():
    return {"status": "ok", "message": "Business Listings API is running 🚀"}
