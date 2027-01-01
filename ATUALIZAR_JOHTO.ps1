$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$main = Join-Path $root 'index.html'
$utf8 = New-Object System.Text.UTF8Encoding($false)
if (!(Test-Path -LiteralPath $main -PathType Leaf)) { throw 'Coloque os arquivos do ZIP na pasta do jogo, ao lado de assets.' }
$src = [System.IO.File]::ReadAllText($main)
$oldSwitch = 'window.demo354=false;'
$demoSwitch = "window.demo354=!new URLSearchParams(location.search).has('campanha');"
if (!$src.Contains('id="recovery233-js"') -or !$src.Contains($oldSwitch)) { throw 'O index principal nao corresponde a versao 2.34. Substitua pelo index.html deste pacote primeiro.' }
$new = $src.Replace($oldSwitch,$demoSwitch)
$names = @('JOGAR_JOHTO.html','JOHTO_2_1.html','JOHTO_2_2.html','index-johto.html','index_johto.html')
$count = 0
foreach($name in $names) {
 $p=Join-Path $root $name
 if (!(Test-Path -LiteralPath $p -PathType Leaf)) { continue }
 $a=[System.IO.File]::ReadAllText($p)
 if ($a -eq $new){ Write-Host "$name ja atualizado."; continue }
 if (!$a.Contains('pokemon-lacos-johto-direto-354-v1') -or !$a.Contains($demoSwitch) -or !$a.Contains('pokemon-lacos-kanto-johto-353-v1')) {
   Write-Host "$name nao tem a mesma assinatura conhecida; preservado sem alteracao."
   continue
 }
 $back=$p+'.antes-2.34.bak'
 if (!(Test-Path -LiteralPath $back)){Copy-Item -LiteralPath $p -Destination $back}
 # Windows PowerShell 5.1 can convert a null File.Replace backup into an
 # invalid empty path. Use an ordinary verified copy, with rollback.
 $tag=[Guid]::NewGuid().ToString('N')
 $tmp=$p+'.'+$tag+'.tmp'
 $rollback=$p+'.'+$tag+'.rollback.bak'
 [System.IO.File]::Copy($p,$rollback,$false)
 $success=$false
 try {
   [System.IO.File]::WriteAllText($tmp,$new,$utf8)
   [System.IO.File]::Copy($tmp,$p,$true)
   if ([System.IO.File]::ReadAllText($p) -cne $new) {throw "Falha ao verificar $name"}
   $success=$true
   $count++
   Write-Host "$name agora usa a interface e motor 2.34; mesmo nome e slot de save."
 } catch {
   $problem=$_
   try { [System.IO.File]::Copy($rollback,$p,$true) }
   catch { throw "Nao foi possivel restaurar $name. O arquivo original esta em $rollback" }
   throw $problem
 } finally {
   if(Test-Path -LiteralPath $tmp){Remove-Item -LiteralPath $tmp}
   if($success -and (Test-Path -LiteralPath $rollback)){Remove-Item -LiteralPath $rollback}
 }
}
Write-Host "Entradas antigas atualizadas: $count"
Write-Host 'Nenhuma partida do navegador foi apagada. Abra normalmente o index.html, ou a mesma entrada antiga em que ja jogava.'
