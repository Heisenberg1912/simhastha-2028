# Simhastha 2028 — Digital Pilgrim Platform

A comprehensive technology platform for the Simhastha Kumbh Mela 2028 in Ujjain, Madhya Pradesh, designed to serve **14 crore pilgrims** across the 2-month event (27 March – 27 May 2028).

The platform addresses the major historical pain points of the Kumbh Mela: overcrowding, stampede risk, public health crises, lost persons, navigation chaos, transport confusion, and emergency response delays.

---

## What This Platform Does

The platform combines a mobile-first web app, WhatsApp bot, computer vision pipeline, and a real-time backend to deliver:

- **Live crowd monitoring** at every ghat using IoT sensors and CCTV-based AI
- **Crowd-aware navigation** that routes pilgrims away from dangerous density
- **One-tap emergency SOS** with location sharing to police, medical, and family
- **AI-powered lost & found** using FaceNet face matching against CCTV feeds
- **WhatsApp-first interface** so pilgrims can use the platform without installing any app
- **Stampede prediction** through computer vision crowd flow analysis
- **Bilingual UI** (Hindi + English) with icon-first design for low-literacy users

---

## Project Structure

```
simhastha-2028/
├── frontend/              Web app (React PWA) for pilgrims
├── backend/               Microservices (Python, Node.js, Go)
│   ├── api-gateway/       Kong/NGINX routing layer
│   └── services/          7 core microservices
├── computer-vision/       YOLOv8 + FaceNet pipeline for CCTV
├── whatsapp-bot/          WhatsApp Business API integration
├── admin-dashboard/       Control room dashboard for authorities
├── infrastructure/        Kubernetes, Docker, Terraform configs
├── database/              Schema migrations and seed data
├── docs/                  Architecture, API, and deployment docs
├── scripts/               Setup, deployment, and utility scripts
└── tests/                 Integration and load tests
```

---

## Quick Start

### Prerequisites

- Docker & Docker Compose
- Node.js 20+
- Python 3.11+
- Go 1.22+
- kubectl (for production deployment)

### Local Development

```bash
# 1. Clone and setup
git clone <your-repo>
cd simhastha-2028
./scripts/setup.sh

# 2. Start all services with Docker Compose
docker-compose up -d

# 3. Run database migrations
./scripts/migrate.sh

# 4. Seed test data
./scripts/seed.sh

# 5. Open the app
# Frontend:        http://localhost:3000
# Admin dashboard: http://localhost:3001
# API Gateway:     http://localhost:8000
```

---

## Tech Stack

**Frontend**
- React 18 + Vite, TypeScript, Tailwind CSS
- Socket.io client for live updates
- PWA with offline support

**Backend Microservices**
- Python (FastAPI) — Crowd Service, Lost & Found
- Node.js (Express) — Alert, Medical, Notification, Accommodation
- Go — Navigation, Transport (high-throughput services)

**Real-time Layer**
- Apache Kafka (120 partitions) — central event bus
- Apache Flink — stream processing
- Socket.io — WebSocket push to clients
- Redis Pub/Sub — internal service messaging

**Data Layer**
- PostgreSQL 15 (8 read replicas) — transactional data, TimescaleDB for IoT
- Redis 7 (12-node cluster) — sessions, geo queries, cache
- MongoDB — event logs, IoT raw data
- Elasticsearch — full-text search, face embeddings
- Amazon S3 — media storage

**AI / ML**
- YOLOv8 — person detection, crowd counting
- DeepSORT — multi-object tracking
- FaceNet / InsightFace — face recognition for lost & found
- TensorFlow — crowd surge forecasting
- OpenCV — optical flow, smoke detection
- Anthropic Claude API — WhatsApp NLU

**Infrastructure**
- Kubernetes (AWS EKS, Mumbai region)
- Docker for containerization
- GitHub Actions for CI/CD
- Prometheus + Grafana monitoring
- ELK Stack for logs
- AWS WAF + Shield for DDoS protection

---

## Scale & Reliability

Designed to handle the actual peak load of Kumbh Mela 2028:

| Metric | Target |
|---|---|
| Concurrent users | 2.5 crore (25M) |
| API requests | 500K req/s |
| WhatsApp messages | 1 lakh/min |
| IoT sensor reads | 10K/s |
| CCTV streams processed | 500 |
| Database queries | 200K/s |
| Uptime SLA | 99.99% |
| SOS response time | < 500ms |
| Crowd alert latency | < 2s |

---

## Documentation

- [Architecture Overview](docs/architecture/README.md)
- [API Reference](docs/api/README.md)
- [Deployment Guide](docs/deployment/README.md)
- [Computer Vision Pipeline](computer-vision/README.md)
- [WhatsApp Bot Setup](whatsapp-bot/README.md)

---

## Cost Estimate (2-month event)

| Component | Estimated Cost |
|---|---|
| Compute (EKS) | ₹90 lakh |
| Databases | ₹24 lakh |
| Kafka (MSK) | ₹16 lakh |
| CDN (CloudFront) | ₹10 lakh |
| WhatsApp Business API | ₹30 lakh |
| **Total (2 months)** | **~₹1.7 Cr** |

---

## Team Structure (Recommended)

- 1 Tech Lead / Architect
- 3 Backend Engineers (1 per language stack)
- 2 Frontend Engineers
- 1 ML / Computer Vision Engineer
- 1 DevOps / SRE
- 1 Mobile / WhatsApp Bot Engineer
- 1 QA Engineer

---

## License

This project is intended as a public-good platform for Simhastha 2028. Licensing terms to be defined in coordination with the MP Government and Ujjain Mela Authority.

---

## Contact

Built for the pilgrims of Simhastha 2028. May the platform serve them well.
