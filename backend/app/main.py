from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from backend.app.config import settings
from backend.app.database import engine, Base, SessionLocal
from backend.app.models import Operator
from backend.app.seeder import seed_db
from backend.app.routers import (
    pipelines, refineries, companies, search
)

# 1. Initialize FastAPI
app = FastAPI(
    title=settings.PROJECT_NAME,
    description="Educational and Research GIS Portal visualizing India's publicly available oil & gas infrastructure.",
    version="1.0.0"
)

# 2. Add CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Adjust for production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 3. Include Routers
app.include_router(companies.router, prefix=settings.API_V1_STR)
app.include_router(pipelines.router, prefix=settings.API_V1_STR)
app.include_router(refineries.router, prefix=settings.API_V1_STR)
app.include_router(search.router, prefix=settings.API_V1_STR)

# 4. Startup Event: Autocreate Tables & Seed if empty
@app.on_event("startup")
def on_startup():
    # Make sure tables exist
    Base.metadata.create_all(bind=engine)
    
    # Check if empty, then seed
    db: Session = SessionLocal()
    try:
        operator_count = db.query(Operator).count()
        if operator_count == 0:
            print("No data found in database. Auto-seeding...")
            seed_db()
        else:
            print("Database already contains data. Skipping auto-seeding.")
    except Exception as e:
        print(f"Error during startup seeding check: {e}")
    finally:
        db.close()

@app.get("/")
def root_endpoint():
    return {
        "message": f"Welcome to {settings.PROJECT_NAME} API",
        "docs_url": "/docs",
        "status": "online"
    }
