from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import uvicorn

from routers import auth, companies, students, internships, applications, interviews, admin, utils
from database import engine, Base

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="InternLink API",
    description="Full-stack Internship Management System",
    version="1.0.0"
)

app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api/auth", tags=["Authentication"])
app.include_router(companies.router, prefix="/api/companies", tags=["Companies"])
app.include_router(students.router, prefix="/api/students", tags=["Students"])
app.include_router(internships.router, prefix="/api/internships", tags=["Internships"])
app.include_router(applications.router, prefix="/api/applications", tags=["Applications"])
app.include_router(interviews.router, prefix="/api/interviews", tags=["Interviews"])
app.include_router(admin.router, prefix="/api/admin", tags=["Admin"])
app.include_router(utils.router, prefix="/api/utils", tags=["Utilities"])

@app.get("/")
def root():
    return {"message": "InternLink API is running", "version": "1.0.0"}

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
