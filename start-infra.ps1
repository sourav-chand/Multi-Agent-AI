param(
    [switch]$NoInfra
)

$root = $PSScriptRoot
$backend = Join-Path $root "backend"

Write-Host "Starting infra (Redis, MongoDB, Qdrant) via Docker..." -ForegroundColor Yellow
docker compose -f (Join-Path $backend "docker-compose.yml") up -d
if ($LASTEXITCODE -ne 0) {
    Write-Host "ERROR: Failed to start docker services. Is Docker Desktop running?" -ForegroundColor Red
    exit 1
}
Write-Host "Infra started (redis:6379, mongo:27017, qdrant:6333)." -ForegroundColor Green
