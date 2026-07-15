import uuid
from datetime import datetime
from sqlalchemy import Column, String, Float, Integer, ForeignKey, DateTime, JSON, Text
from sqlalchemy.orm import relationship
from backend.app.database import Base

def generate_uuid():
    return str(uuid.uuid4())

class User(Base):
    __tablename__ = "users"
    id = Column(String, primary_key=True, default=generate_uuid)
    username = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    role = Column(String, default="viewer")  # admin, editor, viewer
    created_at = Column(DateTime, default=datetime.utcnow)

class Operator(Base):
    __tablename__ = "operators"
    id = Column(String, primary_key=True, default=generate_uuid)
    name = Column(String, unique=True, index=True, nullable=False)
    code = Column(String, unique=True, index=True, nullable=False) # e.g. GAIL, IOCL
    overview = Column(Text, nullable=True)
    website = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    pipelines = relationship("Pipeline", back_populates="operator")
    refineries = relationship("Refinery", back_populates="operator")
    terminals = relationship("Terminal", back_populates="operator")
    compressor_stations = relationship("CompressorStation", back_populates="operator")
    city_gate_stations = relationship("CityGateStation", back_populates="operator")

class Pipeline(Base):
    __tablename__ = "pipelines"
    id = Column(String, primary_key=True, default=generate_uuid)
    name = Column(String, index=True, nullable=False)
    operator_id = Column(String, ForeignKey("operators.id"), nullable=False)
    product = Column(String, nullable=False)  # Natural Gas, Crude Oil, LPG, Petroleum Products
    length = Column(Float, nullable=False)  # in km
    diameter = Column(String, nullable=True)  # in inches, e.g. "18-36"
    status = Column(String, nullable=False)  # Operational, Under Construction, Proposed, Suspended
    commission_year = Column(Integer, nullable=True)
    source = Column(String, nullable=True)
    destination = Column(String, nullable=True)
    states = Column(String, nullable=True)  # Comma separated list of states
    description = Column(Text, nullable=True)
    reference = Column(String, nullable=True)  # Source info
    photo = Column(String, nullable=True)  # URL or base64 path
    geometry = Column(JSON, nullable=False)  # GeoJSON LineString
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    operator = relationship("Operator", back_populates="pipelines")
    compressor_stations = relationship("CompressorStation", back_populates="pipeline")
    valve_stations = relationship("ValveStation", back_populates="pipeline")

class Refinery(Base):
    __tablename__ = "refineries"
    id = Column(String, primary_key=True, default=generate_uuid)
    name = Column(String, index=True, nullable=False)
    operator_id = Column(String, ForeignKey("operators.id"), nullable=False)
    location = Column(String, nullable=False)
    capacity = Column(Float, nullable=False)  # Million Metric Tons Per Annum (MMTPA)
    products = Column(String, nullable=True)  # Comma separated, e.g., "LPG, Diesel, Petrol, ATF"
    storage_capacity = Column(Float, nullable=True)  # in Thousand KL
    nearby_industries = Column(Text, nullable=True)
    photos = Column(JSON, nullable=True)  # List of image URLs
    timeline = Column(JSON, nullable=True)  # List of timeline events e.g. [{"year": 1999, "event": "Commissioned"}]
    geometry = Column(JSON, nullable=False)  # GeoJSON Point
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    operator = relationship("Operator", back_populates="refineries")

class Terminal(Base):
    __tablename__ = "terminals"
    id = Column(String, primary_key=True, default=generate_uuid)
    name = Column(String, index=True, nullable=False)
    operator_id = Column(String, ForeignKey("operators.id"), nullable=False)
    type = Column(String, nullable=False)  # LNG Terminal, LPG Terminal, Storage Terminal, Tank Farm
    capacity = Column(Float, nullable=True)  # LNG in MMTPA, Storage in Thousand KL
    geometry = Column(JSON, nullable=False)  # GeoJSON Point
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    operator = relationship("Operator", back_populates="terminals")

class CompressorStation(Base):
    __tablename__ = "compressor_stations"
    id = Column(String, primary_key=True, default=generate_uuid)
    name = Column(String, index=True, nullable=False)
    pipeline_id = Column(String, ForeignKey("pipelines.id"), nullable=True)
    operator_id = Column(String, ForeignKey("operators.id"), nullable=False)
    capacity = Column(String, nullable=True)  # e.g., "40 MW" or "10 MMSCMD"
    geometry = Column(JSON, nullable=False)  # GeoJSON Point
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    pipeline = relationship("Pipeline", back_populates="compressor_stations")
    operator = relationship("Operator", back_populates="compressor_stations")

class CityGateStation(Base):
    __tablename__ = "city_gate_stations"
    id = Column(String, primary_key=True, default=generate_uuid)
    name = Column(String, index=True, nullable=False)
    operator_id = Column(String, ForeignKey("operators.id"), nullable=False)
    connected_pipeline_id = Column(String, ForeignKey("pipelines.id"), nullable=True)
    geometry = Column(JSON, nullable=False)  # GeoJSON Point
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    operator = relationship("Operator", back_populates="city_gate_stations")

class ValveStation(Base):
    __tablename__ = "valve_stations"
    id = Column(String, primary_key=True, default=generate_uuid)
    name = Column(String, index=True, nullable=False)
    pipeline_id = Column(String, ForeignKey("pipelines.id"), nullable=False)
    geometry = Column(JSON, nullable=False)  # GeoJSON Point
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    pipeline = relationship("Pipeline", back_populates="valve_stations")

class ResearchPaper(Base):
    __tablename__ = "research_papers"
    id = Column(String, primary_key=True, default=generate_uuid)
    title = Column(String, index=True, nullable=False)
    category = Column(String, nullable=False)  # Pipelines, Refineries, Natural Gas, LNG, Crude Oil, Petroleum Products, Standards
    authors = Column(String, nullable=True)
    publish_year = Column(Integer, nullable=True)
    tags = Column(String, nullable=True)  # Comma separated
    pdf_path = Column(String, nullable=True)  # relative path
    summary = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

class SystemLog(Base):
    __tablename__ = "system_logs"
    id = Column(String, primary_key=True, default=generate_uuid)
    action = Column(String, nullable=False)
    user = Column(String, nullable=True)
    timestamp = Column(DateTime, default=datetime.utcnow)
    details = Column(Text, nullable=True)
