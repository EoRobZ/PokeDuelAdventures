$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot
$utf8 = New-Object System.Text.UTF8Encoding($false)

try {
    $indexPath = Join-Path $PSScriptRoot 'index.html'
    $gamePath = Join-Path $PSScriptRoot 'game.js'
    $required = @('geography24.js','chapter20.js','firered-library.js','heartgold251-data.js','map-runtime43.js','MAPAS_BIBLIOTECA.html','map-library43.js','map-builder42.js','map-runtime42.js')
    foreach ($name in $required) {
        $p = Join-Path $PSScriptRoot $name
        if (-not (Test-Path -LiteralPath $p -PathType Leaf)) { throw "Arquivo necessario nao encontrado: $name. Extraia o ZIP na pasta principal do jogo, junto de index.html e game.js." }
    }
    if (-not (Test-Path -LiteralPath $indexPath -PathType Leaf)) { throw 'index.html nao encontrado. Esta nao parece ser a pasta principal do jogo.' }
    if (-not (Test-Path -LiteralPath $gamePath -PathType Leaf)) { throw 'game.js nao encontrado. Esta nao parece ser a pasta principal do jogo.' }

    $html = [IO.File]::ReadAllText($indexPath)
    $js = [IO.File]::ReadAllText($gamePath)
    $oldGate = "if(dest){if(S.map===6&&dest.map===7&&!S.leader)"
    $newGate = "if(dest){if(dest.requiredGate==='brock'&&!S.leader){msg('Derrote Brock para seguir.');return;}if(dest.requiredGate==='misty'&&!S.misty23){msg('Derrote Misty para seguir ate o Porto dos Ecos.');return;}if(dest.requiredGate==='trovao'&&!Campaign35.hasBadge(S,'trovao')){msg('Conquiste a Insignia Trovao para seguir.');return;}if(dest.requiredGate==='arcoiris'&&!Campaign35.hasBadge(S,'arcoiris')){msg('Conquiste a Insignia Arco-iris para seguir.');return;}if(dest.requiredGate==='alma'&&!Campaign35.hasBadge(S,'alma')){msg('Conquiste a Insignia Alma para seguir.');return;}if(dest.requiredGate==='pantano'&&!Campaign35.hasBadge(S,'pantano')){msg('Conquiste a Insignia Pantano para seguir.');return;}if(dest.requiredGate==='vulcao'&&!Campaign35.hasBadge(S,'vulcao')){msg('Conquiste a Insignia Vulcao para seguir.');return;}if(dest.requiredGate==='league'&&!Campaign35.leagueUnlocked(S)){msg('Conquiste as oito insignias para entrar no Planalto Indigo.');return;}if(dest.requiredGate==='champion'&&!Campaign35.ensure(S).league.completed){msg('Conclua a Liga antes de seguir para a Ilha do Silencio.');return;}if(S.map===6&&dest.map===7&&!S.leader)"
    if ($js.Contains($oldGate)) {
        $js = $js.Replace($oldGate, $newGate)
    } elseif (-not $js.Contains("dest.requiredGate==='brock'")) {
        throw 'O ponto de verificacao de progressao do game.js nao corresponde a esta versao. Nenhum arquivo foi alterado.'
    }

    $oldGuide = '$(''guide-grass'').textContent=S.map===0||S.map===6||S.map===10||S.map===11||S.map===12||S.map===13||S.map===14||S.map===15||S.map===16||S.map===17||S.map===18?'
    $newGuide = '$(''guide-grass'').textContent=S.map>=19?''Mapa personalizado · encontros ainda nao configurados'':S.map===0||S.map===6||S.map===10||S.map===11||S.map===12||S.map===13||S.map===14||S.map===15||S.map===16||S.map===17||S.map===18?'
    if ($js.Contains($oldGuide)) { $js = $js.Replace($oldGuide, $newGuide) }

    $gamePattern = '<script\s+src=["'']game\.js(?:\?[^"'']*)?["'']\s*>\s*</script>'
    $gameMatch = [regex]::Match($html, $gamePattern, [Text.RegularExpressions.RegexOptions]::IgnoreCase)
    if (-not $gameMatch.Success) { throw 'A tag de carregamento do game.js nao foi encontrada no index.html. Nenhum arquivo foi alterado.' }
    $tags = '<script src="map-builder42.js"></script><script src="mapas-ativos42.js"></script><script src="map-runtime42.js"></script><script src="mapas-personalizados43.js"></script><script src="map-runtime43.js"></script>'
    $html = [regex]::Replace($html, '<script\s+src=["''](?:map-builder42|mapas-ativos42|map-runtime42|mapas-personalizados43|map-runtime43)\.js(?:\?[^"'']*)?["'']\s*>\s*</script>', '', [Text.RegularExpressions.RegexOptions]::IgnoreCase)
    $gameMatch = [regex]::Match($html, $gamePattern, [Text.RegularExpressions.RegexOptions]::IgnoreCase)
    $html = $html.Substring(0, $gameMatch.Index) + $tags + $html.Substring($gameMatch.Index)

    $dataPath = Join-Path $PSScriptRoot 'mapas-personalizados43.js'
    $createData = -not (Test-Path -LiteralPath $dataPath -PathType Leaf)
    $legacyDataPath = Join-Path $PSScriptRoot 'mapas-ativos42.js'
    $createLegacyData = -not (Test-Path -LiteralPath $legacyDataPath -PathType Leaf)
    $stamp = Get-Date -Format 'yyyyMMdd_HHmmss'
    $backupDir = Join-Path $PSScriptRoot ("backup-patch43_" + $stamp)
    New-Item -ItemType Directory -Path $backupDir -Force | Out-Null
    Copy-Item -LiteralPath $indexPath -Destination (Join-Path $backupDir 'index.html')
    Copy-Item -LiteralPath $gamePath -Destination (Join-Path $backupDir 'game.js')
    if (-not $createData) { Copy-Item -LiteralPath $dataPath -Destination (Join-Path $backupDir 'mapas-personalizados43.js') }
    if (-not $createLegacyData) { Copy-Item -LiteralPath $legacyDataPath -Destination (Join-Path $backupDir 'mapas-ativos42.js') }

    $indexTemp = $indexPath + '.patch43.tmp'
    $gameTemp = $gamePath + '.patch43.tmp'
    [IO.File]::WriteAllText($indexTemp, $html, $utf8)
    [IO.File]::WriteAllText($gameTemp, $js, $utf8)
    Move-Item -LiteralPath $indexTemp -Destination $indexPath -Force
    Move-Item -LiteralPath $gameTemp -Destination $gamePath -Force
    if ($createLegacyData) { [IO.File]::WriteAllText($legacyDataPath, "// Mapas editados no Map Builder 4.2.`r`nglobalThis.LACOS_MAPAS_ATIVOS = {};`r`n", $utf8) }
    if ($createData) { [IO.File]::WriteAllText($dataPath, "// Biblioteca de mapas personalizada do Pokemon Lacos.`r`nglobalThis.LACOS_MAPAS_PERSONALIZADOS43 = [];`r`n", $utf8) }

    Write-Host ''
    Write-Host 'PATCH 4.3 INSTALADO COM SUCESSO!' -ForegroundColor Green
    Write-Host 'Biblioteca FireRed e kit visual HeartGold prontos.' -ForegroundColor Green
    Write-Host 'Os arquivos de mapas personalizados existentes foram preservados.' -ForegroundColor Green
    Write-Host ("Backup criado em: " + $backupDir) -ForegroundColor Yellow
    Write-Host 'Abra MAPAS_BIBLIOTECA.html para criar e conectar novos mapas.'
    Write-Host 'Os arquivos de salvamento do jogador nao foram modificados.'
    exit 0
}
catch {
    Write-Host ''
    Write-Host ('ERRO: ' + $_.Exception.Message) -ForegroundColor Red
    Write-Host 'Nenhum arquivo de salvamento do jogador foi alterado.'
    exit 1
}
