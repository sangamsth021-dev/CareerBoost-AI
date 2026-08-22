import json
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional

from app.core.database import get_db
from app.models.user import User
from app.models.resume import Resume
from app.schemas.analysis import ATSAnalysisRequest
from app.api.deps import get_current_user
from app.services.resume_parser import parse_resume_structured
from app.services.ats_scorer import calculate_ats_score
from app.services.resume_generator import generate_tailored_resume

router = APIRouter(prefix="/generator", tags=["generator"])


class GenerateRequest(BaseModel):
    resume_id: int
    jd_text: str


class GenerateResponse(BaseModel):
    optimized_summary: str
    reordered_skills: list[str]
    revised_experience: list[dict]
    original_resume: dict


@router.post("/tailor", response_model=GenerateResponse)
def generate_tailored(
    request: GenerateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    # Get resume
    resume = db.query(Resume).filter(
        Resume.id == request.resume_id,
        Resume.user_id == current_user.id,
    ).first()

    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found")

    # Parse resume data
    if resume.parsed_json:
        resume_data = json.loads(resume.parsed_json)
    else:
        raise HTTPException(status_code=400, detail="Resume not parsed yet")

    # Calculate ATS score for context
    analysis = calculate_ats_score(resume_data, request.jd_text)

    # Generate tailored resume
    tailored = generate_tailored_resume(resume_data, request.jd_text, analysis)

    return GenerateResponse(
        optimized_summary=tailored["optimized_summary"],
        reordered_skills=tailored["reordered_skills"],
        revised_experience=tailored["revised_experience"],
        original_resume=tailored["original_resume"],
    )
