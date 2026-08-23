# Meeting Summarizer

AI-powered meeting transcription and summarization tool.
Upload any meeting audio file and get a transcript, key decisions, and action items automatically.

---

## Features

- Local Whisper transcription - runs fully offline, no API key needed for ASR
- AI Summarization via OpenRouter - extracts decisions and action items
- Clean React UI - drag-and-drop upload, live status polling, full transcript view
- Persistent storage - SQLite database, all meetings saved locally

---

## Tech Stack

| Layer     | Technology |
|-----------|-----------|
| Frontend  | React 18 + Vite + TailwindCSS |
| Backend   | Python FastAPI |
| Database  | SQLite (SQLAlchemy) |
| ASR       | openai-whisper (local, offline) |
| LLM       | OpenRouter API |

---

## Prerequisites

- Python 3.10+
- Node.js 18+
- ffmpeg installed and in PATH
  - Windows: winget install ffmpeg
  - macOS: brew install ffmpeg
  - Linux: sudo apt install ffmpeg

---

## Setup

### 1. Clone and configure

`
git clone <repo-url>
cd MeetingSumarizer
copy .env.example .env
`

Edit .env and add your OpenRouter API key (get one free at https://openrouter.ai/keys).

### 2. Backend setup

`
pip install -r backend/requirements.txt
`

First run will download the Whisper model (~150MB for base). This is automatic.

Start the backend:
`
uvicorn backend.main:app --reload
`

Backend runs at: http://localhost:8000
API docs at: http://localhost:8000/docs

### 3. Frontend setup

`
cd frontend
npm install
npm run dev
`

Frontend runs at: http://localhost:5173

---

## Usage

1. Open http://localhost:5173
2. Drag and drop or click to upload a meeting audio file (MP3, WAV, M4A, WebM, OGG, FLAC)
3. Click Upload and Summarize
4. Wait for processing (Whisper transcription may take 1-5 minutes depending on audio length)
5. View the Summary, Key Decisions, Action Items, and full Transcript

---

## Whisper Model Sizes

Set WHISPER_MODEL in .env:

| Model  | Speed  | Accuracy |
|--------|--------|----------|
| tiny   | Fast   | Basic    |
| base   | Fast   | Good     |
| small  | Medium | Better   |
| medium | Slow   | Great    |
| large  | Slowest| Best     |

---

## API Endpoints

| Method | Endpoint              | Description                        |
|--------|-----------------------|------------------------------------|
| POST   | /meetings/upload      | Upload audio file                  |
| GET    | /meetings/            | List all meetings                  |
| GET    | /meetings/{id}        | Get meeting details                |
| POST   | /meetings/{id}/process| Run transcription + summarization  |
| DELETE | /meetings/{id}        | Delete meeting                     |
| GET    | /docs                 | Swagger API docs                   |
