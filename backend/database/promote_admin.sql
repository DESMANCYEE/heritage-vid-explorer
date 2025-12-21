-- Script to promote users to admin role
-- Run this in Supabase SQL Editor after users have signed up

-- IMPORTANT: Replace 'clerk_user_id_here' with actual Clerk User IDs
-- You can find Clerk User IDs in Clerk Dashboard under Users section

-- Example: Promote specific users to admin
UPDATE users 
SET user_role = 'admin' 
WHERE id IN (
    'clerk_user_id_1',  -- Replace with actual Clerk User ID
    'clerk_user_id_2',  -- Replace with actual Clerk User ID
    'clerk_user_id_3'   -- Replace with actual Clerk User ID
);

-- Verify admin users
SELECT * FROM users WHERE user_role = 'admin';

-- If you need to create admin users manually (after they sign up via Clerk):
-- 1. User signs up through the website (this creates entry in Clerk)
-- 2. User visits the website (this syncs to Supabase with default 'user' role)
-- 3. Run this SQL to promote them to admin:
--    UPDATE users SET user_role = 'admin' WHERE id = 'their_clerk_user_id';
