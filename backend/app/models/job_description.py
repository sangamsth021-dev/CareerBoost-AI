from sqlalchemy import Column, Integer, String, DateTime, Text, ForeignKey

from datetime import datetime

from app.core.database import Base


class JobDescription(Base):
    __tablename__ = "job_descriptions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    company = Column(String(255), nullable=True)
    role = Column(String(255), nullable=True)
    jd_text = Column(Text, nullable=False)
    jd_url = Column(String(500), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
