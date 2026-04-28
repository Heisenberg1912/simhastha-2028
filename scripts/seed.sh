#!/usr/bin/env bash
# Seed development database
set -euo pipefail

echo "🌱 Seeding development data..."

DB_CONTAINER="simhastha-postgres"
DB_USER="simhastha"
DB_NAME="simhastha"

for f in database/seeds/*.sql; do
  echo "  → Loading $(basename "$f")"
  docker exec -i "$DB_CONTAINER" psql -U "$DB_USER" -d "$DB_NAME" < "$f"
done

echo "✅ Seeding complete"
echo ""
echo "Test data loaded:"
echo "  • 5 ghats (Ram, Triveni, Mangalnath, Datta Akhara, Bhukhi Mata)"
echo "  • 3 medical camps (Sector 4, 7B, 12)"
echo "  • 3 accommodations (tent, dharamshala, hotel)"
echo "  • 3 active shuttles"
