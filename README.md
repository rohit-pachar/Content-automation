# Content Automation Platform

A full-stack application to automate posting Instagram Reels from local video uploads and Google Drive imports. Schedule posts, manage multiple Instagram accounts, and monitor publishing status — all from one dashboard.

![Stack](https://img.shields.io/badge/React-18-blue) ![Stack](https://img.shields.io/badge/FastAPI-0.115-green) ![Stack](https://img.shields.io/badge/MongoDB-Motor-orange) ![Stack](https://img.shields.io/badge/TypeScript-5-blue)

## Features

- **Instagram OAuth** — Connect multiple Instagram Business/Creator accounts
- **Local Upload** — Drag-and-drop video upload with preview
- **Google Drive Import** — Import videos directly from Google Drive
- **Scheduling** — Schedule Reels for future publishing with datetime picker
- **Dashboard** — Monitor post statuses (pending, scheduled, publishing, published, failed)
- **Multi-Account** — Post the same Reel to multiple accounts simultaneously
- **Auto-Recovery** — Scheduler recovers pending posts after server restarts

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, TypeScript, Vite, Tailwind CSS v4, React Router |
| Backend | Python, FastAPI, Motor (async MongoDB), APScheduler, httpx |
| Database | MongoDB |
| APIs | Instagram Graph API, Google Drive API |

## Quick Start

### Prerequisites

- Python 3.9+
- Node.js 18+
- MongoDB

### Backend

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env   # fill in your credentials
uvicorn app.main:app --reload --port 8000
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173 in your browser.

## Environment Variables

Create `backend/.env` from `.env.example`:

```env
MONGODB_URI=mongodb://localhost:27017
DB_NAME=content_automation
INSTAGRAM_APP_ID=your_app_id
INSTAGRAM_APP_SECRET=your_app_secret
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
PUBLIC_BASE_URL=http://localhost:8000
UPLOAD_DIR=uploads
FRONTEND_URL=http://localhost:5173
```

> For local development, use [ngrok](https://ngrok.com) to make `PUBLIC_BASE_URL` publicly accessible so Instagram can fetch uploaded videos.

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/auth/connect` | Get Instagram OAuth URL |
| GET | `/api/auth/callback` | OAuth callback handler |
| GET | `/api/accounts/` | List connected accounts |
| DELETE | `/api/accounts/{id}` | Disconnect an account |
| POST | `/api/posts/upload` | Upload video + create post |
| POST | `/api/posts/drive` | Import from Google Drive |
| POST | `/api/posts/{id}/publish` | Publish immediately |
| GET | `/api/posts/` | List posts (filterable by status) |
| DELETE | `/api/posts/{id}` | Delete a post |

Full interactive docs available at http://localhost:8000/docs when the backend is running.

## How It Works

1. **Connect** your Instagram Business/Creator account via OAuth
2. **Upload** a video from your device or import from Google Drive
3. **Choose** to publish immediately or schedule for later
4. **Monitor** publishing status on the dashboard

### Instagram Reel Publishing Flow

Uses the Instagram Graph API 2-step container flow:
1. Create a media container with the video URL
2. Poll the container status until processing is complete
3. Publish the container to the account

## Project Structure

```
content_automation/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI app with lifespan
│   │   ├── config.py            # Environment configuration
│   │   ├── database.py          # MongoDB connection + indexes
│   │   ├── models/              # Pydantic data models
│   │   ├── routes/              # API route handlers
│   │   └── services/            # Business logic services
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── api/                 # API client functions
│   │   ├── components/          # Reusable UI components
│   │   ├── hooks/               # Custom React hooks
│   │   ├── pages/               # Page components
│   │   └── types/               # TypeScript type definitions
│   ├── vite.config.ts
│   └── package.json
├── CLAUDE.md
└── README.md
```

## License

MIT
