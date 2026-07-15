from pydantic import BaseModel, Field
from typing import List, Optional, Any, Dict
from datetime import datetime

# --- Token & User Schemas ---
class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: Optional[str] = None
    role: Optional[str] = None

class UserBase(BaseModel):
    username: str

class UserCreate(UserBase):
    password: str
    role: Optional[str] = "viewer"

class UserResponse(UserBase):
    id: str
    role: str
    created_at: datetime
    class Config:
        from_attributes = True

# --- Operator Schemas ---
class OperatorBase(BaseModel):
    name: str
    code: str
    overview: Optional[str] = None
    website: Optional[str] = None

class OperatorCreate(OperatorBase):
    pass

class OperatorResponse(OperatorBase):
    id: str
    created_at: datetime
    class Config:
        from_attributes = True

# --- Pipeline Schemas ---
class PipelineBase(BaseModel):
    name: str
    operator_id: str
    product: str
    length: float
    diameter: Optional[str] = None
    status: str
    commission_year: Optional[int] = None
    source: Optional[str] = None
    destination: Optional[str] = None
    states: Optional[str] = None
    description: Optional[str] = None
    reference: Optional[str] = None
    photo: Optional[str] = None
    geometry: Dict[str, Any]  # GeoJSON LineString Dict

class PipelineCreate(PipelineBase):
    pass

class PipelineResponse(PipelineBase):
    id: str
    created_at: datetime
    operator: OperatorResponse
    class Config:
        from_attributes = True

# --- Refinery Schemas ---
class RefineryBase(BaseModel):
    name: str
    operator_id: str
    location: str
    capacity: float
    products: Optional[str] = None
    storage_capacity: Optional[float] = None
    nearby_industries: Optional[str] = None
    photos: Optional[List[str]] = None
    timeline: Optional[List[Dict[str, Any]]] = None
    geometry: Dict[str, Any]  # GeoJSON Point Dict

class RefineryCreate(RefineryBase):
    pass

class RefineryResponse(RefineryBase):
    id: str
    created_at: datetime
    operator: OperatorResponse
    class Config:
        from_attributes = True

# --- Terminal Schemas ---
class TerminalBase(BaseModel):
    name: str
    operator_id: str
    type: str
    capacity: Optional[float] = None
    geometry: Dict[str, Any]

class TerminalCreate(TerminalBase):
    pass

class TerminalResponse(TerminalBase):
    id: str
    created_at: datetime
    operator: OperatorResponse
    class Config:
        from_attributes = True

# --- Compressor Station Schemas ---
class CompressorStationBase(BaseModel):
    name: str
    pipeline_id: Optional[str] = None
    operator_id: str
    capacity: Optional[str] = None
    geometry: Dict[str, Any]

class CompressorStationCreate(CompressorStationBase):
    pass

class CompressorStationResponse(CompressorStationBase):
    id: str
    created_at: datetime
    operator: OperatorResponse
    class Config:
        from_attributes = True

# --- City Gate Station Schemas ---
class CityGateStationBase(BaseModel):
    name: str
    operator_id: str
    connected_pipeline_id: Optional[str] = None
    geometry: Dict[str, Any]

class CityGateStationCreate(CityGateStationBase):
    pass

class CityGateStationResponse(CityGateStationBase):
    id: str
    created_at: datetime
    operator: OperatorResponse
    class Config:
        from_attributes = True

# --- Valve Station Schemas ---
class ValveStationBase(BaseModel):
    name: str
    pipeline_id: str
    geometry: Dict[str, Any]

class ValveStationCreate(ValveStationBase):
    pass

class ValveStationResponse(ValveStationBase):
    id: str
    created_at: datetime
    class Config:
        from_attributes = True

# --- Research Paper Schemas ---
class ResearchPaperBase(BaseModel):
    title: str
    category: str
    authors: Optional[str] = None
    publish_year: Optional[int] = None
    tags: Optional[str] = None
    summary: Optional[str] = None

class ResearchPaperCreate(ResearchPaperBase):
    pass

class ResearchPaperResponse(ResearchPaperBase):
    id: str
    pdf_path: Optional[str] = None
    created_at: datetime
    class Config:
        from_attributes = True

# --- System Log Schemas ---
class SystemLogResponse(BaseModel):
    id: str
    action: str
    user: Optional[str] = None
    timestamp: datetime
    details: Optional[str] = None
    class Config:
        from_attributes = True

# --- Nested / Aggregate Responses ---
class OperatorDetailResponse(OperatorResponse):
    pipelines: List[PipelineResponse] = []
    refineries: List[RefineryResponse] = []
    terminals: List[TerminalResponse] = []
    compressor_stations: List[CompressorStationResponse] = []
    city_gate_stations: List[CityGateStationResponse] = []
    class Config:
        from_attributes = True
