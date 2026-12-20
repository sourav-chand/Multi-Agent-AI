#!/usr/bin/env bash
# Renew Let's Encrypt certificates and reload nginx. Safe to run often.
set -euo pipefail
source "$(dirname "$0")/common.sh"

load_env

extra=()
if [[ "${1:-}" == "--force" ]]; then
  extra+=(--force-renewal)
fi

log "Renewing certificates (webroot: /var/www/certbot)"
compose --profile tools run --rm certbot renew \
  --webroot -w /var/www/certbot \
  --non-interactive --cert-name app "${extra[@]}"

log "Reloading nginx"
compose exec -T nginx nginx -s reload

log "Certificate status"
compose --profile tools run --rm certbot certificates
