'use strict';
(()=>{
 const open=$('rom-open'),overlay=$('rpg-overlay'),body=$('rpg-content');
 const root=document.documentElement,boot=$('boot192'),bootStatus=$('boot-status192'),bootConfig=$('boot-config192'),bootRetry=$('boot-retry192');
 function enter21(){if(!RomArt14.enabled())return;overlay.hidden=true;overlay.classList.remove('boot-config192');root.classList.remove('boot192');boot.hidden=true;}
 function reveal(){
  if(!RomArt14.enabled()||!root.classList.contains('boot192'))return false;
  // The title menu must not depend on the optional map repaint completing successfully.
  try{if(bg&&ctx)ctx.drawImage(bg,0,0);}catch(e){console.warn('Prévia do mapa ainda não disponível:',e);}
  if(overlay.classList.contains('boot-config192')){overlay.hidden=true;overlay.classList.remove('boot-config192');}
  boot.hidden=false;boot.dataset.state='ready';
  bootStatus.textContent=S.mode?'Sua aventura espera por você.':'Toda grande amizade começa com um primeiro passo.';
  $('title-menu21').hidden=false;
  $('title-continue21').textContent=S.mode?'Continuar jornada':'Começar jornada';
  $('title-new21').hidden=false;$('title-new21').textContent='Novo jogo';
  const progress=$('title-progress235');progress.hidden=!S.mode;
  progress.textContent=S.mode?`${Chapter20.names[S.map]||'Vila Aurora'} · ${Number(!!S.leader)+Number(!!S.misty23)}/8 insígnias · ${S.team.length} na equipe`:'';
  $('title-pilot21').textContent=pilot20?'Voltar à campanha':'Testar início';
  bootConfig.hidden=true;bootRetry.hidden=true;return true;
 }
 function missing(){boot.dataset.state='missing';bootStatus.textContent='Configure os recursos necessários para começar sua aventura.';bootConfig.hidden=false;bootRetry.hidden=false;}
 bootConfig.onclick=()=>{overlay.classList.add('boot-config192');screen();};bootRetry.onclick=()=>location.reload();
 $('title-continue21').onclick=()=>JourneyGuide237.open(enter21);$('title-new21').onclick=()=>{if(typeof window.resetJourney==='function')window.resetJourney();else{bootStatus.textContent='Não foi possível iniciar um novo jogo. Recarregue a página e tente novamente.';}};$('title-settings21').onclick=()=>{overlay.classList.add('boot-config192');screen();};$('title-pilot21').onclick=()=>$('pilot20').click();
 function repaint(){
  if(!RomArt14.enabled()){missing();return;}
  // Optional rendering tasks are isolated: a map/sprite refresh error must not
  // incorrectly send a valid installed library back to the resource setup screen.
  try{paintMap();}catch(e){console.error('Falha ao redesenhar o mapa:',e);}
  try{if(typeof room10!=='undefined'&&room10&&Story20.isRoom(room10.id)){if(!S.story.nativeRooms21&&RomArt14.rooms['Casa Aurora — quarto'])Story20.resume();else Story20.render();}}catch(e){console.error('Falha ao atualizar interior:',e);}
  try{refreshSprites();}catch(e){console.error('Falha ao atualizar sprites:',e);}
  try{spriteStatus();}catch(e){console.error('Falha ao atualizar status dos sprites:',e);}
  open.textContent='Biblioteca FireRed';
  try{for(const el of document.querySelectorAll('.mode-scene'))el.style.backgroundImage=`linear-gradient(#17342d44,#13272266),url(${bg.toDataURL('image/png')})`;}catch(e){console.warn('Prévia de estilo indisponível:',e);}
  reveal();
 }
 function screen(note=''){
 $('rpg-title').textContent='Biblioteca FireRed';$('rpg-kicker').textContent='VALE DOS ECOS · FIRE RED NATIVE';overlay.classList.remove('shop-theme18');overlay.hidden=false;body.replaceChildren();
 const panel=document.createElement('div');panel.className='rom14-panel';panel.innerHTML=`<p>FireRed é a identidade gráfica do Vale dos Ecos. A biblioteca instalada é carregada automaticamente. Para habilitar os novos interiores da casa e do laboratório, importe a ROM novamente uma única vez. Se ela estiver ausente, selecione sua ROM própria em inglês ou restaure um backup. A extração é local, sem envio e sem alterar o arquivo original.</p><div class="rom14-toolbar"><label class="rom14-file">Importar ROM .gba<input id="rom14-file" type="file" accept=".gba,application/octet-stream"></label><label class="rom14-file">Restaurar biblioteca<input id="rom15-library" type="file" accept=".json,application/json"></label><button id="rom15-export" type="button">Salvar biblioteca em arquivo</button><button id="rom162-install" type="button">Exportar biblioteca para instalação</button></div><p id="rom14-status" role="status" aria-live="polite"></p><div id="rom14-results"></div>`;body.append(panel);
 const status=$('rom14-status'),pack=RomArt14.pack;status.textContent=note||(pack?(pack.characters&&Object.keys(pack.characters).length?'FireRed ativo. Biblioteca expandida disponível.':'Biblioteca anterior ativa. Importe novamente sua ROM para incluir personagens, construções e interiores.'):'Nenhuma biblioteca instalada. Importe sua ROM uma vez ou restaure seu backup.');$('rom15-export').disabled=!pack;$('rom162-install').disabled=!pack;
 async function apply(p){await RomArt14.load(p);const wasBoot=root.classList.contains('boot192');repaint();const persisted=await RomArt14.save();if(wasBoot)return;if(!overlay.hidden)screen(persisted?'Biblioteca aplicada e salva neste navegador.':'Biblioteca aplicada nesta sessão. Exporte o arquivo para não precisar extrair a ROM novamente.');}
 $('rom14-file').onchange=async e=>{const f=e.target.files[0];if(!f)return;e.target.disabled=true;status.textContent='Validando e extraindo a biblioteca…';try{if(f.size!==0x1000000)throw Error('Selecione a ROM .gba descompactada de 16 MiB.');const a=new Uint8Array(await f.arrayBuffer());FireRed14.verify(a);await apply(FireRed14.buildPack(FireRed14.decode(a)));}catch(err){status.textContent='Importação não concluída: '+err.message;e.target.disabled=false;e.target.value='';}};
 $('rom15-library').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{if(f.size>12*1024*1024)throw Error('Arquivo excede 12 MB.');await apply(JSON.parse(await f.text()));}catch(err){status.textContent='Biblioteca inválida: '+err.message;}};
 $('rom15-export').onclick=()=>{const a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(RomArt14.pack)],{type:'application/json'}));a.href=url;a.download='Vale_dos_Ecos_Biblioteca_FireRed.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);};
 $('rom162-install').onclick=()=>{const a=document.createElement('a'),url=URL.createObjectURL(new Blob([RomArt14.exportInstallation()],{type:'text/javascript'}));a.href=url;a.download='firered-library.js';a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);};
 if(!pack)return;const results=$('rom14-results');const info=document.createElement('p');if(RomArt14.installationSource()==='installed'){const msg=document.createElement('p');msg.textContent='Biblioteca instalada no projeto: carregamento automático, sem selecionar ROM.';results.append(msg);}info.textContent=`${pack.catalog.length} metatiles iniciais · ${Object.keys(RomArt14.characters).length} conjuntos de sprites · ${Object.keys(RomArt14.monsters).length} espécies · ${pack.previews.length+(pack.extraMaps||[]).length} mapas e interiores · ${Object.keys(RomArt14.buildings).length} construções.`;results.append(info);
 if(RomArt14.characters[7]){const h=document.createElement('h3');h.textContent='Seu treinador';results.append(h);const grid=document.createElement('div');grid.className='rom14-grid';for(const [id,name] of [[0,'Treinador'],[7,'Treinadora']]){const b=document.createElement('button');b.type='button';const c=document.createElement('canvas');c.width=64;c.height=80;RomArt14.actor(c.getContext('2d'),id,32,76,'down',false,2);b.append(c,document.createTextNode(name));b.setAttribute('aria-pressed',String((S.avatar===7?7:0)===id));b.onclick=()=>{S.avatar=id;save();screen('Personagem atualizado. Seu progresso permanece intacto.');};grid.append(b);}results.append(grid);}
 const maps=document.createElement('details');maps.className='rom14-maps';const sum=document.createElement('summary');sum.textContent='Galeria de mapas e interiores extraídos';maps.append(sum);for(const p of [...pack.previews,...(pack.extraMaps||[])]){if(typeof p.png!=='string'||!p.png.startsWith('data:image/png;base64,'))continue;const fig=document.createElement('figure'),cap=document.createElement('figcaption'),im=new Image();cap.textContent=p.name+' · '+p.w+' × '+p.h+' metatiles';im.src=p.png;im.alt='Prévia de '+p.name;im.loading='lazy';fig.append(cap,im);maps.append(fig);}results.append(maps);
 }
 open.onclick=()=>{if(!B&&!Story20.blocked()&&$('starter').hidden&&$('interior').hidden&&$('evolution').hidden)screen();};
 for(const el of [$('mode-select'),$('starter-select')]){const b=document.createElement('button');b.type='button';b.className='quiet';b.textContent='Configurar biblioteca FireRed';b.onclick=()=>screen();el.append(b);}
 // Closing the FireRed settings opened from the boot screen must reveal the title menu.
 // rpg-ui.js owns the close button; defer until its close handler has hidden the overlay.
 $('rpg-close').addEventListener('click',()=>{if(root.classList.contains('boot192'))setTimeout(()=>{if(RomArt14.enabled())reveal();else missing();},0);});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&root.classList.contains('boot192'))setTimeout(()=>{if(RomArt14.enabled())reveal();else missing();},0);});
 RomArt14.ready.then(repaint).catch(e=>{console.error('Falha ao preparar a biblioteca FireRed:',e);if(RomArt14.enabled())reveal();else missing();});
})();
