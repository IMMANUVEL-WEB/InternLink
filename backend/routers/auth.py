
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from datetime import timedelta

from database import get_db
import models
import schemas
from auth import (
    verify_password, get_password_hash, create_access_token,
    ACCESS_TOKEN_EXPIRE_MINUTES, get_current_user
)

router = APIRouter()


@router.post("/register/company", response_model=schemas.Token)
def register_company(data: schemas.UserRegisterCompany, db: Session = Depends(get_db)):
    existing = db.query(models.User).filter(models.User.email == data.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")

    user = models.User(
        email=data.email,
        hashed_password=get_password_hash(data.password),
        role=models.UserRole.company
    )
    db.add(user)
    db.flush()

    company = models.Company(
        user_id=user.id,
        name=data.company_name,
        industry=data.industry,
        website=data.website,
        location=data.location
    )
    db.add(company)
    db.commit()
    db.refresh(user)
    db.refresh(company)

    token = create_access_token(
        data={"sub": user.email, "role": user.role},
        expires_delta=timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    )
    return {"access_token": token, "token_type": "bearer", "role": user.role, "user_id": user.id, "profile_id": company.id}


@router.post("/register/student", response_model=schemas.Token)
def register_student(data: schemas.UserRegisterStudent, db: Session = Depends(get_db)):
    existing = db.query(models.User).filter(models.User.email == data.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")

    user = models.User(
        email=data.email,
        hashed_password=get_password_hash(data.password),
        role=models.UserRole.student
    )
    db.add(user)
    db.flush()

    student = models.Student(
        user_id=user.id,
        first_name=data.first_name,
        last_name=data.last_name,
        college=data.college,
        degree=data.degree,
        major=data.major
    )
    db.add(student)
    db.commit()
    db.refresh(user)
    db.refresh(student)

    token = create_access_token(
        data={"sub": user.email, "role": user.role},
        expires_delta=timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    )
    return {"access_token": token, "token_type": "bearer", "role": user.role, "user_id": user.id, "profile_id": student.id}


@router.post("/login", response_model=schemas.Token)
def login(data: schemas.UserLogin, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == data.email).first()
    if not user or not verify_password(data.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    if not user.is_active:
        raise HTTPException(status_code=400, detail="Account disabled")

    profile_id = 0
    if user.role == models.UserRole.company and user.company:
        profile_id = user.company.id
    elif user.role == models.UserRole.student and user.student:
        profile_id = user.student.id

    token = create_access_token(
        data={"sub": user.email, "role": user.role},
        expires_delta=timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    )
    return {"access_token": token, "token_type": "bearer", "role": user.role, "user_id": user.id, "profile_id": profile_id}


@router.get("/me")
def get_me(current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    profile = None
    if current_user.role == models.UserRole.company:
        company = db.query(models.Company).filter(models.Company.user_id == current_user.id).first()
        profile = {"id": company.id, "name": company.name, "logo": company.logo_url} if company else None
    elif current_user.role == models.UserRole.student:
        student = db.query(models.Student).filter(models.Student.user_id == current_user.id).first()
        profile = {"id": student.id, "name": f"{student.first_name} {student.last_name}", "photo": student.profile_photo_url} if student else None

    return {
        "id": current_user.id,
        "email": current_user.email,
        "role": current_user.role,
        "is_active": current_user.is_active,
        "profile": profile
    }
