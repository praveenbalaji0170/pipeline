from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Dict, Any

from backend.app.database import get_db
from backend.app.models import Terminal, CompressorStation, CityGateStation, ValveStation, User
from backend.app.schemas import (
    TerminalResponse, TerminalCreate,
    CompressorStationResponse, CompressorStationCreate,
    CityGateStationResponse, CityGateStationCreate,
    ValveStationResponse, ValveStationCreate
)
from backend.app.auth import RoleChecker, get_current_user

router = APIRouter(prefix="/assets", tags=["Secondary Assets"])

# --- Terminals ---
@router.get("/terminals", response_model=List[TerminalResponse])
def get_terminals(db: Session = Depends(get_db)):
    return db.query(Terminal).all()

@router.post("/terminals", response_model=TerminalResponse, status_code=201)
def create_terminal(
    terminal_in: TerminalCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(RoleChecker(["admin", "editor"]))
):
    terminal = Terminal(
        name=terminal_in.name,
        operator_id=terminal_in.operator_id,
        type=terminal_in.type,
        capacity=terminal_in.capacity,
        geometry=terminal_in.geometry
    )
    db.add(terminal)
    db.commit()
    db.refresh(terminal)
    return terminal

@router.delete("/terminals/{terminal_id}")
def delete_terminal(
    terminal_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(RoleChecker(["admin"]))
):
    terminal = db.query(Terminal).filter(Terminal.id == terminal_id).first()
    if not terminal:
        raise HTTPException(status_code=404, detail="Terminal not found")
    db.delete(terminal)
    db.commit()
    return {"message": "Terminal deleted"}

# --- Compressor Stations ---
@router.get("/compressor-stations", response_model=List[CompressorStationResponse])
def get_compressor_stations(db: Session = Depends(get_db)):
    return db.query(CompressorStation).all()

@router.post("/compressor-stations", response_model=CompressorStationResponse, status_code=201)
def create_compressor_station(
    cs_in: CompressorStationCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(RoleChecker(["admin", "editor"]))
):
    cs = CompressorStation(
        name=cs_in.name,
        pipeline_id=cs_in.pipeline_id,
        operator_id=cs_in.operator_id,
        capacity=cs_in.capacity,
        geometry=cs_in.geometry
    )
    db.add(cs)
    db.commit()
    db.refresh(cs)
    return cs

@router.delete("/compressor-stations/{cs_id}")
def delete_cs(
    cs_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(RoleChecker(["admin"]))
):
    cs = db.query(CompressorStation).filter(CompressorStation.id == cs_id).first()
    if not cs:
        raise HTTPException(status_code=404, detail="Compressor station not found")
    db.delete(cs)
    db.commit()
    return {"message": "Compressor station deleted"}

# --- City Gate Stations ---
@router.get("/city-gate-stations", response_model=List[CityGateStationResponse])
def get_city_gate_stations(db: Session = Depends(get_db)):
    return db.query(CityGateStation).all()

@router.post("/city-gate-stations", response_model=CityGateStationResponse, status_code=201)
def create_cgs(
    cgs_in: CityGateStationCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(RoleChecker(["admin", "editor"]))
):
    cgs = CityGateStation(
        name=cgs_in.name,
        operator_id=cgs_in.operator_id,
        connected_pipeline_id=cgs_in.connected_pipeline_id,
        geometry=cgs_in.geometry
    )
    db.add(cgs)
    db.commit()
    db.refresh(cgs)
    return cgs

@router.delete("/city-gate-stations/{cgs_id}")
def delete_cgs(
    cgs_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(RoleChecker(["admin"]))
):
    cgs = db.query(CityGateStation).filter(CityGateStation.id == cgs_id).first()
    if not cgs:
        raise HTTPException(status_code=404, detail="City Gate Station not found")
    db.delete(cgs)
    db.commit()
    return {"message": "City Gate Station deleted"}

# --- Valve Stations ---
@router.get("/valve-stations", response_model=List[ValveStationResponse])
def get_valve_stations(db: Session = Depends(get_db)):
    return db.query(ValveStation).all()

@router.post("/valve-stations", response_model=ValveStationResponse, status_code=201)
def create_valve_station(
    vs_in: ValveStationCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(RoleChecker(["admin", "editor"]))
):
    vs = ValveStation(
        name=vs_in.name,
        pipeline_id=vs_in.pipeline_id,
        geometry=vs_in.geometry
    )
    db.add(vs)
    db.commit()
    db.refresh(vs)
    return vs

@router.delete("/valve-stations/{vs_id}")
def delete_vs(
    vs_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(RoleChecker(["admin"]))
):
    vs = db.query(ValveStation).filter(ValveStation.id == vs_id).first()
    if not vs:
        raise HTTPException(status_code=404, detail="Valve Station not found")
    db.delete(vs)
    db.commit()
    return {"message": "Valve Station deleted"}
