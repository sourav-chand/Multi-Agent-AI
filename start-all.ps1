param(
    [switch]$Install,
    [switch]$NoRedis
)

$root = $PSScriptRoot
$backend = Join-Path $root "backend"
$frontend = Join-Path $root "frontend"

Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "  Multi Agent AI - Project Launcher" -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host ""

function Install-Deps {
    Write-Host "[1/6] Installing gateway dependencies..." -ForegroundColor Yellow
    Push-Location (Join-Path $backend "gateway")
    npm install
    Pop-Location

    Write-Host "[2/6] Installing auth service dependencies..." -ForegroundColor Yellow
    Push-Location (Join-Path $backend "services\auth")
    npm install
    Pop-Location

    Write-Host "[3/6] Installing chat service dependencies..." -ForegroundColor Yellow
    Push-Location (Join-Path $backend "services\chat")
    npm install
    Pop-Location

    Write-Host "[4/6] Installing agent service dependencies..." -ForegroundColor Yellow
    Push-Location (Join-Path $backend "services\agent")
    npm install
    Pop-Location

    Write-Host "[5/6] Installing billing service dependencies..." -ForegroundColor Yellow
    Push-Location (Join-Path $backend "services\billing")
    npm install
    Pop-Location

    Write-Host "[6/6] Installing frontend dependencies..." -ForegroundColor Yellow
    Push-Location $frontend
    npm install
    Pop-Location

    Write-Host "All dependencies installed." -ForegroundColor Green
}

function Start-Infra {
    Write-Host "Starting infra (Redis, MongoDB, Qdrant) via Docker..." -ForegroundColor Yellow
    docker compose -f (Join-Path $backend "docker-compose.yml") up -d
    if ($LASTEXITCODE -ne 0) {
        Write-Host "WARNING: Docker may not be running. Redis/Mongo/Qdrant are required." -ForegroundColor Red
    } else {
        Write-Host "Infra started (redis:6379, mongo:27017, qdrant:6333)." -ForegroundColor Green
    }
}

function Start-Service {
    param([string]$Name, [string]$Dir, [string]$ScriptPath)

    Write-Host "Starting $Name..." -ForegroundColor Yellow
    Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$Dir'; node '$ScriptPath'" -WindowStyle Normal
    Start-Sleep -Seconds 2
    Write-Host "  $Name launched." -ForegroundColor Green
}

if ($Install) {
    Install-Deps
    exit
}

if (-not $NoRedis) {
    Start-Infra
}

Start-Service -Name "Gateway (port 8000)" -Dir (Join-Path $backend "gateway") -ScriptPath (Join-Path $backend "gateway\index.js")
Start-Service -Name "Auth Service (port 8001)" -Dir (Join-Path $backend "services\auth") -ScriptPath (Join-Path $backend "services\auth\index.js")
Start-Service -Name "Chat Service (port 8002)" -Dir (Join-Path $backend "services\chat") -ScriptPath (Join-Path $backend "services\chat\index.js")
Start-Service -Name "Agent Service (port 8003)" -Dir (Join-Path $backend "services\agent") -ScriptPath (Join-Path $backend "services\agent\index.js")
Start-Service -Name "Billing Service (port 8004)" -Dir (Join-Path $backend "services\billing") -ScriptPath (Join-Path $backend "services\billing\index.js")

Write-Host "Starting Frontend (port 5173)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$frontend'; npm run dev" -WindowStyle Normal
Start-Sleep -Seconds 2
Write-Host "  Frontend launched." -ForegroundColor Green

Write-Host ""
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "  All services launched!" -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "  Frontend : http://localhost:5173"
Write-Host "  Gateway  : http://localhost:8000"
Write-Host "  Auth     : http://localhost:8001"
Write-Host "  Chat     : http://localhost:8002"
Write-Host "  Agent    : http://localhost:8003"
Write-Host "  Billing  : http://localhost:8004"
Write-Host "  Redis    : redis://localhost:6379"
Write-Host "  MongoDB  : mongodb://localhost:27017"
Write-Host "  Qdrant   : http://localhost:6333"
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "  NOTE: Fill in .env files with real API keys" -ForegroundColor Yellow
Write-Host "  (Firebase, Groq/Google/OpenRouter, Tavily," -ForegroundColor Yellow
Write-Host "   AWS S3, Razorpay) for full functionality." -ForegroundColor Yellow
Write-Host "==========================================" -ForegroundColor Cyan
