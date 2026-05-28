from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from database import get_db
import models
import schemas
from auth import get_current_company, get_current_user

router = APIRouter()


@router.get("/me", response_model=schemas.CompanyOut)
def get_my_company(current_user: models.User = Depends(get_current_company), db: Session = Depends(get_db)):
    company = db.query(models.Company).filter(models.Company.user_id == current_user.id).first()
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")
    return company


@router.put("/me", response_model=schemas.CompanyOut)
def update_my_company(
    data: schemas.CompanyUpdate,
    current_user: models.User = Depends(get_current_company),
    db: Session = Depends(get_db)
):
    company = db.query(models.Company).filter(models.Company.user_id == current_user.id).first()
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")

    for field, value in data.dict(exclude_unset=True).items():
        setattr(company, field, value)
    db.commit()
    db.refresh(company)
    return company


@router.get("/{id}", response_model=schemas.CompanyOut)
def get_company(id: int, db: Session = Depends(get_db)):
    company = db.query(models.Company).filter(models.Company.id == id).first()
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")
    return company


@router.get("/", response_model=List[schemas.CompanyOut])
def list_companies(skip: int = 0, limit: int = 20, db: Session = Depends(get_db)):
    return db.query(models.Company).offset(skip).limit(limit).all()


@router.get("/dashboard/stats")
def company_dashboard_stats(
    current_user: models.User = Depends(get_current_company),
    db: Session = Depends(get_db)
):
    company = db.query(models.Company).filter(models.Company.user_id == current_user.id).first()
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")

    internship_ids = [i.id for i in company.internships]
    total_internships = len(internship_ids)
    active_internships = sum(1 for i in company.internships if i.status == models.InternshipStatus.active)

    total_applications = db.query(models.Application).filter(
        models.Application.internship_id.in_(internship_ids)
    ).count() if internship_ids else 0

    pending = db.query(models.Application).filter(
        models.Application.internship_id.in_(internship_ids),
        models.Application.status == models.ApplicationStatus.pending
    ).count() if internship_ids else 0

    shortlisted = db.query(models.Application).filter(
        models.Application.internship_id.in_(internship_ids),
        models.Application.status == models.ApplicationStatus.shortlisted
    ).count() if internship_ids else 0

    selected = db.query(models.Application).filter(
        models.Application.internship_id.in_(internship_ids),
        models.Application.status == models.ApplicationStatus.selected
    ).count() if internship_ids else 0

    return {
        "total_internships": total_internships,
        "active_internships": active_internships,
        "total_applications": total_applications,
        "pending_applications": pending,
        "shortlisted": shortlisted,
        "selected": selected
    }
