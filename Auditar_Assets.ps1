# Windows PowerShell 5.1; offline, leitura dos assets. Nenhum asset e modificado.
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
function Find-Assets([string]$p) {
    if ([string]::IsNullOrWhiteSpace($p)) { return $null }
    $p = $p.Trim().Trim('"')
    if (-not (Test-Path -LiteralPath $p -PathType Container)) { return $null }
    $d = Get-Item -LiteralPath $p
    if ($d.Name -ieq 'assets') { return $d.FullName }
    $child = Join-Path $d.FullName 'assets'
    if (Test-Path -LiteralPath $child -PathType Container) { return (Get-Item -LiteralPath $child).FullName }
    return $null
}
function Get-ImageInfo([string]$path,[string]$ext) {
    $result = [ordered]@{ largura=''; altura=''; quadros=''; animacao='indeterminada'; leitura='OK' }
    $s=$null; $im=$null; $br=$null
    try {
        if ($ext -eq '.webp') {
            $s=[IO.File]::Open($path,'Open','Read','ReadWrite'); $br=New-Object IO.BinaryReader($s)
            $b=$br.ReadBytes(30)
            if ($b.Length -lt 25 -or [Text.Encoding]::ASCII.GetString($b,0,4) -ne 'RIFF' -or [Text.Encoding]::ASCII.GetString($b,8,4) -ne 'WEBP') { throw 'Cabeçalho WebP inválido' }
            $kind=[Text.Encoding]::ASCII.GetString($b,12,4)
            if ($kind -eq 'VP8X' -and $b.Length -ge 30) {
                $result.largura=1+[int]$b[24]+256*[int]$b[25]+65536*[int]$b[26]
                $result.altura=1+[int]$b[27]+256*[int]$b[28]+65536*[int]$b[29]
                if ($b[20] -band 2) { $result.animacao='sim'; $result.quadros='' } else { $result.animacao='nao'; $result.quadros=1 }
            } elseif ($kind -eq 'VP8L' -and $b[20] -eq 47) {
                $result.largura=1+([int]$b[21] -bor (([int]$b[22] -band 63) -shl 8))
                $result.altura=1+(([int]$b[22] -shr 6) -bor ([int]$b[23] -shl 2) -bor (([int]$b[24] -band 15) -shl 10))
                $result.animacao='nao';$result.quadros=1
            } elseif ($kind -eq 'VP8 ' -and $b.Length -ge 30 -and $b[23] -eq 157 -and $b[24] -eq 1 -and $b[25] -eq 42) {
                $result.largura=[BitConverter]::ToUInt16($b,26) -band 16383
                $result.altura=[BitConverter]::ToUInt16($b,28) -band 16383
                $result.animacao='nao';$result.quadros=1
            } else { throw 'Formato WebP não identificado' }
        } elseif ($ext -in '.png','.apng') {
            $s=[IO.File]::Open($path,'Open','Read','ReadWrite');$br=New-Object IO.BinaryReader($s)
            $b=$br.ReadBytes(24)
            if ($b.Length -lt 24 -or [BitConverter]::ToString($b,0,8) -ne '89-50-4E-47-0D-0A-1A-0A' -or [Text.Encoding]::ASCII.GetString($b,12,4) -ne 'IHDR') { throw 'Cabeçalho PNG inválido' }
            $result.largura=[int64]$b[16]*16777216+[int64]$b[17]*65536+[int64]$b[18]*256+$b[19]
            $result.altura=[int64]$b[20]*16777216+[int64]$b[21]*65536+[int64]$b[22]*256+$b[23]
            $result.animacao='nao';$result.quadros=1
            $s.Position=8
            while ($s.Position+12 -le $s.Length) {
                $h=$br.ReadBytes(8); $len=[int64]$h[0]*16777216+[int64]$h[1]*65536+[int64]$h[2]*256+$h[3]
                $kind=[Text.Encoding]::ASCII.GetString($h,4,4)
                if ($s.Position+$len+4 -gt $s.Length) { throw 'Chunk PNG incompleto' }
                if ($kind -eq 'acTL' -and $len -eq 8) {
                    $n=$br.ReadBytes(4); $result.quadros=[int64]$n[0]*16777216+[int64]$n[1]*65536+[int64]$n[2]*256+$n[3]
                    if ($result.quadros -gt 1) { $result.animacao='sim' }; break
                }
                if ($kind -in 'IDAT','IEND') { break }
                $s.Position += $len+4
            }
        } elseif ($ext -eq '.svg') {
            $result.leitura='SVG: dimensões e animação não verificadas'
        } else {
            $s=[IO.File]::Open($path,'Open','Read','ReadWrite');$im=[Drawing.Image]::FromStream($s,$false,$false)
            $result.largura=$im.Width; $result.altura=$im.Height
            $result.quadros=1;$result.animacao='nao'
            if ($ext -eq '.gif') {
                $result.quadros=$im.GetFrameCount([Drawing.Imaging.FrameDimension]::Time)
                if ($result.quadros -gt 1) { $result.animacao='sim' }
            }
        }
        if ($result.largura -ne '' -and ($result.largura -le 0 -or $result.altura -le 0)) { throw 'Dimensões inválidas' }
    } catch { $result.leitura='ERRO: '+$_.Exception.Message; $result.animacao='indeterminada' }
    finally { if ($im) {$im.Dispose()}; if ($br) {$br.Dispose()} elseif ($s) {$s.Dispose()} }
    return $result
}
function Save-Csv($rows,[string]$path,[string]$emptyHeader) {
    if ($null -ne $rows -and $rows.Count -gt 0) { $rows | Export-Csv -LiteralPath $path -NoTypeInformation -Encoding UTF8 }
    else { Set-Content -LiteralPath $path -Value $emptyHeader -Encoding UTF8 }
}
try {
    Write-Host '=== POKEMON LACOS | AUDITOR DE ASSETS 1.0 ===' -ForegroundColor Cyan
    $assets=Find-Assets $PSScriptRoot
    if (-not $assets) { $assets=Find-Assets (Split-Path -Parent $PSScriptRoot) }
    if (-not $assets) { $assets=Find-Assets 'D:\JOGOS\Pokemon_Arena\Pokemon_Arena' }
    while (-not $assets) {
        $p=Read-Host 'Informe a pasta do jogo ou a pasta assets (Enter para cancelar)'
        if (-not $p) { exit 0 }; $assets=Find-Assets $p
        if (-not $assets) { Write-Host 'Pasta assets não encontrada.' -ForegroundColor Yellow }
    }
    Write-Host "Pasta encontrada: $assets" -ForegroundColor Green
    $p=Read-Host 'Enter para auditar esta pasta, ou informe outro caminho'
    if ($p) { $assets=Find-Assets $p; if (-not $assets) { throw 'Pasta alternativa inválida.' } }
    $game=Split-Path -Parent $assets
    $stamp=Get-Date -Format 'yyyyMMdd_HHmmss_fff'
    $out=Join-Path $game ('Auditoria_Assets_'+$stamp)
    New-Item -ItemType Directory -Path $out | Out-Null
    Add-Type -AssemblyName System.Drawing
    $errors=New-Object 'System.Collections.Generic.List[object]'
    $files=New-Object 'System.Collections.Generic.List[object]'
    $stack=New-Object 'System.Collections.Generic.Stack[string]';$stack.Push($assets)
    while ($stack.Count -gt 0) {
        $dir=$stack.Pop()
        try { $items=@(Get-ChildItem -LiteralPath $dir -Force -ErrorAction Stop) }
        catch { $errors.Add([pscustomobject]@{caminho=$dir;erro=$_.Exception.Message});continue }
        foreach ($f in $items) {
            if ($f.Attributes -band [IO.FileAttributes]::ReparsePoint) { $errors.Add([pscustomobject]@{caminho=$f.FullName;erro='Link/junção ignorado por segurança'});continue }
            if ($f.PSIsContainer) { $stack.Push($f.FullName) } else { $files.Add($f) }
        }
    }
    Write-Host ("{0} arquivos encontrados. Lendo metadados..." -f $files.Count)
    $images=@('.png','.apng','.gif','.webp','.jpg','.jpeg','.bmp','.ico','.tif','.tiff','.svg')
    $audio=@('.ogg','.mp3','.wav','.m4a','.aac','.flac','.opus','.mid','.midi')
    $inventory=New-Object 'System.Collections.Generic.List[object]'
    $lookup=@{}; $i=0
    foreach ($f in $files) {
        $i++;if ($i%200 -eq 0) { Write-Host "Analisando $i / $($files.Count)" }
        $rel='assets/'+$f.FullName.Substring($assets.Length).TrimStart([char[]]@('\','/')).Replace('\','/')
        $parts=$rel.Split('/');$group=if($parts.Length -gt 2){$parts[1]}else{'(raiz)'}
        $sub=if($parts.Length -gt 3){$parts[1]+'/'+$parts[2]}else{$group}
        $ext=$f.Extension.ToLowerInvariant()
        $kind=if($ext -in $images){'imagem'}elseif($ext -in $audio){'audio'}elseif($ext -in '.zip','.rar','.7z'){'pacote'}elseif($ext -in '.mp4','.webm','.avi'){'video'}else{'outro'}
        $meta=@{largura='';altura='';quadros='';animacao='';leitura='não aplicável'}
        if ($kind -eq 'imagem') {$meta=Get-ImageInfo $f.FullName $ext}
        if ($f.Length -eq 0) {$meta.leitura='ERRO: arquivo vazio'}
        $row=[pscustomobject][ordered]@{caminho=$rel;caminho_completo=$f.FullName;pasta=$group;subpasta=$sub;nome=$f.Name;extensao=$ext;tipo=$kind;bytes=$f.Length;largura=$meta.largura;altura=$meta.altura;quadros=$meta.quadros;animacao=$meta.animacao;leitura=$meta.leitura;sha256_duplicatas=''}
        $inventory.Add($row);$lookup[$rel]=$row
    }
    Write-Host 'Comparando arquivos de mesmo tamanho (SHA-256)...'
    $duplicates=New-Object 'System.Collections.Generic.List[object]'
    $dupeId=0
    foreach ($sizeGroup in @($inventory | Where-Object bytes -gt 0 | Group-Object bytes | Where-Object Count -gt 1)) {
        foreach ($r in $sizeGroup.Group) {
            try {$r.sha256_duplicatas=(Get-FileHash -LiteralPath $r.caminho_completo -Algorithm SHA256).Hash}
            catch {$errors.Add([pscustomobject]@{caminho=$r.caminho;erro=('Hash: '+$_.Exception.Message)})}
        }
        foreach ($hashGroup in @($sizeGroup.Group | Where-Object sha256_duplicatas | Group-Object sha256_duplicatas | Where-Object Count -gt 1)) {
            $dupeId++
            foreach ($r in $hashGroup.Group) {$duplicates.Add([pscustomobject]@{grupo=$dupeId;copias=$hashGroup.Count;bytes=$r.bytes;sha256=$hashGroup.Name;caminho=$r.caminho})}
        }
    }
    $folders=@($inventory | Group-Object subpasta | Sort-Object Name | ForEach-Object { $g=$_.Group;[pscustomobject]@{pasta=$_.Name;arquivos=$_.Count;bytes=($g|Measure-Object bytes -Sum).Sum;imagens=@($g|Where-Object tipo -eq 'imagem').Count;animados=@($g|Where-Object animacao -eq 'sim').Count;audios=@($g|Where-Object tipo -eq 'audio').Count} })
    Write-Host 'Conferindo catálogo do importador anterior...'
    $catalogPath=Join-Path $PSScriptRoot 'catalogo_importador.csv'
    $catalog=New-Object 'System.Collections.Generic.List[object]'
    if (Test-Path -LiteralPath $catalogPath -PathType Leaf) {
        foreach ($c in Import-Csv -LiteralPath $catalogPath -Encoding UTF8) {
            $dest=$c.destino.Replace('\','/');$candidates=@($dest)
            if ($c.grupo -eq 'sprites' -and $c.aliases) {
                $parent=$dest.Substring(0,$dest.LastIndexOf('/'));$ext=[IO.Path]::GetExtension($dest)
                $parents=@($parent);if($parent -eq 'assets/pokemon/animated-shiny'){$parents+= 'assets/pokemon/animated_shiny'}
                $extensions=if($parent -match '/animated'){ @($ext,'.webp','.png','.apng','.gif') }else{@($ext,'.webp','.gif')}
                foreach ($folder in $parents) {foreach($alias in $c.aliases.Split('|')) {foreach($e in $extensions){$candidates+= "$folder/$alias$e"}}}
            }
            $present=@($candidates | Select-Object -Unique | Where-Object {$lookup.ContainsKey($_)})
            $usable=@($present | Where-Object {$lookup[$_].bytes -gt 0 -and $lookup[$_].leitura -notlike 'ERRO:*'})
            $match=if($usable.Count){$usable[0]}elseif($present.Count){$present[0]}else{''}
            $status=if($usable.Count){if($match -ieq $dest){'presente'}else{'alternativo'}}elseif($present.Count){'erro'}else{'ausente'}
            $motion=if($match){$lookup[$match].animacao}else{''}
            $catalog.Add([pscustomobject]@{grupo=$c.grupo;esperado=$dest;estado=$status;encontrado=$match;animacao=$motion;url=$c.url;integracao=if($c.grupo -eq 'sprites'){'candidato ao resolvedor de sprites'}else{'biblioteca complementar; uso no jogo não verificado'}})
        }
    } else {$errors.Add([pscustomobject]@{caminho='catalogo_importador.csv';erro='Catálogo auxiliar ausente'})}
    $spriteRows=@($catalog|Where-Object grupo -eq 'sprites')
    $version='não identificado';$versionFile=Join-Path $game 'version.json'
    if(Test-Path -LiteralPath $versionFile -PathType Leaf){try{$v=Get-Content -LiteralPath $versionFile -Raw|ConvertFrom-Json;if($v.version){$version=$v.version}}catch{}}
    Save-Csv $inventory (Join-Path $out 'inventario.csv') 'caminho,caminho_completo,pasta,subpasta,nome,extensao,tipo,bytes,largura,altura,quadros,animacao,leitura,sha256_duplicatas'
    Save-Csv $folders (Join-Path $out 'pastas.csv') 'pasta,arquivos,bytes,imagens,animados,audios'
    Save-Csv $duplicates (Join-Path $out 'duplicados.csv') 'grupo,copias,bytes,sha256,caminho'
    Save-Csv $catalog (Join-Path $out 'catalogo_verificado.csv') 'grupo,esperado,estado,encontrado,animacao,url,integracao'
    Save-Csv $errors (Join-Path $out 'erros.csv') 'caminho,erro'
    $bad=@($inventory|Where-Object leitura -like 'ERRO:*')
    $total=[double]($inventory|Measure-Object bytes -Sum).Sum
    $lines=@('POKEMON LACOS - AUDITORIA DE ASSETS 1.0',('Data: '+(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')),('Pasta: '+$assets),('Versão detectada: '+$version),'',('Arquivos: '+$inventory.Count),('Tamanho: '+[math]::Round($total/1MB,2)+' MiB'),('Imagens: '+@($inventory|Where-Object tipo -eq 'imagem').Count),('Animações identificadas: '+@($inventory|Where-Object animacao -eq 'sim').Count),('Áudios: '+@($inventory|Where-Object tipo -eq 'audio').Count),('Grupos de duplicatas exatas: '+$dupeId),('Arquivos em grupos duplicados: '+$duplicates.Count),('Falhas de leitura de metadados: '+$bad.Count),('Outros avisos/falhas: '+$errors.Count),'','CATÁLOGO DO IMPORTADOR 1.0:')
    foreach($g in @($catalog|Group-Object grupo|Sort-Object Name)){$lines+= ('{0}: {1}/{2} presentes ou alternativos; {3} ausentes; {4} com erro' -f $g.Name,@($g.Group|Where-Object estado -in 'presente','alternativo').Count,$g.Count,@($g.Group|Where-Object estado -eq 'ausente').Count,@($g.Group|Where-Object estado -eq 'erro').Count)}
    $lines+='';$lines+='SPRITES (por caminhos do catálogo):'
    foreach($spec in @(@('Animado normal','^assets/pokemon/animated/'),@('Animado Shiny','^assets/pokemon/animated-shiny/'),@('Estático Shiny','^assets/pokemon/shiny/'),@('Estático normal','^assets/pokemon/[^/]+\.png$'))){$matches=@($spriteRows|Where-Object esperado -match $spec[1]);$lines+=('{0}: {1}/{2} presentes ou alternativos; {3} com animação detectada' -f $spec[0],@($matches|Where-Object estado -in 'presente','alternativo').Count,$matches.Count,@($matches|Where-Object animacao -eq 'sim').Count)}
    $lines+=@('','NOTAS:','Arquivos encontrados são candidatos, não confirmação de uso durante uma batalha.','PNG/APNG e WebP: metadados de cabeçalho; GIF: contagem de quadros via System.Drawing.','SVG e áudio: inventário, sem teste de reprodução. Pacotes ZIP não são extraídos.','Duplicatas exatas não devem ser apagadas automaticamente: caminhos diferentes podem ser necessários.','Nenhum asset, save ou configuração foi alterado. Nenhum dado foi enviado pela internet.','Envie somente o ZIP da auditoria; ele contém caminhos, nomes e metadados, não imagens ou saves.')
    $lines|Set-Content -LiteralPath (Join-Path $out 'RESUMO.txt') -Encoding UTF8
    $zip=$out+'.zip'
    Compress-Archive -Path (Join-Path $out '*') -DestinationPath $zip -CompressionLevel Optimal
    Write-Host '';Write-Host 'AUDITORIA CONCLUÍDA!' -ForegroundColor Green
    Write-Host "Envie este ZIP ao ChatGPT: $zip" -ForegroundColor Cyan
    try { Start-Process explorer.exe -ArgumentList ('/select,"'+$zip+'"') } catch { }
    exit 0
} catch {Write-Host ('ERRO: '+$_.Exception.Message) -ForegroundColor Red;exit 1}
