from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Dict, Any
from datetime import datetime

from backend.app.database import get_db, engine
from backend.app.models import User, SystemLog, Pipeline, Refinery, Operator, Terminal, CompressorStation, CityGateStation, ValveStation
from backend.app.schemas import UserResponse, SystemLogResponse
from backend.app.auth import RoleChecker, get_current_user

router = APIRouter(prefix="/admin", tags=["Admin Control Panel"])

# Helper to log actions
def log_action(db: Session, action: str, user: str, details: str):
    log = SystemLog(action=action, user=user, details=details)
    db.add(log)
    db.commit()

@router.get("/users", response_model=List[UserResponse])
def get_users(
    db: Session = Depends(get_db),
    current_user: User = Depends(RoleChecker(["admin"]))
):
    return db.query(User).all()

@router.put("/users/{user_id}/role", response_model=UserResponse)
def update_user_role(
    user_id: str,
    role: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(RoleChecker(["admin"]))
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    if user.username == current_user.username:
        raise HTTPException(status_code=400, detail="Cannot change your own role")
        
    old_role = user.role
    user.role = role
    db.commit()
    
    log_action(db, "UPDATE_USER_ROLE", current_user.username, f"Changed role of {user.username} from {old_role} to {role}")
    return user

@router.delete("/users/{user_id}")
def delete_user(
    user_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(RoleChecker(["admin"]))
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    if user.username == current_user.username:
        raise HTTPException(status_code=400, detail="Cannot delete yourself")
        
    db.delete(user)
    db.commit()
    log_action(db, "DELETE_USER", current_user.username, f"Deleted user {user.username}")
    return {"message": "User deleted"}

@router.get("/logs", response_model=List[SystemLogResponse])
def get_logs(
    db: Session = Depends(get_db),
    current_user: User = Depends(RoleChecker(["admin"]))
):
    return db.query(SystemLog).order_by(SystemLog.timestamp.desc()).limit(100).all()

# --- Export/Import Database ---
@router.get("/export")
def export_database(
    db: Session = Depends(get_db),
    current_user: User = Depends(RoleChecker(["admin"]))
):
    # Retrieve all tables
    operators = db.query(Operator).all()
    pipelines = db.query(Pipeline).all()
    refineries = db.query(Refinery).all()
    terminals = db.query(Terminal).all()

    log_action(db, "EXPORT_DATABASE", current_user.username, "Exported entire database")

    return {
        "exported_at": datetime.utcnow().isoformat(),
        "operators": [{
            "name": o.name, "code": o.code, "overview": o.overview, "website": o.website
        } for o in operators],
        "pipelines": [{
            "name": p.name, "operator_code": p.operator.code, "product": p.product,
            "length": p.length, "diameter": p.diameter, "status": p.status,
            "commission_year": p.commission_year, "source": p.source,
            "destination": p.destination, "states": p.states, "description": p.description,
            "reference": p.reference, "photo": p.photo, "geometry": p.geometry
        } for p in pipelines],
        "refineries": [{
            "name": r.name, "operator_code": r.operator.code, "location": r.location,
            "capacity": r.capacity, "products": r.products, "storage_capacity": r.storage_capacity,
            "nearby_industries": r.nearby_industries, "photos": r.photos, "timeline": r.timeline,
            "geometry": r.geometry
        } for r in refineries],
        "terminals": [{
            "name": t.name, "operator_code": t.operator.code, "type": t.type,
            "capacity": t.capacity, "geometry": t.geometry
        } for t in terminals]
    }

@router.post("/import")
def import_database(
    data: Dict[str, Any],
    db: Session = Depends(get_db),
    current_user: User = Depends(RoleChecker(["admin"]))
):
    try:
        # 1. Clear existing GIS data
        db.query(ValveStation).delete()
        db.query(CityGateStation).delete()
        db.query(CompressorStation).delete()
        db.query(Terminal).delete()
        db.query(Refinery).delete()
        db.query(Pipeline).delete()
        db.query(Operator).delete()
        db.commit()

        # Helper map for operator code -> operator object
        op_map = {}

        # 2. Load Operators
        for op in data.get("operators", []):
            o = Operator(
                name=op["name"], code=op["code"],
                overview=op.get("overview"), website=op.get("website")
            )
            db.add(o)
            db.commit()
            op_map[o.code] = o

        # 3. Load Pipelines
        for p in data.get("pipelines", []):
            op = op_map.get(p["operator_code"])
            if not op:
                continue
            pipe = Pipeline(
                name=p["name"], operator_id=op.id, product=p["product"],
                length=p["length"], diameter=p.get("diameter"), status=p["status"],
                commission_year=p.get("commission_year"), source=p.get("source"),
                destination=p.get("destination"), states=p.get("states"),
                description=p.get("description"), reference=p.get("reference"),
                photo=p.get("photo"), geometry=p["geometry"]
            )
            db.add(pipe)

        # 4. Load Refineries
        for r in data.get("refineries", []):
            op = op_map.get(r["operator_code"])
            if not op:
                continue
            ref = Refinery(
                name=r["name"], operator_id=op.id, location=r["location"],
                capacity=r["capacity"], products=r.get("products"),
                storage_capacity=r.get("storage_capacity"),
                nearby_industries=r.get("nearby_industries"),
                photos=r.get("photos"), timeline=r.get("timeline"),
                geometry=r["geometry"]
            )
            db.add(ref)

        # 5. Load Terminals
        for t in data.get("terminals", []):
            op = op_map.get(t["operator_code"])
            if not op:
                continue
            term = Terminal(
                name=t["name"], operator_id=op.id, type=t["type"],
                capacity=t.get("capacity"), geometry=t["geometry"]
            )
            db.add(term)

        db.commit()
        log_action(db, "IMPORT_DATABASE", current_user.username, "Imported database content from backup")
        return {"status": "success", "message": "Database imported successfully"}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=f"Import failed: {str(e)}")
