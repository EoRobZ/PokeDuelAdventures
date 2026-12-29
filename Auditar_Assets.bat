@echo off
setlocal
cd /d "%~dp0"
if not exist "%~dp0Auditar_Assets.ps1" (
  echo ERRO: extraia todos os arquivos do ZIP juntos.
  pause
  exit /b 1
)
powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%~dp0Auditar_Assets.ps1"
set "RESULT=%ERRORLEVEL%"
echo.
if not "%RESULT%"=="0" echo A auditoria nao foi concluida. Confira a mensagem acima.
pause
exit /b %RESULT%
