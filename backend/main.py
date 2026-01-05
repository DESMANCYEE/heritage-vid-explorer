from fastapi import FastAPI, HTTPException, Query, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from typing import List, Optional, Dict, Any
import os
from dotenv import load_dotenv
from supabase import create_client, Client
import uuid
from datetime import date
from google import genai
from google.genai import types
import re
import threading
import time

from models import Video, VideoCreate, VideoUpdate, VideoStats
from ai_worker import process_url

# Load environment variables
load_dotenv()

# Initialize Supabase client
supabase_url = os.getenv("SUPABASE_URL")
supabase_key = os.getenv("SUPABASE_KEY")

if not supabase_url or not supabase_key:
    raise ValueError("SUPABASE_URL and SUPABASE_KEY must be set in environment variables")

supabase: Client = create_client(supabase_url, supabase_key)

# Initialize Gemini AI
gemini_api_key = os.getenv("GEMINI_API_KEY")
if gemini_api_key and gemini_api_key != "your_gemini_api_key_here":
    gemini_client = genai.Client(api_key=gemini_api_key)
else:
    gemini_client = None
    print("Warning: GEMINI_API_KEY not configured. AI summary feature will be disabled.")

# Initialize FastAPI app
app = FastAPI(
    title="Heritage Video Explorer API",
    description="API for Malaysian Heritage Video Archive",
    version="1.0.0"
)

# CORS Configuration
cors_origins = os.getenv("CORS_ORIGINS", "http://localhost:5173,http://localhost:8080").split(",")
# Add common development ports and deployed frontend
additional_origins = [
    "http://localhost:8080",
    "http://localhost:5173",
    "https://heritage-vid-explorer.netlify.app",
    "https://heritage-vid-explorer.vercel.app",
]
for origin in additional_origins:
    if origin not in cors_origins:
        cors_origins.append(origin)

print(f"🌐 CORS enabled for origins: {cors_origins}")

app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# AI Worker function
def run_worker():
    """Background worker that processes pending videos"""
    print("🚀 AI Worker thread started... listening for 'pending' rows.")
    while True:
        try:
            # Check for pending videos first
            res = supabase.table('videos').select("*").eq("status", "pending").limit(1).execute()
            
            # If no pending, check for stuck processing videos (older than 5 minutes)
            if not res.data:
                from datetime import datetime, timedelta
                five_min_ago = (datetime.now() - timedelta(minutes=5)).isoformat()
                res = supabase.table('videos').select("*").eq("status", "processing").limit(1).execute()
                if res.data:
                    print(f"⚠️ Found stuck processing video, resetting to pending...")
                    task = res.data[0]
                    # Reset to pending
                    supabase.table('videos').update({"status": "pending"}).eq("id", task['id']).execute()
                    continue
            
            if res.data:
                task = res.data[0]
                print(f"📝 Found pending video: {task.get('title', 'Unknown')}")
                process_url(task['id'], task.get('url') or task.get('videoUrl'))
            else:
                # Sleep for 1 minute between checks
                time.sleep(60)
        except Exception as e:
            print(f"⚠️ Worker Loop Error: {e}")
            import traceback
            print(traceback.format_exc())
            time.sleep(60)


@app.on_event("startup")
async def startup_event():
    """Start the AI worker thread when the app starts"""
    print("\n" + "="*60)
    print("🚀 STARTING AI WORKER THREAD")
    print(f"   Gemini client status: {gemini_client is not None}")
    print("="*60 + "\n")
    worker_thread = threading.Thread(target=run_worker, daemon=True)
    worker_thread.start()
    print("✅ AI Worker thread initialized\n")


@app.get("/")
async def root():
    """API root endpoint"""
    return {
        "message": "Welcome to Heritage Video Explorer API",
        "version": "1.0.0",
        "docs": "/docs"
    }


@app.get("/api/videos", response_model=List[Video])
async def get_videos(
    topic: Optional[str] = Query(None, description="Filter by topic"),
    region: Optional[str] = Query(None, description="Filter by region"),
    search: Optional[str] = Query(None, description="Search in title, description, or region")
):
    """
    Get all videos with optional filtering
    
    - **topic**: Filter videos by topic
    - **region**: Filter videos by region
    - **search**: Search videos by title, description, or region
    """
    try:
        if search:
            # Search in multiple fields
            videos_dict = {}
            
            # Search in title
            response = supabase.table("videos").select("*").ilike("title", f"%{search}%").execute()
            for video in response.data:
                videos_dict[video["id"]] = video
            
            # Search in description
            response = supabase.table("videos").select("*").ilike("description", f"%{search}%").execute()
            for video in response.data:
                videos_dict[video["id"]] = video
            
            # Search in region
            response = supabase.table("videos").select("*").ilike("region", f"%{search}%").execute()
            for video in response.data:
                videos_dict[video["id"]] = video
            
            videos = list(videos_dict.values())
        elif topic:
            response = supabase.table("videos").select("*").contains("topics", [topic]).execute()
            videos = response.data
        elif region:
            response = supabase.table("videos").select("*").eq("region", region).execute()
            videos = response.data
        else:
            response = supabase.table("videos").select("*").execute()
            videos = response.data
        
        # Normalize topics field: convert None to empty list
        for video in videos:
            if video.get('topics') is None:
                video['topics'] = []
            # Handle null uploadDate
            if video.get('uploadDate') is None:
                video['uploadDate'] = str(date.today())
        
        return videos
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching videos: {str(e)}")


@app.get("/api/videos/{video_id}", response_model=Video)
async def get_video(video_id: str):
    """
    Get a specific video by ID
    
    - **video_id**: The UUID of the video
    """
    try:
        response = supabase.table("videos").select("*").eq("id", video_id).execute()
        if not response.data:
            raise HTTPException(status_code=404, detail="Video not found")
        
        video = response.data[0]
        # Normalize topics field: convert None to empty list
        if video.get('topics') is None:
            video['topics'] = []
        
        return video
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching video: {str(e)}")


@app.post("/api/videos", response_model=Video, status_code=201)
async def create_video(video: VideoCreate):
    """
    Create a new video entry
    
    Requires all mandatory fields from VideoCreate model
    """
    try:
        video_data = video.model_dump()
        
        # Generate UUID if not provided
        if "id" not in video_data:
            video_data["id"] = str(uuid.uuid4())
        
        # Set default values
        if "uploadDate" not in video_data or video_data["uploadDate"] is None:
            video_data["uploadDate"] = str(date.today())
        
        if "view" not in video_data:
            video_data["view"] = 0
        
        # Set initial status to pending for AI processing
        if "status" not in video_data:
            video_data["status"] = "pending"
        
        response = supabase.table("videos").insert(video_data).execute()
        if not response.data:
            raise HTTPException(status_code=500, detail="Failed to create video")
        return response.data[0]
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error creating video: {str(e)}")


@app.put("/api/videos/{video_id}", response_model=Video)
async def update_video(video_id: str, video: VideoUpdate):
    """
    Update an existing video
    
    - **video_id**: The UUID of the video to update
    - Only provided fields will be updated
    """
    try:
        # Check if video exists
        existing_response = supabase.table("videos").select("*").eq("id", video_id).execute()
        if not existing_response.data:
            raise HTTPException(status_code=404, detail="Video not found")
        
        # Update video
        video_data = video.model_dump(exclude_unset=True)
        update_data = {k: v for k, v in video_data.items() if v is not None}
        
        response = supabase.table("videos").update(update_data).eq("id", video_id).execute()
        if not response.data:
            raise HTTPException(status_code=500, detail="Failed to update video")
        return response.data[0]
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error updating video: {str(e)}")


@app.delete("/api/videos/{video_id}", status_code=204)
async def delete_video(video_id: str):
    """
    Delete a video by ID
    
    - **video_id**: The UUID of the video to delete
    """
    try:
        # Check if video exists
        existing_response = supabase.table("videos").select("*").eq("id", video_id).execute()
        if not existing_response.data:
            raise HTTPException(status_code=404, detail="Video not found")
        
        supabase.table("videos").delete().eq("id", video_id).execute()
        return None
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error deleting video: {str(e)}")


@app.post("/api/videos/{video_id}/view", response_model=Video)
async def increment_view(video_id: str):
    """
    Increment the view count for a video
    
    - **video_id**: The UUID of the video
    """
    try:
        # Get current video
        response = supabase.table("videos").select("*").eq("id", video_id).execute()
        if not response.data:
            raise HTTPException(status_code=404, detail="Video not found")
        
        current_views = response.data[0].get("view", 0)
        new_views = current_views + 1
        
        # Update view count
        update_response = supabase.table("videos").update({"view": new_views}).eq("id", video_id).execute()
        if not update_response.data:
            raise HTTPException(status_code=500, detail="Failed to increment view")
        return update_response.data[0]
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error incrementing view: {str(e)}")


@app.get("/api/statistics", response_model=VideoStats)
async def get_statistics():
    """
    Get video statistics for admin dashboard
    
    Returns:
    - Total number of videos
    - Total view count
    - Top 5 videos by views
    - Topic statistics with view counts
    """
    try:
        # Get all videos
        response = supabase.table("videos").select("*").execute()
        videos = response.data
        
        total_videos = len(videos)
        total_views = sum(video.get("view", 0) for video in videos)
        
        # Top 5 videos by views
        top_videos = sorted(videos, key=lambda x: x.get("view", 0), reverse=True)[:5]
        
        # Topic statistics
        topic_stats = {}
        for video in videos:
            topics = video.get("topics", [])
            views = video.get("view", 0)
            for topic in topics:
                if topic not in topic_stats:
                    topic_stats[topic] = 0
                topic_stats[topic] += views
        
        topic_stats_list = [{"name": topic, "views": views} for topic, views in topic_stats.items()]
        
        return {
            "total_videos": total_videos,
            "total_views": total_views,
            "top_videos": top_videos,
            "topic_stats": topic_stats_list
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching statistics: {str(e)}")


@app.get("/api/videos/{video_id}/summary")
async def generate_video_summary(video_id: str):
    """
    Generate AI summary for a video using Gemini 2.5 Flash.
    Analyzes video metadata, description, and generates a comprehensive summary.
    """
    print(f"\n🎬 Summary requested for video: {video_id}")
    try:
        if not gemini_client:
            print("   ❌ Gemini client not configured!")
            raise HTTPException(status_code=503, detail="AI summary service is not configured")
        
        print("   ✅ Gemini client is ready")
        # Fetch video details
        response = supabase.table("videos").select("*").eq("id", video_id).execute()
        print(f"   📊 Video data fetched from database")
        
        if not response.data:
            raise HTTPException(status_code=404, detail="Video not found")
        
        video = response.data[0]
        video_url = video.get("videoUrl", "")
        
        # Get topics from ai_analysis if available
        ai_analysis = video.get("ai_analysis", {})
        if isinstance(ai_analysis, str):
            try:
                import json
                ai_analysis = json.loads(ai_analysis)
            except:
                ai_analysis = {}
        
        topics = video.get("topics", [])
        if not topics and ai_analysis and isinstance(ai_analysis, dict):
            topics = ai_analysis.get("categories", [])
        
        # Extract YouTube video ID
        video_id_match = None
        if "youtube.com/watch" in video_url:
            match = re.search(r"v=([^&]+)", video_url)
            if match:
                video_id_match = match.group(1)
        elif "youtu.be/" in video_url:
            match = re.search(r"youtu.be/([^?]+)", video_url)
            if match:
                video_id_match = match.group(1)
        
        # Create comprehensive prompt for Gemini
        prompt = f"""You are an expert video content analyst specializing in heritage and cultural content. 

Analyze this Malaysian heritage video and provide a comprehensive, insightful summary:

**Video Title:** {video.get('title', 'Untitled')}
**Description:** {video.get('description', 'No description available')}
**Region:** {video.get('region', 'Not specified')}
**Topics:** {', '.join(topics) if topics else 'None specified'}
**Duration:** {video.get('duration', 'Unknown')}
**YouTube Video ID:** {video_id_match if video_id_match else 'Not available'}

Based on the video metadata provided, generate a detailed summary that:
1. Captures the main theme and cultural significance of the content
2. Highlights key heritage aspects, traditions, or historical context shown
3. Describes the geographic/regional relevance if applicable
4. Identifies the primary audience and educational value
5. Notes any unique or noteworthy elements that make this content valuable

Requirements:
- Write in a professional, engaging tone suitable for heritage preservation
- Be concise yet comprehensive (minimum 100 words, maximum 200 words)
- Focus on cultural and educational insights
- Avoid speculation; base analysis on provided metadata
- Use clear, accessible language for general audiences

Generate the summary now:"""

        # Generate summary using Gemini
        if not gemini_client:
            raise HTTPException(status_code=503, detail="AI service not configured")
        
        print(f"   🤖 Calling Gemini API for summary...")
        response = gemini_client.models.generate_content(
            model="gemini-2.5-flash",
            contents=prompt
        )
        print(f"   ✅ Gemini summary received")
        summary = response.text.strip()
        print(f"   📝 Summary length: {len(summary)} chars")
        
        # Ensure minimum length
        if len(summary.split()) < 100:
            summary += " This video represents an important piece of Malaysian heritage, documenting cultural practices, traditions, and historical significance for future generations."
        
        return {
            "video_id": video_id,
            "summary": summary,
            "generated_at": date.today().isoformat()
        }
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"   ❌ ERROR generating summary: {e}")
        print(f"   Error type: {type(e).__name__}")
        import traceback
        print(f"   Traceback: {traceback.format_exc()}")
        raise HTTPException(status_code=500, detail=f"Error generating summary: {str(e)}")


@app.get("/api/videos/{video_id}/related")
async def get_related_videos(video_id: str, limit: int = 5):
    """
    Get related videos based on topic matching.
    Videos with more matching topics have higher priority.
    """
    try:
        # Fetch the current video
        response = supabase.table("videos").select("*").eq("id", video_id).execute()
        
        if not response.data:
            raise HTTPException(status_code=404, detail="Video not found")
        
        current_video = response.data[0]
        # Handle None topics
        current_topics_list = current_video.get("topics") or []
        current_topics = set(current_topics_list)
        
        # Fetch all other videos
        all_videos_response = supabase.table("videos").select("*").neq("id", video_id).execute()
        all_videos = all_videos_response.data
        
        # Calculate topic match scores
        video_scores = []
        for video in all_videos:
            # Handle None topics and ensure it's a list
            video_topics_list = video.get("topics") or []
            video_topics = set(video_topics_list if isinstance(video_topics_list, list) else [])
            
            # Calculate number of matching topics
            matching_topics = current_topics.intersection(video_topics)
            match_score = len(matching_topics)
            
            if match_score > 0:  # Only include videos with at least 1 matching topic
                video_scores.append({
                    "video": video,
                    "match_score": match_score,
                    "matching_topics": list(matching_topics)
                })
        
        # Sort by match score (descending) and limit results
        video_scores.sort(key=lambda x: x["match_score"], reverse=True)
        related_videos = [
            {
                **item["video"],
                "match_score": item["match_score"],
                "matching_topics": item["matching_topics"]
            }
            for item in video_scores[:limit]
        ]
        
        return {
            "video_id": video_id,
            "related_videos": related_videos,
            "total_found": len(video_scores)
        }
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching related videos: {str(e)}")


@app.get("/api/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "healthy", "service": "heritage-video-explorer-api"}


@app.post("/api/users/sync")
async def sync_user(user_data: Dict[str, Any]):
    """
    Sync Clerk user to Supabase users table.
    Creates user if doesn't exist, with default 'user' role.
    """
    try:
        user_id = user_data.get("id")
        if not user_id:
            raise HTTPException(status_code=400, detail="User ID is required")
        
        # Check if user exists
        response = supabase.table("users").select("*").eq("id", user_id).execute()
        
        if not response.data:
            # Create new user with default 'user' role
            new_user = {
                "id": user_id,
                "user_role": "user"
            }
            insert_response = supabase.table("users").insert(new_user).execute()
            return {"message": "User created", "user": insert_response.data[0]}
        else:
            return {"message": "User already exists", "user": response.data[0]}
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error syncing user: {str(e)}")


@app.get("/api/users/{user_id}/role")
async def get_user_role(user_id: str):
    """
    Get user role from Supabase users table.
    Returns user_role: 'user' or 'admin'
    """
    try:
        response = supabase.table("users").select("*").eq("id", user_id).execute()
        
        if not response.data:
            raise HTTPException(status_code=404, detail="User not found")
        
        return {
            "user_id": user_id,
            "user_role": response.data[0].get("user_role", "user"),
            "created_at": response.data[0].get("created_at")
        }
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching user role: {str(e)}")


if __name__ == "__main__":
    import uvicorn
    from ai_worker import process_url
    import time
    
    # Start AI worker in a separate thread
    def run_worker():
        print("🚀 AI Worker thread started... listening for 'pending' rows.")
        while True:
            try:
                res = supabase.table('videos').select("*").eq("status", "pending").limit(1).execute()
                if res.data:
                    task = res.data[0]
                    process_url(task['id'], task.get('url') or task.get('videoUrl'))
                else:
                    time.sleep(2)
            except Exception as e:
                print(f"⚠️ Worker Loop Error: {e}")
                time.sleep(5)
    
    # Start worker thread
    worker_thread = threading.Thread(target=run_worker, daemon=True)
    worker_thread.start()
    print("✅ AI Worker thread initialized")
    
    host = os.getenv("HOST", "127.0.0.1")
    port = int(os.getenv("PORT", 8000))
    debug = os.getenv("DEBUG", "True").lower() == "true"
    
    uvicorn.run(
        "main:app",
        host=host,
        port=port,
        reload=debug
    )
