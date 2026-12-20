#!/usr/bin/env bash
# Pull latest code, rebuild only changed images, restart with zero data loss.
set -euo pipefail
source "$(dirname "$0")/common.sh"

load_env

log "Pulling latest code"
git -C "$ROOT_DIR" pull --ff-only

log "Rebuilding images"
compose_active build

log "Restarting services"
compose_active up -d --remove-orphans

wait_all_healthy
bash "$DEPLOY_DIR/scripts/smoke-test.sh" --internal

log "Pruning dangling images"
docker image prune -f >/dev/null

log "Update complete"
