'use strict';
// Six regional guardian investigations, using the native raid traversal/6×1/ball
// transaction. Rastro cannot be converted into a normal encounter or purchased.
(function(){
 if(window.PokemonLacosJohtoSandbox221!==true)return;
 const info={
  243:{minutes:15,wins:12,clue:'O campo conserva marcas de descargas, mas nenhuma máquina foi encontrada.',trace:'O relâmpago aponta uma trilha de pilares magnéticos.'},
  244:{minutes:20,wins:15,clue:'As cinzas da torre formam pegadas que o vento não apaga.',trace:'Uma trilha quente conduz ao coração das ruínas.'},
  245:{minutes:20,wins:15,clue:'A água do lago está voltando a ficar cristalina.',trace:'A nascente se abre, revelando uma passagem por entre correntes.'},
  249:{minutes:30,wins:20,clue:'Viajantes ouvem um chamado vindo debaixo das ondas.',trace:'As ilhas deixam à vista um corredor para as profundezas.'},
  250:{minutes:30,wins:20,clue:'Uma pena permanece luminosa sobre as telhas da torre.',trace:'A escadaria do templo pulsa com as cores do arco-íris.'},
  251:{minutes:40,wins:24,clue:'O bosque apresenta as quatro estações na mesma trilha.',trace:'Os rastros de Celebi se encontram diante de um portal de raízes.'}
 };
 const chronicle245=Object.freeze({
  243:{intro:'Bruno ouve os relatos dos moradores: as tempestades mudaram de caminho e poupam os ninhos nas encostas. O mistério pede observação, não uma corrida até o relâmpago.',traverse:'As sentinelas cedem quando a equipe alcança o santuário. O céu se abre por um instante, e o guardião do trovão finalmente desce dos picos.',victory:'Raikou deixa as últimas centelhas se dissiparem. O campo silencia. Há uma única chance de estender a mão ao guardião.',captured:'O trovão que um dia assustou os viajantes agora acompanha a equipe. O registro guarda o encontro, não a posse do trovão.'},
  244:{intro:'Bruno recolhe cinzas ao redor da velha torre. As testemunhas dizem que algumas árvores cresceram onde o fogo deixou o solo escuro. Que memória permanece sob as brasas?',traverse:'Atrás das três sentinelas, a madeira carbonizada dá lugar a pequenas folhas novas. Entei surge diante das ruínas, como se protegesse a história da torre.',victory:'Entei detém o passo. O calor da arena diminui, e a luz da manhã atravessa os arcos destruídos. O reencontro com a vida não cabe numa ordem.',captured:'As cinzas da torre tornam-se lembrança. O encontro com Entei foi registrado como um novo vínculo, não como conquista sobre a natureza.'},
  245:{intro:'Bruno encontra moradores buscando água cristalina numa nascente antes turva. Pertile confirma que o fenômeno não veio de nenhum equipamento do laboratório.',traverse:'Ao vencer as sentinelas, a equipe chega à margem silenciosa da nascente. Suicune observa o reflexo de cada companheiro e entra no campo de pedra.',victory:'O vento acalma a correnteza. Suicune permanece imóvel diante da equipe por um raro momento, como se aguardasse uma decisão.',captured:'A água pura continua a correr na nascente. O registro de Suicune lembra a equipe de que uma terra protegida não pertence a nenhum treinador.'},
  249:{intro:'Pescadores das Ilhas Redemoinho relatam que as ondas desviaram barcos de uma passagem perigosa. Bruno convida a equipe a investigar a maré, sem perturbar o repouso de quem a protege.',traverse:'A última sentinela revela um terraço acima das correntes profundas. As ondas se aquietam e Lugia passa sob o arco da caverna.',victory:'O vórtice se fecha, mas a luz do luar permanece no oceano. Lugia repousa por um instante; o próximo gesto pertence ao treinador.',captured:'A passagem das marés foi registrada. O oceano continua livre, mesmo depois que o raro encontro se transforma em companhia.'},
  250:{intro:'Uma pena luminosa foi encontrada num degrau da Torre do Sino. Lia acredita que a aparição seja um chamado a quem já atravessou a jornada inteira sem abandonar os companheiros.',traverse:'As três sentinelas recuam. No alto da torre, o primeiro raio do sol se divide em cores, e Ho-Oh aparece sobre o terraço.',victory:'O arco-íris permanece no céu enquanto Ho-Oh pousa. A equipe demonstrou resistência, mas a última aproximação não é garantida.',captured:'A promessa das cores foi cumprida no encontro. A pena ficou como lembrança de que a coragem pode florescer depois de uma perda.'},
  251:{intro:'No Bosque Ilex, Bruno encontra flores de estações diferentes no mesmo caminho. Pertile registra as ocorrências sem concluir que alguém possa controlar o tempo.',traverse:'Depois das sentinelas, a trilha abre um círculo de raízes vivas. Por um instante, folhas novas e antigas convivem, e Celebi surge na clareira.',victory:'A espiral de memórias se aquieta. Celebi observa a equipe, e o presente volta a ter apenas um caminho. A tentativa de aproximação é única.',captured:'O bosque retoma seu ritmo. O vínculo com Celebi foi registrado; as lembranças continuam a pertencer às pessoas e aos Pokémon que as viveram.'}
 });
 const ids=Object.keys(info).map(Number);
 const unlocked=(s=state)=>sandboxRegion221(s)&&s.campaign.badges===8&&s.campaign.league===5;
 function ledger(s=state){
  if(!s.sandbox221)return null;
  let a=s.sandbox221.legend231;
  if(!a||a.schema!==1||!a.records||typeof a.records!=='object')a=s.sandbox221.legend231={schema:1,active:null,records:{}};
  return a;
 }
 function rec(n,s=state){
  if(!ids.includes(n)||!s.sandbox221)return null;
  const l=ledger(s);let r=l.records[n];
  if(!r||typeof r!=='object')r=l.records[n]={attempts:0,coolUntil:0,found:0,shinyFound:0,captures:0,cleared:0,beats:[]};
  return r;
 }
 const beat=(n,k,s=state)=>{const r=rec(n,s);if(r&&!r.beats.includes(k))r.beats.push(k);};
 const priorRec=record85;record85=function(n,s=state){return ids.includes(Number(n))&&s.sandbox221?rec(Number(n),s):priorRec(n,s);};
 const priorEligible=eligible85;eligible85=function(q,s=state){return sandboxRegion221(s)?false:priorEligible(q,s);};
 const safe=()=>unlocked()&&!state.battle&&!busy&&!centerVisit&&!SAVE99.blocked&&!expSelected106()&&!state.field192?.job&&!state.idle177?.queued&&!state.sandbox221.special224&&!state.sandbox221.field233&&!modalOpen128();
 function ready(a=ledger()?.active){return !!a&&ids.includes(a.n)&&a.wins>=info[a.n].wins&&Date.now()-a.started>=info[a.n].minutes*60000;}
 function start(n){
  if(!safe()||!ids.includes(n)||raidCurrent124()||ledger().active||Date.now()<rec(n).coolUntil)return false;
  return raidTx124(()=>{
   ledger().active={n,started:Date.now(),wins:0};beat(n,'intro');addLog('Investigação de Johto iniciada: '+DB[n].name+'.');
  },s=>s.sandbox221.legend231.active?.n===n);
 }
 function cancel(){
  const a=ledger()?.active;if(!safe()||!a||raidCurrent124())return false;
  return raidTx124(()=>{ledger().active=null;addLog('Rastreio regional encerrado.');},s=>!s.sandbox221.legend231.active);
 }
 function reveal(){
  const a=ledger()?.active;if(!safe()||raidCurrent124()||!ready(a))return false;
  const n=a.n;
  // The encounter has come from a completed search (time and actual local wins).
  const e=make(n,Math.min(100,Math.max(95,Math.round(state.team.reduce((v,p)=>v+p.lv,0)/state.team.length)+3)),Math.random()<EVENT_LEGEND_SHINY85);
  const token=e.uid,seed=hash85(Date.now()^hash27(token))>>>0;
  const ok=raidTx124(()=>{
   const r=rec(n),l=raidState124();
   r.found++;if(e.shiny)r.shinyFound++;
   r.coolUntil=Date.now()+EVENT_COOLDOWN85;
   beat(n,'trace');
   ledger().active=null;
   l.current={phase:'ready',token,enemy:e,seed,foundAt:Date.now(),region231:'johto',source231:{quest:johtoRow199(n).source.quest,wins:a.wins,started:a.started}};
   l.found++;seen(n);if(e.shiny){ensureProfile();state.profile.metrics.shinySeen++;}
   addLog('Rastro de '+DB[n].name+' localizado. Prepare seis companheiros para uma travessia real.');
  },s=>s.raid124.current?.token===token&&s.raid124.current?.region231==='johto'&&!s.sandbox221.legend231.active);
  if(ok){notify('Rastro lendário localizado!');render();}return ok;
 }
 // Only an actual non-trainer, native, regional postgame victory can yield a clue.
 let pendingTrace=null;
 const oldEnd=endBattle;
 endBattle=function(win,...v){
  const b=state.battle,a=ledger()?.active;
  const scoped=unlocked()&&!!a&&win&&!!b&&b.region188==='johto'&&b.journeyNode&&!b.journeyTrainer&&['wild','rare'].includes(b.journeyEvent)&&!b.raid124Token&&captureEncounter168(b)&&b.enemy.hp<=0;
  if(scoped)pendingTrace={owner:state,b,target:a.n,wins:state.stats.wins};
  return oldEnd(win,...v);
 };
 // The normal battle engine commits after the exit animation, not when endBattle
 // first requests it. Stamp only when the actual victory counter has advanced.
 const oldSave=save;
 save=function(...args){
  const p=pendingTrace;
  if(p&&p.owner!==state)pendingTrace=null;
  else if(p&&state.battle!==p.b){
   pendingTrace=null;
   const a=ledger()?.active;
   if(unlocked()&&a?.n===p.target&&state.stats.wins>p.wins){
    const r=rec(a.n);r.attempts=Math.min(1e8,r.attempts+1);a.wins=Math.min(info[a.n].wins,a.wins+1);
    if(a.wins>=Math.ceil(info[a.n].wins/2))beat(a.n,'clue');
   }
  }
  return oldSave(...args);
 };
 // A guardian can be captured only through the native raid checkpoint after the
 // route and boss actually finish. No ordinary ball path, stale token or trainer.
 const oldCapture=captureEncounter168;
 captureEncounter168=function(b,s=state){
  if(b?.raid124Token&&ids.includes(b.enemy?.n)){
   const x=s.raid124?.current;
   return unlocked(s)&&raidRegionSourceValid231(x,s)&&x?.region231==='johto'&&x.token===b.raid124Token&&x.enemy.n===b.enemy.n&&x.phase==='capture'&&b.region188==='johto'&&b.kind==='wild'&&!b.journeyTrainer&&x.run?.trail123?.done===true&&x.run.result==='Vitória'&&x.run.boss.hp===0&&johtoAcquire206(b.enemy.n,{rehearsal:true,region:'johto',badges:8,league:5,method:'legend-investigation',verifiedSource:x.source231?.quest,traversalWon:true,guardianWon:true}).ok;
  }
  return oldCapture(b,s);
 };
 const oldTick=raidTickReal124;
 raidTickReal124=function(){
  const x=raidCurrent124(),n=x?.enemy?.n;
  const out=oldTick();
  if(out&&ids.includes(n)&&x.region231==='johto'){
   const q=raidCurrent124();
   if(q?.run?.trail123?.done)beat(n,'travessia');
   if(q?.phase==='capture')beat(n,'victory');
   if(q?.token===x.token)save();
  }
  return out;
 };
 const oldSettle=raidSettle124;
 raidSettle124=function(x,outcome,...rest){
  const n=x?.enemy?.n,regional=x?.region231==='johto'&&ids.includes(n);
  if(regional){
   const r=rec(n);if(x.phase==='capture'){r.cleared++;beat(n,'victory');}
   if(outcome==='captured')r.captures++;
   beat(n,outcome);
  }
  return oldSettle(x,outcome,...rest);
 };
 const oldRecord=recordCapture24;
 recordCapture24=function(p,e,...v){
  const b=state.battle,x=raidCurrent124();
  if(ids.includes(e?.n)&&b?.raid124Token&&x?.region231==='johto'&&captureEncounter168(b))p.originSource231={region:'johto',method:'legend-investigation',quest:x.source231.quest};
  return oldRecord(p,e,...v);
 };
 function summary(){
  const a=ledger()?.active;if(!a)return '';
  const m=info[a.n],left=Math.max(0,m.minutes*60000-(Date.now()-a.started)),isReady=ready(a);
  return '<section class="raid-real-banner124"><div><small class="eyebrow">RASTRO ATIVO · JOHTO</small><h3>'+esc(DB[a.n].name)+'</h3><p>'+a.wins+'/'+m.wins+' vitórias selvagens em Johto · '+(left?time85(left)+' de pesquisa':'tempo de pesquisa concluído')+'.</p><small>'+esc(rec(a.n).beats.includes('clue')?m.clue:'O patrulheiro Bruno começou a reunir os relatos.')+'</small></div><div class="raid-real-buttons124"><button class="primary" data-act="johtoLegendReveal231" '+(!isReady||!safe()?'disabled':'')+'>Localizar guardião</button><button data-act="johtoLegendCancel231" '+(!safe()?'disabled':'')+'>Encerrar rastreio</button></div></section>';
 }
 // Sanitize only this regional ledger. A forged/invalid trace does not create
 // an active raid, advance milestones or touch the normal Kanto event ledger.
 const oldNormalize=normalize;normalize=function(s){
  const out=oldNormalize(s);if(!out.sandbox221)return out;
  const d=ledger(out),records={};
  for(const n of ids){const r=d.records[n];if(!r||typeof r!=='object')continue;
   const count=k=>Math.max(0,Math.min(1e8,Math.floor(Number(r[k])||0)));
   records[n]={attempts:count('attempts'),found:count('found'),shinyFound:Math.min(count('found'),count('shinyFound')),captures:Math.min(count('found'),count('captures')),cleared:Math.min(count('found'),count('cleared')),coolUntil:Math.max(0,Math.min(Date.now()+EVENT_COOLDOWN85,Number(r.coolUntil)||0)),beats:[...new Set((Array.isArray(r.beats)?r.beats:[]).filter(x=>['intro','clue','trace','travessia','victory','captured','escaped','retreat','defeat'].includes(x)))]};
  }
  d.records=records;const a=d.active;if(!a||!ids.includes(a.n)||!Number.isFinite(a.started)||a.started<0||a.started>Date.now()||!Number.isInteger(a.wins)||a.wins<0||a.wins>info[a.n].wins||out.raid124?.current)d.active=null;
  return out;
 };
 const oldPanel=legendPanel85;
 legendPanel85=function(...args){
  if(!sandboxRegion221(state))return oldPanel(...args);
  return '<section class="guardians-board171"><header class="guardians-head171"><div><span class="eyebrow">JOHTO · INVESTIGAÇÕES ESPECIAIS</span><h2>Guardiões de Johto</h2><p>Um rastro de cada vez. A investigação exige tempo e vitórias selvagens reais; a travessia exige seis companheiros. Não há compra de Pokémon.</p></div><span class="guardians-count171">'+ids.filter(n=>state.caught.includes(n)).length+' / 6 registrados</span></header>'+raidBanner124()+summary()+'<div class="guardians-grid171">'+ids.map(n=>{
   const m=info[n],r=rec(n),c=RAID122_PRESETS[n],open=unlocked(),cool=Math.max(0,r.coolUntil-Date.now()),blocked=!open||!!ledger().active||!!raidCurrent124()||!!cool||!safe();
   return '<article class="guardian-card171" style="--guardian-art171:url(\''+esc(c.art)+'\');--guardian-tone171:'+c.accent+'"><div class="guardian-heading171"><div><span class="guardian-status171">'+(open?(state.caught.includes(n)?'Registrado':'Disponível'):'Liga necessária')+'</span><h3>'+esc(c.title)+'</h3><b>'+esc(DB[n].name)+'</b></div><div class="guardian-portrait171">'+spr({n,shiny:false},1.7)+'</div></div><div class="guardian-body171"><p>'+esc(m.clue)+'</p><small>'+m.minutes+' min de pesquisa · '+m.wins+' vitórias de campo'+(cool?' · novo rastro em '+time85(cool):'')+'</small><div class="guardian-actions171"><button class="mini primary" data-act="johtoLegendStart231" data-id="'+n+'" '+(blocked?'disabled':'')+'>Iniciar investigação</button></div></div></article>';
  }).join('')+'</div><small class="guardian-foot171">Depois da travessia e confronto, uma tentativa de captura. Reinvestigação disponível após 30 minutos. Shiny 1 em 1024.</small></section>';
 };
 const oldAdventure=adventure;adventure=function(...a){
  const h=oldAdventure(...a);if(!sandboxRegion221(state))return h;
  return h.replaceAll('Segredos do Vale','Guardiões de Johto').replaceAll('SEGREDOS DO VALE','GUARDIÕES DE JOHTO')+(raidInCombat124()?'':summary());
 };
 const oldReplay=journalReplayData170;journalReplayData170=function(kind,id,phase){
  if(kind!=='johtoGuardian231')return oldReplay(kind,id,phase);
  const n=Number(id),r=rec(n),m=info[n];if(!m||!r?.beats.length||!(sandboxRegion221(state)||sandboxKanto221(state)))return null;
  const scene=chronicle245[n],beats=[['Bruno',scene.intro]];
  if(r.beats.includes('clue'))beats.push(['Bruno',m.clue]);
  if(r.beats.includes('trace'))beats.push(['Pertile',m.trace]);
  if(r.beats.includes('travessia'))beats.push(['Narrador',scene.traverse]);
  if(r.beats.includes('victory'))beats.push(['Narrador',scene.victory]);
  if(r.beats.includes('captured'))beats.push(['Narrador',scene.captured]);
  return {kind,id,phase,title:RAID122_PRESETS[n].title,subtitle:'Johto · Guardião',art:RAID122_PRESETS[n].art,beats};
 };
 const oldStory=storyPanel72;storyPanel72=function(...a){const h=oldStory(...a);if(!state.sandbox221)return h;const rows=ids.filter(n=>rec(n).beats.length);
  return rows.length?h+'<section class="card"><h2>Memórias dos Guardiões de Johto</h2><details><summary>'+rows.length+'/6 descobertos</summary>'+rows.map(n=>'<article class="row between"><b>'+esc(DB[n].name)+'</b><button class="mini" data-act="memoryOpen170" data-kind="johtoGuardian231" data-id="'+n+'">Rever</button></article>').join('')+'</details></section>':h;
 };
 const oldAction=action;action=function(el){const d=el?.dataset||{};
  if(d.act==='johtoLegendStart231')return start(Number(d.id));
  if(d.act==='johtoLegendReveal231')return reveal();
  if(d.act==='johtoLegendCancel231')return cancel();
  if((d.act==='raidPick122'||d.act==='raidGo123')&&d.id&&ids.includes(Number(d.id))!==sandboxRegion221(state))return false;
  return oldAction(el);
 };
 // Reopening a persisted real raid must discard any legacy one-on-one
 // battle timer that bootstrapped before the native raid guard was loaded.
 if(raidInCombat124()&&raidCurrent124()?.region231==='johto'){resetTransient30();tab='adventure';render();schedule();}
 window.PokemonLacosGuardians231=Object.freeze({start,reveal,cancel,ready,info:()=>copy(info),records:()=>copy(ledger()?.records||{})});
})();
