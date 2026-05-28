from sqlalchemy import Column, Integer, String, Text, DateTime, Boolean, ForeignKey, Enum, Float
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from database import Base
import enum


class UserRole(str, enum.Enum):
    company = "company"
    student = "student"
    admin = "admin"


class ApplicationStatus(str, enum.Enum):
    pending = "pending"
    reviewing = "reviewing"
    shortlisted = "shortlisted"
    interview_scheduled = "interview_scheduled"
    selected = "selected"
    rejected = "rejected"
    withdrawn = "withdrawn"


class InternshipStatus(str, enum.Enum):
    draft = "draft"
    active = "active"
    closed = "closed"
    expired = "expired"


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    role = Column(Enum(UserRole), nullable=False)
    is_active = Column(Boolean, default=True)
    is_verified = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    company = relationship("Company", back_populates="user", uselist=False)
    student = relationship("Student", back_populates="user", uselist=False)


class Company(Base):
    __tablename__ = "companies"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True)
    name = Column(String(255), nullable=False)
    description = Column(Text)
    industry = Column(String(100))
    website = Column(String(255))
    location = Column(String(255))
    logo_url = Column(String(500))
    size = Column(String(50))  # startup, small, medium, large, enterprise
    founded_year = Column(Integer)
    linkedin_url = Column(String(255))
    is_verified = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User", back_populates="company")
    internships = relationship("Internship", back_populates="company")


class Student(Base):
    __tablename__ = "students"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True)
    first_name = Column(String(100), nullable=False)
    last_name = Column(String(100), nullable=False)
    phone = Column(String(20))
    college = Column(String(255))
    degree = Column(String(100))
    major = Column(String(100))
    graduation_year = Column(Integer)
    gpa = Column(Float)
    skills = Column(Text)  # JSON string of skills
    bio = Column(Text)
    resume_url = Column(String(500))
    linkedin_url = Column(String(255))
    github_url = Column(String(255))
    portfolio_url = Column(String(255))
    profile_photo_url = Column(String(500))
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User", back_populates="student")
    applications = relationship("Application", back_populates="student")


class Internship(Base):
    __tablename__ = "internships"

    id = Column(Integer, primary_key=True, index=True)
    company_id = Column(Integer, ForeignKey("companies.id"))
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=False)
    requirements = Column(Text)
    responsibilities = Column(Text)
    skills_required = Column(Text)  # JSON string
    location = Column(String(255))
    is_remote = Column(Boolean, default=False)
    is_hybrid = Column(Boolean, default=False)
    stipend_min = Column(Integer)
    stipend_max = Column(Integer)
    duration_months = Column(Integer)
    openings = Column(Integer, default=1)
    status = Column(Enum(InternshipStatus), default=InternshipStatus.active)
    deadline = Column(DateTime(timezone=True))
    start_date = Column(DateTime(timezone=True))
    domain = Column(String(100))  # tech, design, marketing, finance, etc.
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    company = relationship("Company", back_populates="internships")
    applications = relationship("Application", back_populates="internship")


class Application(Base):
    __tablename__ = "applications"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("students.id"))
    internship_id = Column(Integer, ForeignKey("internships.id"))
    cover_letter = Column(Text)
    status = Column(Enum(ApplicationStatus), default=ApplicationStatus.pending)
    applied_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    company_notes = Column(Text)

    student = relationship("Student", back_populates="applications")
    internship = relationship("Internship", back_populates="applications")
    interview = relationship("Interview", back_populates="application", uselist=False)


class Interview(Base):
    __tablename__ = "interviews"

    id = Column(Integer, primary_key=True, index=True)
    application_id = Column(Integer, ForeignKey("applications.id"), unique=True)
    scheduled_at = Column(DateTime(timezone=True))
    duration_minutes = Column(Integer, default=30)
    google_meet_link = Column(String(500))
    google_event_id = Column(String(255))
    notes = Column(Text)
    is_completed = Column(Boolean, default=False)
    feedback = Column(Text)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    application = relationship("Application", back_populates="interview")
