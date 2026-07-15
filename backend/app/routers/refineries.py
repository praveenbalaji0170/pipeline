from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from backend.app.database import get_db
from backend.app.models import Refinery, User
from backend.app.schemas import RefineryResponse, RefineryCreate
from backend.app.auth import RoleChecker, get_current_user

router = APIRouter(prefix="/refineries", tags=["Refineries"])

@router.get("", response_model=List[RefineryResponse])
def get_refineries(db: Session = Depends(get_db)):
    return db.query(Refinery).all()

@router.get("/{refinery_id}", response_model=RefineryResponse)
def get_refinery(refinery_id: str, db: Session = Depends(get_db)):
    refinery = db.query(Refinery).filter(Refinery.id == refinery_id).first()
    if not refinery:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Refinery not found"
        )
    return refinery

@router.post("", response_model=RefineryResponse, status_code=status.HTTP_201_CREATED)
def create_refinery(
    refinery_in: RefineryCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(RoleChecker(["admin", "editor"]))
):
    refinery = Refinery(
        name=refinery_in.name,
        operator_id=refinery_in.operator_id,
        location=refinery_in.location,
        capacity=refinery_in.capacity,
        products=refinery_in.products,
        storage_capacity=refinery_in.storage_capacity,
        nearby_industries=refinery_in.nearby_industries,
        photos=refinery_in.photos,
        timeline=refinery_in.timeline,
        geometry=refinery_in.geometry
    )
    db.add(refinery)
    db.commit()
    db.refresh(refinery)
    return refinery

@router.put("/{refinery_id}", response_model=RefineryResponse)
def update_refinery(
    refinery_id: str,
    refinery_in: RefineryCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(RoleChecker(["admin", "editor"]))
):
    refinery = db.query(Refinery).filter(Refinery.id == refinery_id).first()
    if not refinery:
        raise HTTPException(status_code=404, detail="Refinery not found")
    
    refinery.name = refinery_in.name
    refinery.operator_id = refinery_in.operator_id
    refinery.location = refinery_in.location
    refinery.capacity = refinery_in.capacity
    refinery.products = refinery_in.products
    refinery.storage_capacity = refinery_in.storage_capacity
    refinery.nearby_industries = refinery_in.nearby_industries
    refinery.photos = refinery_in.photos
    refinery.timeline = refinery_in.timeline
    refinery.geometry = refinery_in.geometry
    
    db.commit()
    db.refresh(refinery)
    return refinery

@router.delete("/{refinery_id}")
def delete_refinery(
    refinery_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(RoleChecker(["admin"]))
):
    refinery = db.query(Refinery).filter(Refinery.id == refinery_id).first()
    if not refinery:
        raise HTTPException(status_code=404, detail="Refinery not found")
    db.delete(refinery)
    db.commit()
    return {"message": f"Refinery {refinery_id} deleted successfully"}
