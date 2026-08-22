import json
from datetime import datetime, timedelta
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.core.database import get_db
from app.models.user import User
from app.models.application import Application
from app.models.analysis_result import AnalysisResult
from app.schemas.dashboard import (
    DashboardResponse, DashboardStats, ApplicationsByWeek,
    StatusDistribution, MissingSkillsSummary
)
from app.api.deps import get_current_user

router = APIRouter(prefix="/dashboard", tags=["dashboard"])


@router.get("/", response_model=DashboardResponse)
def get_dashboard(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    # Get application stats
    total = db.query(Application).filter(Application.user_id == current_user.id).count()
    interviews = db.query(Application).filter(
        Application.user_id == current_user.id,
        Application.status == "interview",
    ).count()
    offers = db.query(Application).filter(
        Application.user_id == current_user.id,
        Application.status == "offer",
    ).count()
    rejected = db.query(Application).filter(
        Application.user_id == current_user.id,
        Application.status == "rejected",
    ).count()

    # Average ATS score
    avg_score = db.query(func.avg(AnalysisResult.ats_score)).filter(
        AnalysisResult.user_id == current_user.id,
    ).scalar()

    stats = DashboardStats(
        total_applications=total,
        interviews=interviews,
        offers=offers,
        rejected=rejected,
        average_ats_score=float(avg_score) if avg_score else None,
    )

    # Applications by week (last 12 weeks)
    twelve_weeks_ago = datetime.utcnow() - timedelta(weeks=12)
    applications = db.query(Application).filter(
        Application.user_id == current_user.id,
        Application.created_at >= twelve_weeks_ago,
    ).all()

    weekly_counts = {}
    for app in applications:
        week = app.created_at.strftime("%Y-W%U")
        weekly_counts[week] = weekly_counts.get(week, 0) + 1

    applications_by_week = [
        ApplicationsByWeek(week=w, count=c)
        for w, c in sorted(weekly_counts.items())
    ]

    # Status distribution
    status_counts = db.query(
        Application.status, func.count(Application.id)
    ).filter(
        Application.user_id == current_user.id,
    ).group_by(Application.status).all()

    status_distribution = [
        StatusDistribution(status=s, count=c) for s, c in status_counts
    ]

    # Top missing skills across analyses
    analyses = db.query(AnalysisResult).filter(
        AnalysisResult.user_id == current_user.id,
    ).order_by(AnalysisResult.created_at.desc()).limit(20).all()

    skill_counter = {}
    for analysis in analyses:
        if analysis.missing_keywords:
            keywords = json.loads(analysis.missing_keywords)
            for kw in keywords:
                skill_counter[kw] = skill_counter.get(kw, 0) + 1

    top_missing = sorted(skill_counter.items(), key=lambda x: x[1], reverse=True)[:10]
    top_missing_skills = [
        MissingSkillsSummary(skill=s, count=c) for s, c in top_missing
    ]

    # ATS score trend
    score_trend = []
    for analysis in reversed(analyses[-10:]):
        score_trend.append({
            "date": analysis.created_at.isoformat(),
            "score": analysis.ats_score,
        })

    return DashboardResponse(
        stats=stats,
        applications_by_week=applications_by_week,
        status_distribution=status_distribution,
        top_missing_skills=top_missing_skills,
        ats_score_trend=score_trend,
    )
