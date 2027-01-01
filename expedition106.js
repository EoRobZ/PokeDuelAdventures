'use strict';
// Expedições opcionais. Usa os mesmos combates/capturas e protege a etapa principal.
const EXPEDITIONS106=Object.freeze([
 {id:'safari',name:'Safari da Aurora',tag:'RESERVA NATURAL',route:'grove',badges:2,registered:8,levels:[17,29],limit:10,discovery:4,capture:2,color:'#8be398',description:'Pradarias e lagoas protegidas, com espécies de manada e criaturas difíceis de avistar.',day:[29,32,84,102,108,114,115,123,127,128],night:[29,32,48,96,108,113,115,128],rain:[29,32,43,46,69,102,114,115],prize:450,balls:2,item:'great'},
 {id:'caverna',name:'Caverna Âmbar',tag:'PATRIMÔNIO FÓSSIL',route:'granite',badges:3,registered:14,levels:[25,38],limit:12,discovery:4,capture:3,color:'#e8b16b',description:'Galerias minerais e fósseis vivos. A fauna subterrânea oferece encontros incomuns.',day:[27,41,50,66,74,95,104,138,140],night:[41,42,50,74,95,104,138,140],rain:[27,50,74,95,104,138,140],prize:650,balls:2,item:'great'},
 {id:'usina',name:'Usina dos Ecos',tag:'CORREDOR ELÉTRICO',route:'port',badges:4,registered:20,levels:[35,46],limit:14,discovery:5,capture:3,color:'#f6d76d',description:'Geradores abandonados atraem Pokémon elétricos e raras formas artificiais.',day:[25,26,81,82,100,101,125,137],night:[25,81,82,100,125,137],rain:[25,26,81,82,100,101,125,137],prize:900,balls:2,item:'ultra'},
 {id:'arquipelago',name:'Arquipélago das Brumas',tag:'EXPEDIÇÃO MARINHA',route:'celeste',badges:6,registered:28,levels:[55,67],limit:16,discovery:5,capture:4,color:'#70d5e8',description:'Ilhas de gelo, recifes e águas profundas. A neblina abriga espécies aquáticas especiais.',day:[86,87,90,91,116,117,120,121,124,131],night:[86,87,90,116,120,124,131],rain:[86,87,90,91,116,117,120,121,131],prize:1300,balls:3,item:'ultra'}
]);
const allExpeditions136=[...EXPEDITIONS106,...COMPANION_EXP136];
const expArea106=id=>allExpeditions136.find(a=>a.id===id),expCount106=(v,max=100000)=>Math.min(max,Math.max(0,Math.floor(Number(v)||0)));
function expSpecies106(a){return [...new Set([...a.day,...a.night,...a.rain,...(a.story?[a.n]:[])])].filter(n=>DB[n]);}
function expState106(s=state){
 if(!s.expedition106||s.expedition106.version!==1||!s.expedition106.records||typeof s.expedition106.records!=='object')s.expedition106={version:1,records:{},queued:null,active:null,last:null};
 return s.expedition106;
}
function expRecord106(a,s=state){
 const d=expState106(s),r=d.records[a.id]||{},pool=expSpecies106(a),species=v=>Array.isArray(v)?[...new Set(v.filter(n=>pool.includes(n)))]:[];
 const observed=species(r.observed),captured=species(r.captured);
 return d.records[a.id]={visits:expCount106(r.visits),completions:expCount106(r.completions),best:expCount106(r.best,a.limit),observed:[...new Set([...observed,...captured])],captured,surveyClaimed:r.surveyClaimed===true,captureClaimed:r.captureClaimed===true};
}
function expRestore106(s,x){
 if(regionCatalog188(s)?.routes.some(r=>r.id===x?.snapshot?.route))s.route=x.snapshot.route;
 if(typeof x?.snapshot?.paused==='boolean'&&s.journey)s.journey.paused=x.snapshot.paused;
 if(typeof x?.snapshot?.chain==='boolean')s.settings.chain=x.snapshot.chain;
}
function normalizeExp106(s){
 const d=expState106(s);
 for(const a of allExpeditions136)expRecord106(a,s);
 if(!expArea106(d.queued))d.queued=null;
 const x=d.active,a=expArea106(x?.id),b=s.battle,tag=b?.expedition106;
 const valid=!!(x&&a&&Number.isInteger(x.visit)&&x.visit>0&&x.visit===d.records[a.id].visits&&Number.isInteger(x.resolved)&&x.resolved>=0&&x.resolved<=a.limit&&Number.isInteger(x.encounters)&&x.encounters>=x.resolved&&x.encounters<=Math.min(a.limit,x.resolved+1)&&regionCatalog188(s)?.routes.some(r=>r.id===x.snapshot?.route)&&typeof x.snapshot?.chain==='boolean'&&typeof x.snapshot?.paused==='boolean'&&((!b&&x.encounters===x.resolved)||tag&&tag.id===x.id&&tag.visit===x.visit&&tag.slot===x.encounters&&x.encounters===x.resolved+1&&b.kind==='wild'&&!b.journeyNode&&!b.journeyTrainer&&expSpecies106(a).includes(b.enemy?.n)));
 if(!valid){
  if(x&&(!b||tag))expRestore106(s,x);
  if(tag)s.battle=null;
  d.active=null;
 }else{
  d.queued=null;x.snapshot.progress=expCount106(x.snapshot.progress,100000);x.captures=expCount106(x.captures,x.resolved);x.returnRequested=!!x.returnRequested;x.lost=!!x.lost;s.route=a.route;
 }
 if(d.last){const a=expArea106(d.last.id);d.last=a?{id:a.id,resolved:expCount106(d.last.resolved,a.limit),captures:expCount106(d.last.captures,a.limit),complete:d.last.complete===true,lost:d.last.lost===true}:null;}
 return s;
}
const blankPrevious106=blank;blank=function(){return normalizeExp106(blankPrevious106());};
const normPrevious106=normalize;normalize=function(s){return normalizeExp106(normPrevious106(s));};
normalizeExp106(state);
const expeditionActive106=()=>expState106().active,expSelected106=()=>!!(expState106().queued||expeditionActive106());
function expUnlocked106(a,s=state){return !!a&&companionEligible136(a,s)&&(s.campaign?.badges||0)>=a.badges&&(s.caught||[]).length>=a.registered;}
function expConflict106(){return !!(investigation91()||towerRun100()||towerState100().queued||rematchRun103()||rematchState103().queued!==null||state.battle?.storyFinal97||state.captureRules16?.awaitingStock);}
const expBoundary106=safeBoundary97;
safeBoundary97=function(){return !expSelected106()&&expBoundary106();};
const expTowerGuard106=canQueueTower100;canQueueTower100=function(a){return !expSelected106()&&expTowerGuard106(a);};
const expRematchGuard106=canRematch103;canRematch103=function(i){return !expSelected106()&&expRematchGuard106(i);};
const expFinalGuard106=finalReady97;finalReady97=function(){return !expSelected106()&&expFinalGuard106();};
const expHuntGuard106=requestInvestigation91;requestInvestigation91=function(...v){if(expSelected106()){notify('Finalize a expedição atual antes de investigar um boletim.');return false;}return expHuntGuard106(...v);};
const expPostgame106=postgameStop66;postgameStop66=function(){return expeditionActive106()?false:expPostgame106();};
function requestExp106(id){
 const a=expArea106(id),d=expState106();
 if(!expUnlocked106(a)||!state.team.length||expSelected106()||expConflict106()){notify('Expedição indisponível. Confira os requisitos e as atividades em andamento.');return false;}
 d.queued=id;addLog('Passagem reservada: '+a.name+'.');save();
 return navigate77('adventure');
}
function cancelExp106(){
 const d=expState106(),x=d.active;
 if(d.queued){d.queued=null;save();render();schedule();return true;}
 if(!x)return false;
 x.returnRequested=true;save();render();schedule();return true;
}
function startExp106(){
 const d=expState106(),a=expArea106(d.queued);
 if(!a||!expUnlocked106(a)||expConflict106()||!expBoundary106()||editing91())return false;
 const p=state.team.find(p=>p.hp>0&&p.uid===state.active)||state.team.find(p=>p.hp>0);
 if(!p){visitCenter(true);return false;}
 const r=expRecord106(a);r.visits=Math.min(100000,r.visits+1);
 d.active={id:a.id,visit:r.visits,resolved:0,encounters:0,captures:0,returnRequested:false,lost:false,snapshot:{route:state.route,stage:state.journey.stageKey,progress:state.journey.progress,paused:!!state.journey.paused,chain:!!state.settings.chain}};
 d.queued=null;state.route=a.route;state.active=p.uid;state.settings.chain=true;state.journey.paused=false;
 addLog(a.name+' · expedição iniciada, etapa principal guardada.');save();render();return true;
}
function finishExp106(){
 const d=expState106(),x=d.active,a=expArea106(x?.id);
 if(!a||state.battle||busy||captureFx15)return false;
 const r=expRecord106(a),complete=x.resolved===a.limit&&!x.lost;
 r.best=Math.max(r.best,x.resolved);if(complete)r.completions=Math.min(100000,r.completions+1);
 d.last={id:a.id,resolved:x.resolved,captures:x.captures,complete,lost:x.lost};
 d.active=null;expRestore106(state,x);
 if(editing91()){state.settings.chain=false;state.journey.paused=true;}
 const msg=complete?a.name+' concluída!':x.lost?'A equipe encerrou a expedição para recuperação.':'Expedição encerrada.';
 addLog(msg+' Etapa principal preservada.');notify(msg+' Jornada principal preservada.');save();render();
 if(!state.team.some(p=>p.hp>0)&&!editing91())visitCenter(true);else schedule();
 return true;
}
function expPool106(a){
 if(a.region==='johto'&&sandboxRegion221(state))return window.PokemonLacosJohtoSandboxApi221.pool(regionCatalog188(state).routes.find(r=>r.id===a.route),state);
 const pool=weather()==='Chuva'?a.rain:isNight()?a.night:a.day;
 return storyFilter143([...new Set([...pool,...(a.story&&storyWildUnlocked143(a.n)?[a.n]:[])])]).filter(n=>DB[n]);
}
function spawnExp106(){
 const x=expeditionActive106(),a=expArea106(x?.id);
 if(!a||state.battle||busy||editing91()||!expBoundary106())return false;
 if(x.returnRequested||x.lost||x.resolved>=a.limit)return finishExp106();
 const p=state.team.find(p=>p.hp>0&&p.uid===state.active)||state.team.find(p=>p.hp>0);
 if(!p){visitCenter(true);return false;}
 const n=choice(expPool106(a)),upper=Math.min(levelCap(),a.levels[1]),lower=Math.min(upper,a.levels[0]),lv=minWildLevel85(n,rand(lower,upper),upper),shiny=Math.random()<EVENT_SHINY_BASE85,e=make(n,lv,shiny),r=expRecord106(a);
 state.active=p.uid;state.route=a.route;x.encounters++;
 state.battle={enemy:e,kind:'wild',region188:regionId188(state),...(a.region==='johto'?{johtoSource221:{method:'wild',route:a.route,hour:new Date(Date.now()+state.clockOffset).getHours()}}:{}),turn:0,paused:false,weather:weather(),stages:freshBattleStages12(),journeyNode:false,journeyTrainer:false,investigation91:{expedition106:true},autoSwitchCount:0,lastAllyMove:null,lastEnemyMove:null,expedition106:{id:a.id,visit:x.visit,slot:x.encounters}};
 seen(n);if(!r.observed.includes(n))r.observed.push(n);
 if(shiny){ensureProfile();state.profile.metrics.shinySeen++;state.battle.encounter85={started:Date.now(),kind:'shiny',label:'Pokémon Shiny'};notify(DB[n].name+' Shiny encontrado!');}
 addLog(a.name+' · '+DB[n].name+' encontrado.');save();render();schedule();return true;
}
function expResolve106(b,result){
 const x=expeditionActive106(),t=b?.expedition106;
 if(!x||b!==state.battle||!t||t.id!==x.id||t.visit!==x.visit||t.slot!==x.resolved+1||t.slot!==x.encounters)return;
 if(result==='lost'){x.lost=true;x.returnRequested=true;x.encounters=x.resolved;return;}
 x.resolved++;
 if(result==='capture'){x.captures++;const r=expRecord106(expArea106(x.id));if(!r.captured.includes(b.enemy.n))r.captured.push(b.enemy.n);}
}
const expEnd106=endBattle;endBattle=function(win){expResolve106(state.battle,win?'win':'lost');return expEnd106(win);};
const expCapture106=recordCapture24;recordCapture24=function(...args){const out=expCapture106(...args);expResolve106(state.battle,'capture');return out;};
const expFlee106=finishFlee84;finishFlee84=function(b,...args){expResolve106(b,'flee');return expFlee106(b,...args);};
const expSchedule106=schedule;
schedule=function(){
 if(!expSelected106()||!bootComplete77)return expSchedule106();
 const d=expState106(),x=d.active;
 if(state.battle||busy||recoveryActive90()||tab==='center'){
  if(x&&state.battle?.expedition106&&state.battle.turn>=120&&!busy&&!captureFx15){endBattle(false);return;}
  return expSchedule106();
 }
 clearTimeout(timer);timer=null;const token=++scheduleToken14;
 if(captureFx15||editing91()&&!(x?.returnRequested||x?.lost))return;
 timer=setTimeout(()=>{
  if(token!==scheduleToken14||state.battle||busy||!expBoundary106())return;
  timer=null;
  const current=expeditionActive106(),area=expArea106(current?.id);
  if(current&&(current.returnRequested||current.lost||current.resolved>=area.limit)){finishExp106();return;}
  if(editing91())return;
  if(!current){
   if(!expState106().queued)return;
   if(expConflict106()||!expUnlocked106(expArea106(expState106().queued))){cancelExp106();return;}
   if(!startExp106())return;
  }
  spawnExp106();
 },Math.max(180,Math.round(550/state.speed)));
};
function claimExp106(id,kind){
 const a=expArea106(id);if(a?.story||!expUnlocked106(a))return false;
 const r=expRecord106(a),survey=kind==='survey',capture=kind==='capture';
 if(survey&&r.completions>0&&r.observed.length>=a.discovery&&!r.surveyClaimed){r.surveyClaimed=true;state.money+=a.prize;}
 else if(capture&&r.captured.length>=a.capture&&!r.captureClaimed){r.captureClaimed=true;state.items[a.item]=(state.items[a.item]||0)+a.balls;}
 else return false;
 addLog(a.name+' · recompensa única do '+(survey?'levantamento':'registro')+' resgatada.');
 if(typeof styleInventory96==='function')styleInventory96(state);
 if(survey)notify('Cenário de retrato liberado! Consulte a Loja de Estilo.');
 if(EXPEDITIONS106.every(x=>expRecord106(x).surveyClaimed&&expRecord106(x).captureClaimed))notify('Relíquia de exploração liberada: Cartógrafo dos Ecos!');
 save();render();return true;
}
const expArena106=arena;arena=function(...args){const h=expArena106(...args),a=expArea106(expeditionActive106()?.id);return a?h.replace(/(<span class="arena-title">)[^<]*/, '$1'+esc('Expedição · '+a.name)):h;};
const expScene106=arenaScene20;arenaScene20=function(){const a=expArea106(expeditionActive106()?.id);return a?{key:'expedition106-'+a.id,path:expArt136(a),label:a.name,routeId:a.route,indoor:['caverna','usina','chama136','luz136','observatorio136'].includes(a.id)}:expScene106();};
function expBar106(v,total){return '<div class="exp106-progress"><i style="width:'+Math.min(100,Math.round(100*v/total))+'%"></i></div>';}
function expHUD106(x){
 const a=expArea106(x.id);
 return '<section class="exp106-hud" style="--ex-color:'+a.color+';--ex-art:url('+expArt136(a)+')"><span class="eyebrow">EXPEDIÇÃO OPCIONAL · '+a.tag+'</span><h2>'+esc(a.name)+'</h2><p>Campanha guardada · etapa '+(Number(x.snapshot.progress)+1)+' · sem avanço de insígnias durante a visita.</p><div class="exp106-hud-stats"><span><b>'+x.resolved+'/'+a.limit+'</b> encontros resolvidos</span><span><b>'+x.captures+'</b> capturas nesta visita</span></div>'+expBar106(x.resolved,a.limit)+'<div class="exp106-actions"><button data-tab="expeditions">Ver diário de campo</button><button data-act="exp106Return" '+(x.returnRequested?'disabled':'')+'>'+ (x.returnRequested?'Retornando após encontro…':'Voltar após o encontro')+'</button></div></section>';
}
const expTrack106=journeyTrack13;journeyTrack13=function(){const x=expeditionActive106();return x?expHUD106(x):expTrack106();};
const expNews106=newsHero91;newsHero91=function(fromDex=false){return expSelected106()&&!fromDex?'':expNews106(fromDex);};
const expSupport106=supportPanel105;supportPanel105=function(){return expeditionActive106()?'':expSupport106();};
const expAdventure106=adventure;adventure=function(){const h=expAdventure106(),q=expArea106(expState106().queued);return q?'<section class="card exp106-queue"><div><b>Saída programada · '+esc(q.name)+'</b><p>Aguardando o término do encontro atual.</p></div><button data-act="exp106Return">Cancelar</button></section>'+h:h;};
const expRight106=rightPanel;rightPanel=function(){
 const h=expRight106(),a=expArea106(expeditionActive106()?.id);
 if(!a||tab!=='adventure')return h;
 const marker=h.indexOf(' Encontros da região</h2>'),begin=marker>=0?h.lastIndexOf('<div class="card compact">',marker):-1,end=marker>=0?h.indexOf('<div class="card compact"><h2>',marker):-1;
 const card='<section class="card exp106-habitat"><h2>Fauna deste habitat</h2><p>Encontros da condição atual · '+esc(weather())+'</p><div class="exp106-species">'+expPool106(a).map(n=>'<span title="'+esc(DB[n].name)+'">'+spr({n},.9)+'</span>').join('')+'</div><small>Aventuras alternativas não registram etapas da campanha.</small></section>';
 return begin>=0&&end>begin?h.slice(0,begin)+card+h.slice(end):h+card;
};
function expeditionPage106(){
 const d=expState106(),x=d.active;
 return '<section class="exp106-page"><header class="exp106-header"><span class="eyebrow">VALE DOS ECOS · DIÁRIO DE CAMPO</span><h1>Expedições</h1><p>Explore habitats especiais, amplie sua coleção e retorne à jornada no ponto em que saiu. Cada visita tem duração limitada.</p><div class="exp106-summary"><span><b>'+EXPEDITIONS106.filter(a=>expRecord106(a).completions>0).length+'/4</b> habitats explorados</span><span><b>'+EXPEDITIONS106.reduce((n,a)=>n+expRecord106(a).observed.length,0)+'</b> registros de habitat</span></div></header>'+(x?expHUD106(x):d.queued?'<section class="card exp106-queue"><div><b>Saída reservada: '+esc(expArea106(d.queued).name)+'</b><p>Após o confronto atual.</p></div><button data-act="exp106Return">Cancelar</button></section>':'')+(d.last?'<div class="exp106-last">Última visita · '+esc(expArea106(d.last.id).name)+' · '+d.last.resolved+' encontros resolvidos · '+(d.last.complete?'concluída':'encerrada')+'</div>':'')+
 '<div class="exp106-grid">'+EXPEDITIONS106.map(a=>{
 const r=expRecord106(a),unlocked=expUnlocked106(a),readySurvey=r.completions>0&&r.observed.length>=a.discovery&&!r.surveyClaimed,readyCapture=r.captured.length>=a.capture&&!r.captureClaimed,now=x?.id===a.id;
 return '<article class="exp106-card '+(unlocked?'':'exp106-locked')+'" style="--ex-color:'+a.color+'"><div class="exp106-art" style="background-image:url(assets/scenery/ecos106_'+a.id+'.webp)"><span class="exp106-label">'+(unlocked?(r.completions?'EXPLORADA':'DISPONÍVEL'):'BLOQUEADA')+'</span><div class="exp106-art-title"><img src="assets/ui/expedition106/'+a.id+'.svg" alt=""><span class="eyebrow">'+a.tag+'</span><h2>'+esc(a.name)+'</h2></div></div><div class="exp106-body"><p>'+esc(a.description)+'</p><div class="exp106-meta"><span>NV. '+a.levels.join('–')+'</span><span>'+a.limit+' encontros</span><span>'+a.badges+' insígnias · '+a.registered+' espécies</span></div><h3>Espécies do habitat</h3><div class="exp106-species">'+expSpecies106(a).filter(n=>storyWildUnlocked143(n)||r.observed.includes(n)).map(n=>'<span class="'+(r.observed.includes(n)?'observed':'')+'" title="'+esc(DB[n].name)+(r.captured.includes(n)?' · capturado':'')+'">'+spr({n},.8)+(r.captured.includes(n)?'<i>✓</i>':'')+'</span>').join('')+'</div><div class="exp106-goal"><b>Levantamento de campo</b><small>'+r.observed.length+'/'+a.discovery+' espécies observadas · '+(r.completions?'visita concluída':'conclua uma visita')+'</small>'+expBar106(r.observed.length,a.discovery)+'<button data-act="exp106Claim" data-id="'+a.id+'" data-kind="survey" '+(!readySurvey?'disabled':'')+'>'+(r.surveyClaimed?'Resgatado':'₽ '+fmt(a.prize)+' · recompensa única')+'</button></div><div class="exp106-goal"><b>Registro de captura</b><small>'+r.captured.length+'/'+a.capture+' espécies distintas capturadas aqui</small>'+expBar106(r.captured.length,a.capture)+'<button data-act="exp106Claim" data-id="'+a.id+'" data-kind="capture" '+(!readyCapture?'disabled':'')+'>'+(r.captureClaimed?'Resgatado':a.balls+' '+(a.item==='great'?'Great Balls':'Ultra Balls')+' · recompensa única')+'</button></div><div class="exp106-footer"><small>Melhor visita: '+r.best+'/'+a.limit+' · '+r.completions+' conclusões</small><button class="primary" data-act="exp106Queue" data-id="'+a.id+'" '+(!unlocked||expSelected106()||expConflict106()?'disabled':'')+'>'+(now?'Em expedição':unlocked?'Iniciar visita':'Requisitos não atingidos')+'</button></div></div></article>';
 }).join('')+'</div><p class="muted small">Espécies podem aparecer também em outras regiões. Os registros e recompensas aqui são exclusivos do diário de cada habitat.</p></section>';
}
const expAction106=action;action=function(el){const a=el?.dataset?.act;if(a==='exp106Queue')return requestExp106(el.dataset.id);if(a==='exp106Return')return cancelExp106();if(a==='exp106Claim')return claimExp106(el.dataset.id,el.dataset.kind);return expAction106(el);};
function expLink106(){
 const available=EXPEDITIONS106.filter(a=>expUnlocked106(a)).length,done=EXPEDITIONS106.filter(a=>expRecord106(a).completions>0).length;
 return '<section class="card exp106-link"><img src="assets/ui/expedition106/crest.svg" alt=""><div><span class="eyebrow">CAMINHOS ALTERNATIVOS</span><h3>Explore outros habitats</h3><p>'+available+'/4 disponíveis · '+done+'/4 explorados. Visitas opcionais sem perder a etapa atual.</p></div><button data-tab="expeditions">Expedições</button></section>';
}
const expProgression106=progression;progression=function(){return expLink106()+expProgression106();};

const expRender106=render;render=function(){const result=expRender106(),x=expeditionActive106(),el=$('liveText66');if(x&&el&&!recoveryActive90())el.textContent=expArea106(x.id).name+' · '+x.resolved+'/'+expArea106(x.id).limit+' encontros · campanha guardada';return result;};
// Permanent visual rewards; no battle attribute or economic benefit.
const expPageRewards106=expeditionPage106;
expeditionPage106=function(){
 const completed=EXPEDITIONS106.reduce((n,a)=>{const r=expRecord106(a);return n+Number(r.surveyClaimed)+Number(r.captureClaimed);},0);
 return expPageRewards106()+'<section class="exp106-legacy"><img src="'+(completed===8?'assets/ui/style96/frame-cartographer106.svg':'assets/ui/expedition106/crest.svg')+'" alt=""><div><span class="eyebrow">LEGADO DOS EXPLORADORES · '+completed+'/8 OBJETIVOS</span><h3>'+(completed===8?'Cartógrafo dos Ecos conquistado':'Colecione os Horizontes do Vale')+'</h3><p>O levantamento de cada habitat libera uma paisagem exclusiva de retrato. Conclua e resgate os oito objetivos para descobrir uma relíquia secreta. Os cosméticos não alteram os atributos.</p>'+expBar106(completed,8)+'</div><button class="mini" data-tab="style">Ver Loja de Estilo ›</button></section>';
};
// Cross-link the Pokédex to real optional encounter pools without inventing exclusivity.
function expHabitatHint106(n){
 const areas=EXPEDITIONS106.filter(a=>expSpecies106(a).includes(Number(n)));if(!areas.length)return '';
 const lockedStory=storyArea143(n);if(lockedStory&&!storyWildUnlocked143(n))return '<section class="exp106-dex-hint"><span class="eyebrow">HABITAT BLOQUEADO</span><h3>Conclua '+esc(lockedStory.name)+'</h3><p>Receba o parceiro da história para liberar os encontros selvagens desta espécie.</p><button class="mini primary" data-act="exp106OpenFromDex">Ver expedições ›</button></section>';
 return '<section class="exp106-dex-hint"><span class="eyebrow">HABITATS OPCIONAIS</span><h3>Onde procurar em expedições</h3>'+areas.map(a=>{const r=expRecord106(a),unlocked=expUnlocked106(a);return '<article><img src="assets/ui/expedition106/'+a.id+'.svg" width="35" height="35" alt=""><div><b>'+esc(a.name)+'</b><small>'+(unlocked?(r.captured.includes(Number(n))?'Registrado neste habitat':r.observed.includes(Number(n))?'Avistado neste habitat':'Habitat disponível'):a.badges+' insígnias · '+a.registered+' espécies registradas')+'</small></div><span class="small '+(unlocked?'gold':'muted')+'">'+(unlocked?'Disponível':'Bloqueado')+'</span></article>';}).join('')+'<p class="muted small">A espécie também pode ter outras fontes, como evolução, creche e eventos.</p><button class="mini primary" data-act="exp106OpenFromDex">Ver expedições ›</button></section>';
}
const expResearchDetails106=researchDetails102;
researchDetails102=function(n){const out=expResearchDetails106(n),hint=expHabitatHint106(n),modal=$('modal');if(out&&hint&&modal)modal.innerHTML=modal.innerHTML.replace('<button class="primary" data-act="cancel">Voltar à pesquisa',hint+'<button class="primary" data-act="cancel">Voltar à pesquisa');return out;};
const expDexDetails106=dexDetails50;
dexDetails50=function(n){const out=expDexDetails106(n),hint=expHabitatHint106(n),modal=$('modal');if(out&&hint&&modal)modal.innerHTML=modal.innerHTML.replace('<button class="primary" data-act="cancel">Voltar ao catálogo',hint+'<button class="primary" data-act="cancel">Voltar ao catálogo');return out;};
const expOpenDex106=action;
action=function(el){if(el?.dataset?.act==='exp106OpenFromDex'){closeModal();return navigate77('expeditions');}return expOpenDex106(el);};
