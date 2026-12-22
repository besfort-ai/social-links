#!/usr/bin/env bash
# Checks that the live address serves the page in dist/. Tries for two minutes, because a new
# version takes a moment to reach every location.
set -euo pipefail
cd "$(dirname "$0")/.."
address="${1:-https://besfort.ai/links}"

for _ in $(seq 12); do
  if curl -fsS "$address" | cmp -s - dist/index.html; then
    echo "$address serves this build."
    exit 0
  fi
  sleep 10
done
echo "$address does not serve this build" >&2
exit 1
