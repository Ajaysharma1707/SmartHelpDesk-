@echo off
echo.
echo  ╔════════════════════════════════════════════════════╗
echo  ║       SmartHelpDesk — Launcher                     ║
echo  ║  Spring Boot Microservices + React JS              ║
echo  ╚════════════════════════════════════════════════════╝
echo.
echo  [STEP 0] Fixing PowerShell execution policy...
powershell -Command "Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned -Force" >nul 2>&1
echo   Done.
echo.
echo  [STEP 1] Launching the full startup script...
powershell -ExecutionPolicy Bypass -NoProfile -File "%~dp0start-everything.ps1"
