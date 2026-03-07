@echo off
REM RiverAlert System Launcher
REM Double-click this file to start the server and dashboard

title RiverAlert System Launcher
color 0A

echo ========================================
echo    River Alert System Launcher
echo ========================================
echo.
echo Starting RiverAlert system...
echo.
echo This window will show system status.
echo The dashboard will open in your browser shortly.
echo.
echo IMPORTANT: Keep this window open while using RiverAlert!
echo To stop the system, close this window.
echo.
echo ========================================
echo.

REM Check if Node.js is installed
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Node.js is not installed!
    echo Please install Node.js from https://nodejs.org
    echo.
    pause
    exit /b 1
)

REM Check if we're in the right directory
if not exist "server\index.js" (
    echo ERROR: Cannot find server files!
    echo Please make sure you're running this from the riveralert folder.
    echo.
    pause
    exit /b 1
)

REM Check if dependencies are installed
if not exist "server\node_modules" (
    echo First time setup: Installing server dependencies...
    cd server
    call npm install
    cd ..
    echo.
)

if not exist "client\node_modules" (
    echo First time setup: Installing client dependencies...
    cd client
    call npm install
    cd ..
    echo.
)

echo [%TIME%] Starting backend server...
start "RiverAlert Server" cmd /k "cd server && node --experimental-sqlite index.js"

REM Wait for server to start
timeout /t 3 /nobreak >nul

echo [%TIME%] Starting dashboard...
start "RiverAlert Dashboard" cmd /k "cd client && npm run dev"

REM Wait for Vite to start
timeout /t 5 /nobreak >nul

echo.
echo ========================================
echo System started successfully!
echo ========================================
echo.
echo Dashboard: http://localhost:5173
echo Server API: http://localhost:3000
echo.
echo Opening dashboard in browser...
timeout /t 2 /nobreak >nul
start http://localhost:5173

echo.
echo System is now running!
echo Do NOT close the server or dashboard windows.
echo You can minimize this window.
echo.
echo Press any key to open the dashboard again...
pause >nul
start http://localhost:5173
echo.
echo Press any key to exit this launcher (system will keep running)...
pause >nul
