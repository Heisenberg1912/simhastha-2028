# Project Structure

```
simhastha-2028/
│
├── README.md                          ← Start here
├── LICENSE                            ← MIT License
├── .env.example                       ← Environment template
├── .gitignore
├── docker-compose.yml                 ← Local dev orchestration
│
├── frontend/                          ← Pilgrim Web App (React PWA)
│   ├── public/index.html              ← Light theme UI prototype
│   ├── package.json
│   ├── Dockerfile
│   └── README.md
│
├── admin-dashboard/                   ← Control room dashboard
│   ├── src/index.html
│   ├── package.json
│   ├── Dockerfile
│   └── README.md
│
├── backend/
│   ├── api-gateway/                   ← Kong/NGINX-style routing
│   │   ├── index.js
│   │   ├── package.json
│   │   └── Dockerfile
│   │
│   ├── shared/                        ← Shared utilities (placeholder)
│   │
│   └── services/
│       ├── crowd-service/             ← Python FastAPI
│       │   ├── main.py
│       │   ├── requirements.txt
│       │   └── Dockerfile
│       │
│       ├── alert-service/             ← Node + Kafka + Socket.io
│       │   ├── index.js
│       │   ├── package.json
│       │   └── Dockerfile
│       │
│       ├── navigation-service/        ← Go + A* routing
│       │   ├── main.go
│       │   ├── go.mod
│       │   └── Dockerfile
│       │
│       ├── medical-service/           ← Node + Haversine + SOS
│       │   ├── index.js
│       │   ├── package.json
│       │   └── Dockerfile
│       │
│       ├── lost-found-service/        ← Python + FaceNet
│       │   ├── main.py
│       │   ├── requirements.txt
│       │   └── Dockerfile
│       │
│       ├── transport-service/         ← Go + shuttle tracking
│       │   ├── main.go
│       │   ├── go.mod
│       │   └── Dockerfile
│       │
│       ├── notification-service/      ← Multi-channel push
│       │   ├── index.js
│       │   ├── package.json
│       │   └── Dockerfile
│       │
│       └── accommodation-service/     ← Booking system
│           ├── index.js
│           ├── package.json
│           └── Dockerfile
│
├── computer-vision/                   ← Edge AI (NVIDIA Jetson)
│   ├── README.md
│   ├── requirements.txt
│   ├── src/
│   │   ├── crowd_counter.py           ← YOLOv8 person detection
│   │   ├── crowd_flow.py              ← Stampede prediction
│   │   └── face_indexer.py            ← FaceNet for Lost & Found
│   ├── configs/
│   │   └── cameras.yaml               ← Per-camera config
│   └── models/                        ← Place .pt / .onnx weights here
│
├── whatsapp-bot/                      ← WhatsApp Business API
│   ├── src/index.js
│   ├── templates/messages.json        ← Pre-approved templates
│   ├── package.json
│   ├── Dockerfile
│   └── README.md
│
├── database/
│   ├── migrations/
│   │   └── 001_initial_schema.sql     ← PostgreSQL + PostGIS + TimescaleDB
│   └── seeds/
│       └── dev_seed.sql               ← Test data (ghats, camps, shuttles)
│
├── infrastructure/
│   ├── kubernetes/
│   │   ├── 00-namespace.yaml          ← Namespace + secrets + configmap
│   │   ├── api-gateway.yaml           ← Gateway + LB + HPA
│   │   ├── crowd-service.yaml         ← Crowd Service + HPA
│   │   └── services.yaml              ← All other services bundled
│   ├── docker/                        ← Docker base configs
│   └── terraform/                     ← AWS provisioning (placeholder)
│
├── docs/
│   ├── architecture/README.md         ← System design + data flows
│   ├── api/README.md                  ← API reference
│   └── deployment/README.md           ← Production deployment guide
│
├── scripts/
│   ├── setup.sh                       ← Initial project setup
│   ├── migrate.sh                     ← Run DB migrations
│   └── seed.sh                        ← Load seed data
│
└── tests/
    ├── integration/
    │   └── smoke.test.js              ← End-to-end API tests
    └── load/
        └── peak.k6.js                 ← k6 load test (50K concurrent)
```

## Total File Count

~70 files across 30+ directories
