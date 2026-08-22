from sqlalchemy import Column, Integer, DateTime, Text, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime

from app.core.database import Base


class AnalysisResult(Base):
    __tablename__ = "analysis_results"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    resume_id = Column(Integer, ForeignKey("resumes.id"), nullable=False)
    jd_id = Column(Integer, nullable=True)
    ats_score = Column(Integer, nullable=False)  # 0-100
    missing_keywords = Column(Text, nullable=True)  # JSON array as text
    suggestions = Column(Text, nullable=True)  # JSON array as text
    summary = Column(Text, nullable=True)
    section_scores = Column(Text, nullable=True)  # JSON object as text
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    user = relationship("User", back_populates="analysis_results")
    resume = relationship("Resume", back_populates="analysis_results")
