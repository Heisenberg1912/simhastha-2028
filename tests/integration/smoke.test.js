/**
 * End-to-end integration tests.
 * Run after `docker-compose up -d` and `./scripts/seed.sh`.
 */

const axios = require('axios');
const assert = require('assert');

const GW = process.env.API_GATEWAY || 'http://localhost:8000';

async function testCrowdEndpoint() {
  const r = await axios.get(`${GW}/api/crowd/ghats`);
  assert(Array.isArray(r.data), 'expected array of ghats');
  assert(r.data.length > 0, 'expected at least one ghat');
  console.log('  ✅ /api/crowd/ghats returns ghat list');
}

async function testNearestMedical() {
  const r = await axios.get(`${GW}/api/medical/camps/nearest?lat=23.18&lng=75.77`);
  assert(r.data.nearest, 'expected nearest camp');
  assert(typeof r.data.nearest.distance_km === 'number', 'distance_km should be numeric');
  console.log(`  ✅ Nearest medical camp: ${r.data.nearest.name} (${r.data.nearest.distance_km} km)`);
}

async function testRoute() {
  const r = await axios.post(`${GW}/api/route/route`, {
    from: { lat: 23.18, lng: 75.77 },
    to:   { lat: 23.184, lng: 75.769 }
  });
  assert(r.data.distance_km > 0, 'expected positive distance');
  console.log(`  ✅ Route computed: ${r.data.distance_km} km, ${r.data.duration_minutes} min`);
}

async function testShuttles() {
  const r = await axios.get(`${GW}/api/transport/shuttles`);
  assert(Array.isArray(r.data.shuttles), 'expected shuttles array');
  console.log(`  ✅ ${r.data.shuttles.length} shuttles tracked`);
}

async function testAccommodation() {
  const r = await axios.get(`${GW}/api/stay/listings`);
  assert(Array.isArray(r.data.listings), 'expected listings array');
  console.log(`  ✅ ${r.data.listings.length} accommodations available`);
}

(async () => {
  console.log('🧪 Running integration tests...\n');
  const tests = [testCrowdEndpoint, testNearestMedical, testRoute, testShuttles, testAccommodation];
  let passed = 0, failed = 0;

  for (const t of tests) {
    try {
      await t();
      passed++;
    } catch (err) {
      console.error(`  ❌ ${t.name}: ${err.message}`);
      failed++;
    }
  }

  console.log(`\n${'═'.repeat(40)}`);
  console.log(`Results: ${passed} passed, ${failed} failed`);
  process.exit(failed > 0 ? 1 : 0);
})();
