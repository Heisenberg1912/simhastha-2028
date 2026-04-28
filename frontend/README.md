# Frontend — Pilgrim Web App

Mobile-first PWA built with React 18 + Vite + TypeScript. Designed to work on low-end Android phones with intermittent network.

## Pages

- **Home** — Live status, SOS, alerts, quick actions, WhatsApp connect
- **Ghats** — Live status of all ghats with crowd indicators
- **Snan Schedule** — Visual timeline of all sacred bath dates
- **Alerts** — All active alerts with one-tap actions

## Design Principles

1. **Icon-first** — every action has a 38px+ icon, text is secondary
2. **Bilingual** — Hindi (Devanagari) + English on every label
3. **Traffic-light colors** — red/yellow/green status, no reading needed
4. **Large tap targets** — 44px minimum, 60px+ for primary actions
5. **Offline-first** — critical data cached locally
6. **PWA installable** — works without app store

## Development

```bash
npm install
npm run dev
```

The current `public/index.html` is the static prototype. Production version migrates this to React components in `src/`.

## Performance Targets

- First Contentful Paint < 1.5s on 3G
- Lighthouse score 90+ across all categories
- Bundle size < 200KB gzipped (initial load)
- Works on Android 8+ devices with 2GB RAM
