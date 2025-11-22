-- ============================================
-- Heritage Video Explorer Database Schema
-- PostgreSQL Compatible
-- ============================================

-- Drop tables if they exist (for clean install)
DROP TABLE IF EXISTS video_topics CASCADE;
DROP TABLE IF EXISTS topics CASCADE;
DROP TABLE IF EXISTS videos CASCADE;

-- Drop types if they exist
DROP TYPE IF EXISTS user_role CASCADE;
DROP TYPE IF EXISTS video_status CASCADE;
DROP TYPE IF EXISTS analytics_event CASCADE;

-- ============================================
-- Topics Table
-- ============================================
CREATE TABLE topics (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    color_hex VARCHAR(7) DEFAULT '#000000',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_topic_slug ON topics(slug);
CREATE INDEX idx_topic_active ON topics(is_active);

-- ============================================
-- Videos Table
-- ============================================
CREATE TABLE videos (
    id SERIAL PRIMARY KEY,
    video_url VARCHAR(500) NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    region VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_video_region ON videos(region);
CREATE INDEX idx_video_search ON videos USING GIN(to_tsvector('english', title || ' ' || COALESCE(description, '')));

-- ============================================
-- Video Topics (Many-to-Many Relationship)
-- ============================================
CREATE TABLE video_topics (
    id SERIAL PRIMARY KEY,
    video_id INT NOT NULL REFERENCES videos(id) ON DELETE CASCADE,
    topic_id INT NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
    is_manual BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(video_id, topic_id)
);

CREATE INDEX idx_video_topics_video ON video_topics(video_id);
CREATE INDEX idx_video_topics_topic ON video_topics(topic_id);

-- ============================================
-- Functions for auto-updating timestamps
-- ============================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_topics_updated_at BEFORE UPDATE ON topics
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_videos_updated_at BEFORE UPDATE ON videos
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- Insert Default Topics
-- ============================================
INSERT INTO topics (name, slug, description, color_hex) VALUES
('Architecture', 'architecture', 'Traditional and heritage buildings and architectural styles', '#3B82F6'),
('Tradition', 'tradition', 'Cultural traditions and traditional practices', '#10B981'),
('Conservation', 'conservation', 'Heritage conservation efforts and restoration projects', '#F59E0B'),
('Modernization', 'modernization', 'Balance between modern development and heritage preservation', '#8B5CF6'),
('Community', 'community', 'Community involvement in heritage preservation', '#EC4899'),
('Identity', 'identity', 'Cultural identity and heritage significance', '#EF4444'),
('Memory', 'memory', 'Collective memory and historical significance', '#6366F1'),
('Regional Heritage', 'regional-heritage', 'Region-specific heritage and cultural practices', '#14B8A6');

-- ============================================
-- Views for Analytics
-- ============================================

-- View: Video Statistics Summary
CREATE VIEW video_stats AS
SELECT 
    v.id,
    v.video_url,
    v.title,
    v.description,
    v.region,
    COUNT(DISTINCT vt.topic_id) as topic_count,
    STRING_AGG(DISTINCT t.name, ', ') as topics,
    v.created_at,
    v.updated_at
FROM videos v
LEFT JOIN video_topics vt ON v.id = vt.video_id
LEFT JOIN topics t ON vt.topic_id = t.id
GROUP BY v.id, v.video_url, v.title, v.description, v.region, v.created_at, v.updated_at;

-- View: Topic Performance
CREATE VIEW topic_performance AS
SELECT 
    t.id,
    t.name,
    COUNT(DISTINCT vt.video_id) as video_count
FROM topics t
LEFT JOIN video_topics vt ON t.id = vt.topic_id
GROUP BY t.id, t.name;

-- ============================================
-- Functions (Stored Procedures)
-- ============================================

-- Function: Get Video with Full Details
CREATE OR REPLACE FUNCTION get_video_full_details(p_video_id INT)
RETURNS TABLE (
    video_data JSONB,
    topics_data JSONB
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        (SELECT row_to_json(video_info)::JSONB
         FROM (
             SELECT v.*
             FROM videos v
             WHERE v.id = p_video_id
         ) video_info),
        
        (SELECT COALESCE(json_agg(topic_info)::JSONB, '[]'::JSONB)
         FROM (
             SELECT t.id, t.name, t.slug
             FROM video_topics vt
             JOIN topics t ON vt.topic_id = t.id
             WHERE vt.video_id = p_video_id
         ) topic_info);
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- Additional Indexes for Performance
-- ============================================
CREATE INDEX idx_video_topics_combined ON video_topics(video_id, topic_id);

-- ============================================
-- Sample Data (Optional - for testing)
-- ============================================

-- Uncomment to insert sample video data
/*
INSERT INTO videos (video_url, title, description, region) VALUES
('https://www.youtube.com/embed/dQw4w9WgXcQ', 'Traditional Malay Architecture', 'Exploring the intricate designs of traditional Malay houses with elevated structures and wooden craftsmanship', 'Peninsular Malaysia');

INSERT INTO video_topics (video_id, topic_id, is_manual) VALUES
(1, 1, TRUE), -- Architecture
(1, 2, TRUE); -- Tradition
*/

-- ============================================
-- Maintenance Queries (PostgreSQL)
-- ============================================

-- Query to find videos without topics
-- SELECT id, title FROM videos WHERE id NOT IN (SELECT DISTINCT video_id FROM video_topics);

-- Query to find orphaned video_topics (videos that don't exist)
-- SELECT * FROM video_topics WHERE video_id NOT IN (SELECT id FROM videos);

-- Query to vacuum and analyze tables for performance
-- VACUUM ANALYZE videos;
-- VACUUM ANALYZE video_topics;

-- ============================================
-- Notes:
-- ============================================
-- 1. Store only essential video information: URL, title, description, region, and topics
-- 2. Configure proper file storage paths in your application
-- 3. Set up regular backups for the database
-- 4. Implement proper authentication and authorization in your API
-- 5. Use environment variables for sensitive configuration
-- 6. Implement rate limiting for API endpoints
-- 7. Set up proper logging and monitoring
-- 8. Implement proper error handling and validation
-- 9. For PostgreSQL, consider using pg_cron for scheduled maintenance
-- 10. Use EXPLAIN ANALYZE to optimize query performance
-- 11. Set up connection pooling in your application
-- 12. Enable pg_stat_statements for query performance monitoring
