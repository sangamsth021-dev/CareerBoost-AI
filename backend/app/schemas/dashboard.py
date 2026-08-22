from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class DashboardStats(BaseModel):
    total_applications: int
    interviews: int
    offers: int
    rejected: int
    average_ats_score: Optional[float] = None


class ApplicationsByWeek(BaseModel):
    week: str
    count: int


class StatusDistribution(BaseModel):
    status: str
    count: int


class MissingSkillsSummary(BaseModel):
    skill: str
    count: int


class DashboardResponse(BaseModel):
    stats: DashboardStats
    applications_by_week: list[ApplicationsByWeek]
    status_distribution: list[StatusDistribution]
    top_missing_skills: list[MissingSkillsSummary]
    ats_score_trend: list[dict]
