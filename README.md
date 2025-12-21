# Heritage Video Explorer

Malaysian Heritage Video Archive - Full-stack application for exploring and managing heritage videos.

## Project Structure

```
heritage-vid-explorer/
├── backend/              # Python FastAPI backend
│   ├── main.py          # API routes and server
│   ├── database.py      # Database operations
│   ├── models.py        # Data models
│   ├── schema.sql       # Database schema
│   └── requirements.txt # Python dependencies
├── src/                 # React frontend
└── package.json        # Frontend dependencies
```

## Quick Start

### Backend Setup

1. Navigate to backend folder and create virtual environment:
   ```powershell
   cd backend
   python -m venv venv
   .\venv\Scripts\Activate.ps1
   pip install -r requirements.txt
   ```

2. Configure environment (copy `.env.example` to `.env` and add Supabase credentials)

3. Set up database (run `schema.sql` in Supabase SQL editor)

4. Start backend: `python main.py` (runs on http://127.0.0.1:8000)

### Frontend Setup

1. Install dependencies: `npm install`
2. Configure environment (copy `.env.example` to `.env`)
3. Start frontend: `npm run dev` (runs on http://localhost:5173)

## Technology Stack

**Backend:** FastAPI (Python), Supabase (PostgreSQL), Pydantic
**Frontend:** React 18, TypeScript, Vite, shadcn/ui, Tailwind CSS, TanStack Query, Axios

## API Documentation

- Swagger UI: http://127.0.0.1:8000/docs
- ReDoc: http://127.0.0.1:8000/redoc

---

## Original Lovable Project

**URL**: https://lovable.dev/projects/f886534a-45c5-463c-a135-594f9309e230

## How can I edit this code?

There are several ways of editing your application.

**Use Lovable**

Simply visit the [Lovable Project](https://lovable.dev/projects/f886534a-45c5-463c-a135-594f9309e230) and start prompting.

Changes made via Lovable will be committed automatically to this repo.

**Use your preferred IDE**

If you want to work locally using your own IDE, you can clone this repo and push changes. Pushed changes will also be reflected in Lovable.

The only requirement is having Node.js & npm installed - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)

Follow these steps:

```sh
# Step 1: Clone the repository using the project's Git URL.
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the project directory.
cd <YOUR_PROJECT_NAME>

# Step 3: Install the necessary dependencies.
npm i

# Step 4: Start the development server with auto-reloading and an instant preview.
npm run dev
```

**Edit a file directly in GitHub**

- Navigate to the desired file(s).
- Click the "Edit" button (pencil icon) at the top right of the file view.
- Make your changes and commit the changes.

**Use GitHub Codespaces**

- Navigate to the main page of your repository.
- Click on the "Code" button (green button) near the top right.
- Select the "Codespaces" tab.
- Click on "New codespace" to launch a new Codespace environment.
- Edit files directly within the Codespace and commit and push your changes once you're done.

## What technologies are used for this project?

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS

## How can I deploy this project?

Simply open [Lovable](https://lovable.dev/projects/f886534a-45c5-463c-a135-594f9309e230) and click on Share -> Publish.

## Can I connect a custom domain to my Lovable project?

Yes, you can!

To connect a domain, navigate to Project > Settings > Domains and click Connect Domain.

Read more here: [Setting up a custom domain](https://docs.lovable.dev/features/custom-domain#custom-domain)
