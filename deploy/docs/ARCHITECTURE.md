# Deployed architecture

## Services and responsibilities

### Frontend
- React 19 + Vite 8 SPA, built at image-build time with `VITE_*` arguments.
- Served by `nginx:1.31-alpine-slim` from `/usr/share/nginx/html`.
- `try_files ... /index.html` provides SPA history fallback.
- `VITE_SERVER_URL=/api` means the browser calls the API on the same origin.

### Gateway (`backend/gateway`)
- Public API entry point on internal port 8000.
- Routes `/api/auth` (unprotected), and `/api/chat`, `/api/agent`, `/api/billing`,
  `/api/me` behind Redis-session authentication.
- `express-http-proxy` forwards `x-user-id` and `x-session-id` to downstream services.
- Body limit 50 MB; proxy timeouts 180 s (matches large image/PDF uploads and long
  LLM calls).
- CORS: `CLIENT_ORIGINS` allowlist with credentials in production; unrestricted
  only when the variable is unset (local development).

### Auth (8001)
- Firebase Admin verifies Google ID tokens.
- Upserts users in MongoDB database `multi_agent_ai_auth`.
- Stores sessions in Redis (`session-*`, `user-session-*`, 7-day TTL).
- Issues `HttpOnly; Secure; SameSite=None` session cookie.
- Updates plans/credits; called by the billing service.

### Chat (8002)
- Conversations and messages in MongoDB database `multi_agent_ai_chat`.
- Ownership enforced from the `x-user-id` header injected by the gateway.

### Agent (8003)
- LangGraph router with chat/search/coding/pdf/ppt/vision/pdfRag/imageAnalyzer agents.
- Uses Groq, Google Gemini, OpenRouter, Tavily, Pollinations, S3 and Qdrant.
- Redis is used for conversation memory (24 h) and per-user rate limits.
- Uploaded PDFs/images are written to `./temp` inside the container (up to 20 MB)
  and deleted after processing.
- MongoDB connection exists but no agent-specific model is used.

### Billing (8004)
- Razorpay order creation and HMAC signature verification.
- Payments stored in MongoDB database `multi_agent_ai_billing`.
- Calls auth service `/update-plan` after successful payment.

### Data stores
- **MongoDB 7** with a root user in `admin`; one database per service.
- **Redis 7** with `requirepass`; sessions, caches and rate limits.
- **Qdrant v1.20.4** for PDF RAG vectors; internal-only, persistent storage.

## Networking

- Single Docker bridge network `app`.
- Only `nginx` has `80:80` and `443:443` published.
- No host ports for gateway, services, MongoDB, Redis or Qdrant.
- nginx resolves services by Compose DNS names (`gateway`, `frontend`, …).

## Volumes

| Volume | Purpose |
|---|---|
| `mongo_data` | All four MongoDB databases |
| `mongo_config` | MongoDB internal config |
| `redis_data` | AOF + RDB persistence |
| `qdrant_data` | Vector collections |
| `certbot_conf` | Let's Encrypt live/archive/renewal config |
| `certbot_www` | ACME challenge webroot shared by nginx and Certbot |

## Request flow example (chat message)

1. Browser POSTs `/api/agent/chat` (same origin, session cookie attached).
2. nginx proxies to `gateway:8000` with forwarded headers and a 180 s read timeout.
3. Gateway validates the session in Redis and injects `x-user-id`/`x-session-id`.
4. Agent service saves the user message via `chat:8002`, runs the LangGraph graph,
   deducts credits via `auth:8001`, caches memory in Redis, and saves the reply.
5. Generated artifacts are uploaded to S3; URLs are returned to the browser.

## TLS lifecycle

1. `docker-compose.bootstrap.yml` mounts `nginx/bootstrap.conf` (HTTP only).
2. Certbot writes challenges to `certbot_www`, which nginx serves at
   `/.well-known/acme-challenge/`.
3. `--cert-name app` fixes the certificate path to
   `/etc/letsencrypt/live/app/{fullchain,privkey}.pem`.
4. `docker-compose.prod.yml` mounts `nginx/app.conf` (HTTPS + HTTP redirect).
5. `renew-certs.sh` renews via webroot and reloads nginx; no downtime.

## Deliberate non-changes

- No business logic, model schema, prompt, route or provider was rewritten.
- The original `backend/docker-compose.yml` (local infra only) remains untouched.
- The original `backend/*/Dockerfile` files remain; production uses the pinned,
  multi-stage Dockerfiles under `deploy/docker/` instead.
- The existing `.github/workflows/deploy.yml` (ECR/ECS + S3/CloudFront) remains;
  this deployment is an alternative target for a single EC2 instance.
