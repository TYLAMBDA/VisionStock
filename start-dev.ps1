param(
    [switch]$InstallDeps,
    [int]$BackendPort = 8000,
    [int]$FrontendPort = 5173
)

$ErrorActionPreference = "Stop"

$RepoRoot = $PSScriptRoot
$BackendDir = Join-Path $RepoRoot "Backend"
$FrontendDir = Join-Path $RepoRoot "Frontend"
$PidFile = Join-Path $RepoRoot ".dev-pids.json"

if (-not (Test-Path $BackendDir)) {
    throw "Backend directory not found: $BackendDir"
}
if (-not (Test-Path $FrontendDir)) {
    throw "Frontend directory not found: $FrontendDir"
}

$VenvPython = Join-Path $BackendDir ".venv\Scripts\python.exe"
if (-not (Test-Path $VenvPython)) {
    Write-Host "[backend] Creating virtual environment..."
    python -m venv (Join-Path $BackendDir ".venv")
}

if (-not (Test-Path $VenvPython)) {
    throw "Python virtual environment creation failed."
}

if (-not (Test-Path (Join-Path $BackendDir ".env")) -and (Test-Path (Join-Path $BackendDir ".env.example"))) {
    Copy-Item (Join-Path $BackendDir ".env.example") (Join-Path $BackendDir ".env")
    Write-Host "[backend] Created .env from .env.example"
}

if ($InstallDeps) {
    Write-Host "[backend] Installing Python dependencies..."
    & $VenvPython -m pip install -r (Join-Path $BackendDir "requirements.txt")
}

if ($InstallDeps -or -not (Test-Path (Join-Path $FrontendDir "node_modules"))) {
    Write-Host "[frontend] Installing npm dependencies..."
    Push-Location $FrontendDir
    try {
        npm install
    } finally {
        Pop-Location
    }
}

Write-Host "[backend] Starting FastAPI on port $BackendPort..."
$backendArgs = @(
    "-m", "uvicorn", "app.main:app",
    "--reload",
    "--host", "127.0.0.1",
    "--port", "$BackendPort"
)
$BackendProc = Start-Process -FilePath $VenvPython -ArgumentList $backendArgs -WorkingDirectory $BackendDir -PassThru

Write-Host "[frontend] Starting Vite dev server on port $FrontendPort..."
$FrontendProc = Start-Process -FilePath "npm.cmd" -ArgumentList @("run", "dev", "--", "--port", "$FrontendPort", "--host", "0.0.0.0") -WorkingDirectory $FrontendDir -PassThru

$pidPayload = @{
    backend_pid = $BackendProc.Id
    frontend_pid = $FrontendProc.Id
    backend_url = "http://127.0.0.1:$BackendPort"
    frontend_url = "http://localhost:$FrontendPort"
}
$pidPayload | ConvertTo-Json | Set-Content -Encoding UTF8 $PidFile

Write-Host ""
Write-Host "Started successfully:"
Write-Host "  Backend : http://127.0.0.1:$BackendPort (PID=$($BackendProc.Id))"
Write-Host "  Frontend: http://localhost:$FrontendPort (PID=$($FrontendProc.Id))"
Write-Host "PID file: $PidFile"
Write-Host ""
Write-Host "To stop both: .\stop-dev.ps1"
