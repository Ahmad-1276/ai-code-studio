@echo off
REM AI Code Studio - One-Click Launcher for Windows
REM Double-click this file to start everything automatically

echo.
echo ============================================
echo        AI Code Studio Launcher
echo     Free AI-Powered Coding Assistant
echo ============================================
echo.

set "SCRIPT_DIR=%~dp0"
set "BACKEND_DIR=%SCRIPT_DIR%backend"
set "FRONTEND_DIR=%SCRIPT_DIR%frontend"

REM Check dependencies
echo Checking dependencies...

where python >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo Error: Python is not installed
    echo Please install Python 3.10+ from https://python.org
    pause
    exit /b 1
)

where node >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo Error: Node.js is not installed
    echo Please install Node.js 18+ from https://nodejs.org
    pause
    exit /b 1
)

echo [OK] Dependencies found

REM Check API keys
if not exist "%BACKEND_DIR%\.env" (
    echo Warning: .env file not found
    echo Creating from template...
    copy "%BACKEND_DIR%\.env.example" "%BACKEND_DIR%\.env"
    echo Please add your API keys to backend\.env
    echo.
    echo Get free API keys:
    echo   Groq: https://console.groq.com/keys
    echo   OpenRouter: https://openrouter.ai/keys
    echo.
    pause
)

REM Check ports
echo Checking ports...
netstat -ano | findstr ":8000 " >nul && (
    echo Port 8000 is in use. Please stop the process on port 8000.
    pause
    exit /b 1
)
netstat -ano | findstr ":3000 " >nul && (
    echo Port 3000 is in use. Please stop the process on port 3000.
    pause
    exit /b 1
)

REM Start Backend
echo.
echo Starting Backend (FastAPI)...

if not exist "%BACKEND_DIR%\venv" (
    echo Creating Python virtual environment...
    python -m venv "%BACKEND_DIR%\venv"
)

call "%BACKEND_DIR%\venv\Scripts\activate.bat"
pip install -q -r "%BACKEND_DIR%\requirements.txt"

start "AI Code Studio - Backend" cmd /c "cd /d "%BACKEND_DIR%" && uvicorn app.main:app --host 0.0.0.0 --port 8000"
echo [OK] Backend starting on port 8000

REM Wait for backend
echo Waiting for backend...
:wait_backend
timeout /t 2 /nobreak >nul
curl -s http://localhost:8000/health >nul 2>&1
if %ERRORLEVEL% NEQ 0 goto wait_backend
echo [OK] Backend ready

REM Start Frontend
echo.
echo Starting Frontend (Next.js)...

cd /d "%FRONTEND_DIR%"

if not exist "%FRONTEND_DIR%\node_modules" (
    echo Installing npm dependencies ^(this may take a few minutes^)...
    npm install
)

start "AI Code Studio - Frontend" cmd /c "cd /d "%FRONTEND_DIR%" && npm run dev"
echo [OK] Frontend starting on port 3000

REM Wait for frontend
echo Waiting for frontend...
:wait_frontend
timeout /t 2 /nobreak >nul
curl -s http://localhost:3000 >nul 2>&1
if %ERRORLEVEL% NEQ 0 goto wait_frontend
echo [OK] Frontend ready

REM All done!
echo.
echo ============================================
echo   AI Code Studio is running!
echo ============================================
echo.
echo   Frontend:  http://localhost:3000
echo   Backend:   http://localhost:8000
echo   API Docs:  http://localhost:8000/docs
echo.
echo Press any key to exit (servers will keep running)...
pause >nul

REM Open browser
start http://localhost:3000
