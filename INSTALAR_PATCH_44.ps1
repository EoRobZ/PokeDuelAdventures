$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot
$utf8 = New-Object System.Text.UTF8Encoding($false)

try {
    $indexPath = Join-Path $PSScriptRoot 'index.html'
    $gamePath  = Join-Path $PSScriptRoot 'game.js'
    $required = @(
        'geography24.js','chapter20.js','firered-library.js','heartgold251-data.js',
        'map-runtime43.js','MAPAS_BIBLIOTECA.html','map-library43.js',
        'map-builder42.js','map-runtime42.js','MAPAS_DEV.html','mapas-dev.js'
    )
    foreach ($name in $required) {
        if (-not (Test-Path -LiteralPath (Join-Path $PSScriptRoot $name) -PathType Leaf)) {
            throw "Arquivo necessario nao encontrado: $name. Extraia o ZIP na pasta principal, junto de index.html e game.js."
        }
    }
    if (-not (Test-Path -LiteralPath $indexPath -PathType Leaf)) { throw 'index.html nao encontrado. Selecione a pasta principal do jogo.' }
    if (-not (Test-Path -LiteralPath $gamePath -PathType Leaf)) { throw 'game.js nao encontrado. Selecione a pasta principal do jogo.' }

    $html = [IO.File]::ReadAllText($indexPath)
    $js = [IO.File]::ReadAllText($gamePath)

    # Preserva as travas de progressao da campanha ao inserir mapas personalizados.
    $oldGate = "if(dest){if(S.map===6&&dest.map===7&&!S.leader)"
    $newGate = "if(dest){if(dest.requiredGate==='brock'&&!S.leader){msg('Derrote Brock para seguir.');return;}if(dest.requiredGate==='misty'&&!S.misty23){msg('Derrote Misty para seguir ate o Porto dos Ecos.');return;}if(dest.requiredGate==='trovao'&&!Campaign35.hasBadge(S,'trovao')){msg('Conquiste a Insignia Trovao para seguir.');return;}if(dest.requiredGate==='arcoiris'&&!Campaign35.hasBadge(S,'arcoiris')){msg('Conquiste a Insignia Arco-iris para seguir.');return;}if(dest.requiredGate==='alma'&&!Campaign35.hasBadge(S,'alma')){msg('Conquiste a Insignia Alma para seguir.');return;}if(dest.requiredGate==='pantano'&&!Campaign35.hasBadge(S,'pantano')){msg('Conquiste a Insignia Pantano para seguir.');return;}if(dest.requiredGate==='vulcao'&&!Campaign35.hasBadge(S,'vulcao')){msg('Conquiste a Insignia Vulcao para seguir.');return;}if(dest.requiredGate==='league'&&!Campaign35.leagueUnlocked(S)){msg('Conquiste as oito insignias para entrar no Planalto Indigo.');return;}if(dest.requiredGate==='champion'&&!Campaign35.ensure(S).league.completed){msg('Conclua a Liga antes de seguir para a Ilha do Silencio.');return;}if(S.map===6&&dest.map===7&&!S.leader)"
    if ($js.Contains($oldGate)) {
        $js = $js.Replace($oldGate, $newGate)
    } elseif (-not $js.Contains("dest.requiredGate==='brock'")) {
        throw 'O ponto de progressao do game.js nao corresponde a esta versao. Nenhum arquivo foi alterado.'
    }

    $oldGuide = '$(''guide-grass'').textContent=S.map===0||S.map===6||S.map===10||S.map===11||S.map===12||S.map===13||S.map===14||S.map===15||S.map===16||S.map===17||S.map===18?'
    $newGuide = '$(''guide-grass'').textContent=S.map>=19?''Mapa personalizado · encontros ainda nao configurados'':S.map===0||S.map===6||S.map===10||S.map===11||S.map===12||S.map===13||S.map===14||S.map===15||S.map===16||S.map===17||S.map===18?'
    if ($js.Contains($oldGuide)) { $js = $js.Replace($oldGuide, $newGuide) }

    $gamePattern = '<script\s+src=["'']game\.js(?:\?[^"'']*)?["'']\s*>\s*</script>'
    $gameMatch = [regex]::Match($html, $gamePattern, [Text.RegularExpressions.RegexOptions]::IgnoreCase)
    if (-not $gameMatch.Success) { throw 'A tag do game.js nao foi encontrada no index.html. Nenhum arquivo foi alterado.' }

    # Botao na tela inicial e atalho durante a exploracao.
    $titleButton = '<button id="title-map-library44" type="button" class="quiet" onclick="window.location.href=''MAPAS_BIBLIOTECA.html''">Editor de mapas</button>'
    if (-not $html.Contains('id="title-map-library44"')) {
        $menuPattern = '(<button\s+id=["'']title-pilot21["''][^>]*>.*?</button>)'
        $updated = [regex]::Replace($html, $menuPattern, ('$1' + $titleButton), [Text.RegularExpressions.RegexOptions]::Singleline)
        if ($updated -eq $html) { throw 'Nao encontrei o menu inicial para inserir o atalho do editor. Nenhum arquivo foi alterado.' }
        $html = $updated
    }

    $headerButton = '<button id="map-library44" type="button" class="quiet" title="Abrir o editor de mapas" onclick="window.location.href=''MAPAS_BIBLIOTECA.html''">Editor de mapas</button>'
    if (-not $html.Contains('id="map-library44"')) {
        $headerPattern = '(<button\s+id=["'']rom-open["''][^>]*>.*?</button>)'
        $updated = [regex]::Replace($html, $headerPattern, ('$1' + $headerButton), [Text.RegularExpressions.RegexOptions]::Singleline)
        if ($updated -eq $html) { throw 'Nao encontrei a barra superior para inserir o atalho do editor. Nenhum arquivo foi alterado.' }
        $html = $updated
    }

    # Carrega os runtimes na ordem correta, antes do game.js, sem duplicar tags.
    $tags = '<script src="map-builder42.js"></script><script src="mapas-ativos42.js"></script><script src="map-runtime42.js"></script><script src="mapas-personalizados43.js"></script><script src="map-runtime43.js"></script>'
    $html = [regex]::Replace($html, '<script\s+src=["''](?:map-builder42|mapas-ativos42|map-runtime42|mapas-personalizados43|map-runtime43)\.js(?:\?[^"'']*)?["'']\s*>\s*</script>', '', [Text.RegularExpressions.RegexOptions]::IgnoreCase)
    $gameMatch = [regex]::Match($html, $gamePattern, [Text.RegularExpressions.RegexOptions]::IgnoreCase)
    if (-not $gameMatch.Success) { throw 'Nao foi possivel posicionar os scripts de mapas antes do game.js.' }
    $html = $html.Substring(0, $gameMatch.Index) + $tags + $html.Substring($gameMatch.Index)

    $dataPath = Join-Path $PSScriptRoot 'mapas-personalizados43.js'
    $legacyPath = Join-Path $PSScriptRoot 'mapas-ativos42.js'
    $createData = -not (Test-Path -LiteralPath $dataPath -PathType Leaf)
    $createLegacy = -not (Test-Path -LiteralPath $legacyPath -PathType Leaf)

    $stamp = Get-Date -Format 'yyyyMMdd_HHmmss'
    $backupDir = Join-Path $PSScriptRoot ("backup-patch44_" + $stamp)
    New-Item -ItemType Directory -Path $backupDir -Force | Out-Null
    Copy-Item -LiteralPath $indexPath -Destination (Join-Path $backupDir 'index.html')
    Copy-Item -LiteralPath $gamePath -Destination (Join-Path $backupDir 'game.js')
    if (-not $createData) { Copy-Item -LiteralPath $dataPath -Destination (Join-Path $backupDir 'mapas-personalizados43.js') }
    if (-not $createLegacy) { Copy-Item -LiteralPath $legacyPath -Destination (Join-Path $backupDir 'mapas-ativos42.js') }

    $indexTemp = $indexPath + '.patch44.tmp'
    $gameTemp = $gamePath + '.patch44.tmp'
    [IO.File]::WriteAllText($indexTemp, $html, $utf8)
    [IO.File]::WriteAllText($gameTemp, $js, $utf8)
    Move-Item -LiteralPath $indexTemp -Destination $indexPath -Force
    Move-Item -LiteralPath $gameTemp -Destination $gamePath -Force
    if ($createLegacy) { [IO.File]::WriteAllText($legacyPath, "// Dados do Map Builder 4.2.`r`nglobalThis.LACOS_MAPAS_ATIVOS = {};`r`n", $utf8) }
    if ($createData) { [IO.File]::WriteAllText($dataPath, "// Biblioteca de mapas personalizados do Pokemon Lacos.`r`nglobalThis.LACOS_MAPAS_PERSONALIZADOS43 = [];`r`n", $utf8) }

    Write-Host ''
    Write-Host 'PATCH 4.4 INSTALADO COM SUCESSO!' -ForegroundColor Green
    Write-Host 'O botao Editor de mapas foi adicionado ao menu inicial e a barra superior.' -ForegroundColor Green
    Write-Host 'A biblioteca FireRed e o visual HeartGold estao disponiveis na pagina do editor.' -ForegroundColor Green
    Write-Host ("Backup criado em: " + $backupDir) -ForegroundColor Yellow
    Write-Host 'Seus arquivos de salvamento nao foram modificados.'
    Write-Host 'Abra o jogo e clique em Editor de mapas.'
    exit 0
}
catch {
    Write-Host ''
    Write-Host ('ERRO: ' + $_.Exception.Message) -ForegroundColor Red
    Write-Host 'Nenhum arquivo de salvamento do jogador foi alterado.'
    exit 1
}
