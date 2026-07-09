

import csv
import re
import mysql.connector
from mysql.connector import Error
from pathlib import Path

CSV_FILE = Path(__file__).parent / "real_business_listings.csv"

DB_CONFIG = {
    "host": "localhost",
    "user": "root",
    "password": "trimman",  
    "database": "business_listings_db"
}


def clean_text(value: str) -> str:
    """Fix common mojibake/encoding artifacts and strip stray HTML fragments."""
    if not value:
        return value
    value = value.replace("?Äô", "'").replace("?Äò", "'")
    value = re.sub(r"<[^>]*>", "", value)  
    return value.strip()


def split_phones(phone_field: str):
    """
    Some scraped rows have multiple phone numbers separated by blank lines.
    Returns (primary_phone, secondary_phone).
    """
    if not phone_field:
        return None, None

    numbers = [p.strip() for p in phone_field.split("\n") if p.strip()]
    primary = numbers[0] if len(numbers) > 0 else None
    secondary = numbers[1] if len(numbers) > 1 else None
    return primary, secondary


def load_csv_rows():
    rows = []
    with open(CSV_FILE, newline="", encoding="utf-8") as f:
        reader = csv.DictReader(f)
        for row in reader:
            phone_primary, phone_secondary = split_phones(row.get("phone", ""))

            rows.append((
                clean_text(row.get("business_name")),
                clean_text(row.get("category")),
                clean_text(row.get("city")),
                clean_text(row.get("address")),
                phone_primary,
                phone_secondary,
                clean_text(row.get("source")),
            ))
    return rows


def insert_rows(rows):
    connection = None
    try:
        connection = mysql.connector.connect(**DB_CONFIG)
        cursor = connection.cursor()

        insert_query = """
            INSERT INTO listing_master
            (business_name, category, city, address, phone, phone_secondary, source)
            VALUES (%s, %s, %s, %s, %s, %s, %s)
        """

        cursor.executemany(insert_query, rows)
        connection.commit()
        print(f"Inserted {cursor.rowcount} rows successfully.")

    except Error as e:
        print(f"Database error: {e}")
    finally:
        if connection and connection.is_connected():
            cursor.close()
            connection.close()


def main():
    rows = load_csv_rows()
    print(f"Loaded {len(rows)} rows from CSV.")
    insert_rows(rows)


if __name__ == "__main__":
    main()