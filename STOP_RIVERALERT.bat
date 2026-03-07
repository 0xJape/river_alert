@echo off
REM RiverAlert System Stopper
REM Double-click this file to stop all RiverAlert processes

title RiverAlert System Stopper
color 0C

echo ========================================
echo    Stop RiverAlert System
echo ========================================
echo.
echo This will stop all running RiverAlert processes.
echo.
pause

echo.
echo Stopping Node.js processes...
taskkill /F /IM node.exe >nul 2>&1

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ========================================
    echo RiverAlert stopped successfully!
    echo ========================================
) else (
    echo.
    echo No RiverAlert processes found running.
)

echo.
pause
