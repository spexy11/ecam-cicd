#!/bin/sh
set -e

echo "[entrypoint] Applying Drizzle migrations..."
node scripts/migrate.mjs

echo "[entrypoint] Starting Next.js standalone server..."
exec node server.js
