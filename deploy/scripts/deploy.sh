#!/usr/bin/env bash
# Build and start the complete stack (safe to run repeatedly).
set -euo pipefail
source "$(dirname "$0")/common.sh"

load_env
log "Project: $PROJECT"
log "Root:    $ROOT_DIR"

if certificate_exists; then
  log "Certificate found - using HTTPS nginx config"
else
  warn "No certificate yet - using HTTP-only bootstrap config"
  warn "Run deploy/scripts/setup-ssl.sh after DNS points to this instance"
fi

log "Building images"
compose_active build

log "Starting services"
compose_active up -d

wait_all_healthy

log "Running smoke tests"
bash "$DEPLOY_DIR/scripts/smoke-test.sh" --internal

log "Deployment complete"
compose_active ps
