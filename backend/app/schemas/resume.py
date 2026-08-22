from pydantic import BaseModel
from typing import Optional, Any
from datetime import datetime


class ResumeResponse(BaseModel):
    id: int
    file_name: str
    file_url: Optional[str] = None
    file_size: Optional[int] = None
    parsed_json: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class ResumeParseResult(BaseModel):
    basic_info: Optional[dict] = None
    education: Optional[list] = None
    experience: Optional[list] = None
    skills: Optional[list] = None
    projects: Optional[list] = None
    certifications: Optional[list] = None
    raw_text: Optional[str] = None
