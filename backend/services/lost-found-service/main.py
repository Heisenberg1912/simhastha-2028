"""
Lost & Found Service — Simhastha 2028
─────────────────────────────────────
- User uploads photo via WhatsApp or app
- Generate FaceNet embedding (128-dim vector)
- Search Elasticsearch face index of CCTV detections
- Return last seen camera location + timestamp

Tech: FastAPI + InsightFace + Elasticsearch
"""

from fastapi import FastAPI, UploadFile, File, HTTPException
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
import os
import logging
import hashlib

logging.basicConfig(level=logging.INFO)
log = logging.getLogger("lost-found")

app = FastAPI(title="Lost & Found Service", version="1.0.0")

ES_URL = os.getenv("ES_URL", "http://localhost:9200")
INDEX  = "face_detections"

# ─── MODELS ───
class LostReport(BaseModel):
    reporter_user_id: str
    reporter_phone: str
    person_name: str
    person_age: Optional[int] = None
    last_seen_location: Optional[str] = None
    last_seen_time: Optional[datetime] = None
    contact_message: Optional[str] = None

class FaceMatch(BaseModel):
    camera_id: str
    location_name: str
    lat: float
    lng: float
    timestamp: datetime
    confidence: float

# ─── FACE EMBEDDING ───
def generate_embedding(image_bytes: bytes) -> List[float]:
    """
    Production: load InsightFace model and generate 512-dim embedding.

    Pseudo-code:
        from insightface.app import FaceAnalysis
        app = FaceAnalysis(providers=['CUDAExecutionProvider'])
        app.prepare(ctx_id=0, det_size=(640, 640))
        faces = app.get(np.frombuffer(image_bytes, np.uint8))
        return faces[0].embedding.tolist()
    """
    h = hashlib.sha256(image_bytes).hexdigest()
    return [int(h[i:i+2], 16) / 255.0 for i in range(0, 256, 2)]

# ─── ELASTICSEARCH SEARCH ───
async def search_face_index(embedding: List[float], top_k: int = 5) -> List[FaceMatch]:
    """
    Production: cosine similarity kNN search via Elasticsearch dense_vector.

    Query:
        {
          "knn": {
            "field": "embedding",
            "query_vector": embedding,
            "k": top_k,
            "num_candidates": 100
          }
        }
    """
    log.info(f"Searching face index with {len(embedding)}-dim embedding")
    # Mock response for scaffold
    return [
        FaceMatch(
            camera_id="CAM_RAM_GHAT_03",
            location_name="Ram Ghat — North Entrance",
            lat=23.1825, lng=75.7682,
            timestamp=datetime.utcnow(),
            confidence=0.87,
        )
    ]

# ─── ENDPOINTS ───
@app.get("/health")
async def health():
    return {"status": "ok", "service": "lost-found"}

@app.post("/search")
async def search_lost_person(file: UploadFile = File(...)):
    """User uploads photo, system returns matches from CCTV"""
    if not file.content_type.startswith("image/"):
        raise HTTPException(400, "Image file required")

    image_bytes = await file.read()
    if len(image_bytes) > 5_000_000:
        raise HTTPException(413, "Image too large (max 5MB)")

    embedding = generate_embedding(image_bytes)
    matches = await search_face_index(embedding)

    if not matches:
        return {"matches": [], "message": "No matches found yet. We'll notify you when we find someone."}

    return {"matches": matches, "match_count": len(matches)}

@app.post("/report")
async def file_lost_report(report: LostReport):
    """File a formal lost person report"""
    report_id = f"lost_{int(datetime.utcnow().timestamp())}"
    log.info(f"Lost report filed: {report_id}")
    return {"report_id": report_id, "status": "registered"}

@app.post("/cctv/detection")
async def ingest_cctv_detection(camera_id: str, file: UploadFile = File(...)):
    """Called by CV worker for every face detected in CCTV feed"""
    image_bytes = await file.read()
    embedding = generate_embedding(image_bytes)

    # Production: index into Elasticsearch with timestamp + camera_id
    log.info(f"Indexed face from camera {camera_id}")
    return {"indexed": True, "embedding_dims": len(embedding)}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8005)
