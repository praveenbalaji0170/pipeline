from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from backend.app.database import get_db
from backend.app.models import Pipeline, User
from backend.app.schemas import PipelineResponse, PipelineCreate
from backend.app.auth import RoleChecker, get_current_user

router = APIRouter(prefix="/pipelines", tags=["Pipelines"])

@router.get("", response_model=List[PipelineResponse])
def get_pipelines(db: Session = Depends(get_db)):
    return db.query(Pipeline).all()

@router.get("/{pipeline_id}", response_model=PipelineResponse)
def get_pipeline(pipeline_id: str, db: Session = Depends(get_db)):
    pipeline = db.query(Pipeline).filter(Pipeline.id == pipeline_id).first()
    if not pipeline:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Pipeline not found"
        )
    return pipeline

@router.post("", response_model=PipelineResponse, status_code=status.HTTP_201_CREATED)
def create_pipeline(
    pipeline_in: PipelineCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(RoleChecker(["admin", "editor"]))
):
    pipeline = Pipeline(
        name=pipeline_in.name,
        operator_id=pipeline_in.operator_id,
        product=pipeline_in.product,
        length=pipeline_in.length,
        diameter=pipeline_in.diameter,
        status=pipeline_in.status,
        commission_year=pipeline_in.commission_year,
        source=pipeline_in.source,
        destination=pipeline_in.destination,
        states=pipeline_in.states,
        description=pipeline_in.description,
        reference=pipeline_in.reference,
        photo=pipeline_in.photo,
        geometry=pipeline_in.geometry
    )
    db.add(pipeline)
    db.commit()
    db.refresh(pipeline)
    return pipeline

@router.put("/{pipeline_id}", response_model=PipelineResponse)
def update_pipeline(
    pipeline_id: str,
    pipeline_in: PipelineCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(RoleChecker(["admin", "editor"]))
):
    pipeline = db.query(Pipeline).filter(Pipeline.id == pipeline_id).first()
    if not pipeline:
        raise HTTPException(status_code=404, detail="Pipeline not found")
    
    pipeline.name = pipeline_in.name
    pipeline.operator_id = pipeline_in.operator_id
    pipeline.product = pipeline_in.product
    pipeline.length = pipeline_in.length
    pipeline.diameter = pipeline_in.diameter
    pipeline.status = pipeline_in.status
    pipeline.commission_year = pipeline_in.commission_year
    pipeline.source = pipeline_in.source
    pipeline.destination = pipeline_in.destination
    pipeline.states = pipeline_in.states
    pipeline.description = pipeline_in.description
    pipeline.reference = pipeline_in.reference
    pipeline.photo = pipeline_in.photo
    pipeline.geometry = pipeline_in.geometry
    
    db.commit()
    db.refresh(pipeline)
    return pipeline

@router.delete("/{pipeline_id}")
def delete_pipeline(
    pipeline_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(RoleChecker(["admin"]))
):
    pipeline = db.query(Pipeline).filter(Pipeline.id == pipeline_id).first()
    if not pipeline:
        raise HTTPException(status_code=404, detail="Pipeline not found")
    db.delete(pipeline)
    db.commit()
    return {"message": f"Pipeline {pipeline_id} deleted successfully"}
