# Content Automation Platform

Full-stack app to automate posting Instagram Reels from local uploads and Google Drive.

## Stack

- **Backend**: Python 3.9+, FastAPI, Motor (async MongoDB), APScheduler, httpx
- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS v4, React Router
- **Database**: MongoDB

## Project Structure

```
content_automation/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI app, lifespan, CORS, static files
│   │   ├── config.py            # pydantic-settings, env vars
│   │   ├── database.py          # Motor async MongoDB client + indexes
│   │   ├── models/              # Pydantic v2 models (account.py, post.py)
│   │   ├── routes/              # API routes (auth.py, accounts.py, posts.py)
│   │   └── services/            # Business logic (instagram.py, google_drive.py, scheduler.py, storage.py)
│   ├── requirements.txt
│   ├── .env                     # Local config (not committed)
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── api/                 # Axios client + typed API functions
│   │   ├── components/          # Layout, FileDropzone, DrivePicker, PostCard, etc.
│   │   ├── hooks/               # useAccounts, usePosts
│   │   ├── pages/               # Dashboard, Upload, Accounts
│   │   └── types/               # TypeScript interfaces
│   ├── vite.config.ts           # Tailwind plugin + /api proxy
│   └── package.json
└── CLAUDE.md
```

## Running Locally

### Prerequisites

- Python 3.9+
- Node.js 18+
- MongoDB running on localhost:27017

### Start MongoDB

```bash
brew services start mongodb-community
```

If you get a socket error:
```bash
sudo rm -f /tmp/mongodb-27017.sock
brew services restart mongodb-community
```

### Backend

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env   # fill in credentials
uvicorn app.main:app --reload --port 8000
```

Backend runs at http://localhost:8000. API docs at http://localhost:8000/docs.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at http://localhost:5173. Proxies `/api` and `/uploads` to backend.

## Environment Variables (backend/.env)

| Variable | Description | Default |
|---|---|---|
| MONGODB_URI | MongoDB connection string | mongodb://localhost:27017 |
| DB_NAME | Database name | content_automation |
| INSTAGRAM_APP_ID | Instagram/Meta app ID | (required) |
| INSTAGRAM_APP_SECRET | Instagram/Meta app secret | (required) |
| GOOGLE_CLIENT_ID | Google OAuth client ID | (optional) |
| GOOGLE_CLIENT_SECRET | Google OAuth client secret | (optional) |
| PUBLIC_BASE_URL | Public URL for the backend (for video URLs sent to Instagram) | http://localhost:8000 |
| UPLOAD_DIR | Directory for uploaded videos | uploads |
| FRONTEND_URL | Frontend URL for CORS and redirects | http://localhost:5173 |

## API Endpoints

| Method | Path | Description |
|---|---|---|
| GET | /api/auth/connect | Returns Instagram OAuth URL |
| GET | /api/auth/callback | OAuth callback, saves account, redirects to frontend |
| GET | /api/accounts/ | List connected Instagram accounts |
| DELETE | /api/accounts/{id} | Disconnect an account |
| POST | /api/posts/upload | Upload video file + create post |
| POST | /api/posts/drive | Import from Google Drive + create post |
| POST | /api/posts/{id}/publish | Publish a post immediately |
| GET | /api/posts/ | List posts (filter by ?status=) |
| DELETE | /api/posts/{id} | Delete a post |

## Key Technical Details

- **Instagram Reel Publish**: Uses 2-step container API — create container with video_url → poll status until FINISHED → publish. Video must be publicly accessible (use ngrok for local dev).
- **Scheduler**: APScheduler in-memory job store. On startup, `reschedule_pending_posts()` re-registers all SCHEDULED posts from MongoDB.
- **Google Drive**: Frontend sends file_id + access_token, backend downloads via google-api-python-client.
- **MongoDB ObjectId**: Uses `PyObjectId = Annotated[str, BeforeValidator(str)]` pattern for Pydantic v2 compatibility.
- **Python 3.9 compat**: Uses `Optional[X]` and `List[X]` from typing instead of `X | None` and `list[X]` syntax.

## Development Notes

- Backend starts gracefully even if MongoDB is unavailable (logs warnings, skips index creation and rescheduling).
- Frontend TypeScript strict mode is enabled; `tsc --noEmit` and `vite build` both pass cleanly.
- For local Instagram publishing, you need ngrok or similar to make `PUBLIC_BASE_URL` accessible from the internet so Instagram can fetch the video.
