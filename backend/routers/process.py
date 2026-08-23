from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from sqlalchemy.orm import Session
from backend.database import get_db
from backend.models import Meeting, Transcript, Summary
from backend.schemas import ProcessResponse
from backend.services.transcription import transcribe_audio
from backend.services.summarization import summarize_transcript

router = APIRouter(prefix="/meetings", tags=["process"])


def _run_full_pipeline(meeting_id: int, db: Session):
    """Run transcription + summarization sequentially (for background task)."""
    meeting = db.query(Meeting).filter(Meeting.id == meeting_id).first()
    if not meeting:
        return

    try:
        # --- Transcription ---
        meeting.status = "transcribing"
        db.commit()

        text = transcribe_audio(meeting.filename)

        existing_transcript = db.query(Transcript).filter(Transcript.meeting_id == meeting_id).first()
        if existing_transcript:
            existing_transcript.text = text
        else:
            db.add(Transcript(meeting_id=meeting_id, text=text))

        meeting.status = "transcribed"
        db.commit()

        # --- Summarization ---
        meeting.status = "summarizing"
        db.commit()

        result = summarize_transcript(text)

        existing_summary = db.query(Summary).filter(Summary.meeting_id == meeting_id).first()
        if existing_summary:
            existing_summary.summary_text = result["summary"]
            existing_summary.key_decisions = result["key_decisions"]
            existing_summary.action_items = result["action_items"]
        else:
            db.add(Summary(
                meeting_id=meeting_id,
                summary_text=result["summary"],
                key_decisions=result["key_decisions"],
                action_items=result["action_items"],
            ))

        meeting.status = "completed"
        db.commit()

    except Exception as e:
        meeting.status = f"error: {str(e)[:200]}"
        db.commit()


@router.post("/{meeting_id}/process", response_model=ProcessResponse)
def process_meeting(meeting_id: int, background_tasks: BackgroundTasks, db: Session = Depends(get_db)):
    """Trigger transcription + summarization pipeline in background."""
    meeting = db.query(Meeting).filter(Meeting.id == meeting_id).first()
    if not meeting:
        raise HTTPException(status_code=404, detail="Meeting not found")

    if meeting.status in ("transcribing", "summarizing"):
        raise HTTPException(status_code=409, detail="Processing already in progress")

    background_tasks.add_task(_run_full_pipeline, meeting_id, db)
    meeting.status = "transcribing"
    db.commit()

    return ProcessResponse(meeting_id=meeting_id, status="processing", message="Pipeline started in background")


@router.post("/{meeting_id}/transcribe", response_model=ProcessResponse)
def transcribe_meeting(meeting_id: int, background_tasks: BackgroundTasks, db: Session = Depends(get_db)):
    """Transcribe only."""
    meeting = db.query(Meeting).filter(Meeting.id == meeting_id).first()
    if not meeting:
        raise HTTPException(status_code=404, detail="Meeting not found")

    def _transcribe(mid, _db):
        m = _db.query(Meeting).filter(Meeting.id == mid).first()
        try:
            m.status = "transcribing"
            _db.commit()
            text = transcribe_audio(m.filename)
            existing = _db.query(Transcript).filter(Transcript.meeting_id == mid).first()
            if existing:
                existing.text = text
            else:
                _db.add(Transcript(meeting_id=mid, text=text))
            m.status = "transcribed"
            _db.commit()
        except Exception as e:
            m.status = f"error: {str(e)[:200]}"
            _db.commit()

    background_tasks.add_task(_transcribe, meeting_id, db)
    return ProcessResponse(meeting_id=meeting_id, status="processing", message="Transcription started")


@router.post("/{meeting_id}/summarize", response_model=ProcessResponse)
def summarize_meeting(meeting_id: int, background_tasks: BackgroundTasks, db: Session = Depends(get_db)):
    """Summarize only (requires transcript to exist)."""
    meeting = db.query(Meeting).filter(Meeting.id == meeting_id).first()
    if not meeting:
        raise HTTPException(status_code=404, detail="Meeting not found")
    if not meeting.transcript:
        raise HTTPException(status_code=400, detail="No transcript found. Run transcription first.")

    def _summarize(mid, _db):
        m = _db.query(Meeting).filter(Meeting.id == mid).first()
        try:
            m.status = "summarizing"
            _db.commit()
            result = summarize_transcript(m.transcript.text)
            existing = _db.query(Summary).filter(Summary.meeting_id == mid).first()
            if existing:
                existing.summary_text = result["summary"]
                existing.key_decisions = result["key_decisions"]
                existing.action_items = result["action_items"]
            else:
                _db.add(Summary(meeting_id=mid, **result))
            m.status = "completed"
            _db.commit()
        except Exception as e:
            m.status = f"error: {str(e)[:200]}"
            _db.commit()

    background_tasks.add_task(_summarize, meeting_id, db)
    return ProcessResponse(meeting_id=meeting_id, status="processing", message="Summarization started")
