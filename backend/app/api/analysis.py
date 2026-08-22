import json
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.user import User
from app.models.resume import Resume
from app.models.analysis_result import AnalysisResult
from app.schemas.analysis import ATSAnalysisRequest, ATSAnalysisResponse, SectionScores
from app.api.deps import get_current_user
from app.services.ats_scorer import calculate_ats_score

router = APIRouter(prefix="/analysis", tags=["analysis"])


@router.post("/ats", response_model=ATSAnalysisResponse)
def analyze_ats(
    request: ATSAnalysisRequest,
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

    # Calculate ATS score
    analysis = calculate_ats_score(resume_data, request.jd_text)

    # Save analysis result
    result = AnalysisResult(
        user_id=current_user.id,
        resume_id=resume.id,
        ats_score=analysis["ats_score"],
        missing_keywords=json.dumps(analysis["missing_keywords"]),
        suggestions=json.dumps(analysis["suggestions"]),
        summary=analysis["summary"],
        section_scores=json.dumps(analysis["section_scores"]),
    )
    db.add(result)
    db.commit()
    db.refresh(result)

    return ATSAnalysisResponse(
        id=result.id,
        ats_score=analysis["ats_score"],
        missing_keywords=analysis["missing_keywords"],
        suggestions=analysis["suggestions"],
        summary=analysis["summary"],
        section_scores=SectionScores(**analysis["section_scores"]),
        created_at=result.created_at,
    )


@router.get("/history", response_model=list[ATSAnalysisResponse])
def get_analysis_history(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    results = db.query(AnalysisResult).filter(
        AnalysisResult.user_id == current_user.id
    ).order_by(AnalysisResult.created_at.desc()).limit(20).all()

    return [
        ATSAnalysisResponse(
            id=r.id,
            ats_score=r.ats_score,
            missing_keywords=json.loads(r.missing_keywords) if r.missing_keywords else [],
            suggestions=json.loads(r.suggestions) if r.suggestions else [],
            summary=r.summary or "",
            section_scores=SectionScores(**json.loads(r.section_scores)) if r.section_scores else SectionScores(),
            created_at=r.created_at,
        )
        for r in results
    ]
