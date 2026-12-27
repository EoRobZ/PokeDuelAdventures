@echo off
setlocal
cd /d "%~dp0"
title Pokemon Lacos - Editor de Mapas Simplificado 4.4
echo.
echo ================================================
echo   POKEMON LACOS - EDITOR DE MAPAS 4.4
echo   Acesso simples dentro do jogo
echo ================================================
echo.
echo Aguarde enquanto o editor e integrado ao jogo...
echo.
powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%~dp0INSTALAR_PATCH_44.ps1"
set "RC=%ERRORLEVEL%"
echo.
if not "%RC%"=="0" (
  echo A INSTALACAO NAO FOI CONCLUIDA.
  echo Tire uma foto desta janela e envie ao ChatGPT.
) else (
  echo Instalacao concluida!
  echo Abra o jogo e clique em Editor de mapas.
)
echo.
pause
exit /b %RC%
