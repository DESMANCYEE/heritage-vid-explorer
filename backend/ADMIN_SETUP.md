# Admin Account Creation Guide

## Important: Clerk Password Management

**Clerk handles all authentication and password management.** You cannot manually create passwords or insert users directly into Clerk's system.

## Suggested Strong Passwords

When creating admin accounts in Clerk Dashboard, use these strong passwords:

1. **BWMAdmin1**: `Bwm@Heritage2025!Admin#Secure1`
2. **BWMAdmin2**: `Bwm#Secure2025@Heritage!Admin`
3. **BWMAdmin3**: `Heritage@Bwm2025!Secure#Admin3`

## Step-by-Step Setup Process

### Step 1: Run Database Setup
```powershell
cd backend
.\.venv\Scripts\Activate.ps1
python setup_database.py
```

This creates the `users` table in Supabase.

### Step 2: Create Admin Users in Clerk

1. Go to **Clerk Dashboard**: https://dashboard.clerk.com
2. Select your application: **actual-tuna-11**
3. Click **Users** in the sidebar
4. Click **Create user** button
5. Create 3 admin accounts:

#### Admin Account 1:
- **Username**: `BWMAdmin1`
- **Email**: `bwmadmin1@heritage-explorer.local`
- **Password**: `Bwm@Heritage2025!Admin#Secure1`
- Click **Create user**
- **Copy the User ID** (format: `user_xxxxxxxxxxxxx`)

#### Admin Account 2:
- **Username**: `BWMAdmin2`
- **Email**: `bwmadmin2@heritage-explorer.local`
- **Password**: `Bwm#Secure2025@Heritage!Admin`
- Click **Create user**
- **Copy the User ID**

#### Admin Account 3:
- **Username**: `BWMAdmin3`
- **Email**: `bwmadmin3@heritage-explorer.local`
- **Password**: `Heritage@Bwm2025!Secure#Admin3`
- Click **Create user**
- **Copy the User ID**

### Step 3: Update add_admin_users.py

Open `backend/add_admin_users.py` and replace the placeholder IDs:

```python
admin_users = [
    {
        "id": "user_xxxxxxxxxxxxx",  # Paste BWMAdmin1's actual User ID here
        "user_role": "admin"
    },
    {
        "id": "user_yyyyyyyyyyyyy",  # Paste BWMAdmin2's actual User ID here
        "user_role": "admin"
    },
    {
        "id": "user_zzzzzzzzzzzzz",  # Paste BWMAdmin3's actual User ID here
        "user_role": "admin"
    }
]
```

### Step 4: Add Admin Roles to Database

```powershell
python add_admin_users.py
```

### Step 5: Verify Setup

Run in Supabase SQL Editor:
```sql
SELECT * FROM users WHERE user_role = 'admin';
```

You should see 3 admin users.

## Alternative Method: Promote Existing Users

If you prefer to let admins sign up normally first:

1. Have each admin sign up through your app (http://localhost:5173)
2. Go to Clerk Dashboard > Users
3. Find their User ID
4. Update `add_admin_users.py` with their IDs
5. Run `python add_admin_users.py`

## Security Notes

- Passwords include "bwm" as requested
- Each password is unique and strong (16+ characters)
- Contains uppercase, lowercase, numbers, and special characters
- Clerk handles password hashing and security
- These are suggestions - you can set different passwords in Clerk Dashboard
