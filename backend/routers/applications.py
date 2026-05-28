from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from database import get_db
import models
import schemas
from auth import get_current_user, get_current_company, get_current_student
from services.email_service import send_selection_email, send_rejection_email

router = APIRouter()


@router.post("/", response_model=schemas.ApplicationOut)
def apply_internship(
    data: schemas.ApplicationCreate,
    current_user: models.User = Depends(get_current_student),
    db: Session = Depends(get_db)
):
    student = db.query(models.Student).filter(models.Student.user_id == current_user.id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student profile not found")

    # Check already applied
    existing = db.query(models.Application).filter(
        models.Application.student_id == student.id,
        models.Application.internship_id == data.internship_id
    ).first()
    if existing:
        raise HTTPException(status_code=400, detail="Already applied to this internship")

    # Check internship exists and is active
    internship = db.query(models.Internship).filter(
        models.Internship.id == data.internship_id,
        models.Internship.status == models.InternshipStatus.active
    ).first()
    if not internship:
        raise HTTPException(status_code=404, detail="Internship not found or no longer active")

    application = models.Application(
        student_id=student.id,
        internship_id=data.internship_id,
        cover_letter=data.cover_letter
    )
    db.add(application)
    db.commit()
    db.refresh(application)
    return application


@router.get("/my", response_model=List[schemas.ApplicationOut])
def my_applications(
    current_user: models.User = Depends(get_current_student),
    db: Session = Depends(get_db)
):
    student = db.query(models.Student).filter(models.Student.user_id == current_user.id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    return db.query(models.Application).filter(
        models.Application.student_id == student.id
    ).order_by(models.Application.applied_at.desc()).all()


@router.get("/company/{internship_id}", response_model=List[schemas.ApplicationOut])
def get_applications_for_internship(
    internship_id: int,
    current_user: models.User = Depends(get_current_company),
    db: Session = Depends(get_db)
):
    company = db.query(models.Company).filter(models.Company.user_id == current_user.id).first()
    internship = db.query(models.Internship).filter(
        models.Internship.id == internship_id,
        models.Internship.company_id == company.id
    ).first()
    if not internship:
        raise HTTPException(status_code=404, detail="Internship not found or unauthorized")

    return db.query(models.Application).filter(
        models.Application.internship_id == internship_id
    ).order_by(models.Application.applied_at.desc()).all()


@router.get("/company/all/applications", response_model=List[schemas.ApplicationOut])
def get_all_company_applications(
    current_user: models.User = Depends(get_current_company),
    db: Session = Depends(get_db)
):
    company = db.query(models.Company).filter(models.Company.user_id == current_user.id).first()
    internship_ids = [i.id for i in company.internships]
    return db.query(models.Application).filter(
        models.Application.internship_id.in_(internship_ids)
    ).order_by(models.Application.applied_at.desc()).all()


@router.put("/{application_id}/status", response_model=schemas.ApplicationOut)
def update_application_status(
    application_id: int,
    data: schemas.ApplicationStatusUpdate,
    current_user: models.User = Depends(get_current_company),
    db: Session = Depends(get_db)
):
    company = db.query(models.Company).filter(models.Company.user_id == current_user.id).first()
    application = db.query(models.Application).filter(models.Application.id == application_id).first()
    if not application:
        raise HTTPException(status_code=404, detail="Application not found")

    # Verify ownership
    internship = db.query(models.Internship).filter(
        models.Internship.id == application.internship_id,
        models.Internship.company_id == company.id
    ).first()
    if not internship:
        raise HTTPException(status_code=403, detail="Unauthorized")

    application.status = data.status
    if data.company_notes:
        application.company_notes = data.company_notes
    db.commit()
    db.refresh(application)

    # Send emails based on status
    student = application.student
    student_email = student.user.email if student and student.user else None

    if student_email:
        if data.status == models.ApplicationStatus.selected:
            send_selection_email(
                student_email=student_email,
                student_name=f"{student.first_name} {student.last_name}",
                company_name=company.name,
                internship_title=internship.title
            )
        elif data.status == models.ApplicationStatus.rejected:
            send_rejection_email(
                student_email=student_email,
                student_name=f"{student.first_name} {student.last_name}",
                company_name=company.name,
                internship_title=internship.title
            )

    return application


@router.delete("/{application_id}")
def withdraw_application(
    application_id: int,
    current_user: models.User = Depends(get_current_student),
    db: Session = Depends(get_db)
):
    student = db.query(models.Student).filter(models.Student.user_id == current_user.id).first()
    application = db.query(models.Application).filter(
        models.Application.id == application_id,
        models.Application.student_id == student.id
    ).first()
    if not application:
        raise HTTPException(status_code=404, detail="Application not found")
    if application.status not in [models.ApplicationStatus.pending, models.ApplicationStatus.reviewing]:
        raise HTTPException(status_code=400, detail="Cannot withdraw at this stage")

    application.status = models.ApplicationStatus.withdrawn
    db.commit()
    return {"message": "Application withdrawn"}
