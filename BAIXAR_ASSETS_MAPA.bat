@echo off
cd /d "%~dp0"
echo Vale dos Ecos - Importador de artes CC0
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0IMPORTAR_ASSETS_MAPA.ps1"
if errorlevel 1 (echo. & echo Alguns recursos nao puderam ser baixados. Veja o relatorio.)
echo.
echo Abra novamente index.html. A arte original continua disponivel.
pause
