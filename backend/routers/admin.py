from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
import models
from auth import get_current_admin

router = APIRouter()


@router.get("/stats")
def admin_stats(db: Session = Depends(get_db)):
    # Public stats endpoint for landing page
    return {
        "total_companies": db.query(models.Company).count(),
        "total_students": db.query(models.Student).count(),
        "total_internships": db.query(models.Internship).count(),
        "active_internships": db.query(models.Internship).filter(
            models.Internship.status == models.InternshipStatus.active
        ).count(),
        "total_applications": db.query(models.Application).count(),
        "selected_candidates": db.query(models.Application).filter(
            models.Application.status == models.ApplicationStatus.selected
        ).count()
    }
