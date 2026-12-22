#!/usr/bin/env bash
# Uploads dist/ as a new Worker version and sends all traffic to it.
# These two commands leave the routes alone, so the token needs no rights on the domain.
set -euo pipefail
cd "$(dirname "$0")/.."

out="$(mktemp)"
WRANGLER_OUTPUT_FILE_PATH="$out" npx wrangler versions upload
version="$(jq -r 'select(.type == "version-upload") | .version_id' "$out")"
[ -n "$version" ] || { echo "wrangler gave no version id, nothing was deployed" >&2; exit 1; }
npx wrangler versions deploy "$version@100%" --yes
