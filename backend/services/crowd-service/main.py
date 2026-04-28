"""
Crowd Service — Simhastha 2028
─────────────────────────────────
Aggregates IoT sensor + CCTV AI inference data per ghat,
calculates real-time density, triggers alerts when thresholds
are crossed, publishes events to Kafka.

Tech: FastAPI + asyncpg + aiokafka + redis-py
"""

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
import os
import asyncio
import logging

logging.basicConfig(level=logging.INFO)
log = logging.getLogger("crowd-service")

app = FastAPI(
    title="Simhastha Crowd Service",
    description="Real-time crowd density monitoring for ghats",
    version="1.0.0",
)

# ─── CONFIG ───
DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://localhost/simhastha")
KAFKA_BROKERS = os.getenv("KAFKA_BROKERS", "localhost:9092")
REDIS_URL     = os.getenv("REDIS_URL", "redis://localhost:6379")

# Density thresholds (people per sq meter)
DENSITY_SAFE     = 2.0
DENSITY_MODERATE = 4.0
DENSITY_CRITICAL = 6.0  # stampede risk threshold

# ─── MODELS ───
class CrowdReading(BaseModel):
    ghat_id: str
    timestamp: datetime
    person_count: int
    area_sqm: float
    source: str  # "iot" or "cctv"
    camera_id: Optional[str] = None

class GhatStatus(BaseModel):
    ghat_id: str
    name: str
    name_hindi: str
    person_count: int
    capacity: int
    density: float
    status: str  # "safe" | "moderate" | "high" | "critical"
    updated_at: datetime

# ─── IN-MEMORY GHAT REGISTRY (production: PostgreSQL) ───
GHATS = {
    "ram_ghat": {
        "name": "Ram Ghat", "name_hindi": "राम घाट",
        "lat": 23.1825, "lng": 75.7682, "capacity": 50000, "area_sqm": 8000
    },
    "triveni_ghat": {
        "name": "Triveni Ghat", "name_hindi": "त्रिवेणी घाट",
        "lat": 23.1841, "lng": 75.7691, "capacity": 30000, "area_sqm": 5500
    },
    "mangalnath_ghat": {
        "name": "Mangalnath Ghat", "name_hindi": "मंगलनाथ घाट",
        "lat": 23.1868, "lng": 75.7615, "capacity": 25000, "area_sqm": 4500
    },
    "datta_akhara_ghat": {
        "name": "Datta Akhara Ghat", "name_hindi": "दत्त अखाड़ा घाट",
        "lat": 23.1812, "lng": 75.7734, "capacity": 20000, "area_sqm": 3800
    },
}

# In-memory store (production: Redis + Postgres)
_ghat_state: dict = {}

# ─── DENSITY → STATUS ───
def classify(density: float) -> str:
    if density >= DENSITY_CRITICAL: return "critical"
    if density >= DENSITY_MODERATE: return "high"
    if density >= DENSITY_SAFE:     return "moderate"
    return "safe"

# ─── ENDPOINTS ───
@app.get("/health")
async def health():
    return {"status": "ok", "service": "crowd-service"}

@app.post("/readings")
async def ingest_reading(reading: CrowdReading):
    """Called by IoT gateway and CV inference workers"""
    if reading.ghat_id not in GHATS:
        raise HTTPException(404, "Unknown ghat")

    ghat = GHATS[reading.ghat_id]
    density = reading.person_count / ghat["area_sqm"]
    status = classify(density)

    _ghat_state[reading.ghat_id] = {
        "person_count": reading.person_count,
        "density": density,
        "status": status,
        "updated_at": reading.timestamp,
    }

    # Trigger alert if status worsens to high or critical
    if status in ("high", "critical"):
        await emit_alert(reading.ghat_id, status, density)

    return {"ghat_id": reading.ghat_id, "status": status, "density": density}

@app.get("/ghats", response_model=List[GhatStatus])
async def list_ghats():
    """Returns live status of all ghats — used by app"""
    out = []
    for gid, meta in GHATS.items():
        state = _ghat_state.get(gid, {
            "person_count": 0, "density": 0.0,
            "status": "safe", "updated_at": datetime.utcnow()
        })
        out.append(GhatStatus(
            ghat_id=gid,
            name=meta["name"], name_hindi=meta["name_hindi"],
            person_count=state["person_count"],
            capacity=meta["capacity"],
            density=round(state["density"], 2),
            status=state["status"],
            updated_at=state["updated_at"],
        ))
    return out

@app.get("/ghats/{ghat_id}")
async def get_ghat(ghat_id: str):
    if ghat_id not in GHATS:
        raise HTTPException(404, "Unknown ghat")
    meta = GHATS[ghat_id]
    state = _ghat_state.get(ghat_id, {})
    return {**meta, "ghat_id": ghat_id, **state}

# ─── ALERT EMISSION (Kafka producer in production) ───
async def emit_alert(ghat_id: str, status: str, density: float):
    """In production, publishes to Kafka topic 'crowd.alerts'"""
    payload = {
        "type": "crowd_alert",
        "ghat_id": ghat_id,
        "status": status,
        "density": density,
        "timestamp": datetime.utcnow().isoformat(),
        "geo_radius_km": 1.0,
    }
    log.warning(f"ALERT: {payload}")
    # await kafka_producer.send("crowd.alerts", payload)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)
