"""
Script to read the Supabase database structure and update schema.sql
"""
from supabase import create_client
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")

# Create Supabase client
supabase = create_client(SUPABASE_URL, SUPABASE_KEY)

print("=" * 80)
print("CONNECTED TO SUPABASE DATABASE")
print("=" * 80)
print(f"URL: {SUPABASE_URL}")
print()

# Try to fetch all videos to see the structure
try:
    response = supabase.table("videos").select("*").limit(5).execute()
    
    if response.data:
        print("✓ Successfully connected to 'videos' table")
        print(f"✓ Found {len(response.data)} sample records")
        print()
        print("SAMPLE DATA STRUCTURE:")
        print("-" * 80)
        
        if len(response.data) > 0:
            sample = response.data[0]
            print("Fields found in 'videos' table:")
            for key, value in sample.items():
                value_type = type(value).__name__
                value_repr = str(value)[:50] + "..." if len(str(value)) > 50 else str(value)
                print(f"  - {key:15} ({value_type:10}): {value_repr}")
        
        print()
        print("ALL RECORDS:")
        print("-" * 80)
        for i, record in enumerate(response.data, 1):
            print(f"\nRecord {i}:")
            print(f"  ID: {record.get('id')}")
            print(f"  Title: {record.get('title')}")
            print(f"  Topics: {record.get('topics')}")
            print(f"  Region: {record.get('region')}")
            print(f"  Views: {record.get('view', 0)}")
    else:
        print("✓ Connected to 'videos' table (empty)")
        print()
        print("No records found. The table structure needs to be created.")
        print("Please run the schema.sql file in your Supabase SQL editor.")
        
except Exception as e:
    print(f"✗ Error accessing database: {e}")
    print()
    print("This might mean:")
    print("  1. The 'videos' table doesn't exist yet")
    print("  2. Run the database/schema.sql file in Supabase SQL editor")
    print("  3. Check your database permissions")

print()
print("=" * 80)
