@echo off
cd /d "%~dp0"
if not exist "downloads-assets" mkdir "downloads-assets"
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0IMPORTAR_BIBLIOTECA_EXTRA.ps1" -SomenteIndexar
if errorlevel 1 echo Houve um erro. Confira as mensagens acima.
echo.
echo Consulte RELATORIO_MAIS_ASSETS.txt. Reabra index.html.
pause
