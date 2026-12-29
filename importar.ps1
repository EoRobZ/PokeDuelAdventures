$ErrorActionPreference = 'Stop'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$ProgressPreference = 'SilentlyContinue'
function IsGame($dir) {
    return ((Test-Path -LiteralPath (Join-Path $dir 'index.html') -PathType Leaf) -and (Test-Path -LiteralPath (Join-Path $dir 'game.js') -PathType Leaf) -and (Test-Path -LiteralPath (Join-Path $dir 'assets') -PathType Container))
}
Write-Host '=== POKEMON LACOS | Importador de assets 1.0 ===' -ForegroundColor Cyan
Write-Host 'Nao substitui arquivos existentes. Nao altera saves nem codigo.'
$root = $null
foreach ($d in @($PSScriptRoot,(Split-Path $PSScriptRoot -Parent),(Join-Path $PSScriptRoot 'Pokemon_Arena'))) { if ($d -and (IsGame $d)) { $root=$d; break } }
if (-not $root) {
    $root = (Read-Host 'Cole o caminho da pasta que contem index.html e game.js').Trim().Trim('"')
    if (-not $root -or -not (IsGame $root)) { throw 'Pasta do jogo nao identificada. Nenhum download foi feito.' }
}
$root = (Resolve-Path -LiteralPath $root).Path
Write-Host "Destino: $root" -ForegroundColor Yellow
Write-Host '1 - Completo: sprites, icones, efeitos, sons, treinadores e Kenney'
Write-Host '2 - Somente sprites dos 151 Pokemon'
Write-Host '3 - Somente biblioteca complementar (sem sprites ativos)'
Write-Host '4 - Auditoria (sem baixar assets)'
$mode = Read-Host 'Escolha [1-4; Enter = 1]'
if (!$mode) {$mode='1'}
if ($mode -notin @('1','2','3','4')) {throw 'Opcao invalida.'}
if ($mode -ne '4') { if ((Read-Host 'Confirma esta pasta e operacao? [S/N]') -notmatch '^[sS]$') { exit 0 } }
$catalog = @(Import-Csv -LiteralPath (Join-Path $PSScriptRoot 'catalogo.csv'))
if ($mode -eq '2') {$catalog=@($catalog | Where-Object grupo -eq 'sprites')}
if ($mode -eq '3') {$catalog=@($catalog | Where-Object grupo -ne 'sprites')}
$logDir=Join-Path $root 'assets\asset-library\reports'
[IO.Directory]::CreateDirectory($logDir) | Out-Null
$report=Join-Path $logDir ('importacao-'+(Get-Date -Format 'yyyyMMdd-HHmmss-fff')+'.csv')
$results=New-Object 'System.Collections.Generic.List[object]'
function FindExisting($r,$dest) {
    if (Test-Path -LiteralPath $dest -PathType Leaf) {return $dest}
    if ($r.aliases) {
        $dir=Split-Path $dest -Parent
        $dirs=@($dir)
        if ((Split-Path $dir -Leaf) -eq 'animated-shiny') {$dirs+=Join-Path (Split-Path $dir -Parent) 'animated_shiny'}
        $relative=$r.destino.Replace('assets/pokemon/','pokemon/').Replace('/','\')
        $dirs+=Split-Path (Join-Path $root $relative) -Parent
        foreach($folder in $dirs) {foreach($alias in ($r.aliases -split '\|')) {foreach($ext in @('gif','png','webp','apng')) {
            $candidate=Join-Path $folder ($alias+'.'+$ext)
            if(Test-Path -LiteralPath $candidate -PathType Leaf){return $candidate}
        }}}
    }
    return $null
}
function TestMedia($path,$ext) {
    $stream=[IO.File]::OpenRead($path)
    try { $b=New-Object byte[] 12; $n=$stream.Read($b,0,12) } finally {$stream.Dispose()}
    if($n -lt 8){return $false}
    $head=[Text.Encoding]::ASCII.GetString($b)
    switch($ext.ToLowerInvariant()) {
        '.png' {return ($b[0] -eq 137 -and $head.Substring(1,3) -eq 'PNG' -and $b[4] -eq 13 -and $b[5] -eq 10)}
        '.gif' {return ($head.StartsWith('GIF87a') -or $head.StartsWith('GIF89a'))}
        '.ogg' {return $head.StartsWith('OggS')}
        '.zip' {return ($b[0] -eq 80 -and $b[1] -eq 75 -and $b[2] -eq 3 -and $b[3] -eq 4)}
        '.css' { $s=[IO.File]::ReadAllText($path); return ($s -match '\.pokesprite' -and $s -notmatch '(?i)<html|<!doctype') }
        default {return $false}
    }
}
function DownloadAsset($r,$dest) {
    [IO.Directory]::CreateDirectory((Split-Path $dest -Parent)) | Out-Null
    $tmp=$dest+'.'+[Guid]::NewGuid().ToString('N')+'.part'
    try {
        for($tryNo=1;$tryNo -le 2;$tryNo++) {
            try {
                Invoke-WebRequest -Uri $r.url -UseBasicParsing -TimeoutSec 30 -MaximumRedirection 5 -OutFile $tmp -ErrorAction Stop
                if(-not (TestMedia $tmp ([IO.Path]::GetExtension($dest)))){throw 'Formato recebido invalido'}
                if(Test-Path -LiteralPath $dest){return 'EXISTENTE'}
                [IO.File]::Move($tmp,$dest)
                return 'BAIXADO'
            } catch {
                if($tryNo -eq 2){throw}
                Start-Sleep -Milliseconds 700
            }
        }
    } finally {if(Test-Path -LiteralPath $tmp){Remove-Item -LiteralPath $tmp -Force}}
}
$failed=0;$i=0;$added=0;$existing=0;$missing=0
foreach($r in $catalog) {
    $i++
    $dest=Join-Path $root ($r.destino.Replace('/','\'))
    $actual=FindExisting $r $dest
    $detail=''
    if($actual){$status='EXISTENTE';$existing++;$detail=$actual}
    elseif($mode -eq '4'){$status='FALTANDO';$missing++}
    else {
        try { $status=DownloadAsset $r $dest; if($status -eq 'BAIXADO'){$added++}else{$existing++}; Start-Sleep -Milliseconds 100 }
        catch {$status='FALHOU';$failed++;$detail=$_.Exception.Message}
    }
    $results.Add([pscustomobject]@{grupo=$r.grupo;destino=$r.destino;status=$status;fonte=$r.url;detalhe=$detail})
    Write-Host ("[{0}/{1}] {2} {3}" -f $i,$catalog.Count,$status,$r.destino)
    # Relatorio incremental: se interrompido, os arquivos completos ficam disponiveis.
    if($i % 20 -eq 0){$results | Export-Csv -LiteralPath $report -NoTypeInformation -Encoding UTF8}
}
# Extract only PNG assets and original license from the optional Kenney archive.
if($mode -in @('1','3')) {
    $archive=Join-Path $root 'assets\asset-library\packs\kenney-particle-pack.zip'
    if(Test-Path -LiteralPath $archive -PathType Leaf){
        try {
            Add-Type -AssemblyName System.IO.Compression.FileSystem
            $z=[IO.Compression.ZipFile]::OpenRead($archive)
            $target=Join-Path $root 'assets\asset-library\battle-effects\kenney'
            [IO.Directory]::CreateDirectory($target)|Out-Null
            $count=0
            try {foreach($entry in $z.Entries){
                if($entry.Length -le 0 -or $entry.Length -gt 10485760){continue}
                if($entry.FullName -notmatch '/addons/kenney_particle_pack/.+\.png$' -and $entry.FullName -notmatch '/LICENSE\.txt$'){continue}
                $name=[IO.Path]::GetFileName($entry.FullName)
                if($name -notmatch '^[a-zA-Z0-9_. -]+$'){continue}
                $file=Join-Path $target $name
                if(-not (Test-Path -LiteralPath $file)){
                    $temp=$file+'.'+[Guid]::NewGuid().ToString('N')+'.part'
                    try {
                        [IO.Compression.ZipFileExtensions]::ExtractToFile($entry,$temp,$false)
                        if($name -match '\.png$' -and -not (TestMedia $temp '.png')){throw "PNG invalido: $name"}
                        [IO.File]::Move($temp,$file);$count++
                    }finally{if(Test-Path -LiteralPath $temp){Remove-Item -LiteralPath $temp -Force}}
                }
            }}finally{$z.Dispose()}
            $results.Add([pscustomobject]@{grupo='packs';destino=$target;status='EXTRAIDO';fonte='Kenney / Calinou';detalhe="$count arquivos novos"})
        }catch{$failed++;$results.Add([pscustomobject]@{grupo='packs';destino=$archive;status='FALHOU';fonte='Kenney / Calinou';detalhe=$_.Exception.Message})}
    }
}
$results | Export-Csv -LiteralPath $report -NoTypeInformation -Encoding UTF8
$credits=Join-Path $root 'assets\asset-library\FONTES-E-LICENCAS.txt'
if(-not(Test-Path -LiteralPath $credits)){Copy-Item -LiteralPath (Join-Path $PSScriptRoot 'FONTES-E-LICENCAS.txt') -Destination $credits}
Write-Host "`nNovos: $added | Preservados: $existing | Faltando: $missing | Falhas: $failed" -ForegroundColor Cyan
Write-Host "Relatorio: $report"
Write-Host 'Sprites ja compativeis com o resolvedor do jogo. Extras aguardam integracao.'
if($failed -gt 0){Write-Host 'Execute novamente para tentar apenas os arquivos ausentes.' -ForegroundColor Yellow;exit 2}
exit 0
