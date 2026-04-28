/**
 * Medical Service — Simhastha 2028
 * ─────────────────────────────────
 * - Finds nearest medical camp via Haversine distance
 * - Tracks live capacity at each camp
 * - Handles SOS medical alerts
 * - Coordinates with hospitals for referrals
 */

const express = require('express');
const app = express();
app.use(express.json());

const PORT = process.env.PORT || 8004;

// ─── MEDICAL CAMPS REGISTRY (production: PostgreSQL) ───
const CAMPS = [
  {
    id: 'camp_4',  name: 'Sector 4 Medical Camp',  name_hindi: 'सेक्टर 4 चिकित्सा शिविर',
    lat: 23.1830, lng: 75.7700, capacity: 50, current_load: 12, status: 'open',
    services: ['first_aid', 'ors', 'fever', 'minor_injury'], hours_24x7: true,
  },
  {
    id: 'camp_7b', name: 'Sector 7B Medical Camp', name_hindi: 'सेक्टर 7बी चिकित्सा शिविर',
    lat: 23.1850, lng: 75.7670, capacity: 80, current_load: 45, status: 'open',
    services: ['first_aid', 'ors', 'fever', 'minor_injury', 'cardiac'], hours_24x7: true,
  },
  {
    id: 'camp_12', name: 'Sector 12 Medical Camp', name_hindi: 'सेक्टर 12 चिकित्सा शिविर',
    lat: 23.1815, lng: 75.7750, capacity: 40, current_load: 38, status: 'busy',
    services: ['first_aid', 'ors'], hours_24x7: false,
  },
];

const HOSPITALS = [
  { id: 'h1', name: 'Madhav Nagar Hospital', lat: 23.1900, lng: 75.7800, beds_available: 15 },
  { id: 'h2', name: 'RD Gardi Medical College', lat: 23.1750, lng: 75.7900, beds_available: 28 },
];

// ─── HAVERSINE ───
function haversine(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat/2) ** 2 +
            Math.cos(lat1 * Math.PI/180) * Math.cos(lat2 * Math.PI/180) *
            Math.sin(dLng/2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}

// ─── ENDPOINTS ───
app.get('/health', (_, res) => res.json({ status: 'ok', service: 'medical-service' }));

app.get('/camps', (_, res) => res.json({ camps: CAMPS }));

app.get('/camps/nearest', (req, res) => {
  const { lat, lng } = req.query;
  if (!lat || !lng) return res.status(400).json({ error: 'lat and lng required' });

  const userLat = parseFloat(lat);
  const userLng = parseFloat(lng);

  const ranked = CAMPS
    .filter(c => c.status === 'open')
    .map(c => ({
      ...c,
      distance_km: Math.round(haversine(userLat, userLng, c.lat, c.lng) * 100) / 100,
    }))
    .sort((a, b) => a.distance_km - b.distance_km);

  res.json({ nearest: ranked[0], all: ranked });
});

app.post('/sos', (req, res) => {
  const { user_id, lat, lng, type, description } = req.body;

  // Find nearest camp
  const ranked = CAMPS
    .map(c => ({ ...c, distance_km: haversine(lat, lng, c.lat, c.lng) }))
    .sort((a, b) => a.distance_km - b.distance_km);
  const nearest = ranked[0];

  // Production: trigger ambulance dispatch + Kafka event + WhatsApp alert
  const incident = {
    incident_id: `inc_${Date.now()}`,
    user_id,
    location: { lat, lng },
    nearest_camp: nearest.id,
    eta_minutes: Math.ceil(nearest.distance_km / 0.5), // 30 km/h ambulance speed
    type,
    description,
    status: 'dispatched',
    created_at: new Date().toISOString(),
  };

  console.log('SOS incident:', incident);
  res.json(incident);
});

app.get('/hospitals/beds', (_, res) => {
  const total = HOSPITALS.reduce((s, h) => s + h.beds_available, 0);
  res.json({ hospitals: HOSPITALS, total_beds_available: total });
});

app.listen(PORT, () => console.log(`Medical Service on port ${PORT}`));
