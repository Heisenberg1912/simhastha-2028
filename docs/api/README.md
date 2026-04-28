# API Reference

All endpoints are prefixed with `/api/` and routed through the API Gateway at `http://localhost:8000` (dev) or `https://api.simhastha2028.in` (prod).

## Authentication

Most endpoints accept anonymous requests. User-specific actions (bookings, lost reports) require a JWT in the `Authorization: Bearer <token>` header.

To obtain a token:
```
POST /api/auth/login
{ "phone": "+919876543210" }     →  Sends OTP

POST /api/auth/verify
{ "phone": "+919876543210", "otp": "123456" }   →  Returns JWT
```

---

## Crowd Service

### `GET /api/crowd/ghats`
Returns live status of all ghats.

**Response:**
```json
[
  {
    "ghat_id": "ram_ghat",
    "name": "Ram Ghat",
    "name_hindi": "राम घाट",
    "person_count": 42000,
    "capacity": 50000,
    "density": 5.25,
    "status": "high",
    "updated_at": "2028-04-09T08:30:00Z"
  }
]
```

### `GET /api/crowd/ghats/{ghat_id}`
Detail view of a single ghat including historical density.

### `POST /api/crowd/readings`
**Internal** — used by IoT gateway and CV inference workers.

---

## Alert Service

### `GET /api/alerts/active`
Returns the last 50 active alerts.

### WebSocket: `wss://api.simhastha2028.in`
Subscribe to live alerts in a geographic area:
```js
socket.emit('subscribe_geo', { lat: 23.18, lng: 75.77, radius_km: 1 });
socket.on('alert', (alert) => { /* render */ });
```

---

## Navigation Service

### `POST /api/route`
Crowd-aware route from current location to destination.

**Request:**
```json
{
  "from": { "lat": 23.1820, "lng": 75.7700 },
  "to":   { "lat": 23.1841, "lng": 75.7691 },
  "avoid_ghats": ["ram_ghat"]
}
```

**Response:**
```json
{
  "distance_km": 0.42,
  "duration_minutes": 6,
  "path": [ {"lat": 23.1820, "lng": 75.7700}, ... ],
  "warnings": ["Long walking distance — carry water"]
}
```

---

## Medical Service

### `GET /api/medical/camps`
List all medical camps.

### `GET /api/medical/camps/nearest?lat={lat}&lng={lng}`
Returns nearest open camp with distance.

### `POST /api/medical/sos` ⚠️ *Rate limited: 10/min*
Trigger emergency response.

**Request:**
```json
{
  "user_id": "uuid",
  "lat": 23.1820,
  "lng": 75.7700,
  "type": "medical",
  "description": "Person fainted"
}
```

**Response:**
```json
{
  "incident_id": "inc_1712625600",
  "nearest_camp": "camp_7b",
  "eta_minutes": 4,
  "status": "dispatched"
}
```

### `GET /api/medical/hospitals/beds`
Live hospital bed availability.

---

## Lost & Found Service

### `POST /api/lost/search`
Upload a photo to search across CCTV face index.

**Request:** `multipart/form-data` with `file` field

**Response:**
```json
{
  "matches": [
    {
      "camera_id": "CAM_RAM_GHAT_03",
      "location_name": "Ram Ghat — North Entrance",
      "lat": 23.1825,
      "lng": 75.7682,
      "timestamp": "2028-04-09T08:25:00Z",
      "confidence": 0.87
    }
  ],
  "match_count": 1
}
```

### `POST /api/lost/report`
File a formal lost person report.

---

## Transport Service

### `GET /api/transport/shuttles`
Returns all live shuttles with current location and ETA.

---

## Accommodation Service

### `GET /api/stay/listings?type=tent&max_price=1000`
Filtered list of accommodations.

### `POST /api/stay/bookings`
Create a booking.

**Request:**
```json
{
  "listing_id": "tent_a1",
  "user_id": "uuid",
  "nights": 3,
  "check_in": "2028-04-08"
}
```

---

## Notification Service

### `POST /api/notify` *(Internal use)*
Multi-channel notification dispatch.

**Request:**
```json
{
  "channels": ["whatsapp", "sms"],
  "recipients": ["+919876543210"],
  "message": "Alert text",
  "priority": "high"
}
```

---

## Error Responses

All errors follow this structure:
```json
{
  "error": "human-readable message",
  "code": "ERROR_CODE",
  "details": {}
}
```

Common codes:
- `400` — Bad request (missing/invalid params)
- `401` — Unauthorized (JWT missing/expired)
- `404` — Resource not found
- `409` — Conflict (e.g. accommodation sold out)
- `429` — Rate limit exceeded
- `500` — Internal server error
- `503` — Upstream service unavailable
