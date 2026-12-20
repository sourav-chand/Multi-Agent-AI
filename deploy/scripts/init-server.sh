#!/usr/bin/env bash
# One-time EC2 Ubuntu preparation. Run as ubuntu with sudo.
set -euo pipefail

if [[ $EUID -ne 0 ]]; then
  echo "Run with sudo: sudo bash deploy/scripts/init-server.sh" >&2
  exit 1
fi

echo "==> Installing base packages"
export DEBIAN_FRONTEND=noninteractive
apt-get update -y
apt-get install -y --no-install-recommends \
  apt-transport-https ca-certificates curl git gnupg openssl ufw rsync \
  python3-minimal

if ! command -v docker >/dev/null 2>&1; then
  echo "==> Installing Docker + Compose plugin"
  apt-get install -y --no-install-recommends docker.io docker-compose-plugin
fi

systemctl enable --now docker
docker compose version

echo "==> Creating directories"
install -d -m 0755 /opt/multi-agent-ai
install -d -m 0750 /opt/backups/multi-agent-ai

echo "==> Opening only SSH and web ports"
ufw allow OpenSSH >/dev/null 2>&1 || ufw allow 22/tcp >/dev/null 2>&1
ufw allow 80/tcp >/dev/null 2>&1
ufw allow 443/tcp >/dev/null 2>&1
ufw --force enable >/dev/null 2>&1
ufw status

echo "==> Adding 2 GB swap if none exists (helps npm builds on small instances)"
if [[ "$(swapon -s | wc -l)" -le 1 ]] && [[ ! -f /swapfile ]]; then
  fallocate -l 2G /swapfile
  chmod 600 /swapfile
  mkswap /swapfile >/dev/null
  swapon /swapfile
  grep -q '/swapfile' /etc/fstab || echo '/swapfile none swap sw 0 0' >> /etc/fstab
fi

echo "==> Done. Next: clone the repo into /opt/multi-agent-ai and follow deploy/README.md"
