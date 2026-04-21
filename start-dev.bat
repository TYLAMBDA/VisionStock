@echo off
setlocal enabledelayedexpansion

set "ROOT=%~dp0"
set "BACKEND_DIR=%ROOT%Backend"
set "FRONTEND_DIR=%ROOT%Frontend"
set "PID_FILE=%ROOT%.dev-pids.cmd"
set "BACKEND_PORT=8000"
set "FRONTEND_PORT=5173"

if not exist "%BACKEND_DIR%" (
  echo [error] Backend directory not found: "%BACKEND_DIR%"
  exit /b 1
)
if not exist "%FRONTEND_DIR%" (
  echo [error] Frontend directory not found: "%FRONTEND_DIR%"
  exit /b 1
)

set "VENV_PY=%BACKEND_DIR%\.venv\Scripts\python.exe"
if not exist "%VENV_PY%" (
  echo [backend] Creating virtual environment...
  pushd "%BACKEND_DIR%"
  python -m venv .venv
  popd
)

if not exist "%VENV_PY%" (
  echo [error] Failed to create backend virtual environment.
  exit /b 1
)

if not exist "%BACKEND_DIR%\.env" (
  if exist "%BACKEND_DIR%\.env.example" (
    copy /Y "%BACKEND_DIR%\.env.example" "%BACKEND_DIR%\.env" >nul
    echo [backend] Created .env from .env.example
  )
)

if /I "%1"=="--install" (
  echo [backend] Installing python dependencies...
  "%VENV_PY%" -m pip install -r "%BACKEND_DIR%\requirements.txt"

  echo [frontend] Installing npm dependencies...
  pushd "%FRONTEND_DIR%"
  call npm install
  popd
) else (
  if not exist "%FRONTEND_DIR%\node_modules" (
    echo [frontend] node_modules not found, installing dependencies...
    pushd "%FRONTEND_DIR%"
    call npm install
    popd
  )
)

echo [backend] Starting FastAPI on port %BACKEND_PORT%...
start "visionstock-backend" /D "%BACKEND_DIR%" cmd /c ""%VENV_PY%" -m uvicorn app.main:app --reload --host 127.0.0.1 --port %BACKEND_PORT%"

echo [frontend] Starting Vite on port %FRONTEND_PORT%...
start "visionstock-frontend" /D "%FRONTEND_DIR%" cmd /c "npm run dev -- --port %FRONTEND_PORT% --host 0.0.0.0"

> "%PID_FILE%" (
  echo @echo off
  echo set BACKEND_PORT=%BACKEND_PORT%
  echo set FRONTEND_PORT=%FRONTEND_PORT%
)

echo.
echo Started:
echo   Backend : http://127.0.0.1:%BACKEND_PORT%
echo   Frontend: http://localhost:%FRONTEND_PORT%
echo.
echo To stop: stop-dev.bat
echo.
endlocal
