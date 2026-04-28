"""
face_indexer.py — FaceNet/InsightFace CCTV indexing
────────────────────────────────────────────────────
For every face detected in a CCTV frame:
  1. Generate 512-dim embedding via InsightFace
  2. Index into Elasticsearch with camera_id, lat, lng, timestamp
  3. TTL of 48 hours (privacy: auto-delete)

This index powers Lost & Found search — when a relative uploads
a photo, we kNN search this index to find recent matches.
"""

import logging
from datetime import datetime, timedelta

log = logging.getLogger("face-indexer")

# ─── PRODUCTION IMPORTS ───
# from insightface.app import FaceAnalysis
# from elasticsearch import Elasticsearch
# import cv2

class FaceIndexer:
    def __init__(self, camera_id, location, es_url):
        self.camera_id = camera_id
        self.location  = location  # {"lat": ..., "lng": ..., "name": ...}
        self.es_url    = es_url

        # Production:
        # self.face_app = FaceAnalysis(providers=["CUDAExecutionProvider", "CPUExecutionProvider"])
        # self.face_app.prepare(ctx_id=0, det_size=(640, 640))
        # self.es = Elasticsearch([es_url])

    def process_frame(self, frame):
        """
        Production:
            faces = self.face_app.get(frame)
            for face in faces:
                if face.det_score < 0.6:
                    continue  # skip low-confidence detections
                self.index_face(face.embedding, face.bbox)
        """
        pass

    def index_face(self, embedding, bbox):
        doc = {
            "camera_id": self.camera_id,
            "location":  self.location,
            "embedding": embedding.tolist() if hasattr(embedding, "tolist") else embedding,
            "bbox":      [float(x) for x in bbox],
            "timestamp": datetime.utcnow().isoformat(),
            "expires_at": (datetime.utcnow() + timedelta(hours=48)).isoformat(),
        }

        # Production:
        # self.es.index(index="face_detections", document=doc)
        log.debug(f"Indexed face from {self.camera_id}")

    def search_by_embedding(self, query_embedding, top_k=5):
        """
        Production: Elasticsearch kNN search
            response = self.es.search(
                index="face_detections",
                knn={
                    "field": "embedding",
                    "query_vector": query_embedding.tolist(),
                    "k": top_k,
                    "num_candidates": 100,
                }
            )
            return response["hits"]["hits"]
        """
        return []
