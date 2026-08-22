from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class ATSAnalysisRequest(BaseModel):
    resume_id: int
    jd_text: str
    company: Optional[str] = None
    role: Optional[str] = None


class SectionScores(BaseModel):
    skills_match: float = 0.0
    experience_relevance: float = 0.0
    education_fit: float = 0.0
    keyword_coverage: float = 0.0
    overall_quality: float = 0.0


class ATSAnalysisResponse(BaseModel):
    id: int
    ats_score: int
    missing_keywords: list[str]
    suggestions: list[str]
    summary: str
    section_scores: SectionScores
    created_at: datetime

    class Config:
        from_attributes = True


class ATSAnalysisResult(BaseModel):
    ats_score: int
    missing_keywords: list[str]
    suggestions: list[str]
    summary: str
    section_scores: dict
