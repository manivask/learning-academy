#!/bin/sh
set -e

echo "[learning-academy] Waiting for PostgreSQL and syncing Prisma schema..."
until npx prisma db push --skip-generate; do
  echo "[learning-academy] PostgreSQL not ready yet, retrying in 2s..."
  sleep 2
done

echo "[learning-academy] Running idempotent seed..."
npx tsx prisma/seed.ts || true

echo "[learning-academy] Starting Next.js server on port ${PORT:-5023}..."
exec node server.js
