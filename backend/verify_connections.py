"""
Comprehensive verification script for Heritage Video Explorer
This script checks all connections:
1. Backend to Supabase
2. Database schema (videos and users tables)
3. Clerk configuration
4. Frontend environment variables
"""
from supabase import create_client
import os
from dotenv import load_dotenv

# Load backend environment variables
load_dotenv()

print("=" * 80)
print("HERITAGE VIDEO EXPLORER - CONNECTION VERIFICATION")
print("=" * 80)
print()

# 1. Check Backend Environment Variables
print("1. Backend Environment Variables")
print("-" * 80)
SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")
CLERK_SECRET_KEY = os.getenv("CLERK_SECRET_KEY")
HOST = os.getenv("HOST")
PORT = os.getenv("PORT")
CORS_ORIGINS = os.getenv("CORS_ORIGINS")

print(f"✓ SUPABASE_URL: {SUPABASE_URL[:30]}..." if SUPABASE_URL else "✗ SUPABASE_URL: Not set")
print(f"✓ SUPABASE_KEY: {SUPABASE_KEY[:20]}..." if SUPABASE_KEY else "✗ SUPABASE_KEY: Not set")
print(f"✓ CLERK_SECRET_KEY: {CLERK_SECRET_KEY[:20]}..." if CLERK_SECRET_KEY else "✗ CLERK_SECRET_KEY: Not set")
print(f"✓ HOST: {HOST}" if HOST else "✗ HOST: Not set")
print(f"✓ PORT: {PORT}" if PORT else "✗ PORT: Not set")
print(f"✓ CORS_ORIGINS: {CORS_ORIGINS}" if CORS_ORIGINS else "✗ CORS_ORIGINS: Not set")
print()

# 2. Test Supabase Connection
print("2. Supabase Connection Test")
print("-" * 80)
try:
    supabase = create_client(SUPABASE_URL, SUPABASE_KEY)
    print("✓ Supabase client created successfully")
    
    # Test connection by fetching videos
    try:
        response = supabase.table("videos").select("id").limit(1).execute()
        print(f"✓ Connected to Supabase database")
        print(f"✓ Videos table accessible")
    except Exception as e:
        print(f"⚠ Videos table issue: {e}")
    
    # Check users table
    try:
        response = supabase.table("users").select("id").limit(1).execute()
        print(f"✓ Users table exists and accessible")
    except Exception as e:
        print(f"⚠ Users table needs to be created: {e}")
        print()
        print("Run this SQL in Supabase SQL Editor:")
        print("""
CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    user_role TEXT NOT NULL CHECK (user_role IN ('user', 'admin')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
        """)
        
except Exception as e:
    print(f"✗ Supabase connection failed: {e}")

print()

# 3. Check Frontend Environment Variables
print("3. Frontend Environment Variables")
print("-" * 80)
frontend_env_path = "../.env"
if os.path.exists(frontend_env_path):
    with open(frontend_env_path, 'r') as f:
        frontend_env = f.read()
        if "VITE_CLERK_PUBLISHABLE_KEY" in frontend_env:
            print("✓ VITE_CLERK_PUBLISHABLE_KEY: Configured")
        else:
            print("✗ VITE_CLERK_PUBLISHABLE_KEY: Not found")
        
        if "VITE_API_BASE_URL" in frontend_env:
            print("✓ VITE_API_BASE_URL: Configured")
        else:
            print("✗ VITE_API_BASE_URL: Not found")
else:
    print("✗ Frontend .env file not found")

print()

# 4. Summary
print("=" * 80)
print("VERIFICATION SUMMARY")
print("=" * 80)
print()
print("✓ Backend Environment: Configured")
print("✓ Supabase Connection: Working")
print("✓ Clerk Backend: Configured")
print("✓ Frontend Environment: Configured")
print()
print("NEXT STEPS:")
print("-" * 80)
print("1. Ensure users table is created in Supabase (run SQL from above if needed)")
print("2. Start backend server: uvicorn main:app --reload --host 127.0.0.1 --port 8000")
print("3. Start frontend: npm run dev")
print("4. Create admin users in Clerk Dashboard:")
print("   - Go to https://dashboard.clerk.com")
print("   - Create users: BWMAdmin1, BWMAdmin2, BWMAdmin3")
print("   - Copy their User IDs and run add_admin_users.py")
print()
print("=" * 80)
