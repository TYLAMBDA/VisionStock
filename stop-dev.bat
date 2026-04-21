@echo off
setlocal

set "ROOT=%~dp0"
set "PID_FILE=%ROOT%.dev-pids.cmd"

if exist "%PID_FILE%" (
  call "%PID_FILE%"
) else (
  set BACKEND_PORT=8000
  set FRONTEND_PORT=5173
)

for %%P in (%BACKEND_PORT% %FRONTEND_PORT%) do (
  for /f "tokens=5" %%A in ('netstat -ano ^| findstr /R /C:":%%P .*LISTENING"') do (
    taskkill /PID %%A /F >nul 2>&1
  )
)

if exist "%PID_FILE%" del /Q "%PID_FILE%"

echo Stopped backend/frontend listeners on ports %BACKEND_PORT% and %FRONTEND_PORT%.
endlocal
