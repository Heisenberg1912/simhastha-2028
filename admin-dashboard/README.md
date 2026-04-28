# Admin Dashboard — Control Room

Real-time monitoring dashboard for Simhastha 2028 authorities (police, NDRF, medical command, mela administration).

## Features

- **Live ghat map** with crowd heatmap overlay (Leaflet)
- **Incident feed** showing all active SOS, medical, lost-person reports
- **CCTV grid** showing live camera feeds with AI overlays
- **Crowd analytics** — historical density per ghat (Recharts)
- **Resource allocation** — medical camp capacity, shuttle positions
- **Alert broadcaster** — manually push alerts to specific zones
- **Stampede risk dashboard** — predictive analytics from CV pipeline

## Access Control

- Role-based access: `super_admin`, `medical_command`, `police_command`, `volunteer_lead`
- All actions audit-logged
- Multi-factor authentication required
- IP whitelist enforced at gateway

## Setup

```bash
npm install
npm run dev
```

Runs on `http://localhost:3001` in development.

## Production

Deployed via Kubernetes alongside the rest of the stack. Accessible only via VPN to authorized personnel.
