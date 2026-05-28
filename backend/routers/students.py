from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from database import get_db
import models
import schemas
from auth import get_current_student, get_current_user

router = APIRouter()


@router.get("/me", response_model=schemas.StudentOut)
def get_my_profile(current_user: models.User = Depends(get_current_student), db: Session = Depends(get_db)):
    student = db.query(models.Student).filter(models.Student.user_id == current_user.id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    return student


@router.put("/me", response_model=schemas.StudentOut)
def update_my_profile(
    data: schemas.StudentUpdate,
    current_user: models.User = Depends(get_current_student),
    db: Session = Depends(get_db)
):
    student = db.query(models.Student).filter(models.Student.user_id == current_user.id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    for field, value in data.dict(exclude_unset=True).items():
        setattr(student, field, value)
    db.commit()
    db.refresh(student)
    return student


@router.get("/dashboard/stats")
def student_dashboard_stats(
    current_user: models.User = Depends(get_current_student),
    db: Session = Depends(get_db)
):
    student = db.query(models.Student).filter(models.Student.user_id == current_user.id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    apps = student.applications
    total = len(apps)
    pending = sum(1 for a in apps if a.status == models.ApplicationStatus.pending)
    shortlisted = sum(1 for a in apps if a.status == models.ApplicationStatus.shortlisted)
    interviews = sum(1 for a in apps if a.status == models.ApplicationStatus.interview_scheduled)
    selected = sum(1 for a in apps if a.status == models.ApplicationStatus.selected)
    rejected = sum(1 for a in apps if a.status == models.ApplicationStatus.rejected)

    return {
        "total_applications": total,
        "pending": pending,
        "shortlisted": shortlisted,
        "interviews_scheduled": interviews,
        "selected": selected,
        "rejected": rejected
    }


@router.get("/{id}", response_model=schemas.StudentOut)
def get_student(id: int, db: Session = Depends(get_db)):
    student = db.query(models.Student).filter(models.Student.id == id).first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    return student
