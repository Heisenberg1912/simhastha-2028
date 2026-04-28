#!/usr/bin/env bash
# Simhastha 2028 — Initial Setup Script
set -euo pipefail

echo "🪔 Simhastha 2028 — Setup"
echo "═══════════════════════════"

# ─── PREREQUISITES ───
command -v docker  >/dev/null || { echo "❌ Docker not found. Install: https://docs.docker.com/get-docker/"; exit 1; }
command -v node    >/dev/null || { echo "❌ Node 20+ not found. Install: https://nodejs.org/"; exit 1; }
command -v python3 >/dev/null || { echo "❌ Python 3.11+ not found"; exit 1; }
command -v go      >/dev/null || { echo "⚠️  Go not found — needed for navigation/transport services"; }

echo "✅ Prerequisites checked"

# ─── ENV FILE ───
if [ ! -f .env ]; then
  cat > .env <<EOF
# Simhastha 2028 environment variables
NODE_ENV=development
JWT_SECRET=$(openssl rand -hex 32)
DATABASE_URL=postgresql://simhastha:dev_password_change_in_prod@localhost:5432/simhastha
REDIS_URL=redis://localhost:6379
KAFKA_BROKERS=localhost:9092

# WhatsApp Business API (set these for production)
WABA_TOKEN=
WABA_PHONE_ID=

# Anthropic API (for WhatsApp NLU)
CLAUDE_API_KEY=

# Twilio (SMS fallback)
TWILIO_SID=
TWILIO_AUTH_TOKEN=
EOF
  echo "✅ Created .env file (edit it before running production)"
else
  echo "✅ .env already exists"
fi

# ─── INSTALL FRONTEND ───
echo ""
echo "📦 Installing frontend dependencies..."
( cd frontend && npm install --silent ) || echo "⚠️  Frontend install failed"

# ─── INSTALL BACKEND SERVICES ───
echo ""
echo "📦 Installing backend service dependencies..."

for svc in api-gateway services/alert-service services/medical-service services/notification-service services/accommodation-service; do
  echo "   → $svc"
  ( cd backend/$svc && npm install --silent ) 2>/dev/null || true
done

# Python services
for svc in services/crowd-service services/lost-found-service; do
  echo "   → $svc"
  ( cd backend/$svc && python3 -m pip install -r requirements.txt --quiet ) 2>/dev/null || true
done

# ─── INSTALL WHATSAPP BOT ───
echo ""
echo "📦 Installing WhatsApp bot..."
( cd whatsapp-bot && npm install --silent ) 2>/dev/null || true

echo ""
echo "═══════════════════════════"
echo "✅ Setup complete!"
echo ""
echo "Next steps:"
echo "  1. Edit .env with your credentials"
echo "  2. Run: docker-compose up -d"
echo "  3. Run: ./scripts/migrate.sh"
echo "  4. Run: ./scripts/seed.sh"
echo "  5. Open: http://localhost:3000"
echo ""
