#!/usr/bin/env bash
# Shared helpers for all deployment scripts. Source this file, do not execute it.

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
DEPLOY_DIR="$ROOT_DIR/deploy"
ENV_FILE="$DEPLOY_DIR/.env"
COMPOSE_FILE="$DEPLOY_DIR/docker-compose.prod.yml"
BOOTSTRAP_FILE="$DEPLOY_DIR/docker-compose.bootstrap.yml"

log()  { printf '\033[0;36m[deploy]\033[0m %s\n' "$*"; }
warn() { printf '\033[0;33m[warn]\033[0m %s\n' "$*" >&2; }
die()  { printf '\033[0;31m[error]\033[0m %s\n' "$*" >&2; exit 1; }

require_env() {
  [[ -f "$ENV_FILE" ]] || die "Missing $ENV_FILE. Copy deploy/.env.example and fill it in first."
}

load_env() {
  require_env
  set -a
  # shellcheck disable=SC1090
  . "$ENV_FILE"
  set +a
  PROJECT="${COMPOSE_PROJECT_NAME:-multi-agent-ai}"
}

compose() {
  docker compose --env-file "$ENV_FILE" -f "$COMPOSE_FILE" "$@"
}

compose_bootstrap() {
  docker compose --env-file "$ENV_FILE" -f "$COMPOSE_FILE" -f "$BOOTSTRAP_FILE" "$@"
}

# Uses the HTTP-only override until a Let's Encrypt certificate exists.
compose_active() {
  load_env
  if certificate_exists; then
    compose "$@"
  else
    compose_bootstrap "$@"
  fi
}

certificate_exists() {
  load_env
  docker run --rm \
    -v "${PROJECT}_certbot_conf:/etc/letsencrypt:ro" \
    alpine:3.20 test -f /etc/letsencrypt/live/app/fullchain.pem >/dev/null 2>&1
}

service_status() {
  local service="$1"
  docker ps \
    --filter "label=com.docker.compose.project=${PROJECT}" \
    --filter "label=com.docker.compose.service=${service}" \
    --format '{{.Status}}' | head -n 1
}

wait_healthy() {
  local service="$1"
  local attempts="${2:-90}"
  local status
  for ((i = 1; i <= attempts; i++)); do
    status="$(service_status "$service")"
    if [[ "$status" == *"(healthy)"* ]]; then
      log "$service is healthy"
      return 0
    fi
    if [[ -z "$status" ]]; then
      warn "$service is not running yet (${i}/${attempts})"
    else
      warn "$service: $status (${i}/${attempts})"
    fi
    sleep 2
  done
  die "$service did not become healthy. Check: docker compose logs --tail=100 $service"
}

wait_all_healthy() {
  local services=(mongo redis qdrant auth chat agent billing gateway frontend nginx)
  local svc
  for svc in "${services[@]}"; do
    wait_healthy "$svc"
  done
}

http_status() {
  curl -sS -o /dev/null -w '%{http_code}' --max-time 10 "$1" || echo "000"
}
