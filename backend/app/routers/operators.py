from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from backend.app.database import get_db
from backend.app.models import Operator, User
from backend.app.schemas import OperatorResponse, OperatorDetailResponse, OperatorCreate
from backend.app.auth import RoleChecker, get_current_user

router = APIRouter(prefix="/operators", tags=["Operators"])

@router.get("", response_model=List[OperatorResponse])
def get_operators(db: Session = Depends(get_db)):
    return db.query(Operator).all()

@router.get("/{operator_id}", response_model=OperatorDetailResponse)
def get_operator(operator_id: str, db: Session = Depends(get_db)):
    operator = db.query(Operator).filter(Operator.id == operator_id).first()
    if not operator:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Operator not found"
        )
    return operator

@router.post("", response_model=OperatorResponse, status_code=status.HTTP_201_CREATED)
def create_operator(
    operator_in: OperatorCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(RoleChecker(["admin", "editor"]))
):
    operator = Operator(
        name=operator_in.name,
        code=operator_in.code,
        overview=operator_in.overview,
        website=operator_in.website
    )
    db.add(operator)
    db.commit()
    db.refresh(operator)
    return operator

@router.put("/{operator_id}", response_model=OperatorResponse)
def update_operator(
    operator_id: str,
    operator_in: OperatorCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(RoleChecker(["admin", "editor"]))
):
    operator = db.query(Operator).filter(Operator.id == operator_id).first()
    if not operator:
        raise HTTPException(status_code=404, detail="Operator not found")
    operator.name = operator_in.name
    operator.code = operator_in.code
    operator.overview = operator_in.overview
    operator.website = operator_in.website
    db.commit()
    db.refresh(operator)
    return operator

@router.delete("/{operator_id}")
def delete_operator(
    operator_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(RoleChecker(["admin"]))
):
    operator = db.query(Operator).filter(Operator.id == operator_id).first()
    if not operator:
        raise HTTPException(status_code=404, detail="Operator not found")
    db.delete(operator)
    db.commit()
    return {"message": f"Operator {operator_id} deleted successfully"}
