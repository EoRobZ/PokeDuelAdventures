$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
Set-Location -LiteralPath $PSScriptRoot
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
Add-Type -AssemblyName System.Drawing
$base = 'https://raw.githubusercontent.com/JaiGod/rpg-pixel-pack/main/'
$root = Join-Path $PSScriptRoot 'assets\external\rpg-pixel-pack'
[void](New-Item -ItemType Directory -Force -Path $root)
$catalog = Get-Content -LiteralPath 'asset-sources.json' -Raw -Encoding UTF8 | ConvertFrom-Json
function Test-Png($file,$w,$h) {
 if (!(Test-Path -LiteralPath $file -PathType Leaf)) { return $false }
 try { $bytes = [IO.File]::ReadAllBytes($file); if ($bytes.Length -lt 24 -or $bytes[0] -ne 137 -or $bytes[1] -ne 80 -or $bytes[2] -ne 78 -or $bytes[3] -ne 71) {return $false}; $im = [Drawing.Image]::FromFile($file); try { return ($im.Width -eq $w -and $im.Height -eq $h -and $im.RawFormat.Guid -eq [Drawing.Imaging.ImageFormat]::Png.Guid) } finally {$im.Dispose()} } catch { return $false }
}
$manifest = [ordered]@{}; $log = New-Object System.Collections.Generic.List[string]; $i=0
foreach ($a in $catalog) {
 $i++; $dest = Join-Path $root ($a.path.Replace('/','\')); $temp = $dest+'.part'
 [void](New-Item -ItemType Directory -Force -Path (Split-Path -Parent $dest))
 if (!(Test-Png $dest $a.width $a.height)) {
  try { Invoke-WebRequest -UseBasicParsing -Uri ($base+$a.path) -OutFile $temp -TimeoutSec 12; if (!(Test-Png $temp $a.width $a.height)) {throw 'PNG invalido ou dimensoes inesperadas'}; Move-Item -LiteralPath $temp -Destination $dest -Force } catch { $log.Add("FALHA $($a.id): $($_.Exception.Message)"); Write-Host "[$i/$($catalog.Count)] FALHA $($a.id)" -ForegroundColor Yellow; if(Test-Path -LiteralPath $temp){Remove-Item -LiteralPath $temp -Force}; continue }
 }
 $data = 'data:image/png;base64,'+[Convert]::ToBase64String([IO.File]::ReadAllBytes($dest)); $manifest[$a.id] = @{data=$data;category=$a.category;path=$a.path}; $log.Add("OK $($a.id)"); Write-Host "[$i/$($catalog.Count)] OK $($a.id)" -ForegroundColor Green
}
# Preserve a working previous manifest if nothing could be validated.
if($manifest.Count -gt 0){$js='window.VALE_EXTERNAL_ART = '+(ConvertTo-Json -InputObject $manifest -Depth 5 -Compress)+';'; [IO.File]::WriteAllText((Join-Path $PSScriptRoot 'external-art-data.js.tmp'),$js,[Text.UTF8Encoding]::new($false)); Move-Item -LiteralPath 'external-art-data.js.tmp' -Destination 'external-art-data.js' -Force }
try { Invoke-WebRequest -UseBasicParsing -Uri ($base+'LICENSE') -OutFile (Join-Path $root 'LICENSE.txt') -TimeoutSec 10 } catch { $log.Add('Nao foi possivel obter a copia da licenca. Consulte o repositorio original.') }
$log.Add("Total validado: $($manifest.Count) de $($catalog.Count)"); $log | Set-Content -LiteralPath 'RELATORIO_ASSETS_MAPA.txt' -Encoding UTF8
Write-Host "Total validado: $($manifest.Count) de $($catalog.Count)."; Write-Host 'Nenhum save ou sprite de Pokemon foi alterado.'
if ($manifest.Count -lt $catalog.Count) { exit 1 }
