from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from enum import Enum


class ApplicationStatus(str, Enum):
    applied = "applied"
    screening = "screening"
    interview = "interview"
    offer = "offer"
    rejected = "rejected"
    withdrawn = "withdrawn"


class ApplicationCreate(BaseModel):
    company: str
    role: str
    location: Optional[str] = None
    job_url: Optional[str] = None
    status: ApplicationStatus = ApplicationStatus.applied
    notes: Optional[str] = None
    ats_score_snapshot: Optional[int] = None


class ApplicationUpdate(BaseModel):
    company: Optional[str] = None
    role: Optional[str] = None
    location: Optional[str] = None
    job_url: Optional[str] = None
    status: Optional[ApplicationStatus] = None
    notes: Optional[str] = None
    ats_score_snapshot: Optional[int] = None


class ApplicationResponse(BaseModel):
    id: int
    company: str
    role: str
    location: Optional[str] = None
    job_url: Optional[str] = None
    status: str
    date_applied: datetime
    notes: Optional[str] = None
    ats_score_snapshot: Optional[int] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
