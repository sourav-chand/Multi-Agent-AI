#!/usr/bin/env bash
# Obtain the first Let's Encrypt certificate and switch nginx to HTTPS.
set -euo pipefail
source "$(dirname "$0")/common.sh"

load_env
[[ -n "${DOMAIN:-}" && "$DOMAIN" != "example.com" ]] || die "Set DOMAIN in deploy/.env first."
[[ -n "${LE_EMAIL:-}" && "$LE_EMAIL" != "admin@example.com" ]] || die "Set LE_EMAIL in deploy/.env first."

if certificate_exists; then
  log "Certificate 'app' already exists. Nothing to do. Re-run renew-certs.sh to refresh it."
  exit 0
fi

log "Checking DNS for $DOMAIN"
resolved="$(python3 -c "import socket; print(socket.gethostbyname('$DOMAIN'))" 2>/dev/null || true)"
[[ -n "$resolved" ]] || die "$DOMAIN does not resolve. Create the A record first."
public_ip="$(curl -fsS --max-time 10 https://api.ipify.org || true)"
if [[ -n "$public_ip" && "$resolved" != "$public_ip" ]]; then
  die "$DOMAIN resolves to $resolved but this instance's public IP is $public_ip. Fix DNS first."
fi
log "DNS OK: $DOMAIN -> $resolved"

log "Starting stack with HTTP-only nginx config"
compose_bootstrap build
compose_bootstrap up -d
wait_healthy nginx

log "Verifying ACME webroot wiring locally"
docker run --rm -v "${PROJECT}_certbot_www:/var/www/certbot" alpine:3.20 \
  sh -c 'mkdir -p /var/www/certbot/.well-known/acme-challenge && echo ok > /var/www/certbot/.well-known/acme-challenge/self-test'
challenge="$(http_status "http://127.0.0.1/.well-known/acme-challenge/self-test")"
docker run --rm -v "${PROJECT}_certbot_www:/var/www/certbot" alpine:3.20 \
  rm -f /var/www/certbot/.well-known/acme-challenge/self-test
[[ "$challenge" == "200" ]] || die "ACME challenge path returned $challenge instead of 200"

domains=(-d "$DOMAIN")
if [[ "${INCLUDE_WWW:-false}" == "true" ]]; then
  domains+=(-d "www.$DOMAIN")
fi

log "Requesting certificate for: ${domains[*]}"
compose --profile tools run --rm certbot certonly \
  --webroot -w /var/www/certbot \
  --cert-name app \
  --agree-tos --email "$LE_EMAIL" --non-interactive --keep-until-expiring \
  "${domains[@]}"

log "Switching nginx to the HTTPS config"
compose up -d --force-recreate nginx
wait_healthy nginx

https_code="$(curl -k -sS -o /dev/null -w '%{http_code}' --max-time 10 https://127.0.0.1/health || echo 000)"
[[ "$https_code" == "200" ]] || die "HTTPS health check returned $https_code"

log "Certificate issued for $DOMAIN. Renewal is handled by deploy/scripts/renew-certs.sh"
