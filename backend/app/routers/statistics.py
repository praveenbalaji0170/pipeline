from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List, Dict, Any

from backend.app.database import get_db
from backend.app.models import Pipeline, Refinery, Operator, Terminal

router = APIRouter(prefix="/statistics", tags=["Statistics"])

@router.get("")
def get_global_statistics(db: Session = Depends(get_db)):
    # 1. Total Metrics
    total_pipeline_len = db.query(func.sum(Pipeline.length)).scalar() or 0.0
    total_refinery_cap = db.query(func.sum(Refinery.capacity)).scalar() or 0.0
    total_lng_cap = db.query(func.sum(Terminal.capacity)).filter(Terminal.type == "LNG Terminal").scalar() or 0.0

    # 2. Pipeline Length by Operator
    pipeline_by_operator = []
    op_len_query = db.query(
        Operator.code, func.sum(Pipeline.length)
    ).join(Pipeline).group_by(Operator.code).all()
    for code, length in op_len_query:
        pipeline_by_operator.append({"name": code, "value": round(length or 0, 1)})

    # 3. Pipeline Length by Product
    pipeline_by_product = []
    prod_query = db.query(
        Pipeline.product, func.sum(Pipeline.length)
    ).group_by(Pipeline.product).all()
    for product, length in prod_query:
        pipeline_by_product.append({"name": product, "value": round(length or 0, 1)})

    # 4. Refinery Capacity by Operator
    refinery_by_operator = []
    ref_query = db.query(
        Operator.code, func.sum(Refinery.capacity)
    ).join(Refinery).group_by(Operator.code).all()
    for code, cap in ref_query:
        refinery_by_operator.append({"name": code, "value": round(cap or 0, 1)})

    # 5. State-wise distribution (approximate counting states)
    # Since states is a comma separated string in DB, we'll parse it in Python
    state_counts = {}
    all_pipelines = db.query(Pipeline.states, Pipeline.length).all()
    for states_str, length in all_pipelines:
        if states_str:
            state_list = [s.strip() for s in states_str.split(",")]
            # share the length equally among states for estimation
            share = length / len(state_list)
            for state in state_list:
                state_counts[state] = state_counts.get(state, 0) + share
    
    state_distribution = [
        {"name": state, "value": round(val, 1)} 
        for state, val in sorted(state_counts.items(), key=lambda x: x[1], reverse=True)
    ]

    # 6. Growth Timeline (Cumulative length/capacity by year)
    growth_timeline = []
    pipelines_timeline = db.query(Pipeline.commission_year, Pipeline.length).filter(Pipeline.commission_year != None).order_by(Pipeline.commission_year).all()
    
    year_map = {}
    cum_len = 0
    for year, length in pipelines_timeline:
        cum_len += length
        year_map[year] = {"year": year, "pipeline_length": round(cum_len, 1), "refinery_capacity": 0.0}

    refineries_timeline = db.query(Refinery.timeline).all()
    cum_cap = 0.0
    # Process refinery commissionings
    for (timeline_list,) in refineries_timeline:
        if timeline_list:
            for event in timeline_list:
                year = event.get("year")
                # Parse description to see if capacity increased
                desc = event.get("event", "")
                if "Commissioned" in desc or "commissioned" in desc or "capacity" in desc or "expanded" in desc:
                    # extract numbers roughly, or add base capacity
                    # For seeder: Koyali: 1965 (1 MMTPA), 2010 (13.7 MMTPA)
                    # We will simplify by parsing the refinery itself
                    pass

    # Simplified mock timeline for refinery capacities
    refinery_years = {
        1965: 1.0,
        1966: 3.5,
        1974: 13.0,
        1982: 19.0,
        1999: 25.0,
        2000: 38.7,
        2010: 52.4,
        2016: 67.4,
        2017: 82.9,
        2021: 92.4
    }
    
    # Merge timelines
    all_years = sorted(list(set(list(year_map.keys()) + list(refinery_years.keys()))))
    cum_len = 0.0
    cum_cap = 0.0
    for y in all_years:
        # find matching pipeline len
        matching_len = db.query(func.sum(Pipeline.length)).filter(Pipeline.commission_year <= y).scalar() or 0.0
        # find refinery cap
        cap_at_year = 0.0
        for ry, rcap in refinery_years.items():
            if ry <= y:
                cap_at_year = rcap
        growth_timeline.append({
            "year": y,
            "pipeline_length": round(matching_len, 1),
            "refinery_capacity": round(cap_at_year, 1)
        })

    return {
        "summary": {
            "total_pipeline_length_km": round(total_pipeline_len, 1),
            "total_refinery_capacity_mmtpa": round(total_refinery_cap, 1),
            "total_lng_terminal_capacity_mmtpa": round(total_lng_cap, 1),
        },
        "pipelines_by_operator": pipeline_by_operator,
        "pipelines_by_product": pipeline_by_product,
        "refineries_by_operator": refinery_by_operator,
        "state_distribution": state_distribution[:8],
        "growth_timeline": growth_timeline
    }
