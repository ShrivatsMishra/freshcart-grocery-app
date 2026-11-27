@echo off
echo ==============================================
echo       Starting FreshCart Application
echo ==============================================
echo.

cd /d "%~dp0"

echo [1/2] Starting Backend Server (port 3001)...
start "FreshCart Backend" cmd /k "cd /d ""%~dp0server"" && npm start"

timeout /t 2 /nobreak >nul

echo [2/2] Starting Frontend Vite Server (port 5173)...
start "FreshCart Frontend" cmd /k "cd /d ""%~dp0client"" && npm run dev"

timeout /t 2 /nobreak >nul

echo.
echo ==============================================
echo   FreshCart is launching!
echo   Frontend: http://localhost:5173
echo   Backend:  http://localhost:3001
echo ==============================================
start http://localhost:5173
