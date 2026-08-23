from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import os

from backend.database import engine
from backend import models
from backend.routers import meetings, process
from backend.config import UPLOAD_DIR

# Create all tables
models.Base.metadata.create_all(bind=engine)

# Ensure upload dir exists
os.makedirs(UPLOAD_DIR, exist_ok=True)

app = FastAPI(
    title="Meeting Summarizer API",
    description="Upload meeting audio, get transcripts and AI-powered summaries.",
    version="1.0.0",
)

# CORS — allow React dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(meetings.router)
app.include_router(process.router)


@app.get("/")
def root():
    return {"message": "Meeting Summarizer API is running", "docs": "/docs"}


@app.get("/health")
def health():
    return {"status": "ok"}
