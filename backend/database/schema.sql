-- Heritage Video Explorer Database Schema
-- Simplified schema with essential tables only

-- Videos Table
-- Stores all video metadata and information
CREATE TABLE IF NOT EXISTS videos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT,
    thumbnail TEXT,
    "videoUrl" TEXT NOT NULL,
    topics TEXT[],
    region TEXT,
    duration TEXT,
    "uploadDate" DATE DEFAULT CURRENT_DATE,
    view INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Users Table
-- Stores user information from Clerk authentication
CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    user_role TEXT NOT NULL DEFAULT 'user' CHECK (user_role IN ('user', 'admin')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
