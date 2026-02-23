@echo off
echo ========================================================
echo BNMIT SKIN DISEASE CLASSIFIER - LAUNCHER
echo ========================================================

:: Check if Python is installed
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo Error: Python is not installed or not in PATH.
    pause
    exit /b
)

:: Check if Node is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo Error: Node.js is not installed or not in PATH.
    pause
    exit /b
)

echo.
echo [1/2] Starting Backend Server...
start "Flask Backend" cmd /k "call .venv\Scripts\activate & python app.py"

echo.
echo [2/2] Starting Frontend Server...
cd frontend
start "React Frontend" cmd /k "npm run dev"

echo.
echo ========================================================
echo App is running!
echo Backend: http://localhost:5000
echo Frontend: http://localhost:5173 (check terminal for exact port)
echo ========================================================
