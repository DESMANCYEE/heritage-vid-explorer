"""
Helper script to add admin users to the database
Run this AFTER creating users in Clerk Dashboard
"""
from supabase import create_client
import os
from dotenv import load_dotenv

load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")
supabase = create_client(SUPABASE_URL, SUPABASE_KEY)

# REPLACE THESE WITH ACTUAL CLERK USER IDs (from Clerk Dashboard)
admin_users = [
    {
        "id": "user_XXXXXXXXXXXXXXXXXX",  # BWMAdmin1 Clerk User ID
        "user_role": "admin"
    },
    {
        "id": "user_YYYYYYYYYYYYYYYYYY",  # BWMAdmin2 Clerk User ID
        "user_role": "admin"
    },
    {
        "id": "user_ZZZZZZZZZZZZZZZZZZ",  # BWMAdmin3 Clerk User ID
        "user_role": "admin"
    }
]

print("Adding admin users to database...")
print("-" * 80)

for user in admin_users:
    try:
        # Insert or update user as admin
        response = supabase.table("users").upsert(user).execute()
        print(f"✓ Added admin user: {user['id']}")
    except Exception as e:
        print(f"✗ Error adding user {user['id']}: {e}")

print()
print("✓ Admin users setup complete!")
print()
print("You can verify by running:")
print("  SELECT * FROM users WHERE user_role = 'admin';")
print("in your Supabase SQL Editor")
