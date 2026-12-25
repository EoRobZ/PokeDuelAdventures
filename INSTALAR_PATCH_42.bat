@echo off
setlocal
cd /d "%~dp0"
title Pokemon Lacos - Instalador Patch 4.2.1
echo.
echo ================================================
echo   POKEMON LACOS - PATCH 4.2.1
echo   Correcao da integracao dos mapas
echo ================================================
echo.
powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%~dp0INSTALAR_PATCH_42.ps1"
set "RC=%ERRORLEVEL%"
echo.
if not "%RC%"=="0" (
  echo A INSTALACAO NAO FOI CONCLUIDA.
  echo Copie esta mensagem ou tire uma foto para enviar ao ChatGPT.
) else (
  echo Instalacao concluida.
)
echo.
pause
exit /b %RC%
