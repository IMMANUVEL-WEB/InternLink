from pydantic import BaseModel, EmailStr, validator
from typing import Optional, List
from datetime import datetime
from models import UserRole, ApplicationStatus, InternshipStatus


# ─── Auth ────────────────────────────────────────────────────────────────────

class UserRegisterCompany(BaseModel):
    email: EmailStr
    password: str
    company_name: str
    industry: Optional[str] = None
    website: Optional[str] = None
    location: Optional[str] = None

class UserRegisterStudent(BaseModel):
    email: EmailStr
    password: str
    first_name: str
    last_name: str
    college: Optional[str] = None
    degree: Optional[str] = None
    major: Optional[str] = None

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str
    role: str
    user_id: int
    profile_id: int

class TokenData(BaseModel):
    email: Optional[str] = None
    role: Optional[str] = None


# ─── Company ─────────────────────────────────────────────────────────────────

class CompanyUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    industry: Optional[str] = None
    website: Optional[str] = None
    location: Optional[str] = None
    size: Optional[str] = None
    founded_year: Optional[int] = None
    linkedin_url: Optional[str] = None
    logo_url: Optional[str] = None

class CompanyOut(BaseModel):
    id: int
    name: str
    description: Optional[str]
    industry: Optional[str]
    website: Optional[str]
    location: Optional[str]
    logo_url: Optional[str]
    size: Optional[str]
    founded_year: Optional[int]
    linkedin_url: Optional[str]
    is_verified: bool
    created_at: datetime

    class Config:
        from_attributes = True


# ─── Student ─────────────────────────────────────────────────────────────────

class StudentUpdate(BaseModel):
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    phone: Optional[str] = None
    college: Optional[str] = None
    degree: Optional[str] = None
    major: Optional[str] = None
    graduation_year: Optional[int] = None
    gpa: Optional[float] = None
    skills: Optional[str] = None
    bio: Optional[str] = None
    resume_url: Optional[str] = None
    linkedin_url: Optional[str] = None
    github_url: Optional[str] = None
    portfolio_url: Optional[str] = None
    profile_photo_url: Optional[str] = None

class StudentOut(BaseModel):
    id: int
    first_name: str
    last_name: str
    phone: Optional[str]
    college: Optional[str]
    degree: Optional[str]
    major: Optional[str]
    graduation_year: Optional[int]
    gpa: Optional[float]
    skills: Optional[str]
    bio: Optional[str]
    resume_url: Optional[str]
    linkedin_url: Optional[str]
    github_url: Optional[str]
    portfolio_url: Optional[str]
    profile_photo_url: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True


# ─── Internship ───────────────────────────────────────────────────────────────

class InternshipCreate(BaseModel):
    title: str
    description: str
    requirements: Optional[str] = None
    responsibilities: Optional[str] = None
    skills_required: Optional[str] = None
    location: Optional[str] = None
    is_remote: bool = False
    is_hybrid: bool = False
    stipend_min: Optional[int] = None
    stipend_max: Optional[int] = None
    duration_months: Optional[int] = None
    openings: int = 1
    deadline: Optional[datetime] = None
    start_date: Optional[datetime] = None
    domain: Optional[str] = None

class InternshipUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    requirements: Optional[str] = None
    responsibilities: Optional[str] = None
    skills_required: Optional[str] = None
    location: Optional[str] = None
    is_remote: Optional[bool] = None
    is_hybrid: Optional[bool] = None
    stipend_min: Optional[int] = None
    stipend_max: Optional[int] = None
    duration_months: Optional[int] = None
    openings: Optional[int] = None
    status: Optional[InternshipStatus] = None
    deadline: Optional[datetime] = None
    start_date: Optional[datetime] = None
    domain: Optional[str] = None

class InternshipOut(BaseModel):
    id: int
    company_id: int
    title: str
    description: str
    requirements: Optional[str]
    responsibilities: Optional[str]
    skills_required: Optional[str]
    location: Optional[str]
    is_remote: bool
    is_hybrid: bool
    stipend_min: Optional[int]
    stipend_max: Optional[int]
    duration_months: Optional[int]
    openings: int
    status: InternshipStatus
    deadline: Optional[datetime]
    start_date: Optional[datetime]
    domain: Optional[str]
    created_at: datetime
    company: Optional[CompanyOut]

    class Config:
        from_attributes = True


# ─── Application ─────────────────────────────────────────────────────────────

class ApplicationCreate(BaseModel):
    internship_id: int
    cover_letter: Optional[str] = None

class ApplicationStatusUpdate(BaseModel):
    status: ApplicationStatus
    company_notes: Optional[str] = None

class ApplicationOut(BaseModel):
    id: int
    student_id: int
    internship_id: int
    cover_letter: Optional[str]
    status: ApplicationStatus
    applied_at: datetime
    updated_at: Optional[datetime]
    company_notes: Optional[str]
    student: Optional[StudentOut]
    internship: Optional[InternshipOut]

    class Config:
        from_attributes = True


# ─── Interview ────────────────────────────────────────────────────────────────

class InterviewCreate(BaseModel):
    application_id: int
    scheduled_at: datetime
    duration_minutes: int = 30
    google_meet_link: Optional[str] = None
    notes: Optional[str] = None

class InterviewUpdate(BaseModel):
    scheduled_at: Optional[datetime] = None
    duration_minutes: Optional[int] = None
    notes: Optional[str] = None
    is_completed: Optional[bool] = None
    feedback: Optional[str] = None

class InterviewOut(BaseModel):
    id: int
    application_id: int
    scheduled_at: Optional[datetime]
    duration_minutes: int
    google_meet_link: Optional[str]
    google_event_id: Optional[str]
    notes: Optional[str]
    is_completed: bool
    feedback: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True
