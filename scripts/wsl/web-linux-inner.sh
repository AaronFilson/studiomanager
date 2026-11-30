#!/usr/bin/env bash
# Runs inside WSL; started by scripts/web-linux.sh, which pipes the source tree in as a tar.
# Usage: web-linux-inner.sh [pnpm args...]
set -euo pipefail

SHARED=/tmp/sm-web-ci
# One work folder per checkout, so worktrees can run side by side; the pnpm store and corepack cache are shared
WORK="$SHARED/checkouts/$(echo "${SM_CHECKOUT:-default}" | sha1sum | cut -c1-12)"
mkdir -p "$WORK/src" "$SHARED/pnpm-store" "$SHARED/corepack"

if [[ $# -gt 0 ]]; then
    steps="pnpm $(printf '%q ' "$@")"
else
    # The same steps as the web job in .github/workflows/ci.yml
    steps='pnpm --filter @studiomanager/api-client run generate
pnpm -r run typecheck
pnpm -r run lint
pnpm -r run test
pnpm -r run build'
fi

# Clean tracked/generated files outside node_modules, extract the fresh git archive from stdin,
# and only re-run pnpm install when package manifests or pnpm-lock.yaml changed.
docker run --rm -i -e CI=true -e COREPACK_HOME=/corepack \
    -v "$WORK/src:/repo" -v "$SHARED/pnpm-store:/pnpm-store" -v "$SHARED/corepack:/corepack" -w /repo node:24 \
    bash -euo pipefail -c "find /repo -name node_modules -prune -o -mindepth 1 ! -type d -exec rm -f {} +
find /repo -depth -not -path '*/node_modules*' -mindepth 1 -type d -empty -exec rmdir {} +
tar -C /repo -xf -
corepack enable >/dev/null
lock_hash=\"\$(sha256sum pnpm-lock.yaml package.json web/package.json mobile/package.json packages/*/package.json | sha256sum | cut -d' ' -f1)\"
if [[ ! -f node_modules/.sm-lock-hash ]] || [[ ! -d web/node_modules ]] || [[ \"\$(cat node_modules/.sm-lock-hash)\" != \"\$lock_hash\" ]]; then
    pnpm config set store-dir /pnpm-store >/dev/null
    pnpm install --frozen-lockfile >/dev/null
    printf '%s' \"\$lock_hash\" > node_modules/.sm-lock-hash
fi
$steps"
