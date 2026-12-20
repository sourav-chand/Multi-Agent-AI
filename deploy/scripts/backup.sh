#!/usr/bin/env bash
# Create timestamped, restorable backups of MongoDB, Redis and Qdrant.
set -euo pipefail
source "$(dirname "$0")/common.sh"

load_env
dest="${BACKUP_DIR:-/opt/backups/multi-agent-ai}"
retention="${BACKUP_RETENTION_DAYS:-14}"
ts="$(date +%Y%m%d-%H%M%S)"
mkdir -p "$dest"

log "Backing up MongoDB to $dest/mongo-$ts.archive.gz"
compose exec -T mongo mongodump --quiet \
  --uri "mongodb://${MONGO_INITDB_ROOT_USERNAME}:${MONGO_INITDB_ROOT_PASSWORD}@127.0.0.1:27017/admin?authSource=admin" \
  --gzip --archive > "$dest/mongo-$ts.archive.gz"
[[ -s "$dest/mongo-$ts.archive.gz" ]] || die "MongoDB backup is empty"

log "Backing up Redis to $dest/redis-$ts.rdb"
compose exec -T redis redis-cli -a "$REDIS_PASSWORD" --no-auth-warning --rdb - > "$dest/redis-$ts.rdb"
[[ -s "$dest/redis-$ts.rdb" ]] || die "Redis backup is empty"

log "Backing up Qdrant to $dest/qdrant-$ts.tgz"
docker run --rm \
  -v "${PROJECT}_qdrant_data:/data:ro" \
  -v "$dest:/backup" \
  alpine:3.20 tar czf "/backup/qdrant-$ts.tgz" -C /data .
[[ -s "$dest/qdrant-$ts.tgz" ]] || die "Qdrant backup is empty"

if [[ -n "${BACKUP_S3_URI:-}" ]]; then
  log "Uploading backups to $BACKUP_S3_URI"
  command -v aws >/dev/null 2>&1 || die "aws CLI is required for BACKUP_S3_URI"
  aws s3 cp "$dest/mongo-$ts.archive.gz" "$BACKUP_S3_URI/"
  aws s3 cp "$dest/redis-$ts.rdb" "$BACKUP_S3_URI/"
  aws s3 cp "$dest/qdrant-$ts.tgz" "$BACKUP_S3_URI/"
fi

log "Removing backups older than $retention days"
find "$dest" -maxdepth 1 -type f -mtime "+$retention" -delete

log "Backup complete:"
ls -lh "$dest/"*"$ts"*
