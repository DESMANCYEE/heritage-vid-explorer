# Deployment Guide

## Problem Fixed: Blank Page Issue

### Root Cause
The frontend was crashing because:
1. ❌ Missing `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `.env`
2. ❌ `VITE_API_BASE_URL` was pointing to Vercel dashboard instead of backend API
3. ❌ API response wasn't validated as an array before calling `.filter()`

### Solution Applied
✅ Added proper Supabase credentials to `.env`  
✅ Added array validation in API responses  
✅ Added safety checks before filtering in all components

---

## Backend Deployment (Render)

### Step 1: Push Your Code to GitHub
```bash
git add .
git commit -m "Add Render deployment config"
git push
```

### Step 2: Create Web Service on Render
1. Go to [render.com](https://render.com)
2. Click **New +** → **Web Service**
3. Connect your GitHub repository
4. Configure:
   - **Name**: `heritage-vid-explorer-backend`
   - **Root Directory**: `backend`
   - **Environment**: `Python 3`
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `uvicorn main:app --host 0.0.0.0 --port $PORT`

### Step 3: Add Environment Variables in Render Dashboard
Click **Environment** tab and add these variables:

```
SUPABASE_URL=https://epzywuzgwfzjgksgnssp.supabase.co
SUPABASE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVwenl3dXpnd2Z6amdrc2duc3NwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU1NDk0MTUsImV4cCI6MjA4MTEyNTQxNX0.PlwyC6mFyX71cnXZj4Rrr3FcqlDPik_Ae48ePDwVXNA
CLERK_SECRET_KEY=sk_test_YMJCWEPe6ugFNoYsEX37MO4y0PErE1DmwHWCbKxdIl
GEMINI_API_KEY=AIzaSyAL68TD8NHND8T_BwCf45psbx9Y5KrDXoU
CORS_ORIGINS=https://heritage-vid-explorer.vercel.app
DEBUG=False
```

### Step 4: Deploy
Click **Create Web Service** - Render will deploy automatically!

Your backend URL will be: `https://your-app-name.onrender.com`

---

## Frontend Deployment (Vercel)

### Step 1: Update `.env` with Render Backend URL
After your Render backend is deployed, update line 2 in `.env`:
```bash
VITE_API_BASE_URL=https://your-backend-app.onrender.com
```
(Replace `your-backend-app` with your actual Render service name)

### Step 2: Configure Environment Variables in Vercel
1. Go to your Vercel project dashboard
2. Go to **Settings** → **Environment Variables**
3. Add these variables for **Production**:

```
VITE_API_BASE_URL=https://your-backend-app.onrender.com
VITE_SUPABASE_URL=https://epzywuzgwfzjgksgnssp.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVwenl3dXpnd2Z6amdrc2duc3NwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU1NDk0MTUsImV4cCI6MjA4MTEyNTQxNX0.PlwyC6mFyX71cnXZj4Rrr3FcqlDPik_Ae48ePDwVXNA
VITE_CLERK_PUBLISHABLE_KEY=pk_test_YWN0dWFsLXR1bmEtMTEuY2xlcmsuYWNjb3VudHMuZGV2JA
```

### Step 3: Redeploy
```bash
git add .
git commit -m "Update backend URL for production"
git push
```

Vercel will auto-deploy. Your app should work now! 🎉

---

## Update Backend CORS

After frontend is deployed, update CORS_ORIGINS in Render:
1. Go to Render dashboard → Your service → Environment
2. Update `CORS_ORIGINS` to include your Vercel URL:
   ```
   CORS_ORIGINS=https://your-app.vercel.app
   ```
3. Save changes (Render will auto-redeploy)

---

## Troubleshooting

### Frontend Still Blank?
1. Open browser console (F12) to check for errors
2. Verify all environment variables are set in Vercel
3. Check Network tab - API calls should go to your Render backend

### Backend Not Working?
1. Check Render logs for errors
2. Ensure all environment variables are set
3. Verify Supabase connection

### CORS Errors?
- Update `CORS_ORIGINS` in Render to include your Vercel domain
- Make sure format is: `https://your-app.vercel.app` (no trailing slash)

---

## Files Updated
- ✅ `.env` - Added missing Supabase credentials
- ✅ `src/lib/api.ts` - Added array validation
- ✅ `src/pages/Index.tsx` - Added safety checks
- ✅ `src/pages/Insights.tsx` - Added array validation
- ✅ `backend/requirements.txt` - Fixed package versions
- ✅ `backend/render.yaml` - Created Render config
