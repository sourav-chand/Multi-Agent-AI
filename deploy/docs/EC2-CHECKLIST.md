# Execution checklist (new EC2 instance + new domain)

Use this once the instance and domain exist. Tick items in order; verify after each.

## A. AWS / DNS (done from your side)

- [ ] Ubuntu EC2 instance launched; SSH key saved locally.
- [ ] Elastic IP allocated and associated with the instance.
- [ ] Security group inbound: 22 from your IP, 80 from 0.0.0.0/0, 443 from 0.0.0.0/0.
- [ ] Domain purchased.
- [ ] DNS `A` record `domain → Elastic IP` created.
- [ ] Optional `A` record `www.domain → Elastic IP` created only if you want `INCLUDE_WWW=true`.
- [ ] DNS propagation confirmed (`nslookup domain` locally).

## B. Server

- [ ] SSH in: `ssh -i <key.pem> ubuntu@<elastic-ip>`
- [ ] `git clone https://github.com/sourav-chand/Multi-Agent-AI.git` into `/opt/multi-agent-ai`
      or copy this working tree there.
- [ ] `sudo bash deploy/scripts/init-server.sh`
- [ ] `chmod +x deploy/scripts/*.sh`
- [ ] `cp deploy/.env.example deploy/.env && chmod 600 deploy/.env`
- [ ] Fill every `replace-me` value in `deploy/.env`.
- [ ] `bash deploy/scripts/check-dns.sh` → PASS.

## C. Deploy HTTP stack

- [ ] `bash deploy/scripts/deploy.sh`
- [ ] `docker compose --env-file deploy/.env -f deploy/docker-compose.prod.yml ps` → all healthy.
- [ ] Open `http://domain/` → frontend loads.
- [ ] `curl -i http://domain/api/me` → 400 Unauthorized (gateway reachable).

## D. SSL

- [ ] `bash deploy/scripts/setup-ssl.sh`
- [ ] `sudo certbot` not needed on host; Certbot runs as a container.
- [ ] `curl -I https://domain/` → 200.
- [ ] `curl -I http://domain/` → 301 to HTTPS.
- [ ] Browser shows a valid Let's Encrypt certificate.

## E. Functional verification

- [ ] Google sign-in works (domain added to Firebase authorized domains).
- [ ] `/api/me` returns the logged-in user.
- [ ] Create a conversation and send a chat message.
- [ ] Ask a coding/PDF/PPT/vision query (validates provider keys and S3).
- [ ] Upload a PDF → Qdrant RAG response works.
- [ ] Razorpay order creation + verification works (test mode first).
- [ ] `bash deploy/scripts/smoke-test.sh --external` → all PASS.

## F. Durability

- [ ] `bash deploy/scripts/backup.sh` → three non-empty files.
- [ ] Test a restore into a scratch database, not production.
- [ ] Install renewal and backup cron entries from `deploy/README.md`.
- [ ] Reboot the instance; wait ~60 s; re-run smoke tests.
- [ ] Confirm no host ports are open for 27017 / 6379 / 6333 / 8000–8004.

## G. Cutover

- [ ] Point production DNS traffic at the Elastic IP (if DNS was previously elsewhere).
- [ ] Monitor logs for 24 h:
      `docker compose --env-file deploy/.env -f deploy/docker-compose.prod.yml logs -f --tail=50`
- [ ] Keep the first verified backup off-instance (S3 or local download).
