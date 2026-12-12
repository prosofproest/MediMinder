@echo off
REM One-click start for Windows
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js 20 or newer is required. Get it from https://nodejs.org
  pause
  exit /b 1
)
if not exist node_modules call npm install
call npm start
pause
