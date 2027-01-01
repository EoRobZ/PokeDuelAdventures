@echo off
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0ATUALIZAR_JOHTO.ps1"
echo.
pause
