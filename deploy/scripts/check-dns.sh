#!/usr/bin/env bash
# Confirms that the domain and (optionally) www point at this instance.
set -euo pipefail
source "$(dirname "$0")/common.sh"

load_env
[[ -n "${DOMAIN:-}" ]] || die "Set DOMAIN in deploy/.env"

public_ip="$(curl -fsS --max-time 10 https://api.ipify.org || curl -fsS --max-time 10 https://ifconfig.me || true)"
[[ -n "$public_ip" ]] || die "Could not determine this instance's public IP"

check_host() {
  local host="$1"
  local resolved
  resolved="$(python3 -c "import socket; print(socket.gethostbyname('$host'))" 2>/dev/null || true)"
  if [[ -z "$resolved" ]]; then
    printf '  FAIL  %-30s does not resolve\n' "$host"
    return 1
  fi
  if [[ "$resolved" == "$public_ip" ]]; then
    printf '  PASS  %-30s -> %s\n' "$host" "$resolved"
  else
    printf '  FAIL  %-30s -> %s (expected %s)\n' "$host" "$resolved" "$public_ip"
    return 1
  fi
}

log "Instance public IP: $public_ip"
failed=0
check_host "$DOMAIN" || failed=1
if [[ "${INCLUDE_WWW:-false}" == "true" ]]; then
  check_host "www.$DOMAIN" || failed=1
fi

if [[ "$failed" -ne 0 ]]; then
  die "Fix the DNS A records and point them at the Elastic IP, then re-run."
fi
log "DNS is correct"
