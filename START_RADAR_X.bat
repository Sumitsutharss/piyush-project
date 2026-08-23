@echo off
title RADAR-X — Autonomous Object Detection Console
color 0A
cls

echo ===============================================================================
echo                RADAR-X  //  TACTICAL CYBER DEFENSE CONSOLE
echo                   AUTONOMOUS OBJECT DETECTION SYSTEM
echo                 Team: RADARX  ^|  DRDO Project Interface
echo ===============================================================================
echo.

:: 1. Check if Node.js is installed
where node >nul 2>nul
if %errorlevel% neq 0 (
    color 0C
    echo [ERROR] Node.js is not installed on this computer!
    echo.
    echo Please install Node.js (LTS version) from: https://nodejs.org/
    echo Once installed, double-click this file again.
    echo.
    pause
    exit /b 1
)

:: 2. Check if node_modules exist, if not run npm install automatically
if not exist "node_modules\" (
    echo [SYSTEM] First-time setup detected. Installing required dependencies...
    echo Please wait a moment...
    echo.
    call npm install
    if %errorlevel% neq 0 (
        color 0C
        echo [ERROR] Failed to install dependencies. Please check your internet connection.
        pause
        exit /b 1
    )
    echo.
    echo [OK] Dependencies installed successfully!
    echo.
)

:: 3. Launch the dashboard server and open default browser automatically
echo [SYSTEM] Starting RADAR-X Tactical Core...
echo [SYSTEM] Opening dashboard in your browser at http://localhost:5173/
echo.
echo ===============================================================================
echo  INSTRUCTIONS FOR LIVE ARDUINO:
echo   1. Connect Arduino USB cable to PC
echo   2. On the dashboard screen, click [ CONNECT ARDUINO ]
echo   3. Select your Arduino COM Port (e.g. COM3, COM7) from the popup
echo   4. Keep this window open while using the Radar Console
echo ===============================================================================
echo.

:: Open browser after 2 seconds in the background
start "" cmd /c "timeout /t 2 /nobreak >nul & start http://localhost:5173/"

:: Start Vite dev server
call npm run dev -- --host

pause
