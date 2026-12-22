# Production deployment: Multi-Agent AI on one EC2 instance

This package deploys the **existing application unchanged** (apart from one narrow
CORS hardening fix in `backend/gateway/index.js`) using Docker Compose and nginx
with Let's Encrypt HTTPS.

## 1. What gets deployed

| Service | Image / build | Internal URL | Public? |
|---|---|---|---|
| `nginx` | `nginx:1.31-alpine-slim` | `http://nginx` | **Yes** – only ports 80/443 |
| `frontend` | Vite build → nginx static | `http://frontend:80` | No |
| `gateway` | `deploy/docker/Dockerfile.gateway` | `http://gateway:8000` | No |
| `auth` | `deploy/docker/Dockerfile.auth` | `http://auth:8001` | No |
| `chat` | `deploy/docker/Dockerfile.chat` | `http://chat:8002` | No |
| `agent` | `deploy/docker/Dockerfile.agent` | `http://agent:8003` | No |
| `billing` | `deploy/docker/Dockerfile.billing` | `http://billing:8004` | No |
| `mongo` | `mongo:7.0.14` | `mongodb://mongo:27017` | No |
| `redis` | `redis:7.4-alpine` | `redis://redis:6379` | No |
| `qdrant` | `qdrant/qdrant:v1.20.4` | `http://qdrant:6333` | No |
| `certbot` | `certbot/certbot:v5.12.1` | on demand | No |

Traffic flow:

```
Internet ──443/80──> nginx ──/────────> frontend (static SPA)
                         └──/api/*────> gateway ─┬─> auth   ─┐
                                                  ├─> chat   ─┼─> MongoDB (4 databases)
                                                  ├─> agent  ─┤   Redis / Qdrant
                                                  └─> billing┘
```

All containers except `nginx` live on the internal `app` bridge network and have
**no published host ports**. MongoDB, Redis and Qdrant are therefore not reachable
from the internet.

Persistent named volumes: `mongo_data`, `mongo_config`, `redis_data`,
`qdrant_data`, `certbot_conf`, `certbot_www`. These are never deleted by the
update flow.

## 2. Prerequisites (before starting)

1. A fresh Ubuntu EC2 instance (Ubuntu 24.04 or 26.04), ideally **4 GB RAM / 40 GB disk**;
   the agent image has large LangChain dependencies.
2. An **Elastic IP** attached to that instance.
3. Security group inbound: **22** (SSH, restricted to your IP), **80**, **443**.
4. A domain you own, with an `A` record → Elastic IP. Add a second `A` record for
   `www` only if you set `INCLUDE_WWW=true`.
5. Existing external credentials: Firebase project/service account, Groq, Google
   AI, OpenRouter, Tavily, AWS S3, Razorpay.

> The existing `nectaros` deployment on the other instance is not touched by
> anything in this directory.

## 3. First-time deployment (step by step)

Run all commands on the new EC2 instance as the `ubuntu` user.

### 3.1 Prepare the server

```bash
sudo bash deploy/scripts/init-server.sh
```

### 3.2 Get the code

```bash
sudo mkdir -p /opt/multi-agent-ai
sudo chown -R ubuntu:ubuntu /opt/multi-agent-ai
cd /opt/multi-agent-ai
git clone https://github.com/sourav-chand/Multi-Agent-AI.git .
chmod +x deploy/scripts/*.sh
```

### 3.3 Create the production environment

```bash
cp deploy/.env.example deploy/.env
nano deploy/.env
```

Fill in **every** `replace-me` value. Generate strong secrets:

```bash
openssl rand -hex 24     # MONGO_INITDB_ROOT_PASSWORD, REDIS_PASSWORD
openssl rand -base64 48  # API keys / tokens
```

Important details:

- Use **hex-only** Mongo/Redis passwords so they need no URL escaping.
- `FIREBASE_PRIVATE_KEY` must keep its literal `\n` escapes (the app converts them).
- `VITE_SERVER_URL=/api` keeps all browser API calls same-origin.
- `CLIENT_ORIGINS` must list the exact HTTPS origins allowed to call the API with
  cookies, e.g. `https://example.com,https://www.example.com`.
- `deploy/.env` is git-ignored. Protect it: `chmod 600 deploy/.env`.

### 3.4 Verify DNS

```bash
bash deploy/scripts/check-dns.sh
```

Wait for propagation before continuing; Let's Encrypt will fail if DNS is wrong.

### 3.5 Build and start (HTTP first)

```bash
bash deploy/scripts/deploy.sh
```

Because no certificate exists yet, `deploy.sh` automatically uses
`docker-compose.bootstrap.yml` (HTTP-only nginx). All application services,
databases and health checks still come up.

At this point `http://<domain>/` should load the frontend.

### 3.6 Issue the HTTPS certificate

```bash
bash deploy/scripts/setup-ssl.sh
```

This script:

1. checks DNS against the instance's public IP,
2. verifies the ACME webroot path through nginx,
3. runs Certbot for `$DOMAIN` (and `www.$DOMAIN` when enabled),
4. switches nginx to `deploy/nginx/app.conf`,
5. verifies HTTPS locally.

### 3.7 Verify publicly

```bash
bash deploy/scripts/smoke-test.sh --external
```

Then open `https://<domain>/` in a browser and test login, chat, billing, and a
PDF/image upload.

### 3.8 External provider settings

- **Firebase Console → Authentication → Settings → Authorized domains**: add the
  new domain (and `www` if used), otherwise Google sign-in will be blocked.
- **Razorpay**: the configured key/secret must match the account used by
  `deploy/.env`. `RAZORPAY_KEY_ID` is also baked into the frontend bundle as
  `VITE_RAZORPAY_KEY_ID` during the Docker build, so rebuild the frontend image
  after changing keys. Billing verification happens server-side; no webhook is required.
- **AWS S3**: the bucket must allow the agent's IAM credentials to put/get objects.

## 4. Routine operations

### Update the application

```bash
bash deploy/scripts/update.sh
```

This pulls the latest code, rebuilds changed images and recreates containers.
It **never** removes volumes and never runs `docker compose down -v`.

### Certificate renewal

Certbot certificates expire after 90 days. Install the renewal cron once:

```bash
sudo crontab -e
# Add:
0 3 * * * cd /opt/multi-agent-ai && bash deploy/scripts/renew-certs.sh >> /var/log/multi-agent-ai-renew.log 2>&1
```

Manual renewal: `bash deploy/scripts/renew-certs.sh [--force]`.

### Backups

```bash
bash deploy/scripts/backup.sh
```

Writes `mongo-*.archive.gz`, `redis-*.rdb` and `qdrant-*.tgz` to
`/opt/backups/multi-agent-ai` (or `BACKUP_S3_URI` when configured) and prunes files
older than `BACKUP_RETENTION_DAYS`.

Schedule it:

```bash
sudo crontab -e
# Add (daily at 02:30):
30 2 * * * cd /opt/multi-agent-ai && bash deploy/scripts/backup.sh >> /var/log/multi-agent-ai-backup.log 2>&1
```

Restore (destructive; explicit confirmation required):

```bash
bash deploy/scripts/restore.sh mongo  /opt/backups/multi-agent-ai/mongo-<stamp>.archive.gz --confirm
bash deploy/scripts/restore.sh redis  /opt/backups/multi-agent-ai/redis-<stamp>.rdb --confirm
bash deploy/scripts/restore.sh qdrant /opt/backups/multi-agent-ai/qdrant-<stamp>.tgz --confirm
```

MongoDB restore merges by default. Add `ALLOW_DROP=1` in front of the command only
when you intend to drop existing collections first.

### Useful commands

```bash
cd /opt/multi-agent-ai/deploy
docker compose --env-file .env -f docker-compose.prod.yml ps
docker compose --env-file .env -f docker-compose.prod.yml logs -f --tail=100 gateway
docker compose --env-file .env -f docker-compose.prod.yml exec mongo mongosh \
  --username "$MONGO_INITDB_ROOT_USERNAME" --password "$MONGO_INITDB_ROOT_PASSWORD" \
  --authenticationDatabase admin
```

## 5. Migrations and data safety

There is **no migration framework** in this codebase. Mongoose creates
collections implicitly on first write, and no seed script exists. Therefore:

- no migration command needs to run during deployment;
- no destructive database operation is performed by any script here;
- the four databases (`multi_agent_ai_auth`, `_chat`, `_agent`, `_billing`) live in
  one MongoDB container with a persistent volume.

Do **not** run `docker compose down -v`, `docker volume rm`, or `mongorestore --drop`
unless you have a verified backup and explicitly intend to discard data.

## 6. Reboot and failure recovery

- Docker is enabled at boot by `init-server.sh`.
- Every application container uses `restart: unless-stopped`.
- Health checks gate dependency startup (`service_healthy`).
- After a reboot: `wait a minute`, then `bash deploy/scripts/smoke-test.sh --external`.
- If the EC2 instance is replaced, restore the volumes/backups before switching DNS.

## 7. Security notes

- Only nginx publishes ports; internal services and databases are network-isolated.
- MongoDB and Redis require credentials; Qdrant is internal-only.
- Images are pinned to Node 24 (`node:24-bookworm-slim`) because current Firebase
  packages require Node ≥24.12.
- Node containers run as the non-root `node` user with `no-new-privileges` and
  dropped Linux capabilities. nginx images start as root and therefore keep the
  capabilities they need to write cache files and bind ports 80/443.
- Logs are JSON-file with rotation (10 MB × 5 files per container).
- The gateway CORS policy now uses an explicit `CLIENT_ORIGINS` allowlist in
  production; local development remains unchanged when the variable is unset.
- Session cookies are `HttpOnly`, `Secure`, `SameSite=None`, which is correct with
  HTTPS enabled.

## 8. More details

- `docs/ARCHITECTURE.md` – full service/data map and design decisions.
- `docs/EC2-CHECKLIST.md` – ordered checklist to execute on the new instance.
- `docs/TROUBLESHOOTING.md` – common failures and fixes.
