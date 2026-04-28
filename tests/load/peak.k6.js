// k6 load test — simulates peak traffic at Simhastha 2028
// Run with: k6 run tests/load/peak.k6.js

import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '2m',  target: 1000  },   // ramp-up
    { duration: '5m',  target: 10000 },   // sustained load
    { duration: '3m',  target: 50000 },   // peak surge (Amrit Snan moment)
    { duration: '2m',  target: 0     },   // ramp-down
  ],
  thresholds: {
    http_req_duration: ['p(99)<2000'],   // 99% of requests under 2s
    http_req_failed:   ['rate<0.01'],    // <1% failure rate
  },
};

const GW = __ENV.API_GATEWAY || 'http://localhost:8000';

export default function () {
  // Most common: check ghat status
  const r1 = http.get(`${GW}/api/crowd/ghats`);
  check(r1, { 'ghats 200': (r) => r.status === 200 });

  // Find nearest medical camp
  const r2 = http.get(`${GW}/api/medical/camps/nearest?lat=23.18&lng=75.77`);
  check(r2, { 'nearest 200': (r) => r.status === 200 });

  // Compute route
  const r3 = http.post(
    `${GW}/api/route/route`,
    JSON.stringify({
      from: { lat: 23.18, lng: 75.77 },
      to:   { lat: 23.184, lng: 75.769 },
    }),
    { headers: { 'Content-Type': 'application/json' } }
  );
  check(r3, { 'route 200': (r) => r.status === 200 });

  sleep(1 + Math.random() * 3);
}
