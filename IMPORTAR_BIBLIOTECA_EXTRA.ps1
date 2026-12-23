param([switch]$SomenteIndexar)
$ErrorActionPreference='Stop'; $ProgressPreference='SilentlyContinue'
Set-Location -LiteralPath $PSScriptRoot
[Net.ServicePointManager]::SecurityProtocol=[Net.SecurityProtocolType]::Tls12
Add-Type -AssemblyName System.Drawing
Add-Type -AssemblyName System.IO.Compression.FileSystem
$root=Join-Path $PSScriptRoot 'assets\biblioteca-extra'
$manual=Join-Path $root 'importados'
$kenney=Join-Path $root 'kenney-rpg'
$town=Join-Path $root 'kenney-tiny-town'
$inbox=Join-Path $PSScriptRoot 'downloads-assets'
[void](New-Item -ItemType Directory -Force -Path $inbox)
$log=New-Object 'System.Collections.Generic.List[string]'
[void](New-Item -ItemType Directory -Force -Path $root,$manual)
function Import-Pack($destination,$label,$urls){
 if(Test-Path -LiteralPath (Join-Path $destination '_OK.txt')){Write-Host "Ja instalado: $label"; $log.Add("JA INSTALADO: $label");return}
 $zip=Join-Path $root '_pack.download.zip'; $tmp=Join-Path $root '_pack_temp'; $ok=$false
 foreach($url in $urls){try{
  Write-Host "Baixando ${label}: $url" -ForegroundColor Cyan
  Invoke-WebRequest -Uri $url -UseBasicParsing -OutFile $zip -TimeoutSec 150
  if((Get-Item -LiteralPath $zip).Length -gt 160MB){throw 'Arquivo maior que o limite de 160 MB'}
  if(Test-Path -LiteralPath $tmp){Remove-Item -LiteralPath $tmp -Force -Recurse}; [void](New-Item -ItemType Directory -Path $tmp)
  $archive=[IO.Compression.ZipFile]::OpenRead($zip)
  try{
   $prefix=[IO.Path]::GetFullPath($tmp)+[IO.Path]::DirectorySeparatorChar; $total=0L
   foreach($entry in $archive.Entries){$total+=$entry.Length;if($total -gt 1160MB){throw 'Limite descompactado excedido'};$dest=[IO.Path]::GetFullPath((Join-Path $tmp $entry.FullName));if(!$dest.StartsWith($prefix,[StringComparison]::OrdinalIgnoreCase)){throw 'Caminho inseguro no ZIP'}}
  }finally{$archive.Dispose()}
  $extract=[IO.Compression.ZipFile]::OpenRead($zip)
  try{foreach($entry in $extract.Entries){
   if(!$entry.Name){continue};$ext=[IO.Path]::GetExtension($entry.Name).ToLowerInvariant()
   if($ext -notin @('.png','.jpg','.jpeg','.webp','.gif','.wav','.ogg','.mp3','.txt','.md','.json','.tsx','.tmx','.pdf') -and $entry.Name -notmatch '^LICENSE'){continue}
   $dest=[IO.Path]::GetFullPath((Join-Path $tmp $entry.FullName));[void](New-Item -ItemType Directory -Force -Path ([IO.Path]::GetDirectoryName($dest)));[IO.Compression.ZipFileExtensions]::ExtractToFile($entry,$dest,$true)
  }}finally{$extract.Dispose()}
  if(!(Get-ChildItem -LiteralPath $tmp -Filter '*.png' -Recurse -File | Select-Object -First 1)){throw 'Pacote sem PNGs'}
  if(Test-Path -LiteralPath $destination){throw 'Pasta de pacote existente sem marcador. Renomeie-a para preservar seus arquivos e tente novamente.'}
  Set-Content -LiteralPath (Join-Path $tmp '_OK.txt') -Value "$label | CC0 | $url" -Encoding UTF8
  Move-Item -LiteralPath $tmp -Destination $destination
  $log.Add("OK ${label}: $url"); $ok=$true;break
 }catch{$log.Add("FALHA download ${label}: $($_.Exception.Message)");Write-Host $_.Exception.Message -ForegroundColor Yellow}finally{if(Test-Path -LiteralPath $zip){Remove-Item -LiteralPath $zip -Force};if(Test-Path -LiteralPath $tmp){Remove-Item -LiteralPath $tmp -Force -Recurse}}}
 if(!$ok){Write-Host 'Nao foi possivel baixar. Os recursos anteriores serao mantidos.' -ForegroundColor Yellow}
}
# Prefer official Kenney URLs where known; stable CC0 mirror is a fallback.
$mirror='https://raw.githubusercontent.com/bill2432/kenney-2d-mirror/main/packs/'
if(!$SomenteIndexar){
 Import-Pack $kenney 'Kenney Roguelike RPG' @('https://kenney.nl/media/pages/assets/roguelike-rpg-pack/12c03cd78b-1677697420/kenney_roguelike-rpg-pack.zip',($mirror+'roguelike-rpg-pack.zip'))
 Import-Pack $town 'Kenney Tiny Town' @('https://kenney.nl/media/pages/assets/tiny-town/a415fbeb49-1735736916/kenney_tiny-town.zip',($mirror+'tiny-town.zip'))
 Import-Pack (Join-Path $root 'kenney-tiny-dungeon') 'Kenney Tiny Dungeon' @('https://kenney.nl/media/pages/assets/tiny-dungeon/f8422efb44-1674742415/kenney_tiny-dungeon.zip',($mirror+'tiny-dungeon.zip'))
 Import-Pack (Join-Path $root 'kenney-characters') 'Kenney Roguelike Characters' @('https://kenney.nl/media/pages/assets/roguelike-characters/53ffff4133-1729196490/kenney_roguelike-characters.zip')
 Import-Pack (Join-Path $root 'kenney-foliage') 'Kenney Foliage' @(($mirror+'foliage-pack.zip'))
 Import-Pack (Join-Path $root 'kenney-urban') 'Kenney RPG Urban' @(($mirror+'rpg-urban-pack.zip'))
 Import-Pack (Join-Path $root 'ninja-adventure') 'Ninja Adventure (arte do projeto de exemplo)' @('https://codeload.github.com/pixel-boy/NinjaAdventure/zip/refs/heads/main')
 Import-Pack (Join-Path $root 'superpowers') 'Superpowers Asset Packs' @('https://codeload.github.com/sparklinlabs/superpowers-asset-packs/zip/refs/heads/master')
}
# Optional manual downloads: user must have permission to use the contents.
# Never execute any file in an archive. Extract only non-executable asset formats.
foreach($archiveFile in @(Get-ChildItem -LiteralPath $inbox -File -Filter '*.zip')){
 $slug=($archiveFile.BaseName -replace '[^a-zA-Z0-9_-]','_');$hash=(Get-FileHash -LiteralPath $archiveFile.FullName -Algorithm SHA256).Hash.Substring(0,8)
 $dest=Join-Path $manual ($slug+'_'+$hash)
 if(Test-Path -LiteralPath (Join-Path $dest '_OK.txt')){continue}
 $tmp=Join-Path $manual ('.pending_'+[Guid]::NewGuid().ToString('N'));$arc=$null
 try{
  [void](New-Item -ItemType Directory -Path $tmp);$arc=[IO.Compression.ZipFile]::OpenRead($archiveFile.FullName);$total=0L;$prefix=[IO.Path]::GetFullPath($tmp)+[IO.Path]::DirectorySeparatorChar
  foreach($entry in $arc.Entries){
   $total+=$entry.Length;if($total -gt 450MB){throw 'Limite descompactado excedido'}
   if(!$entry.Name){continue};$target=[IO.Path]::GetFullPath((Join-Path $tmp $entry.FullName));if(!$target.StartsWith($prefix,[StringComparison]::OrdinalIgnoreCase)){throw 'Caminho inseguro no ZIP'}
   if([IO.Path]::GetExtension($entry.Name).ToLowerInvariant() -notin @('.png','.jpg','.jpeg','.webp','.gif','.wav','.ogg','.mp3','.txt','.md','.json','.tsx','.tmx','.pdf')){continue}
   [void](New-Item -ItemType Directory -Force -Path ([IO.Path]::GetDirectoryName($target)));[IO.Compression.ZipFileExtensions]::ExtractToFile($entry,$target,$true)
  }
  $arc.Dispose();$arc=$null
  if(Test-Path -LiteralPath $dest){throw 'Pasta existente sem marcador; preservada'}
  Set-Content -LiteralPath (Join-Path $tmp '_OK.txt') -Value 'Importado pelo usuario. Conferir licenca original.';Move-Item -LiteralPath $tmp -Destination $dest;$log.Add("OK manual: $($archiveFile.Name)")
 }catch{$log.Add("FALHA manual $($archiveFile.Name): $($_.Exception.Message)")}finally{if($arc){$arc.Dispose()};if(Test-Path -LiteralPath $tmp){Remove-Item -LiteralPath $tmp -Recurse -Force}}
}
# Extract individual 16px tiles from the known Kenney transparent atlas when present.
if(Test-Path -LiteralPath $kenney){
 $sheet=Get-ChildItem -LiteralPath $kenney -Filter 'roguelikeSheet_transparent.png' -Recurse -File | Select-Object -First 1
 $slice=Join-Path $kenney 'tiles-separados'
 if($sheet -and !(Test-Path -LiteralPath (Join-Path $slice '_OK.txt'))){
  $bmp=$null
  try{
   $bmp=[Drawing.Bitmap]::new($sheet.FullName)
   if(($bmp.Width -in @(968,969)) -and ($bmp.Height -in @(526,527))){
    [void](New-Item -ItemType Directory -Force -Path $slice)
    for($y=0;$y -lt 31;$y++){for($x=0;$x -lt 57;$x++){
     $tile=$bmp.Clone([Drawing.Rectangle]::new($x*17,$y*17,16,16),[Drawing.Imaging.PixelFormat]::Format32bppArgb)
     try{$path=Join-Path $slice ('tile_{0:D2}_{1:D2}.png' -f $y,$x);if(!(Test-Path -LiteralPath $path)){$tile.Save($path,[Drawing.Imaging.ImageFormat]::Png)}}finally{$tile.Dispose()}
    }}
    Set-Content -LiteralPath (Join-Path $slice '_OK.txt') -Value 'Kenney CC0, recortes de 16x16, espacamento 1px.'
   }
  }catch{$log.Add("Falha ao separar atlas: $($_.Exception.Message)")}finally{if($bmp){$bmp.Dispose()}}
 }
}
# Index only small PNGs from the approved Kenney pack and manually extracted asset folders.
$entries=New-Object 'System.Collections.Generic.List[object]'; $files=@()
foreach($folder in @(Get-ChildItem -LiteralPath $root -Directory | Where-Object {$_.Name -notlike '_*'})){ $files+=@(Get-ChildItem -LiteralPath $folder.FullName -Filter '*.png' -Recurse -File | Sort-Object FullName) }
$base=$PSScriptRoot.TrimEnd('\')+'\';$seen=New-Object 'System.Collections.Generic.HashSet[string]'
foreach($file in $files){
 if($entries.Count -ge 12000){$log.Add('Limite de 12000 PNGs indexados.');break}
 if($file.Length -gt 512KB){continue};$im=$null;$bmp=$null
 try{
  $im=[Drawing.Image]::FromFile($file.FullName);$w=$im.Width;$h=$im.Height
  if($im.RawFormat.Guid -ne [Drawing.Imaging.ImageFormat]::Png.Guid -or $w -lt 8 -or $h -lt 8 -or $w -gt 96 -or $h -gt 96){continue}
  $bmp=[Drawing.Bitmap]::new($im);$transparent=0;$solid=0
  for($y=0;$y -lt $h;$y++){for($x=0;$x -lt $w;$x++){ $a=$bmp.GetPixel($x,$y).A;if($a -lt 32){$transparent++};if($a -gt 180){$solid++}}}
  $rel=$file.FullName.Substring($base.Length).Replace('\','/');if(!$seen.Add($rel)){continue}
  $pack=if($file.FullName.StartsWith($kenney+'\',[StringComparison]::OrdinalIgnoreCase)){'Kenney RPG'}elseif($file.FullName.StartsWith($town+'\',[StringComparison]::OrdinalIgnoreCase)){'Kenney Tiny Town'}else{$rel.Split('/')[2]}
  $entries.Add([ordered]@{name=$file.Name;src=$rel;pack=$pack;w=$w;h=$h;alpha=($transparent -ge $w*$h*.12 -and $solid -ge $w*$h*.1)})
 }catch{$log.Add("Ignorado: $($file.Name)")}finally{if($bmp){$bmp.Dispose()};if($im){$im.Dispose()}}
}
$log.Add('PNG maiores e audio permanecem nas pastas de origem; nao sao aplicados automaticamente.')
$json=ConvertTo-Json -InputObject @($entries.ToArray()) -Depth 4 -Compress
if(!$json){$json='[]'}
# Atomic manifest update; the 0.11 manifest, save and Pokemon sprites are never touched.
$target=Join-Path $PSScriptRoot 'extra-art-data.js';[IO.File]::WriteAllText($target+'.tmp','window.VALE_EXTRA_ART = '+$json+';',[Text.UTF8Encoding]::new($false));Move-Item -LiteralPath ($target+'.tmp') -Destination $target -Force
$log.Add("Total indexado: $($entries.Count)");$log | Set-Content -LiteralPath 'RELATORIO_MAIS_ASSETS.txt' -Encoding UTF8
Write-Host "$($entries.Count) PNGs pequenos indexados. Abra index.html e clique em Decoracao." -ForegroundColor Green
