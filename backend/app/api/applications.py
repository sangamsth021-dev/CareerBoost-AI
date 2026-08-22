from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.user import User
from app.models.application import Application
from app.schemas.application import ApplicationCreate, ApplicationUpdate, ApplicationResponse
from app.api.deps import get_current_user

router = APIRouter(prefix="/applications", tags=["applications"])


@router.post("/", response_model=ApplicationResponse)
def create_application(
    app_data: ApplicationCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    application = Application(
        user_id=current_user.id,
        company=app_data.company,
        role=app_data.role,
        location=app_data.location,
        job_url=app_data.job_url,
        status=app_data.status.value,
        notes=app_data.notes,
        ats_score_snapshot=app_data.ats_score_snapshot,
    )
    db.add(application)
    db.commit()
    db.refresh(application)

    return ApplicationResponse.model_validate(application)


@router.get("/", response_model=list[ApplicationResponse])
def get_applications(
    status_filter: str = None,
    company: str = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    query = db.query(Application).filter(Application.user_id == current_user.id)

    if status_filter:
        query = query.filter(Application.status == status_filter)
    if company:
        query = query.filter(Application.company.ilike(f"%{company}%"))

    applications = query.order_by(Application.created_at.desc()).all()
    return [ApplicationResponse.model_validate(a) for a in applications]


@router.get("/{app_id}", response_model=ApplicationResponse)
def get_application(
    app_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    application = db.query(Application).filter(
        Application.id == app_id,
        Application.user_id == current_user.id,
    ).first()

    if not application:
        raise HTTPException(status_code=404, detail="Application not found")

    return ApplicationResponse.model_validate(application)


@router.put("/{app_id}", response_model=ApplicationResponse)
def update_application(
    app_id: int,
    app_data: ApplicationUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    application = db.query(Application).filter(
        Application.id == app_id,
        Application.user_id == current_user.id,
    ).first()

    if not application:
        raise HTTPException(status_code=404, detail="Application not found")

    # Update fields
    if app_data.company is not None:
        application.company = app_data.company
    if app_data.role is not None:
        application.role = app_data.role
    if app_data.location is not None:
        application.location = app_data.location
    if app_data.job_url is not None:
        application.job_url = app_data.job_url
    if app_data.status is not None:
        application.status = app_data.status.value
    if app_data.notes is not None:
        application.notes = app_data.notes
    if app_data.ats_score_snapshot is not None:
        application.ats_score_snapshot = app_data.ats_score_snapshot

    db.commit()
    db.refresh(application)

    return ApplicationResponse.model_validate(application)


@router.delete("/{app_id}")
def delete_application(
    app_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    application = db.query(Application).filter(
        Application.id == app_id,
        Application.user_id == current_user.id,
    ).first()

    if not application:
        raise HTTPException(status_code=404, detail="Application not found")

    db.delete(application)
    db.commit()

    return {"message": "Application deleted successfully"}
