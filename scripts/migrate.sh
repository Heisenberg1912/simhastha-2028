#!/usr/bin/env bash
# Run database migrations
set -euo pipefail

echo "🗄️  Running database migrations..."

DB_CONTAINER="simhastha-postgres"
DB_USER="simhastha"
DB_NAME="simhastha"

# Wait for postgres
until docker exec "$DB_CONTAINER" pg_isready -U "$DB_USER" >/dev/null 2>&1; do
  echo "Waiting for postgres..."
  sleep 2
done

# Run migrations in order
for f in database/migrations/*.sql; do
  echo "  → Running $(basename "$f")"
  docker exec -i "$DB_CONTAINER" psql -U "$DB_USER" -d "$DB_NAME" < "$f"
done

echo "✅ Migrations complete"
