from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from database import get_db
import models
import schemas
from auth import get_current_company, get_current_student, get_current_user
from services.google_meet_service import create_google_meet_event
from services.email_service import send_interview_scheduled_email

router = APIRouter()


@router.post("/schedule", response_model=schemas.InterviewOut)
def schedule_interview(
    data: schemas.InterviewCreate,
    current_user: models.User = Depends(get_current_company),
    db: Session = Depends(get_db)
):
    company = db.query(models.Company).filter(models.Company.user_id == current_user.id).first()
    application = db.query(models.Application).filter(models.Application.id == data.application_id).first()
    if not application:
        raise HTTPException(status_code=404, detail="Application not found")

    # Verify ownership
    internship = db.query(models.Internship).filter(
        models.Internship.id == application.internship_id,
        models.Internship.company_id == company.id
    ).first()
    if not internship:
        raise HTTPException(status_code=403, detail="Unauthorized")

    # Check existing interview
    existing = db.query(models.Interview).filter(
        models.Interview.application_id == data.application_id
    ).first()
    if existing:
        raise HTTPException(status_code=400, detail="Interview already scheduled for this application")

    student = application.student
    student_email = student.user.email if student and student.user else None

    # Create Google Meet event
    attendees = [current_user.email]
    if student_email:
        attendees.append(student_email)

    # Create Google Meet event if not provided
    if data.google_meet_link:
        meet_link = data.google_meet_link
    else:
        meet_result = create_google_meet_event(
            summary=f"Internship Interview – {internship.title} at {company.name}",
            description=f"Interview for {student.first_name} {student.last_name} for the position of {internship.title}",
            start_time=data.scheduled_at,
            duration_minutes=data.duration_minutes,
            attendees=attendees
        )
        meet_link = meet_result.get("meet_link", "")

    interview = models.Interview(
        application_id=data.application_id,
        scheduled_at=data.scheduled_at,
        duration_minutes=data.duration_minutes,
        google_meet_link=meet_link,
        notes=data.notes
    )
    db.add(interview)

    # Update application status
    application.status = models.ApplicationStatus.interview_scheduled
    db.commit()
    db.refresh(interview)

    # Send email
    if student_email:
        try:
            interview_time_str = data.scheduled_at.strftime("%B %d, %Y at %I:%M %p IST")
            send_interview_scheduled_email(
                student_email=student_email,
                student_name=f"{student.first_name} {student.last_name}",
                company_name=company.name,
                internship_title=internship.title,
                interview_time=interview_time_str,
                meet_link=interview.google_meet_link
            )
        except Exception as e:
            print(f"Error sending email: {e}")

    return interview


@router.get("/company", response_model=List[schemas.InterviewOut])
def get_company_interviews(
    current_user: models.User = Depends(get_current_company),
    db: Session = Depends(get_db)
):
    company = db.query(models.Company).filter(models.Company.user_id == current_user.id).first()
    apps = db.query(models.Application).join(models.Internship).filter(models.Internship.company_id == company.id).all()
    app_ids = [a.id for a in apps]
    
    return db.query(models.Interview).filter(
        models.Interview.application_id.in_(app_ids)
    ).order_by(models.Interview.scheduled_at).all()


@router.get("/student", response_model=List[schemas.InterviewOut])
def get_student_interviews(
    current_user: models.User = Depends(get_current_student),
    db: Session = Depends(get_db)
):
    student = db.query(models.Student).filter(models.Student.user_id == current_user.id).first()
    apps = student.applications
    app_ids = [a.id for a in apps]
    
    return db.query(models.Interview).filter(
        models.Interview.application_id.in_(app_ids)
    ).order_by(models.Interview.scheduled_at).all()


@router.get("/{id}", response_model=schemas.InterviewOut)
def get_interview(id: int, db: Session = Depends(get_db)):
    interview = db.query(models.Interview).filter(models.Interview.id == id).first()
    if not interview:
        raise HTTPException(status_code=404, detail="Interview not found")
    return interview


@router.put("/{interview_id}", response_model=schemas.InterviewOut)
def update_interview(
    interview_id: int,
    data: schemas.InterviewUpdate,
    current_user: models.User = Depends(get_current_company),
    db: Session = Depends(get_db)
):
    interview = db.query(models.Interview).filter(models.Interview.id == interview_id).first()
    if not interview:
        raise HTTPException(status_code=404, detail="Interview not found")

    for field, value in data.dict(exclude_unset=True).items():
        setattr(interview, field, value)
    
    db.commit()
    db.refresh(interview)
    return interview
