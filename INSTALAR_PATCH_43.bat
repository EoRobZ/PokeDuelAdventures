@echo off
setlocal
cd /d "%~dp0"
title Pokemon Lacos - Biblioteca de Mapas 4.3
echo.
echo ================================================
echo   POKEMON LACOS - BIBLIOTECA DE MAPAS 4.3
echo   FireRed + visual HeartGold + mapas conectados
echo ================================================
echo.
powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%~dp0INSTALAR_PATCH_43.ps1"
set "RC=%ERRORLEVEL%"
echo.
if not "%RC%"=="0" (
  echo A INSTALACAO NAO FOI CONCLUIDA.
  echo Envie uma foto desta janela para o ChatGPT.
) else (
  echo Instalacao concluida.
  echo Abra MAPAS_BIBLIOTECA.html para usar a biblioteca.
)
echo.
pause
exit /b %RC%
