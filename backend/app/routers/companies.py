from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from backend.app.database import get_db
from backend.app.models import Operator, Pipeline
from backend.app.schemas import OperatorResponse, OperatorDetailResponse

router = APIRouter(tags=["Companies"])

@router.get("/companies", response_model=List[OperatorResponse])
def get_companies(db: Session = Depends(get_db)):
    return db.query(Operator).all()

@router.get("/companies/{company_id}", response_model=OperatorDetailResponse)
def get_company(company_id: str, db: Session = Depends(get_db)):
    company = db.query(Operator).filter(Operator.id == company_id).first()
    if not company:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Company not found"
        )
    return company

@router.get("/filter/company")
def get_filter_companies(db: Session = Depends(get_db)):
    # Returns lists of unique company names/codes for filter checkboxes
    companies = db.query(Operator.code).distinct().all()
    return [c[0] for c in companies if c[0]]

@router.get("/filter/product")
def get_filter_products(db: Session = Depends(get_db)):
    # Returns distinct pipeline products
    products = db.query(Pipeline.product).distinct().all()
    return [p[0] for p in products if p[0]]
