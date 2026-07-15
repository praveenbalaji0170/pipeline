from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import List, Dict, Any

from backend.app.database import get_db
from backend.app.models import Pipeline, Refinery, Operator, Terminal

router = APIRouter(prefix="/search", tags=["Global Search"])

@router.get("")
def global_search(q: str = Query(..., min_length=1), db: Session = Depends(get_db)):
    search_pattern = f"%{q}%"
    results = []

    # 1. Search Operators
    operators = db.query(Operator).filter(Operator.name.ilike(search_pattern) | Operator.code.ilike(search_pattern)).all()
    for op in operators:
        results.append({
            "id": op.id,
            "name": op.name,
            "type": "Operator",
            "subtitle": f"Code: {op.code}",
            "payload": {"id": op.id, "code": op.code}
        })

    # 2. Search Pipelines
    pipelines = db.query(Pipeline).filter(Pipeline.name.ilike(search_pattern) | Pipeline.product.ilike(search_pattern) | Pipeline.states.ilike(search_pattern)).all()
    for p in pipelines:
        results.append({
            "id": p.id,
            "name": p.name,
            "type": "Pipeline",
            "subtitle": f"{p.product} | {p.length} km",
            "payload": {"id": p.id, "product": p.product}
        })

    # 3. Search Refineries
    refineries = db.query(Refinery).filter(Refinery.name.ilike(search_pattern) | Refinery.location.ilike(search_pattern)).all()
    for r in refineries:
        results.append({
            "id": r.id,
            "name": r.name,
            "type": "Refinery",
            "subtitle": f"Location: {r.location} | Capacity: {r.capacity} MMTPA",
            "payload": {"id": r.id, "location": r.location}
        })

    # 4. Search Terminals
    terminals = db.query(Terminal).filter(Terminal.name.ilike(search_pattern) | Terminal.type.ilike(search_pattern)).all()
    for t in terminals:
        results.append({
            "id": t.id,
            "name": t.name,
            "type": "LNG Terminal" if "LNG" in t.type else "Terminal",
            "subtitle": f"{t.type} | Capacity: {t.capacity} MMTPA" if t.capacity else t.type,
            "payload": {"id": t.id, "type": t.type}
        })

    # Limit total responses for autocomplete speed
    return results[:20]
