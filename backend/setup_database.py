"""
Setup script for Heritage Video Explorer
This script will:
1. Create the users table in Supabase
2. Prepare admin user entries (Clerk user IDs need to be added after user creation)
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
print("HERITAGE VIDEO EXPLORER - DATABASE SETUP")
print("=" * 80)
print()

# Step 1: Create users table
print("Step 1: Creating users table...")
print("-" * 80)

create_users_table_sql = """
CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    user_role TEXT NOT NULL DEFAULT 'user' CHECK (user_role IN ('user', 'admin')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
"""

try:
    # Execute the SQL to create users table
    response = supabase.rpc('exec_sql', {'sql': create_users_table_sql}).execute()
    print("✓ Users table created successfully!")
except Exception as e:
    print(f"Note: Table may already exist or need manual creation: {e}")
    print("Please run the following SQL in your Supabase SQL Editor:")
    print()
    print(create_users_table_sql)
    print()

print()
print("=" * 80)
print("ADMIN USER CREATION INSTRUCTIONS")
print("=" * 80)
print()
print("Clerk manages all user authentication and passwords.")
print("You need to create admin users through one of these methods:")
print()
print("METHOD 1: Create users in Clerk Dashboard")
print("-" * 80)
print("1. Go to: https://dashboard.clerk.com")
print("2. Select your application: 'actual-tuna-11'")
print("3. Go to 'Users' section")
print("4. Click 'Create user'")
print("5. Create 3 users with these details:")
print()
print("   Admin 1:")
print("   - Username: BWMAdmin1")
print("   - Email: bwmadmin1@heritage-explorer.local")
print("   - Password: (Clerk will generate or you set)")
print("     Suggested: Bwm@Heritage2025!Admin#1")
print()
print("   Admin 2:")
print("   - Username: BWMAdmin2")
print("   - Email: bwmadmin2@heritage-explorer.local")
print("   - Password: (Clerk will generate or you set)")
print("     Suggested: Bwm#Heritage2025@Admin!2")
print()
print("   Admin 3:")
print("   - Username: BWMAdmin3")
print("   - Email: bwmadmin3@heritage-explorer.local")
print("   - Password: (Clerk will generate or you set)")
print("     Suggested: Heritage@Bwm2025!Admin#3")
print()
print("6. After creating each user, copy their User ID (starts with 'user_')")
print("7. Run the add_admin_users.py script with those IDs")
print()
print("METHOD 2: Let them self-register then promote to admin")
print("-" * 80)
print("1. Have the admin users sign up normally through your app")
print("2. Get their Clerk User IDs from Clerk Dashboard > Users")
print("3. Run the add_admin_users.py script with those IDs")
print()
print("=" * 80)
print()

# Create a helper script for adding admin users
helper_script = """\"\"\"
Helper script to add admin users to the database
Run this AFTER creating users in Clerk Dashboard
\"\"\"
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
"""

# Write the helper script
with open("add_admin_users.py", "w") as f:
    f.write(helper_script)

print("✓ Created helper script: add_admin_users.py")
print()
print("Next steps:")
print("1. Create the 3 admin users in Clerk Dashboard")
print("2. Copy their User IDs")
print("3. Edit add_admin_users.py and replace the placeholder IDs")
print("4. Run: python add_admin_users.py")
print()
print("=" * 80)
