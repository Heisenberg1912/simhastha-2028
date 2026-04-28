# Computer Vision Pipeline — Simhastha 2028

The CV pipeline is the safety nervous system of the platform. It runs at the edge (NVIDIA Jetson devices co-located with each CCTV camera) and feeds inference results into Kafka for downstream consumption by the Crowd Service, Lost & Found Service, and Alert Service.

## Modules

### 1. `crowd_counter.py` — YOLOv8 Person Detection
Detects every person in each frame, calculates density (people per sq meter), publishes density events.

### 2. `crowd_flow.py` — Optical Flow Stampede Risk
Tracks crowd movement direction and velocity. Flags counter-flow (panic indicator) and sudden density spikes (crush forming).

### 3. `face_indexer.py` — FaceNet CCTV Indexing
Detects faces in CCTV frames, generates 512-dim embeddings, indexes into Elasticsearch with camera location and timestamp. Powers Lost & Found search.

### 4. `smoke_detector.py` — Fire & Smoke Detection
Visual smoke detection model running on tent city cameras. Triggers fire alert before physical smoke detectors.

### 5. `drowning_detector.py` — Riverbank Drowning Watch
Monitors heads above water surface. Auto-alerts NDRF when a head disappears for more than 8 seconds.

### 6. `anomaly_detector.py` — Falls, Fights, Abandoned Bags
General anomaly detection model. Flags people lying on ground, fighting, or unattended bags.

## Hardware

- **Edge device**: NVIDIA Jetson Orin Nano (per camera) or Hailo-8 (cheaper)
- **Cameras**: 4MP IP cameras, RTSP feed
- **Thermal cameras**: 5–6 units at medical camp entries
- **Drone**: DJI Matrice for areas without fixed coverage

## Running Locally

```bash
pip install -r requirements.txt
python -m src.crowd_counter --rtsp rtsp://camera.local/stream --camera-id CAM_RAM_01
```

## Production Deployment

```bash
# Deploy to all edge devices via Ansible
ansible-playbook -i inventory deploy_edge.yml

# Inference results stream to Kafka topic 'cv.detections'
# Monitor pipeline health via Grafana dashboard at /cv-health
```

## Privacy

- Face data deleted automatically after 48 hours
- Embeddings stored, not raw images (irreversible)
- Lost & Found search requires explicit user consent (WhatsApp opt-in)
- All camera feeds restricted to authorized control room operators
