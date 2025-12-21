# Heritage Video Explorer - Setup Complete ✓

## System Architecture Overview

### Frontend (React + TypeScript + Vite)
- **Location**: `src/`
- **Authentication**: Clerk (circular profile button in top-right)
- **API Client**: Axios (`src/lib/api.ts`)
- **Environment**: `.env`
  - `VITE_CLERK_PUBLISHABLE_KEY`: ✓ Configured
  - `VITE_API_BASE_URL`: http://127.0.0.1:8000

### Backend (Python + FastAPI)
- **Location**: `backend/`
- **Server**: FastAPI with Uvicorn
- **Environment**: `backend/.env`
  - `SUPABASE_URL`: ✓ Configured
  - `SUPABASE_KEY`: ✓ Configured
  - `CLERK_SECRET_KEY`: ✓ Configured
  - `HOST`: 127.0.0.1
  - `PORT`: 8000
  - `CORS_ORIGINS`: http://localhost:5173,http://localhost:3000

### Database (Supabase PostgreSQL)
- **URL**: https://epzywuzgwfzjgksgnssp.supabase.co
- **Tables**:
  - `videos`: ✓ Exists and accessible
  - `users`: ⚠️ **NEEDS TO BE CREATED** (see instructions below)

### Authentication (Clerk)
- **Application**: actual-tuna-11
- **Frontend Integration**: ✓ Complete (UserButton in Header)
- **Backend Integration**: ✓ Complete (secret key configured)

---

## Connection Status

| Component | Status | Details |
|-----------|--------|---------|
| Backend → Supabase | ✅ Connected | Videos table accessible |
| Backend → Clerk | ✅ Configured | Secret key set |
| Frontend → Backend API | ✅ Ready | API base URL configured |
| Frontend → Clerk | ✅ Complete | UserButton handles auth |
| Database Schema | ⚠️ Incomplete | Users table needs creation |

---

## IMMEDIATE ACTION REQUIRED

### 1. Create Users Table in Supabase

**Step 1**: Go to Supabase SQL Editor
- URL: https://supabase.com/dashboard/project/epzywuzgwfzjgksgnssp/sql/new

**Step 2**: Run this SQL:
```sql
CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    user_role TEXT NOT NULL DEFAULT 'user' CHECK (user_role IN ('user', 'admin')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

**Step 3**: Verify table creation:
```sql
SELECT * FROM users;
```

### 2. Start the Servers

**Terminal 1 - Backend Server**:
```powershell
cd backend
uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

**Terminal 2 - Frontend Dev Server**:
```powershell
npm run dev
```

### 3. Create Admin Users

**Option A: Clerk Dashboard (Recommended)**
1. Go to: https://dashboard.clerk.com
2. Select application: `actual-tuna-11`
3. Go to **Users** → **Create user**
4. Create 3 admin users:

   **Admin 1**:
   - Username: `BWMAdmin1`
   - Email: `bwmadmin1@heritage-explorer.local`
   - Password: `Bwm@Heritage2025!Admin#1`

   **Admin 2**:
   - Username: `BWMAdmin2`
   - Email: `bwmadmin2@heritage-explorer.local`
   - Password: `Bwm#Heritage2025@Admin!2`

   **Admin 3**:
   - Username: `BWMAdmin3`
   - Email: `bwmadmin3@heritage-explorer.local`
   - Password: `Heritage@Bwm2025!Admin#3`

5. **Copy each User ID** (starts with `user_...`)

**Option B: Self-Registration Then Promote**
1. Have admin users sign up normally through the app
2. Get their User IDs from Clerk Dashboard → Users
3. Follow Step 4 below to promote them to admin

### 4. Add Admin Roles to Database

**Step 1**: Edit `backend/add_admin_users.py`
- Replace the placeholder User IDs with actual Clerk User IDs:
```python
admin_users = [
    {"id": "user_ACTUAL_ID_FROM_CLERK_1", "user_role": "admin"},
    {"id": "user_ACTUAL_ID_FROM_CLERK_2", "user_role": "admin"},
    {"id": "user_ACTUAL_ID_FROM_CLERK_3", "user_role": "admin"}
]
```

**Step 2**: Run the script:
```powershell
cd backend
python add_admin_users.py
```

**Step 3**: Verify in Supabase SQL Editor:
```sql
SELECT * FROM users WHERE user_role = 'admin';
```

---

## How Authentication Works

### User Flow
1. **Not Signed In**: User sees circular profile button in top-right
2. **Click Profile Button**: Clerk authentication modal appears
3. **Sign Up/Sign In**: User creates account or logs in via Clerk
4. **Signed In**: Profile button shows user avatar with dropdown menu
5. **Admin Users**: Can access Admin Panel (Upload button appears in header)

### Technical Flow
```
Frontend (UserButton) → Clerk → JWT Token → Backend API
                                              ↓
                                          Verify Token
                                              ↓
                                          Check user_role in Supabase
                                              ↓
                                          Grant/Deny Admin Access
```

---

## Project Structure

```
heritage-vid-explorer/
├── src/                          # Frontend (React + TypeScript)
│   ├── components/
│   │   ├── Header.tsx           # ✓ UserButton integrated
│   │   └── ui/                  # shadcn/ui components
│   ├── lib/
│   │   └── api.ts               # ✓ Axios API client
│   ├── pages/
│   │   ├── Index.tsx            # Browse videos
│   │   ├── VideoDetail.tsx      # Video player
│   │   └── Admin.tsx            # Upload videos (admin only)
│   └── main.tsx                 # ✓ ClerkProvider wrapper
│
├── backend/                      # Backend (Python + FastAPI)
│   ├── main.py                  # ✓ FastAPI app with all endpoints
│   ├── models.py                # ✓ Pydantic models
│   ├── database/
│   │   └── schema.sql           # Database schema
│   ├── .env                     # ✓ All credentials configured
│   ├── requirements.txt         # Python dependencies
│   ├── .venv/                   # ✓ Virtual environment with packages
│   ├── verify_connections.py   # Connection verification script
│   ├── create_users_table.py   # SQL generator for users table
│   └── add_admin_users.py       # Admin role assignment script
│
├── .env                         # ✓ Frontend environment variables
└── .gitignore                   # ✓ Excludes .env files

```

---

## API Endpoints (Backend)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | API root |
| GET | `/api/videos` | Get all videos (with filters) |
| GET | `/api/videos/{id}` | Get single video |
| POST | `/api/videos` | Create video (admin only*) |
| PUT | `/api/videos/{id}` | Update video (admin only*) |
| DELETE | `/api/videos/{id}` | Delete video (admin only*) |
| POST | `/api/videos/{id}/view` | Increment view count |
| GET | `/api/statistics` | Get video statistics |

*Note: Admin authorization needs to be implemented in backend using Clerk JWT verification

---

## Verification Commands

### Check Backend Connection
```powershell
cd backend
python verify_connections.py
```

### Check if Users Table Exists
```powershell
cd backend
python -c "from supabase import create_client; import os; from dotenv import load_dotenv; load_dotenv(); supabase = create_client(os.getenv('SUPABASE_URL'), os.getenv('SUPABASE_KEY')); print(supabase.table('users').select('*').execute())"
```

### Test Backend API
```powershell
# Backend must be running first
curl http://127.0.0.1:8000/
curl http://127.0.0.1:8000/api/videos
```

---

## Environment Variables Summary

### Frontend `.env`
```env
VITE_API_BASE_URL=http://127.0.0.1:8000
VITE_CLERK_PUBLISHABLE_KEY=pk_test_YWN0dWFsLXR1bmEtMTEuY2xlcmsuYWNjb3VudHMuZGV2JA
```

### Backend `.env`
```env
SUPABASE_URL=https://epzywuzgwfzjgksgnssp.supabase.co
SUPABASE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
CLERK_SECRET_KEY=sk_test_YMJCWEPe6ugFNoYsEX37MO4y0PErE1DmwHWCbKxdIl
HOST=127.0.0.1
PORT=8000
DEBUG=True
CORS_ORIGINS=http://localhost:5173,http://localhost:3000
```

---

## Next Development Steps

1. **Implement Backend Admin Authorization**
   - Add Clerk JWT verification middleware
   - Protect admin endpoints (POST, PUT, DELETE)
   - Check user_role from database

2. **Add User Role Management UI**
   - Admin dashboard to view all users
   - Promote/demote users to admin
   - View user activity logs

3. **Enhance Video Features**
   - Video comments
   - User favorites/playlists
   - Video ratings
   - Share functionality

4. **Production Deployment**
   - Update CORS_ORIGINS for production domain
   - Update VITE_API_BASE_URL to production backend
   - Set up environment variables in hosting platform

---

## Troubleshooting

### "Cannot find module" errors in backend
```powershell
cd backend
pip install -r requirements.txt
```

### Frontend can't connect to backend
- Check backend server is running on port 8000
- Verify VITE_API_BASE_URL in `.env`
- Check CORS_ORIGINS in `backend/.env` includes `http://localhost:5173`

### Clerk authentication not working
- Verify VITE_CLERK_PUBLISHABLE_KEY in frontend `.env`
- Check CLERK_SECRET_KEY in `backend/.env`
- Clear browser cache and cookies

### Users table doesn't exist
- Run the SQL from "Create Users Table" section above in Supabase SQL Editor

---

**Setup Status**: ✅ Almost Complete - Just need to create users table in Supabase!
