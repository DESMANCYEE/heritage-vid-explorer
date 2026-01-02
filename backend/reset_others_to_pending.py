"""
One-time script to reset videos with 'Others' topic back to 'pending' status
Run this after Gemini quota fails and marks videos as 'Others'
"""
import os
from dotenv import load_dotenv
from supabase import create_client, Client

# Load environment variables
load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")

if not SUPABASE_URL or not SUPABASE_KEY:
    print("❌ Error: SUPABASE_URL or SUPABASE_KEY not found in environment variables")
    exit(1)

# Initialize Supabase client
supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

def reset_others_to_pending():
    """
    Reset ALL videos with 'complete' status back to 'pending' status
    Clears topics and ai_analysis to force regeneration
    """
    print("🔍 Searching for all complete videos...")
    
    try:
        # Get all videos with status 'complete'
        response = supabase.table('videos').select("*").eq("status", "complete").execute()
        
        if not response.data:
            print("📭 No complete videos found")
            return
        
        videos_to_reset = response.data
        print(f"   Found {len(videos_to_reset)} complete videos")
        
        print(f"\n📊 Videos to reset:")
        for idx, video in enumerate(videos_to_reset, 1):
            print(f"   {idx}. {video.get('title', 'Untitled')[:60]}...")
        
        # Ask for confirmation
        confirm = input(f"\n⚠️  Reset ALL {len(videos_to_reset)} videos to 'pending' status? This will clear topics and AI analysis. (yes/no): ")
        
        if confirm.lower() not in ['yes', 'y']:
            print("❌ Operation cancelled")
            return
        
        # Reset each video
        print("\n🔄 Resetting videos (clearing AI topics and analysis)...")
        success_count = 0
        for video in videos_to_reset:
            try:
                video_id = video['id']
                video_title = video.get('title', 'Untitled')[:50]
                
                print(f"\n   📝 Updating video ID: {video_id}")
                print(f"      Title: {video_title}")
                print(f"      Current topics: {video.get('topics')}")
                print(f"      Current status: {video.get('status')}")
                
                update_data = {
                    "status": "pending",
                    "topics": None,
                    "ai_analysis": None
                }
                print(f"      Update payload: {update_data}")
                
                result = supabase.table('videos').update(update_data).eq("id", video_id).execute()
                print(f"      ✅ Update successful!")
                success_count += 1
                print(f"   ✅ Reset: {video_title}")
            except Exception as e:
                print(f"   ❌ Failed to reset {video.get('title', 'Untitled')[:50]}")
                print(f"      Error type: {type(e).__name__}")
                print(f"      Error details: {e}")
        
        print(f"\n🎉 Successfully reset {success_count}/{len(videos_to_reset)} videos to 'pending' status")
        print("💡 All videos will be reprocessed with fresh AI analysis")
        print("💡 Run ai_worker.py to start reprocessing")
        
    except Exception as e:
        print(f"❌ Error: {e}")

if __name__ == "__main__":
    print("=" * 70)
    print("🔧 ONE-TIME SCRIPT: Reset 'Others' Videos to Pending")
    print("=" * 70)
    reset_others_to_pending()
    print("\n" + "=" * 70)
