#!/usr/bin/env bash
set -euo pipefail

echo "== Preflight checks =="

if [ -f package.json ]; then
  echo "-> Found package.json"
  node -v || echo "Node not found locally"
  if ! grep -q '"start"' package.json; then
    echo "ERROR: missing npm start script" && exit 1
  fi
  echo "OK: start script present"
fi

# Check typical server files
if [ -f server.js ] || [ -f app.js ] || [ -f "src/index.ts" ]; then
  echo "-> Found server entry candidate"
else
  echo "WARN: No server entry found (server.js/app.js/src/index.ts)"
fi

# Reminder about PORT usage
echo "Verify your server listens on process.env.PORT"

echo "== Done =="
