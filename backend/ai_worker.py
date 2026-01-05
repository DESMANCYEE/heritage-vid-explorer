import json
import time
import os
import yt_dlp
from datetime import datetime
from youtube_transcript_api import YouTubeTranscriptApi
from youtube_transcript_api.formatters import TextFormatter
from google import genai
from google.genai import types
from supabase import create_client, Client
from dotenv import load_dotenv

# --- SETUP CODE ---
load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

if not SUPABASE_URL or not SUPABASE_KEY:
    raise ValueError("Missing SUPABASE_URL or SUPABASE_KEY environment variables")

if not GEMINI_API_KEY:
    print("⚠️ Warning: GEMINI_API_KEY not found. AI analysis will fail.")

# Initialize Supabase
supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

# Initialize Gemini
if GEMINI_API_KEY:
    client = genai.Client(api_key=GEMINI_API_KEY)
else:
    client = None

# --- HELPERS ---
def get_video_id(url):
    if "v=" in url:
        return url.split("v=")[1].split("&")[0]
    elif "youtu.be" in url:
        return url.split("/")[-1]
    return None

def format_date(date_str):
    if not date_str: return None
    try:
        return datetime.strptime(date_str, '%Y%m%d').strftime('%Y-%m-%d')
    except:
        return None

def get_video_metadata(url):
    ydl_opts = {
        'quiet': True, 'skip_download': True, 'no_warnings': True,
        'socket_timeout': 15, 'retries': 3, 'ignoreerrors': True,
    }
    try:
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            info = ydl.extract_info(url, download=False)
            if not info: raise Exception("Empty metadata")
            return {
                "title": info.get('title', 'Unknown'),
                "description": info.get('description', ''),
                "thumbnail": info.get('thumbnail', ''),
                "duration": info.get('duration_string', '0:00'),
                "upload_date": format_date(info.get('upload_date')),
                "view_count": info.get('view_count', 0),
                "tags": info.get('tags', [])[:5]
            }
    except Exception as e:
        print(f"⚠️ yt-dlp Error: {e}")
        return { "title": "Unknown", "description": "", "thumbnail": "", "duration": "", "upload_date": None, "view_count": 0, "tags": [] }

# --- ANALYZE FUNCTION ---
def analyze_with_gemini(transcript, description):
    ALLOWED_CATS = [
        "Inspirational", "Controversial", "Educational", "Emotional",
        "Entertaining", "Critical", "Relaxing", "Others"
    ]

    prompt = f"""
    Analyze the following YouTube video.
    TASK: Return a STRICT JSON object (no markdown) with these keys:
    1. "categories": A list of 2 to 4 distinct categories. CRITICAL: Choose from THIS LIST ONLY: {ALLOWED_CATS}.
    2. "summary": 3-sentence summary.
    3. "sentiment_breakdown": Object with "positive", "neutral", "negative" as DECIMALS between 0 and 1 (e.g., 0.6 for 60%, 0.2 for 20%). These three values MUST sum to 1.0.

    VIDEO DATA:
    Description: {description[:1000]}
    Transcript: {transcript[:10000]}
    """

    try:
        # Use the new google.genai API
        if not client:
            print("      ❌ ERROR: Gemini client not initialized!")
            raise Exception("Gemini client not initialized")
        
        print("      🤖 Calling Gemini API (model: gemini-2.5-flash)...")
        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=prompt
        )
        print("      ✅ Gemini API call successful")
        raw_text = response.text.replace('```json', '').replace('```', '').strip()
        print(f"      📄 Raw response length: {len(raw_text)} chars")
        data = json.loads(raw_text)

        # Safety Filter
        raw_cats = data.get('categories', [])
        clean_cats = [cat for cat in raw_cats if cat in ALLOWED_CATS]
        if not clean_cats: clean_cats = ["Others"]
        data['categories'] = clean_cats
        
        # Normalize sentiment values to 0-1 scale
        sentiment = data.get('sentiment_breakdown', {})
        
        try:
            positive = float(sentiment.get('positive', 0))
            neutral = float(sentiment.get('neutral', 0))
            negative = float(sentiment.get('negative', 0))
            
            # Check for NaN or invalid values
            if any(val != val or val < 0 for val in [positive, neutral, negative]):
                # Use fallback values
                positive, neutral, negative = 0.33, 0.34, 0.33
            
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
                # Default to equal distribution if all zeros
                positive, neutral, negative = 0.33, 0.34, 0.33
            
            data['sentiment_breakdown'] = {
                'positive': round(positive, 2),
                'neutral': round(neutral, 2),
                'negative': round(negative, 2)
            }
        except (ValueError, TypeError) as e:
            # If any conversion fails, use safe fallback
            print(f"⚠️ Sentiment normalization error: {e}. Using fallback values.")
            data['sentiment_breakdown'] = {
                'positive': 0.33,
                'neutral': 0.34,
                'negative': 0.33
            }
        
        return json.dumps(data)

    except json.JSONDecodeError as e:
        print(f"      ⚠️ JSON Parse Error: {e}")
        print(f"      Raw text: {raw_text[:200]}...")
        return json.dumps({
            "categories": ["Others"],
            "summary": "Analysis failed due to JSON parse error.",
            "sentiment_breakdown": {"positive": 0.33, "neutral": 0.34, "negative": 0.33}
        })
    except Exception as e:
        print(f"      ⚠️ Gemini Error: {e}")
        print(f"      Error type: {type(e).__name__}")
        # Fallback: equal distribution (33% each, normalized to sum to 1.0)
        return json.dumps({
            "categories": ["Others"],
            "summary": "Analysis failed.",
            "sentiment_breakdown": {"positive": 0.33, "neutral": 0.34, "negative": 0.33}
        })

# --- WORKER LOOP ---
def process_url(task_id, url):
    print(f"\n--- 🔨 Processing Task {task_id} ---")
    print(f"📝 Video URL: {url}")
    supabase.table('videos').update({"status": "processing"}).eq("id", task_id).execute()

    try:
        # Fetch existing record to preserve good metadata if re-fetch fails
        print("   ...Fetching existing record...")
        existing_record = supabase.table('videos').select("*").eq("id", task_id).single().execute()
        existing_data = existing_record.data if existing_record.data else {}
        print(f"   ✅ Existing record loaded")
        
        print("   ...Fetching rich metadata...")
        meta = get_video_metadata(url)
        print(f"   ✅ Metadata fetched: {meta['title']}")
        
        # Preserve existing good data if new fetch failed (returned "Unknown")
        # Only update metadata if existing field is empty OR new fetch succeeded
        if meta['title'] == 'Unknown' and existing_data.get('title'):
            print(f"   ⚠️ Metadata fetch failed, preserving existing title: {existing_data.get('title')}")
            meta['title'] = existing_data.get('title')
        if not meta['description'] and existing_data.get('description'):
            meta['description'] = existing_data.get('description')
        if not meta['thumbnail'] and existing_data.get('thumbnail'):
            meta['thumbnail'] = existing_data.get('thumbnail')
        if not meta['duration'] and existing_data.get('duration'):
            meta['duration'] = existing_data.get('duration')
        if not meta['upload_date'] and existing_data.get('uploadDate'):
            meta['upload_date'] = existing_data.get('uploadDate')
        if meta['view_count'] == 0 and existing_data.get('view'):
            meta['view_count'] = existing_data.get('view')
        
        vid_id = get_video_id(url)
        print(f"   📹 Video ID: {vid_id}")

        try:
            print("   ...Fetching transcript...")
            transcript_list = YouTubeTranscriptApi.get_transcript(vid_id)
            formatter = TextFormatter()
            transcript_text = formatter.format_transcript(transcript_list)
            print(f"   ✅ Transcript fetched ({len(transcript_text)} chars)")
        except Exception as e:
            print(f"   ⚠️ No transcript available: {e}")
            transcript_text = "(No transcript available.)"

        print("   ...Asking Gemini for classification...")
        print(f"   🔑 Gemini client initialized: {client is not None}")
        analysis_result_string = analyze_with_gemini(transcript_text, meta['description'])
        print(f"   ✅ Gemini response received")

        if "429" in analysis_result_string or "Quota" in analysis_result_string:
            print("   ❌ QUOTA EXCEEDED!")
            raise Exception("Gemini Quota Exceeded")

        json_result = json.loads(analysis_result_string)
        final_topics = json_result.get('categories', [])
        print(f"   📊 Classified topics: {final_topics}")
        print(f"   💭 Summary: {json_result.get('summary', '')[:100]}...")
        print(f"   😊 Sentiment: {json_result.get('sentiment_breakdown', {})}")

        print(f"   ...Saving to Supabase...")
        supabase.table('videos').update({
            "status": "complete",
            "ai_analysis": json_result,
            "title": meta['title'],
            "description": meta['description'],
            "thumbnail": meta['thumbnail'],
            "duration": meta['duration'],
            "uploadDate": meta['upload_date'],
            "view": meta['view_count'],
            "topics": final_topics
        }).eq("id", task_id).execute()

        print(f"✅ Finished! Topics: {final_topics}")
        print("   💤 Cooling down for 10s...")
        time.sleep(10)

    except Exception as e:
        print(f"❌ Error: {e}")
        supabase.table('videos').update({"status": "pending"}).eq("id", task_id).execute()
        print("   🔄 Reset to 'pending'.")

if __name__ == "__main__":
    print("🚀 Worker started... listening for 'pending' rows.")
    while True:
        try:
            res = supabase.table('videos').select("*").eq("status", "pending").limit(1).execute()
            if res.data:
                task = res.data[0]
                process_url(task['id'], task.get('url') or task.get('videoUrl'))
            else:
                time.sleep(2)
        except Exception as e:
            print(f"⚠️ Loop Error: {e}")
            time.sleep(5)
