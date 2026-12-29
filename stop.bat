@echo off
echo.
echo  Stopping all SmartHelpDesk services...
echo.
taskkill /F /IM java.exe /T >nul 2>&1
taskkill /F /IM javaw.exe /T >nul 2>&1
taskkill /F /IM node.exe /T >nul 2>&1
echo  All services stopped.
echo.
timeout /t 2 /nobreak >nul
