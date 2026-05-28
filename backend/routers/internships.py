from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from sqlalchemy import or_

from database import get_db
import models
import schemas
from auth import get_current_user, get_current_company

router = APIRouter()


@router.post("/", response_model=schemas.InternshipOut)
def create_internship(
    data: schemas.InternshipCreate,
    current_user: models.User = Depends(get_current_company),
    db: Session = Depends(get_db)
):
    company = db.query(models.Company).filter(models.Company.user_id == current_user.id).first()
    if not company:
        raise HTTPException(status_code=404, detail="Company profile not found")

    internship = models.Internship(company_id=company.id, **data.dict())
    db.add(internship)
    db.commit()
    db.refresh(internship)
    return internship


@router.get("/", response_model=List[schemas.InternshipOut])
def list_internships(
    search: Optional[str] = Query(None),
    domain: Optional[str] = Query(None),
    location: Optional[str] = Query(None),
    is_remote: Optional[bool] = Query(None),
    min_stipend: Optional[int] = Query(None),
    max_stipend: Optional[int] = Query(None),
    duration: Optional[int] = Query(None),
    status: Optional[str] = Query("active"),
    skip: int = 0,
    limit: int = 20,
    db: Session = Depends(get_db)
):
    query = db.query(models.Internship).join(models.Company)

    if status:
        query = query.filter(models.Internship.status == status)
    if search:
        query = query.filter(or_(
            models.Internship.title.ilike(f"%{search}%"),
            models.Internship.description.ilike(f"%{search}%"),
            models.Company.name.ilike(f"%{search}%"),
            models.Internship.skills_required.ilike(f"%{search}%")
        ))
    if domain:
        query = query.filter(models.Internship.domain == domain)
    if location:
        query = query.filter(models.Internship.location.ilike(f"%{location}%"))
    if is_remote is not None:
        query = query.filter(models.Internship.is_remote == is_remote)
    if min_stipend:
        query = query.filter(models.Internship.stipend_min >= min_stipend)
    if max_stipend:
        query = query.filter(models.Internship.stipend_max <= max_stipend)
    if duration:
        query = query.filter(models.Internship.duration_months == duration)

    return query.order_by(models.Internship.created_at.desc()).offset(skip).limit(limit).all()


@router.get("/my", response_model=List[schemas.InternshipOut])
def my_internships(
    current_user: models.User = Depends(get_current_company),
    db: Session = Depends(get_db)
):
    company = db.query(models.Company).filter(models.Company.user_id == current_user.id).first()
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")
    return db.query(models.Internship).filter(
        models.Internship.company_id == company.id
    ).order_by(models.Internship.created_at.desc()).all()


@router.get("/{id}", response_model=schemas.InternshipOut)
def get_internship(id: int, db: Session = Depends(get_db)):
    internship = db.query(models.Internship).filter(models.Internship.id == id).first()
    if not internship:
        raise HTTPException(status_code=404, detail="Internship not found")
    return internship


@router.put("/{id}", response_model=schemas.InternshipOut)
def update_internship(
    id: int,
    data: schemas.InternshipUpdate,
    current_user: models.User = Depends(get_current_company),
    db: Session = Depends(get_db)
):
    company = db.query(models.Company).filter(models.Company.user_id == current_user.id).first()
    internship = db.query(models.Internship).filter(
        models.Internship.id == id,
        models.Internship.company_id == company.id
    ).first()
    if not internship:
        raise HTTPException(status_code=404, detail="Internship not found or unauthorized")

    for field, value in data.dict(exclude_unset=True).items():
        setattr(internship, field, value)
    db.commit()
    db.refresh(internship)
    return internship


@router.delete("/{id}")
def delete_internship(
    id: int,
    current_user: models.User = Depends(get_current_company),
    db: Session = Depends(get_db)
):
    company = db.query(models.Company).filter(models.Company.user_id == current_user.id).first()
    internship = db.query(models.Internship).filter(
        models.Internship.id == id,
        models.Internship.company_id == company.id
    ).first()
    if not internship:
        raise HTTPException(status_code=404, detail="Not found or unauthorized")

    db.delete(internship)
    db.commit()
    return {"message": "Internship deleted"}
