#!/usr/bin/env bash
# Verifies public routing, internal service health and database connectivity.
set -euo pipefail
source "$(dirname "$0")/common.sh"

load_env
mode="${1:---internal}"
failed=0

check() {
  local name="$1" expected="$2" actual="$3"
  if [[ "$actual" == "$expected" ]]; then
    printf '  PASS  %-28s %s\n' "$name" "$actual"
  else
    printf '  FAIL  %-28s expected %s, got %s\n' "$name" "$expected" "$actual" >&2
    failed=1
  fi
}

log "Public routing (localhost)"
code="$(http_status "http://127.0.0.1/health")"
check "nginx /health" "200" "$code"

# Once the certificate exists HTTP redirects to HTTPS, so test whichever
# scheme the active nginx config actually serves.
if certificate_exists; then
  local_base="https://127.0.0.1"
  tls_opts=(-k)
else
  local_base="http://127.0.0.1"
  tls_opts=()
fi

code="$(curl -sS -o /dev/null -w '%{http_code}' "${tls_opts[@]}" --max-time 10 "$local_base/" || echo 000)"
check "frontend /" "200" "$code"

# /api/me is protected, so 400 (no session) proves the gateway is reachable.
code="$(curl -sS -o /dev/null -w '%{http_code}' "${tls_opts[@]}" --max-time 10 "$local_base/api/me" || echo 000)"
check "gateway /api/me" "400" "$code"

log "Internal service liveness"
for spec in "gateway:8000" "auth:8001" "chat:8002" "agent:8003" "billing:8004"; do
  svc="${spec%%:*}"
  port="${spec##*:}"
  out="$(compose exec -T "$svc" node -e "fetch('http://127.0.0.1:$port/').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))" >/dev/null 2>&1 && echo ok || echo fail)"
  check "$svc root" "ok" "$out"
done

log "Database connectivity"
out="$(compose exec -T mongo mongosh --quiet --username "$MONGO_INITDB_ROOT_USERNAME" --password "$MONGO_INITDB_ROOT_PASSWORD" --authenticationDatabase admin --eval 'db.adminCommand({ping:1}).ok' 2>/dev/null | tail -n 1)"
check "mongodb ping" "1" "$out"

out="$(compose exec -T redis redis-cli -a "$REDIS_PASSWORD" --no-auth-warning ping 2>/dev/null | tail -n 1)"
check "redis ping" "PONG" "$out"

out="$(compose exec -T qdrant bash -c 'exec 3<>/dev/tcp/127.0.0.1/6333' >/dev/null 2>&1 && echo ok || echo fail)"
check "qdrant listener" "ok" "$out"

if [[ "$mode" == "--external" ]]; then
  # VPC DNS on EC2 can keep stale A records after a cutover. Pin the domain to
  # this instance's public IP so external checks test our stack, not a cached IP.
  public_ip="$(curl -fsS --max-time 10 https://api.ipify.org || true)"
  resolve_opts=()
  if [[ -n "$public_ip" ]]; then
    resolve_opts=(--resolve "$DOMAIN:80:$public_ip" --resolve "$DOMAIN:443:$public_ip")
    if [[ "${INCLUDE_WWW:-false}" == "true" ]]; then
      resolve_opts+=(--resolve "www.$DOMAIN:80:$public_ip" --resolve "www.$DOMAIN:443:$public_ip")
    fi
  fi

  log "Public HTTPS routing ($DOMAIN)"
  code="$(curl -sS -o /dev/null -w '%{http_code}' "${resolve_opts[@]}" --max-time 10 "https://$DOMAIN/health" || echo 000)"
  check "https /health" "200" "$code"
  code="$(curl -sS -o /dev/null -w '%{http_code}' "${resolve_opts[@]}" --max-time 10 "https://$DOMAIN/api/me" || echo 000)"
  check "https gateway" "400" "$code"

  if [[ "${INCLUDE_WWW:-false}" == "true" ]]; then
    code="$(curl -sS -o /dev/null -w '%{http_code}' "${resolve_opts[@]}" --max-time 10 "https://www.$DOMAIN/health" || echo 000)"
    check "https www /health" "200" "$code"
  fi

  log "HTTP -> HTTPS redirect"
  redirect="$(curl -sS -o /dev/null -w '%{http_code} %{redirect_url}' "${resolve_opts[@]}" --max-time 10 "http://$DOMAIN/" || true)"
  case "$redirect" in
    301*https://*) printf '  PASS  %-28s %s\n' "http redirect" "$redirect" ;;
    *) printf '  FAIL  %-28s %s\n' "http redirect" "$redirect" >&2; failed=1 ;;
  esac
fi

if [[ "$failed" -ne 0 ]]; then
  die "Smoke test failed. Inspect deploy/docs/TROUBLESHOOTING.md"
fi
log "All smoke checks passed"
