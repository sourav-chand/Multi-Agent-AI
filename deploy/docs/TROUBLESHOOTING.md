# Troubleshooting

## Compose fails with "required variable is not set"

`deploy/.env` is missing a value. Compare it with `deploy/.env.example`. Check with:

```bash
docker compose --env-file deploy/.env -f deploy/docker-compose.prod.yml config
```

## Nginx fails to start before SSL is issued

Expected before the first certificate. `deploy.sh` automatically adds
`docker-compose.bootstrap.yml`. If you started manually, use:

```bash
docker compose --env-file deploy/.env \
  -f deploy/docker-compose.prod.yml \
  -f deploy/docker-compose.bootstrap.yml up -d nginx
```

After the certificate exists, remove the bootstrap override:
`docker compose --env-file deploy/.env -f deploy/docker-compose.prod.yml up -d --force-recreate nginx`.

## Certbot says DNS challenge / connection refused

- Confirm A record: `bash deploy/scripts/check-dns.sh`.
- Confirm port 80 is open in the EC2 security group and UFW.
- Confirm ACME path: create a test file under `certbot_www` and curl
  `http://domain/.well-known/acme-challenge/<file>`.
- Do not run a host nginx/certbot on port 80 at the same time.

## Container is unhealthy

```bash
docker compose --env-file deploy/.env -f deploy/docker-compose.prod.yml logs --tail=100 <service>
docker compose --env-file deploy/.env -f deploy/docker-compose.prod.yml inspect <service>
```

Health checks hit each service's existing `GET /` route. A failure there usually
means the process crashed (bad Firebase/S3/provider env value) or a dependency is
unhealthy.

## MongoDB connection failures

- Confirm URI uses `?authSource=admin`.
- Passwords must be URL-safe (hex recommended).
- Check: `docker compose ... exec mongo mongosh --username <user> --password <pass> --authenticationDatabase admin --eval 'db.adminCommand({ping:1})'`.

## Redis "NOAUTH Authentication required"

All clients must use `redis://:<password>@redis:6379`. The app reads `REDIS_URL`.
Check with `docker compose ... exec redis redis-cli -a "$REDIS_PASSWORD" ping`.

## Uploads fail with 413

- nginx `client_max_body_size` is 50 MB; gateway Express limit is 50 MB; the
  multer upload limit is 20 MB. Files larger than 20 MB are rejected by the app.

## Agent requests time out

- nginx proxy read/send timeouts are 180 s and match the gateway's 180 s proxy
  timeout. Long LLM calls may still exceed provider limits; check agent logs.

## Frontend shows blank page / 404 on refresh

The frontend nginx config must contain `try_files $uri $uri/ /index.html`.
Rebuild: `docker compose ... build frontend && docker compose ... up -d frontend`.

## Login works locally but not on the new domain

Add the domain to Firebase Console → Authentication → Settings → Authorized domains.
Also ensure `CLIENT_ORIGINS` includes the exact scheme+host (no trailing slash).

## CORS errors in the browser

`CLIENT_ORIGINS` must include the browser's origin. Remember that `VITE_SERVER_URL=/api`
should keep requests same-origin; CORS errors usually mean a stale frontend build
with an old absolute `localhost:8000` URL. Rebuild the frontend.

## SSL renewal does not take effect

Nginx caches certificates until reload. `renew-certs.sh` reloads it. Verify:

```bash
docker compose ... exec nginx nginx -s reload
openssl s_client -connect domain:443 -servername domain </dev/null | openssl x509 -noout -dates
```

## Data disappeared after restart

Volumes are named and persistent. Verify with `docker volume ls | grep multi-agent-ai`.
If data is gone, stop debugging and restore from the newest backup. Never run
`docker compose down -v`.

## Instance reboot did not bring services back

Check `systemctl is-enabled docker` and `docker ps -a`. All services use
`restart: unless-stopped`. If Docker was installed manually without systemd
enablement, run `sudo systemctl enable --now docker`.
