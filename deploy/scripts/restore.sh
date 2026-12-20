#!/usr/bin/env bash
# Restore a backup. DESTRUCTIVE - requires an explicit --confirm flag.
#
# Usage:
#   bash restore.sh mongo /opt/backups/multi-agent-ai/mongo-YYYYmmdd-HHMMSS.archive.gz --confirm
#   bash restore.sh redis /opt/backups/multi-agent-ai/redis-YYYYmmdd-HHMMSS.rdb --confirm
#   bash restore.sh qdrant /opt/backups/multi-agent-ai/qdrant-YYYYmmdd-HHMMSS.tgz --confirm
#
# For MongoDB, set ALLOW_DROP=1 to drop collections before restoring. By default
# mongorestore merges/overwrites documents without dropping anything.
set -euo pipefail
source "$(dirname "$0")/common.sh"

load_env

kind="${1:-}"
file="${2:-}"
confirmed="${3:-}"

[[ "$confirmed" == "--confirm" ]] || die "Refusing to restore without --confirm"
[[ -f "$file" ]] || die "Backup file not found: $file"

case "$kind" in
  mongo)
    drop=()
    if [[ "${ALLOW_DROP:-0}" == "1" ]]; then drop+=(--drop); fi
    log "Stopping application services"
    compose stop gateway agent chat billing auth
    log "Restoring MongoDB from $file"
    compose exec -T mongo mongorestore --quiet \
      --uri "mongodb://${MONGO_INITDB_ROOT_USERNAME}:${MONGO_INITDB_ROOT_PASSWORD}@127.0.0.1:27017/admin?authSource=admin" \
      --gzip --archive "${drop[@]}" < "$file"
    ;;
  redis)
    log "Stopping Redis and replacing its RDB snapshot"
    compose stop redis gateway auth agent
    docker run --rm \
      -v "${PROJECT}_redis_data:/data" \
      -v "$(dirname "$file"):/backup:ro" \
      alpine:3.20 sh -c "cp /backup/$(basename "$file") /data/dump.rdb && rm -rf /data/appendonlydir"
    compose start redis
    ;;
  qdrant)
    if ! tar tzf "$file" >/dev/null 2>&1; then die "Invalid tar.gz archive: $file"; fi
    log "Stopping Qdrant and agent"
    compose stop agent qdrant
    docker run --rm \
      -v "${PROJECT}_qdrant_data:/data" \
      -v "$(dirname "$file"):/backup:ro" \
      alpine:3.20 sh -c "rm -rf /data/* && tar xzf /backup/$(basename "$file") -C /data"
    compose start qdrant agent
    ;;
  *)
    die "Unknown backup type: $kind (expected mongo, redis or qdrant)"
    ;;
esac

log "Starting all services"
compose up -d
wait_all_healthy
log "Restore complete. Run smoke-test.sh to verify."
