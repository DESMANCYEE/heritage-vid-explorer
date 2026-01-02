"""
One-time migration script to normalize sentiment values in existing videos
Converts sentiment values from 0-100 scale to 0-1 scale
"""
import os
import json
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

def normalize_sentiment_values(sentiment):
    """Normalize sentiment values to 0-1 scale"""
    positive = float(sentiment.get('positive', 0))
    neutral = float(sentiment.get('neutral', 0))
    negative = float(sentiment.get('negative', 0))
    
    # If values are in 0-100 range, convert to 0-1
    if positive > 1 or neutral > 1 or negative > 1:
        positive = positive / 100
        neutral = neutral / 100
        negative = negative / 100
    
    # Ensure they sum to 1.0
    total = positive + neutral + negative
    if total > 0:
        positive = positive / total
        neutral = neutral / total
        negative = negative / total
    else:
        # Default to neutral if all zeros
        neutral = 1.0
    
    return {
        'positive': round(positive, 2),
        'neutral': round(neutral, 2),
        'negative': round(negative, 2)
    }

def migrate_sentiment_data():
    """Normalize sentiment values in all videos with ai_analysis"""
    print("🔍 Fetching videos with AI analysis...")
    
    try:
        # Get all videos with status 'complete'
        response = supabase.table('videos').select("*").eq("status", "complete").execute()
        
        if not response.data:
            print("📭 No complete videos found")
            return
        
        videos_to_update = []
        
        for video in response.data:
            ai_analysis = video.get('ai_analysis')
            if not ai_analysis:
                continue
            
            # Parse if string
            if isinstance(ai_analysis, str):
                try:
                    ai_analysis = json.loads(ai_analysis)
                except:
                    continue
            
            sentiment = ai_analysis.get('sentiment_breakdown')
            if not sentiment:
                continue
            
            # Check if normalization is needed
            positive = float(sentiment.get('positive', 0))
            neutral = float(sentiment.get('neutral', 0))
            negative = float(sentiment.get('negative', 0))
            
            # If any value is > 1, it needs normalization
            if positive > 1 or neutral > 1 or negative > 1:
                videos_to_update.append(video)
                print(f"   📝 Needs normalization: {video.get('title', 'Untitled')[:60]}")
                print(f"      Current: P={positive}, N={neutral}, Neg={negative}")
        
        if not videos_to_update:
            print("✅ All sentiment values are already normalized!")
            return
        
        print(f"\n📊 Found {len(videos_to_update)} videos with unnormalized sentiment values")
        
        # Ask for confirmation
        confirm = input(f"\n⚠️  Normalize sentiment values for {len(videos_to_update)} videos? (yes/no): ")
        
        if confirm.lower() not in ['yes', 'y']:
            print("❌ Operation cancelled")
            return
        
        # Update each video
        print("\n🔄 Normalizing sentiment values...")
        success_count = 0
        
        for video in videos_to_update:
            try:
                video_id = video['id']
                ai_analysis = video['ai_analysis']
                
                # Parse if string
                if isinstance(ai_analysis, str):
                    ai_analysis = json.loads(ai_analysis)
                
                # Normalize sentiment
                old_sentiment = ai_analysis['sentiment_breakdown']
                new_sentiment = normalize_sentiment_values(old_sentiment)
                ai_analysis['sentiment_breakdown'] = new_sentiment
                
                # Update in database
                result = supabase.table('videos').update({
                    "ai_analysis": ai_analysis
                }).eq("id", video_id).execute()
                
                print(f"   ✅ {video.get('title', 'Untitled')[:50]}")
                print(f"      Old: P={old_sentiment.get('positive')}, N={old_sentiment.get('neutral')}, Neg={old_sentiment.get('negative')}")
                print(f"      New: P={new_sentiment['positive']}, N={new_sentiment['neutral']}, Neg={new_sentiment['negative']}")
                success_count += 1
                
            except Exception as e:
                print(f"   ❌ Failed: {video.get('title', 'Untitled')[:50]}")
                print(f"      Error: {e}")
        
        print(f"\n🎉 Successfully normalized {success_count}/{len(videos_to_update)} videos")
        print("✅ All sentiment values are now in 0-1 scale format!")
        
    except Exception as e:
        print(f"❌ Error: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    print("=" * 60)
    print("  SENTIMENT VALUE NORMALIZATION SCRIPT")
    print("  Converts sentiment values from 0-100 to 0-1 scale")
    print("=" * 60)
    print()
    migrate_sentiment_data()
