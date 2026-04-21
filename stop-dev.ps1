$ErrorActionPreference = "Stop"

$RepoRoot = $PSScriptRoot
$PidFile = Join-Path $RepoRoot ".dev-pids.json"

if (-not (Test-Path $PidFile)) {
    Write-Host "PID file not found: $PidFile"
    exit 0
}

$content = Get-Content -Raw $PidFile | ConvertFrom-Json
$pids = @($content.backend_pid, $content.frontend_pid) | Where-Object { $_ }

foreach ($pid in $pids) {
    try {
        Stop-Process -Id $pid -Force -ErrorAction Stop
        Write-Host "Stopped process PID=$pid"
    } catch {
        Write-Host "PID=$pid already stopped or not found"
    }
}

Remove-Item $PidFile -Force
Write-Host "Cleanup complete."
