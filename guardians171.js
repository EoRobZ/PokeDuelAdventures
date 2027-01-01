'use strict';
// Visual dossiers and lore at the actual checkpoint; no timers or combat changes.
const guardianArt171=n=>'assets/scenery/guardians171/'+GUARDIAN_LORE171[n].art;
function guardianStateLabel171(q,r,x){
 if(x?.enemy?.n===q.n)return x.phase==='ready'?'Rastro localizado':x.phase==='queued'?'Partida agendada':x.phase==='capture'?'Oportunidade única':'Travessia ativa';
 if(initEvents85(state).active===q.n)return r.coolUntil>Date.now()?'Rastreio em espera':'Investigação ativa';
 return state.caught.includes(q.n)?'Registrado':eligible85(q)?'Disponível':'Bloqueado';
}
function guardianCard171(q,x){
 const n=q.n,data=GUARDIAN_LORE171[n],r=record85(n),open=eligible85(q),active=initEvents85(state).active===n,known=guardianIdentity171(n),owned=state.caught.includes(n),cool=r.coolUntil>Date.now(),mem=guardianMemoryBeats171(n),local=guardianName171(n);
 const showDossier=open||owned||mem.length>0,lock=!!x||!open;
 const title=known?q.title:'O sinal sem nome';
 const status=guardianStateLabel171(q,r,x),portrait=known?(open||owned?spr({n,shiny:false},1.9):'<span class="guardian-silhouette171">'+spr({n,shiny:false},1.9)+'</span>'):icon65('lock',42);
 return '<article class="guardian-card171 '+(active?'active171':'')+(open?'':' locked171')+'" style="--guardian-art171:url(\''+guardianArt171(n)+'\');--guardian-tone171:'+data.accent+'"><div class="guardian-heading171"><div><span class="guardian-status171">'+esc(status)+'</span><small class="eyebrow">'+esc(data.theme)+'</small><h3>'+esc(title)+'</h3><b>'+esc(local)+'</b></div><div class="guardian-portrait171">'+portrait+'</div></div><div class="guardian-body171"><p>'+esc(open||owned?data.intro[1]:known?q.hint:'Um pulso ainda sem origem foi registrado além da costa. Avance na história para investigar.')+'</p>'+
 '<div class="guardian-require171"><span>'+icon65('badge-boulder',17)+' '+q.badge+' insígnias</span><span>'+icon65('dex',17)+' '+q.seen+' vistas</span>'+(q.league?'<span>'+icon65('trophy',17)+' Liga concluída</span>':'')+'</div>'+
 (open?'<div class="guardian-tracker171"><span>'+esc(questLocation85(q))+'</span><span>1 em '+Math.round(1/q.rate)+' encontros elegíveis</span><span>'+r.found+' rastro(s)</span><span>'+(cool?'Novo rastreio em '+time85(r.coolUntil-Date.now()):'Rastreio disponível')+'</span></div>':'')+
 '<div class="guardian-type171">'+(n===149?'Chefia selvagem rara · confronto individual':'Travessia em quatro etapas · raid 6 × 1')+'</div><div class="guardian-actions171">'+(showDossier?'<button class="mini" data-act="guardianDossier171" data-id="'+n+'">'+icon65('quests',20)+' DOSSIÊ DE CAMPO'+(mem.length?' · '+mem.length:'')+'</button>':'')+
 '<button class="'+(active||open&&!x?'primary':'mini')+'" data-act="eventsQuest85" data-id="'+n+'" '+(lock?'disabled':'')+'>'+(x?(x.enemy.n===n?'Rastro preservado':'Outra investigação pendente'):!open?'Requisitos pendentes':active?'Encerrar rastreio':'Iniciar investigação')+'</button></div>'+
 (open&&n!==149&&known?'<button class="guardian-practice171 mini" data-act="raidGo123" data-id="'+n+'">Ensaiar travessia e raid ›</button>':'')+'</div></article>';
}
legendPanel85=function(){
 const x=raidCurrent124(),e=initEvents85(state),active=EVENT_QUEST_MAP85.get(e.active);
 return '<section class="guardians-board171"><header class="guardians-head171"><div><span class="eyebrow">GUILDA · INVESTIGAÇÕES ESPECIAIS</span><h2>Segredos do Vale</h2><p>Escolha um rastro, siga os sinais e desvende a história do guardião. A jornada normal continua durante a busca.</p></div><span class="guardians-count171">'+GUARDIAN_IDS171.filter(n=>state.caught.includes(n)).length+' / 6 registrados</span></header>'+
 (raidBanner124()||'')+
 '<div class="guardian-notice171"><div>'+icon65('quests',28)+'<span><b>'+(x?'Travessia reservada: '+esc(guardianName171(x.enemy.n)):active?'Rastreando: '+esc(guardianName171(active.n)):'Um rastro de cada vez')+'</b><small>'+(x?'Conclua ou dispense o rastro para iniciar outro.':'Rastros raros; a captura não é garantida.')+'</small></span></div><button class="mini" data-act="raidGo123">Treinar raids</button></div>'+
 '<div class="guardians-grid171">'+EVENT_QUESTS85.map(q=>guardianCard171(q,x)).join('')+'</div><small class="guardian-foot171">Depois de cada encontro especial, a mesma investigação descansa por 30 minutos. Lendário Shiny: 1 em 1024 encontros lendários. No pós-Liga, os rastreios valem nos habitats do Circuito do Campeão. Após superar a raid, existe somente uma tentativa de captura. Dragonite permanece um encontro raro, sem raid.</small></section>';
};
function guardianDialogue171(n,key,label='MEMÓRIA DA TRAVESSIA'){
 const b=guardianBeat171(n,key);if(!b)return '';
 return '<section class="guardian-lore171" style="--guardian-tone171:'+GUARDIAN_LORE171[n].accent+'"><div class="guardian-lore-symbol171">'+icon65('quests',28)+'</div><div><small>'+esc(label)+' · '+esc(b[0])+'</small><p>'+esc(b[1])+'</p></div></section>';
}
const guardianSceneBase171=arenaScene20;
arenaScene20=function(){const b=state.battle;if(b?.enemy?.n===149&&b.events85?.kind==='dragon')return {key:'dragonite171',path:guardianArt171(149),label:'Alturas do Vale',routeId:state.route,indoor:true};return guardianSceneBase171();};
const guardianArenaBase171=arena;
arena=function(...args){const html=guardianArenaBase171(...args);if(state.battle?.events85?.kind==='dragon'&&!/class="arena [^"]*illustrated64/.test(html))return html.replace(/<div class="arena ([^"]*)"/,'<div class="arena $1 illustrated64" data-illustrated64="day"');return html;};
const guardianRaidPanelBase171=raidRealPanel124;
raidRealPanel124=function(x){
 const n=x.enemy.n,old=guardianRaidPanelBase171(x);if(!GUARDIAN_LORE171[n])return old;const art=x.run?.config?.art,html=art?old.replaceAll(art,guardianArt171(n)):old;
 const step=x.phase==='capture'?'victory':'path'+Math.max(0,Math.min(4,x.run?.trail123?.index??0));
 const lore=guardianDialogue171(n,step,x.phase==='capture'?'GUARDIÃO SUPERADO':'TRAVESSIA · '+(Math.min(4,x.run?.trail123?.index??0)+1)+'/5');
 return html.replace('<section class="card raid-panel122"',lore+'<section class="card raid-panel122"');
};
const guardianBannerBase171=raidBanner124;
raidBanner124=function(){
 const x=raidCurrent124(),h=guardianBannerBase171(),last=raidState124().last;
 if(!h)return h;
 if(x&&GUARDIAN_LORE171[x.enemy.n]&&['ready','queued'].includes(x.phase))return h.replace('</p></div><div class="raid-real-buttons124">','</p><small class="guardian-banner-clue171">'+esc(GUARDIAN_LORE171[x.enemy.n].trace[1])+'</small></div><div class="raid-real-buttons124">');
 if(!x&&last&&GUARDIAN_LORE171[last.n]){
  const b=guardianBeat171(last.n,last.outcome);if(b)return h.replace('</b></div><button','</b><small class="guardian-banner-clue171">'+esc(b[1])+'</small></div><button');
 }
 return h;
};
const guardianAdventureBase171=adventure;
adventure=function(...args){
 const html=guardianAdventureBase171(...args);if(raidInCombat124())return html;
 const active=EVENT_QUEST_MAP85.get(initEvents85(state).active),x=raidCurrent124();
 // A fifth large panel is not necessary: put the shortcut alongside the map.
 const button='<button class="mini guardian-link171" data-act="openEvents85">'+icon65('legend',20)+' <span>Segredos do Vale</span>'+(x?'<i aria-label="Rastro localizado">!</i>':active?'<i aria-label="Investigação ativa">●</i>':'')+'</button>';
 let h=html.includes('<div class="journey-actions68">')?html.replace('<div class="journey-actions68">','<div class="journey-actions68">'+button):html+'<div class="guardian-shortcut171">'+button+'</div>';
 if(active&&!x){
  const rec=state.guardians171?.records?.[active.n],b=state.battle,dragon=b?.events85?.kind==='dragon'&&b.enemy?.n===149;
  const key=dragon?'trace':rec?.beats?.includes('clue2')?'clue2':rec?.beats?.includes('clue1')?'clue1':'intro';
  const lore=guardianDialogue171(active.n,key,'INVESTIGAÇÃO · '+guardianName171(active.n));
  if(h.includes('<div class="journey-quick-actions"'))h=h.replace('<div class="journey-quick-actions"',lore+'<div class="journey-quick-actions"');else h+=lore;
 }
 return h;
};
function guardianDossier171(n){
 const q=EVENT_QUEST_MAP85.get(n),data=GUARDIAN_LORE171[n];if(!q||!data||(!eligible85(q)&&!state.caught.includes(n)&&!guardianMemoryBeats171(n).length)||autoScene128)return false;
 if(guardianMark171(n,'intro'))save();
 const beats=guardianMemoryBeats171(n),identity=guardianIdentity171(n);
 showModal('<section class="cinema97 guardian-dossier171" style="--guardian-tone171:'+data.accent+'"><header><div><span class="eyebrow">DOSSIÊ DE CAMPO · '+esc(data.theme)+'</span><h2>'+esc(identity?q.title:'O sinal sem nome')+'</h2></div><button class="mini" data-act="cancel" aria-label="Fechar dossiê">'+icon65('close',24)+'</button></header><div class="guardian-dossier-art171" style="--guardian-art171:url(\''+guardianArt171(n)+'\')">'+(identity?spr({n,shiny:false},2.6):icon65('lock',48))+'</div><div class="guardian-dossier-text171">'+beats.map(([speaker,copy])=>'<article><small>'+esc(speaker)+'</small><p>'+esc(copy)+'</p></article>').join('')+'</div><footer><small>Novos relatos são guardados ao seguir a investigação.</small><button class="mini primary" data-act="cancel">Fechar</button></footer></section>');return true;
}
function guardianReplay171(id,s=state){
 const n=Number(id),data=GUARDIAN_LORE171[n],q=EVENT_QUEST_MAP85.get(n),beats=guardianMemoryBeats171(n,s);
 if(!data||!q||!beats.length)return null;
 return {kind:'guardians',id:String(n),phase:'',title:guardianIdentity171(n,s)?q.title:'O sinal sem nome',subtitle:data.theme,art:guardianArt171(n),beats};
}
function guardianJournalCards171(view){
 return GUARDIAN_IDS171.map((n,i)=>{
  const q=EVENT_QUEST_MAP85.get(n),data=GUARDIAN_LORE171[n],mem=guardianMemoryBeats171(n),seen=mem.length>0,open=eligible85(q),known=guardianIdentity171(n);
  if(view.filter==='seen'&&!seen||view.filter==='new'&&(seen||!open))return '';
  if(!seen&&view.filter==='new')return '<article class="journal-card170 new170"><div class="journal-photo170" style="--journal-photo:url(\''+guardianArt171(n)+'\')"><span class="journal-tag170">Investigação disponível</span></div><div class="journal-card-copy170"><h3>'+esc(known?q.title:'O sinal sem nome')+'</h3><small>Desvende o primeiro rastro nos Segredos do Vale.</small><button class="mini primary" data-act="openEvents85">Ver investigações ›</button></div></article>';
  return journalBtn170('guardians',String(n),'',known?q.title:'O sinal sem nome',guardianArt171(n),seen,seen,i+1,data.theme+' · '+mem.length+' relato(s)');
 }).join('');
}
const guardianActionBase171=action;
action=function(el){const d=el?.dataset||{};if(d.act==='guardianDossier171')return guardianDossier171(Number(d.id));return guardianActionBase171(el);};
window.PokemonLacosGuardians171={memory:guardianMemoryBeats171,record:guardianRecord171,identity:guardianIdentity171};
