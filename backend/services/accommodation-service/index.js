/**
 * Accommodation Service — Simhastha 2028
 * Tent city, dharamshala, hotel booking with live availability
 */

const express = require('express');
const app = express();
app.use(express.json());

const PORT = process.env.PORT || 8008;

const ACCOMMODATIONS = [
  { id: 'tent_a1', type: 'tent', name: 'Tent City Sector 4', name_hindi: 'टेंट सिटी सेक्टर 4',
    capacity: 5000, available: 1200, price_per_night: 500, lat: 23.1830, lng: 75.7700 },
  { id: 'dharm_b1', type: 'dharamshala', name: 'Akhada Dharamshala', name_hindi: 'अखाड़ा धर्मशाला',
    capacity: 800, available: 60, price_per_night: 200, lat: 23.1810, lng: 75.7720 },
  { id: 'hotel_c1', type: 'hotel', name: 'Madhav Heritage Hotel', name_hindi: 'माधव हेरिटेज होटल',
    capacity: 100, available: 8, price_per_night: 3500, lat: 23.1880, lng: 75.7780 },
];

app.get('/health', (_, res) => res.json({ status: 'ok', service: 'accommodation' }));

app.get('/listings', (req, res) => {
  const { type, max_price } = req.query;
  let filtered = ACCOMMODATIONS;
  if (type) filtered = filtered.filter(a => a.type === type);
  if (max_price) filtered = filtered.filter(a => a.price_per_night <= +max_price);
  res.json({ listings: filtered });
});

app.post('/bookings', (req, res) => {
  const { listing_id, user_id, nights, check_in } = req.body;
  const listing = ACCOMMODATIONS.find(a => a.id === listing_id);
  if (!listing) return res.status(404).json({ error: 'Listing not found' });
  if (listing.available <= 0) return res.status(409).json({ error: 'Sold out' });

  listing.available -= 1;
  const booking = {
    booking_id: `bk_${Date.now()}`,
    listing_id, user_id, nights, check_in,
    total_price: listing.price_per_night * nights,
    status: 'confirmed',
  };
  res.json(booking);
});

app.listen(PORT, () => console.log(`Accommodation Service on port ${PORT}`));
