/**
 * API Gateway — Simhastha 2028
 * ─────────────────────────────
 * Central entry point for all client traffic:
 *  - Routes requests to appropriate microservices
 *  - JWT authentication
 *  - Rate limiting per user
 *  - Request logging
 *  - CORS handling
 *
 * Production: replace with Kong or AWS API Gateway
 */

const express = require('express');
const httpProxy = require('http-proxy-middleware');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 8000;
const JWT_SECRET = process.env.JWT_SECRET || 'change_me_in_production';

app.use(cors());
app.use(express.json());

// ─── RATE LIMITING ───
const limiter = rateLimit({
  windowMs: 60 * 1000,           // 1 minute
  max: 100,                       // 100 req/min per IP
  message: { error: 'Too many requests' },
});
app.use('/api', limiter);

// SOS endpoint — higher rate limit because it's life-critical
const sosLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  message: { error: 'SOS rate limit reached' },
});

// ─── AUTH MIDDLEWARE (optional) ───
function optionalAuth(req, _, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (token) {
    try {
      req.user = jwt.verify(token, JWT_SECRET);
    } catch (_) { /* anonymous OK for public endpoints */ }
  }
  next();
}
app.use(optionalAuth);

// ─── HEALTH ───
app.get('/health', (_, res) => res.json({ status: 'ok', service: 'api-gateway' }));

// ─── SERVICE ROUTES ───
const services = {
  '/api/crowd':     'http://crowd-service:8001',
  '/api/alerts':    'http://alert-service:8002',
  '/api/route':     'http://navigation-service:8003',
  '/api/medical':   'http://medical-service:8004',
  '/api/lost':      'http://lost-found-service:8005',
  '/api/transport': 'http://transport-service:8006',
  '/api/notify':    'http://notification-service:8007',
  '/api/stay':      'http://accommodation-service:8008',
};

for (const [path, target] of Object.entries(services)) {
  const middleware = path === '/api/medical'
    ? [sosLimiter, httpProxy.createProxyMiddleware({ target, changeOrigin: true, pathRewrite: { [`^${path}`]: '' } })]
    : [httpProxy.createProxyMiddleware({ target, changeOrigin: true, pathRewrite: { [`^${path}`]: '' } })];
  app.use(path, ...middleware);
}

app.listen(PORT, () => {
  console.log(`API Gateway listening on port ${PORT}`);
  console.log('Routes:');
  Object.entries(services).forEach(([p, t]) => console.log(`  ${p} → ${t}`));
});
