"""
crowd_counter.py — YOLOv8 person detection + density calculation
─────────────────────────────────────────────────────────────────
Runs on edge device (NVIDIA Jetson). Reads RTSP stream from CCTV,
detects every person, calculates density, publishes events to Kafka.

Production usage:
    python -m src.crowd_counter \
        --rtsp rtsp://camera.local/stream \
        --camera-id CAM_RAM_GHAT_03 \
        --ghat-id ram_ghat \
        --area-sqm 250 \
        --kafka-broker kafka:9092
"""

import argparse
import json
import logging
import time
from datetime import datetime

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
log = logging.getLogger("crowd-counter")

# ─── PRODUCTION IMPORTS (uncomment when deploying) ───
# from ultralytics import YOLO
# import cv2
# from kafka import KafkaProducer

class CrowdCounter:
    def __init__(self, rtsp_url, camera_id, ghat_id, area_sqm, kafka_broker):
        self.rtsp_url   = rtsp_url
        self.camera_id  = camera_id
        self.ghat_id    = ghat_id
        self.area_sqm   = area_sqm
        self.fps_target = 2  # 2 frames/sec is enough for crowd counting

        # Production:
        # self.model    = YOLO("yolov8n.pt")  # nano model for edge devices
        # self.cap      = cv2.VideoCapture(rtsp_url)
        # self.producer = KafkaProducer(
        #     bootstrap_servers=[kafka_broker],
        #     value_serializer=lambda v: json.dumps(v).encode(),
        # )
        log.info(f"Initialized for {camera_id} → {ghat_id} ({area_sqm} sqm)")

    def detect_persons(self, frame):
        """Returns list of bounding boxes for class 'person' (COCO class 0)"""
        # Production:
        # results = self.model(frame, classes=[0], conf=0.4)
        # return results[0].boxes.xyxy.cpu().numpy()
        return []  # mock

    def run(self):
        log.info(f"Starting detection loop for {self.camera_id}")
        last_publish = 0

        while True:
            # ret, frame = self.cap.read()
            # if not ret:
            #     log.error("Lost RTSP feed, retrying...")
            #     time.sleep(2)
            #     continue

            # boxes = self.detect_persons(frame)
            # person_count = len(boxes)
            person_count = 0  # mock

            now = time.time()
            if now - last_publish >= 1.0 / self.fps_target:
                self.publish(person_count)
                last_publish = now

            time.sleep(0.05)

    def publish(self, person_count):
        density = person_count / self.area_sqm
        event = {
            "ghat_id":      self.ghat_id,
            "camera_id":    self.camera_id,
            "person_count": person_count,
            "area_sqm":     self.area_sqm,
            "density":      round(density, 2),
            "source":       "cctv",
            "timestamp":    datetime.utcnow().isoformat(),
        }

        # Production:
        # self.producer.send("cv.detections", event)
        log.info(f"density={density:.2f}/sqm count={person_count}")

if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("--rtsp",         required=True)
    p.add_argument("--camera-id",    required=True)
    p.add_argument("--ghat-id",      required=True)
    p.add_argument("--area-sqm",     type=float, required=True)
    p.add_argument("--kafka-broker", default="localhost:9092")
    args = p.parse_args()

    CrowdCounter(args.rtsp, args.camera_id, args.ghat_id, args.area_sqm, args.kafka_broker).run()
