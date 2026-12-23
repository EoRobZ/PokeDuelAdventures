@echo off
cd /d "%~dp0"
powershell.exe -NoProfile -Command "$base=(Get-Location).Path; if (!(Test-Path 'sprites/pokemon')) { Write-Host 'Pasta sprites/pokemon nao encontrada.'; exit 1 }; $p=@(Get-ChildItem -LiteralPath 'sprites/pokemon' -File -Recurse | Where-Object { $_.Extension -match '^\.(gif|png|webp|avif|jpg|jpeg)$' } | ForEach-Object { $_.FullName.Substring($base.Length+1).Replace('\','/') }); $json=ConvertTo-Json -InputObject $p -Compress; [IO.File]::WriteAllText((Join-Path $base 'sprite-manifest.js'), ('window.DUEL_SPRITE_PATHS = '+$json+';'), [Text.UTF8Encoding]::new($false)); Write-Host ('Arquivos de imagem encontrados: '+$p.Count)"
if errorlevel 1 (echo Falha ao indexar. Use Selecionar pasta pokemon no jogo.) else (echo Indice pronto. Abra index.html. Nenhuma imagem foi alterada.)
pause
