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
    Reset all videos with topics containing 'Others' back to 'pending' status
    """
    print("🔍 Searching for videos with 'Others' topic...")
    
    try:
        # Get all videos with status 'complete'
        response = supabase.table('videos').select("*").eq("status", "complete").execute()
        
        if not response.data:
            print("📭 No complete videos found")
            return
        
        videos_to_reset = []
        for video in response.data:
            topics = video.get('topics')
            print(f"   🔍 Checking video: {video.get('title', 'Untitled')[:40]}")
            print(f"      Topics value: {topics} (type: {type(topics)})")
            print(f"      Topics as string: '{str(topics)}'")
            
            # Check if topics is "Others" or contains "Others"
            if topics == '["Others"]' or topics == "['Others']" or (topics and 'Others' in str(topics)):
                print(f"      ✅ MATCHED - Will reset this video")
                videos_to_reset.append(video)
            else:
                print(f"      ⏭️  Skipped - does not match 'Others' criteria")
        
        if not videos_to_reset:
            print("✅ No videos found with 'Others' topic")
            return
        
        print(f"\n📊 Found {len(videos_to_reset)} videos with 'Others' topic:")
        for idx, video in enumerate(videos_to_reset, 1):
            print(f"   {idx}. {video.get('title', 'Untitled')[:60]}...")
        
        # Ask for confirmation
        confirm = input(f"\n⚠️  Reset these {len(videos_to_reset)} videos to 'pending' status? (yes/no): ")
        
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
        print("💡 Run ai_worker.py when Gemini quota is available to reprocess them")
        
    except Exception as e:
        print(f"❌ Error: {e}")

if __name__ == "__main__":
    print("=" * 70)
    print("🔧 ONE-TIME SCRIPT: Reset 'Others' Videos to Pending")
    print("=" * 70)
    reset_others_to_pending()
    print("\n" + "=" * 70)
