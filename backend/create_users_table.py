"""
Create users table in Supabase
"""
from supabase import create_client
import os
from dotenv import load_dotenv

load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")
supabase = create_client(SUPABASE_URL, SUPABASE_KEY)

print("=" * 80)
print("CREATING USERS TABLE IN SUPABASE")
print("=" * 80)
print()

create_users_table_sql = """
CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    user_role TEXT NOT NULL DEFAULT 'user' CHECK (user_role IN ('user', 'admin')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
"""

print("SQL to execute:")
print("-" * 80)
print(create_users_table_sql)
print("-" * 80)
print()
print("Please run the above SQL in your Supabase SQL Editor:")
print("1. Go to: https://supabase.com/dashboard/project/epzywuzgwfzjgksgnssp/sql/new")
print("2. Paste the SQL above")
print("3. Click 'Run' or press Ctrl+Enter")
print()
print("After creating the table, you can verify with:")
print("  SELECT * FROM users;")
print()
print("=" * 80)
