$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot
$utf8 = New-Object System.Text.UTF8Encoding($false)

try {
    $indexPath = Join-Path $PSScriptRoot 'index.html'
    $gamePath = Join-Path $PSScriptRoot 'game.js'
    $activeSource = Join-Path $PSScriptRoot 'dados_patch421\mapas-ativos42.js'
    $activeTarget = Join-Path $PSScriptRoot 'mapas-ativos42.js'

    foreach ($path in @($indexPath, $gamePath, $activeSource, (Join-Path $PSScriptRoot 'map-builder42.js'), (Join-Path $PSScriptRoot 'map-runtime42.js'))) {
        if (-not (Test-Path -LiteralPath $path -PathType Leaf)) {
            throw "Arquivo necessario nao encontrado: $path. Extraia o ZIP diretamente na pasta que contem index.html e game.js."
        }
    }

    $html = [IO.File]::ReadAllText($indexPath)
    $js = [IO.File]::ReadAllText($gamePath)

    $gamePattern = '<script\s+src=["'']game\.js(?:\?[^"'']*)?["'']\s*>\s*</script>'
    $gameMatch = [regex]::Match($html, $gamePattern, [Text.RegularExpressions.RegexOptions]::IgnoreCase)
    if (-not $gameMatch.Success) {
        throw 'A tag de carregamento do game.js nao foi encontrada. Nenhum arquivo do jogo foi alterado.'
    }

    $geoMatch = [regex]::Match($html, '<script\s+src=["''][^"'']*geography24\.js(?:\?[^"'']*)?["'']\s*>\s*</script>', [Text.RegularExpressions.RegexOptions]::IgnoreCase)
    $chapterMatch = [regex]::Match($html, '<script\s+src=["''][^"'']*chapter20\.js(?:\?[^"'']*)?["'']\s*>\s*</script>', [Text.RegularExpressions.RegexOptions]::IgnoreCase)
    if (-not $geoMatch.Success -or -not $chapterMatch.Success -or $geoMatch.Index -gt $gameMatch.Index -or $chapterMatch.Index -gt $gameMatch.Index) {
        throw 'A base do jogo nao carregou geography24.js e chapter20.js antes de game.js. Nenhum arquivo do jogo foi alterado.'
    }

    $oldCollision = '!Geography24.blocked.has(terrain[y][x])'
    $newCollision = '!(globalThis.LacosCollision42 ? globalThis.LacosCollision42(S.map,x,y,terrain[y][x]) : Geography24.blocked.has(terrain[y][x]))'
    if ($js.Contains($oldCollision)) {
        $js = $js.Replace($oldCollision, $newCollision)
    } elseif (-not $js.Contains($newCollision)) {
        throw 'O trecho de colisao do game.js nao corresponde a esta versao do jogo. Nenhum arquivo do jogo foi alterado.'
    }

    # Remove tags antigas/duplicadas do Patch 4.2 e reinsere na ordem correta,
    # depois de Geography24 e Chapter20 e imediatamente antes de game.js.
    $editorTagsPattern = '<script\s+src=["''](?:map-builder42|mapas-ativos42|map-runtime42)\.js(?:\?[^"'']*)?["'']\s*>\s*</script>'
    $html = [regex]::Replace($html, $editorTagsPattern, '', [Text.RegularExpressions.RegexOptions]::IgnoreCase)
    $gameMatch = [regex]::Match($html, $gamePattern, [Text.RegularExpressions.RegexOptions]::IgnoreCase)
    if (-not $gameMatch.Success) { throw 'Nao foi possivel reposicionar os scripts do Patch 4.2.' }

    $scripts = '<script src="map-builder42.js"></script><script src="mapas-ativos42.js"></script><script src="map-runtime42.js"></script>'
    $html = $html.Substring(0, $gameMatch.Index) + $scripts + $html.Substring($gameMatch.Index)

    # Back up the current files before replacing the active map data.
    $stamp = Get-Date -Format 'yyyyMMdd_HHmmss'
    $backupDir = Join-Path $PSScriptRoot ("backup-patch421_" + $stamp)
    New-Item -ItemType Directory -Path $backupDir -Force | Out-Null
    Copy-Item -LiteralPath $indexPath -Destination (Join-Path $backupDir 'index.html')
    Copy-Item -LiteralPath $gamePath -Destination (Join-Path $backupDir 'game.js')
    if (Test-Path -LiteralPath $activeTarget -PathType Leaf) {
        Copy-Item -LiteralPath $activeTarget -Destination (Join-Path $backupDir 'mapas-ativos42.js')
    }

    # Write the new files through temporary files to avoid partial writes.
    $indexTemp = $indexPath + '.patch421.tmp'
    $gameTemp = $gamePath + '.patch421.tmp'
    [IO.File]::WriteAllText($indexTemp, $html, $utf8)
    [IO.File]::WriteAllText($gameTemp, $js, $utf8)
    Copy-Item -LiteralPath $activeSource -Destination $activeTarget -Force
    Move-Item -LiteralPath $indexTemp -Destination $indexPath -Force
    Move-Item -LiteralPath $gameTemp -Destination $gamePath -Force

    Write-Host ''
    Write-Host 'PATCH 4.2.1 INSTALADO COM SUCESSO!' -ForegroundColor Green
    Write-Host 'Mapa aplicado: Vila Aurora (mapa 0).' -ForegroundColor Green
    Write-Host ("Backup criado em: " + $backupDir) -ForegroundColor Yellow
    Write-Host 'Agora abra o jogo normalmente. O arquivo de salvamento nao foi alterado.'
    exit 0
}
catch {
    Write-Host ''
    Write-Host ('ERRO: ' + $_.Exception.Message) -ForegroundColor Red
    Write-Host 'Nenhum salvamento do jogador foi alterado.'
    exit 1
}
