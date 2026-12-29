@echo off
setlocal
cd /d "%~dp0"
title Pokemon Lacos - Importador de Assets
powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%~dp0importar.ps1"
set "RC=%ERRORLEVEL%"
echo.
if not "%RC%"=="0" echo Consulte o relatorio para verificar arquivos pendentes.
pause
exit /b %RC%
