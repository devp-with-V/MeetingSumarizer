from pydantic import BaseModel
from datetime import datetime
from typing import List, Optional, Any


class TranscriptOut(BaseModel):
    id: int
    text: str
    created_at: datetime

    class Config:
        from_attributes = True


class SummaryOut(BaseModel):
    id: int
    summary_text: str
    key_decisions: List[str]
    action_items: List[Any]
    created_at: datetime

    class Config:
        from_attributes = True


class MeetingOut(BaseModel):
    id: int
    filename: str
    original_name: str
    status: str
    upload_time: datetime
    transcript: Optional[TranscriptOut] = None
    summary: Optional[SummaryOut] = None

    class Config:
        from_attributes = True


class MeetingList(BaseModel):
    id: int
    original_name: str
    status: str
    upload_time: datetime

    class Config:
        from_attributes = True


class ProcessResponse(BaseModel):
    meeting_id: int
    status: str
    message: str
