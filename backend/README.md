# Heritage Video Explorer - Backend

Python backend API for the Heritage Video Explorer application.

## Setup

1. **Install Python 3.9+**
   Make sure you have Python 3.9 or higher installed.

2. **Create Virtual Environment**
   ```bash
   cd backend
   python -m venv venv
   ```

3. **Activate Virtual Environment**
   - Windows (PowerShell):
     ```powershell
     .\venv\Scripts\Activate.ps1
     ```
   - Windows (CMD):
     ```cmd
     .\venv\Scripts\activate.bat
     ```
   - Linux/Mac:
     ```bash
     source venv/bin/activate
     ```

4. **Install Dependencies**
   ```bash
   pip install -r requirements.txt
   ```

5. **Configure Environment Variables**
   - Copy `.env.example` to `.env`
   - Fill in your Supabase credentials:
     ```
     SUPABASE_URL=your_supabase_project_url
     SUPABASE_KEY=your_supabase_anon_key
     ```

5. **Set up Database**
   - Run the `database/schema.sql` file in your Supabase SQL editor
   - This will create the necessary tables and policies

## Running the Server

```bash
python main.py
```

Or using uvicorn directly:
```bash
uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

The API will be available at `http://127.0.0.1:8000`

## API Documentation

Once the server is running, visit:
- **Swagger UI**: http://127.0.0.1:8000/docs
- **ReDoc**: http://127.0.0.1:8000/redoc

## API Endpoints

### Videos
- `GET /api/videos` - Get all videos (with optional filters)
- `GET /api/videos/{id}` - Get a specific video
- `POST /api/videos` - Create a new video
- `PUT /api/videos/{id}` - Update a video
- `DELETE /api/videos/{id}` - Delete a video
- `POST /api/videos/{id}/view` - Increment view count

### Statistics
- `GET /api/statistics` - Get admin dashboard statistics

### Health
- `GET /api/health` - Health check endpoint

## Project Structure

```
backend/
├── main.py          # FastAPI application and routes
├── models.py        # Pydantic models for data validation
├── database/        # Database related files
│   └── schema.sql   # PostgreSQL database schema
├── requirements.txt # Python dependencies
├── .env.example     # Environment variables template
└── README.md        # This file
```

## Development

To run in development mode with auto-reload:
```bash
uvicorn main:app --reload
```

## Production

For production, consider using:
- Gunicorn with Uvicorn workers
- Docker containerization
- Environment-specific configuration
