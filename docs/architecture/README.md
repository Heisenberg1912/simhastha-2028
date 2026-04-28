# Architecture Overview

## System at a Glance

```
┌─────────────────────────────────────────────────────────────────┐
│                          PILGRIMS (14 Cr)                        │
│   Web App   │   WhatsApp   │   SMS   │   Admin (Authorities)   │
└──────┬──────────────┬───────────┬──────────────┬────────────────┘
       │              │           │              │
       ▼              ▼           ▼              ▼
┌─────────────────────────────────────────────────────────────────┐
│              API GATEWAY (Kong/NGINX, JWT, rate-limit)           │
└──────────────────────────────┬──────────────────────────────────┘
                               │
       ┌───────────────────────┼────────────────────────┐
       ▼                       ▼                        ▼
┌──────────────┐      ┌──────────────┐       ┌──────────────┐
│  Microservices  │←──→│  Kafka Bus   │←──→  │  AI Engine   │
│  (7 services)   │    │  (120 part.) │       │  (CV + ML)   │
└──────┬───────┘      └──────┬───────┘       └──────┬───────┘
       │                     │                       │
       ▼                     ▼                       ▼
┌─────────────────────────────────────────────────────────────────┐
│   PostgreSQL  │  Redis  │  MongoDB  │  Elasticsearch  │  S3     │
└─────────────────────────────────────────────────────────────────┘
                               │
                               ▼
       IoT sensors  ←  500 CCTV streams  →  Drones
```

## Layer Breakdown

### Layer 1 — Clients
- **Web App** (React PWA) — pilgrim-facing, installable, works offline
- **WhatsApp Bot** — keyword + NLU access without app install
- **Admin Dashboard** — control room view for authorities
- **IoT Sensors** — gate counters, occupancy sensors at each ghat
- **CCTV Network** — 500+ RTSP streams processed by edge AI

### Layer 2 — Gateway
- API Gateway routes traffic, validates JWT, rate-limits per IP/user
- Auth Service issues OTP-based phone login
- Load balancer distributes across regions

### Layer 3 — Microservices
| Service | Language | Purpose |
|---|---|---|
| Crowd | Python/FastAPI | IoT + CV aggregation, density classification |
| Alert | Node.js | Distribute alerts (WS + WhatsApp + SMS) |
| Navigation | Go | A* pathfinding avoiding dense zones |
| Medical | Node.js | Nearest camp, SOS dispatch |
| Lost & Found | Python | FaceNet kNN search |
| Transport | Go | Shuttle tracking |
| Notification | Node.js | Multi-channel push |
| Accommodation | Node.js | Booking system |

### Layer 4 — Real-time Infrastructure
- **Apache Kafka** — central event bus (120 partitions, 3 replicas)
- **Apache Flink** — stream processing for crowd analytics
- **Socket.io** — WebSocket push to clients (<2s latency)
- **AI Engine** — YOLOv8 + FaceNet + TensorFlow forecasting

### Layer 5 — Data
- **PostgreSQL 15** — transactional data, PostGIS, TimescaleDB for IoT
- **Redis 7** — sessions, geo queries, cache, pub/sub
- **MongoDB** — event logs, raw IoT data
- **Elasticsearch** — face embeddings, full-text search
- **Amazon S3** — media (lost-person photos, CCTV snapshots)

### Layer 6 — Infrastructure
- **Kubernetes (AWS EKS)** — Mumbai region, 3 AZs
- **Horizontal Pod Autoscaler** — CPU + memory triggered
- **CI/CD** — GitHub Actions
- **Monitoring** — Prometheus + Grafana + ELK + PagerDuty

### Layer 7 — External Services
- WhatsApp Business API (Meta Cloud)
- Twilio (SMS fallback)
- Google Maps (geocoding)
- OpenWeather (heat advisories)
- MP Police API (incident escalation)

## Critical Data Flows

### 1. Crowd Alert Flow
```
IoT sensor / CCTV
  → Crowd Service (density calc)
  → Kafka topic: crowd.alerts
  → Alert Service consumes
  → Fan-out: WebSocket + WhatsApp broadcast (geo-filtered 1 km)
  → Pilgrims see alert within 2 seconds
```

### 2. SOS Emergency Flow
```
User taps SOS in app
  → API Gateway (sosLimiter)
  → Medical Service
  → Haversine: nearest camp
  → Notification Service: WhatsApp + SMS + Police API
  → Ambulance dispatched, ETA returned
  → SLA: <500ms response
```

### 3. Lost Person Flow
```
Relative sends photo via WhatsApp
  → WhatsApp Bot downloads media
  → Lost & Found Service: FaceNet embedding (512-dim)
  → Elasticsearch kNN search across CCTV face index
  → Top match: camera location + timestamp + confidence
  → Volunteer dispatched to location
```

### 4. Navigation Flow
```
User opens Navigate to Triveni Ghat
  → Navigation Service receives GPS + destination
  → Fetches live crowd heatmap from Crowd Service
  → A* pathfinding with density-weighted edges
  → Returns route avoiding dense zones
  → Recalculates every 60 seconds
```

## Scale Targets (Peak Load)

| Metric | Target | Strategy |
|---|---|---|
| Concurrent users | 2.5 Cr | K8s HPA (20-100 pods) |
| API requests | 500K/s | Gateway + Redis cache |
| WhatsApp msgs | 1L/min | WABA broadcast lists |
| IoT reads | 10K/s | Kafka partitioning |
| CCTV streams | 500 | Edge processing on Jetson |
| DB queries | 200K/s | 8 read replicas + Redis |
| Uptime SLA | 99.99% | Multi-AZ deployment |
| SOS response | <500ms | Dedicated rate limit, priority queue |

## Security Model

- TLS 1.3 everywhere
- JWT auth with 15-min expiry, refresh tokens in Redis
- AWS WAF + Shield for DDoS
- Face data: 48-hour TTL, embeddings only (no raw faces)
- Phone numbers hashed for analytics
- VPC isolation per service tier
- Secrets in AWS Secrets Manager, never in code
