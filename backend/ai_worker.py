import json
import time
import os
import yt_dlp
from datetime import datetime
from youtube_transcript_api import YouTubeTranscriptApi
from youtube_transcript_api.formatters import TextFormatter
import google.generativeai as genai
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
client = genai.Client(api_key=GEMINI_API_KEY)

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
    3. "sentiment_breakdown": Object with "positive", "neutral", "negative".

    VIDEO DATA:
    Description: {description[:1000]}
    Transcript: {transcript[:10000]}
    """

    try:
        # Ensure 'model' matches the one configured in the client
        response = client.models.generate_content(
            model="gemini-2.5-flash-lite",
            contents=prompt
        )
        raw_text = response.text.replace('```json', '').replace('```', '').strip()
        data = json.loads(raw_text)

        # Safety Filter
        raw_cats = data.get('categories', [])
        clean_cats = [cat for cat in raw_cats if cat in ALLOWED_CATS]
        if not clean_cats: clean_cats = ["Others"]
        data['categories'] = clean_cats
        
        return json.dumps(data)

    except Exception as e:
        print(f"⚠️ Gemini Error: {e}")
        return json.dumps({
            "categories": ["Others"],
            "summary": "Analysis failed.",
            "sentiment_breakdown": {"positive": 0, "neutral": 100, "negative": 0}
        })

# --- WORKER LOOP ---
def process_url(task_id, url):
    print(f"\n--- 🔨 Processing Task {task_id} ---")
    supabase.table('videos').update({"status": "processing"}).eq("id", task_id).execute()

    try:
        print("   ...Fetching rich metadata...")
        meta = get_video_metadata(url)
        vid_id = get_video_id(url)

        try:
            transcript_list = YouTubeTranscriptApi.get_transcript(vid_id)
            formatter = TextFormatter()
            transcript_text = formatter.format_transcript(transcript_list)
        except:
            transcript_text = "(No transcript available.)"

        print("   ...Asking Gemini...")
        analysis_result_string = analyze_with_gemini(transcript_text, meta['description'])

        if "429" in analysis_result_string or "Quota" in analysis_result_string:
            raise Exception("Gemini Quota Exceeded")

        json_result = json.loads(analysis_result_string)
        final_topics = json_result.get('categories', [])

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
