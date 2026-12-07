#!/usr/bin/env bash
# Uji migrasi + aturan bisnis di postgres:16 sekali pakai.
set -e
cd "$(dirname "$0")/.."
docker rm -f preloved-pgtest >/dev/null 2>&1 || true
docker run -d --name preloved-pgtest -e POSTGRES_PASSWORD=x \
  -v "$(pwd -W 2>/dev/null || pwd)/migrations:/migrations:ro" \
  -v "$(pwd -W 2>/dev/null || pwd)/tests:/tests:ro" postgres:16 >/dev/null
until docker exec preloved-pgtest pg_isready -U postgres >/dev/null 2>&1; do sleep 1; done
sleep 1
docker exec preloved-pgtest psql -U postgres -f /tests/aturan_bisnis.sql; rc=$?
docker rm -f preloved-pgtest >/dev/null
exit $rc
