'use strict';
// 0.91 — Bulletin and voluntary, temporary field investigation.
// A detour is independent of the campaign node list. The actual fight/capture engine is unchanged.
const INVESTIGATION_TARGET_RATE91=.35;
function availableRoute91(s,r){return !!r&&(r.badge!==undefined?(s.campaign?.badges||0)>=r.badge&&(s.campaign?.league||0)>=(r.league||0):(s.stats?.wins||0)>=(r.unlock||0));}
function routeBy91(id){return ROUTES.find(r=>r.id===id);}
function validNotice91(x){return !!x&&Number.isInteger(x.period)&&x.period>=0&&Number.isInteger(x.n)&&!!DB[x.n]&&!LEGENDARY_IDS_13.has(x.n)&&x.n!==149&&!!routeBy91(x.route)&&Number.isFinite(x.ends);}
function sanitizeInvestigation91(s){
 const x=s.investigation91;
 if(!validNotice91(x)||!['queued','active'].includes(x.phase)){delete s.investigation91;return null;}
 // A saved report cannot acquire a new expiry by reloading or importing.
 if(Number.isFinite(s.events85?.epoch)){
  const deadline=s.events85.epoch+x.period*EVENT_NEWS_PERIOD85+EVENT_NEWS_WINDOW85;
  x.ends=Math.min(x.ends,deadline);
 }
 if(x.phase==='active'&&!routeBy91(x.returnRoute)){delete s.investigation91;return null;}
 x.encounters=Math.max(0,Math.min(1000000,Math.floor(Number(x.encounters)||0)));
 x.targetSeen=Math.max(0,Math.min(x.encounters,Math.floor(Number(x.targetSeen)||0)));
 x.captures=Math.max(0,Math.min(x.encounters,Math.floor(Number(x.captures)||0)));
 x.returnPostgame=!!x.returnPostgame;x.requestedPostgame=!!x.requestedPostgame;x.returnRequested=!!x.returnRequested;x.found=!!x.found;
 return x;
}
const normalizeBefore91=normalize;
normalize=function(s){const out=normalizeBefore91(s);sanitizeInvestigation91(out);return out;};
function investigation91(){return state?.investigation91||null;}
function activeInvestigation91(){return investigation91()?.phase==='active';}
const postgameBefore91=postgameStop66;
postgameStop66=function(){return activeInvestigation91()?false:postgameBefore91();};
function editing91(){return tab==='team'||teamReturn46||(tab==='powers'&&typeof safePowers79!=='undefined'&&safePowers79);}
function clock91(ms){const sec=Math.max(0,Math.ceil(ms/1000));return Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0');}
function noticeImage91(id){const key=worldKey42({routeId:id,index:0},id),art=WORLD_ART42[key]||WORLD_ART42.forest;return scenePath64('assets/scenery/'+art[0],isNight()&&!art[2]);}
function requestInvestigation91(period){
 const a=newsReport85(),r=routeBy91(a.route);
 if(newsBoot345()&&!persistedNews345(a)){notify('Não foi possível salvar este boletim. Tente novamente após liberar espaço ou terminar o turno.');return false;}
 if(!a.active||String(a.period)!==String(period)||!availableRoute91(state,r)){notify('Este avistamento não está disponível ou a rota ainda não foi desbloqueada.');return false;}
 if(investigation91()){notify('Conclua a investigação atual primeiro.');return false;}
 if(state.newsResult91?.period===a.period&&state.newsResult91?.found){notify('Você já encontrou o Shiny anunciado neste boletim.');return false;}
 state.investigation91={phase:'queued',period:a.period,n:a.n,route:a.route,ends:a.ends,encounters:0,targetSeen:0,captures:0,found:false,returnRequested:false,requestedPostgame:postgameBefore91()};
 state.newsDismiss91=null;
 addLog('Boletim aceito: investigar '+DB[a.n].name+' na rota '+routeTitle85(a.route)+'.');
 save();
 // Navigation is optional only after the player explicitly accepts the investigation.
 if(typeof navigate77==='function')navigate77('adventure');else{tab='adventure';render();schedule();}
 return true;
}
function startInvestigation91(x){
 if(x!==investigation91()||x.phase!=='queued'||state.battle||busy||editing91()||recoveryActive90())return false;
 if(Date.now()>=x.ends||!availableRoute91(state,routeBy91(x.route)))return false;
 x.returnRoute=state.route;x.returnStage=state.journey?.stageKey||'';x.returnProgress=state.journey?.progress||0;
 x.returnPostgame=!!(x.requestedPostgame||postgameBefore91());
 x.phase='active';state.route=x.route;
 state.settings.chain=true;if(state.journey)state.journey.paused=false;
 addLog('Investigação iniciada. O progresso principal foi preservado na etapa '+(x.returnProgress+1)+'.');
 save();render();return true;
}
function closeInvestigation91(reason){
 const x=investigation91();if(!x||state.battle||busy||captureFx15)return false;
 if(x.phase==='active'&&routeBy91(x.returnRoute))state.route=x.returnRoute;
 state.newsResult91={period:x.period,n:x.n,route:x.route,found:!!x.found,encounters:x.encounters||0,captures:x.captures||0};
 delete state.investigation91;if(!x.found)state.newsDismiss91=x.period;
 const stopped=editing91()||!!x.returnPostgame||!!x.requestedPostgame;state.settings.chain=!stopped;if(state.journey)state.journey.paused=stopped;
 const label=x.found?'Shiny do boletim capturado!':reason==='expired'?'Avistamento encerrado.':'Investigação encerrada.';
 addLog(label+' Seu percurso principal foi preservado.');notify(label+' Retornando à jornada.');
 save();render();schedule();return true;
}
function requestReturn91(){
 const x=investigation91();if(!x)return false;
 if(x.phase==='queued'){delete state.investigation91;state.newsDismiss91=x.period;addLog('Investigação cancelada antes da saída.');save();render();schedule();return true;}
 x.returnRequested=true;save();render();schedule();return true;
}
function spawnInvestigation91(x){
 if(x!==investigation91()||x.phase!=='active'||busy||state.battle||editing91()||recoveryActive90())return false;
 if(x.returnRequested||x.found||Date.now()>=x.ends)return closeInvestigation91(Date.now()>=x.ends?'expired':'return');
 const r=routeBy91(x.route);if(!r||!availableRoute91(state,r)){x.returnRequested=true;return closeInvestigation91('return');}
 const lead=state.team.find(p=>p.uid===state.active&&p.hp>0)||state.team.find(p=>p.hp>0);
 if(!lead){visitCenter(true);return false;}
 state.active=lead.uid;state.route=r.id;
 let pool=normalPool85(r).filter(n=>n!==x.n);
 if(!pool.length)pool=[...new Set([...r.day,...r.night,...r.rain])].filter(n=>DB[n]&&n!==x.n&&!LEGENDARY_IDS_13.has(n)&&n!==149);
 // The bulletin's species is sought explicitly (not guaranteed); remaining encounters use that route's regular pool.
 const target=Math.random()<INVESTIGATION_TARGET_RATE91||!pool.length,n=target?x.n:choice(pool);
 const lv=minWildLevel85(n,rand(r.level[0],r.level[1]),r.level[1]);
 const shiny=Math.random()<shinyChance85(n,r.id,state,Date.now()),e=make(n,lv,shiny);
 state.battle={enemy:e,kind:'wild',turn:0,lastAllyMove:null,lastEnemyMove:null,paused:false,weather:weather(),stages:freshBattleStages12(),journeyNode:false,journeyTrainer:false,autoSwitchCount:0,investigation91:{period:x.period,route:x.route,target:x.n}};
 seen(n);x.encounters++;if(n===x.n)x.targetSeen++;
 if(shiny){ensureProfile();state.profile.metrics.shinySeen++;state.battle.encounter85={started:Date.now(),kind:'shiny',label:'Pokémon Shiny'};notify('✦ '+DB[n].name+' Shiny encontrado!');}
 addLog('Investigação · '+(shiny?'Shiny! ':'')+DB[n].name+' encontrado.');
 save();render();schedule();return true;
}
const recordBefore91=recordCapture24;
recordCapture24=function(p,e,ball,chance){
 const out=recordBefore91(p,e,ball,chance),x=investigation91(),b=state.battle;
 if(x?.phase==='active'&&b?.investigation91?.period===x.period){
  x.captures++;if(e.n===x.n&&e.shiny){x.found=true;x.returnRequested=true;addLog('Avistamento confirmado! O Shiny anunciado foi capturado.');}
 }
 return out;
};
const scheduleBefore91=schedule;
schedule=function(){
 const x=investigation91();
 if(!x||state.battle||busy||recoveryActive90()||tab==='center')return scheduleBefore91();
 if(captureFx15){clearTimeout(timer);timer=null;return;}
 if(x.returnRequested||x.found||Date.now()>=x.ends)return closeInvestigation91(Date.now()>=x.ends?'expired':'return');
 if(editing91())return scheduleBefore91();
 if(x.phase==='queued'&&!startInvestigation91(x)){x.returnRequested=true;return closeInvestigation91('return');}
 if(x.phase!=='active')return scheduleBefore91();
 if(!state.team.some(p=>p.hp>0)){visitCenter(true);return;}
 if(state.route!==x.route)state.route=x.route;
 clearTimeout(timer);timer=null;const token=++scheduleToken14;
 timer=setTimeout(()=>{if(token!==scheduleToken14)return;timer=null;if(state.battle||busy||investigation91()!==x)return;spawnInvestigation91(x);},Math.max(140,Math.round(330/state.speed)));
};
function newsHero91(fromDex=false){
 const a=newsReport85(),x=investigation91(),r=routeBy91(a.route),available=availableRoute91(state,r),done=state.newsResult91?.period===a.period&&state.newsResult91.found;
 if(!a.active){
  return fromDex?'<section class="card bulletin-idle91"><div>'+icon65('dex',36)+'</div><div><div class="eyebrow">REDE DE PESQUISA · POKÉDEX</div><h2>Aguardando novo boletim</h2><p>Próxima notícia em <b data-news-until91="'+a.nextAt+'">'+clock91(a.nextAt-Date.now())+'</b>.</p></div></section>':'';
 }
 if(!fromDex&&x)return '';
 if(!fromDex&&state.newsDismiss91===a.period)return '<div class="news-collapsed91">'+icon65('dex',23)+'<span>Boletim ativo · '+esc(DB[a.n].name)+' Shiny · <b data-news-until91="'+a.ends+'">'+clock91(a.ends-Date.now())+'</b></span><button class="mini" data-act="reopenNews91">Ver notícia</button></div>';
 const remaining=clock91(a.ends-Date.now()),name=esc(DB[a.n].name),routeName=esc(routeTitle85(a.route)),blocked=x||!available||done||!!a.pendingStorage;
 return '<section class="bulletin91 '+(fromDex?'bulletin-dex91':'')+'" style="--news-art91:url(\''+noticeImage91(a.route)+'\')">'+
 '<div class="bulletin-top91"><span>'+icon65('dex',24)+' BOLETIM DO VALE · POKÉDEX</span><span class="bulletin-live91"><i></i> '+(done?'CONFIRMADO':a.pendingStorage?'SALVAMENTO PENDENTE':'AO VIVO')+'</span></div>'+
 '<div class="bulletin-body91"><div class="bulletin-mon91">'+spr({n:a.n,shiny:true},1.8)+'<span>'+icon65('shiny',25)+'</span></div><div class="bulletin-copy91"><div class="eyebrow">REDE DE PESQUISA · AVISTAMENTO RELATADO</div><h2>'+name+' <em>Shiny</em></h2><p>Pesquisadores relataram uma variante Shiny na região <b>'+routeName+'</b>. Deseja ir até a rota para procurá-la?</p><div class="bulletin-pills91"><span>'+icon65('wild',22)+' '+routeName+'</span><span>'+icon65('hourglass',21)+' <b data-news-until91="'+a.ends+'">'+remaining+'</b> restantes</span><span>'+icon65('shiny',21)+' 1 em 48 da espécie</span></div></div></div>'+
 '<div class="bulletin-footer91"><p>'+(done?'Avistamento confirmado: você capturou o Shiny deste boletim.':a.pendingStorage?'Não foi possível salvar este boletim. Libere espaço ou aguarde o fim do turno.':x?'Já existe uma investigação em andamento.':!available?'Rota bloqueada · '+esc(routeLockText(r)): 'Na investigação, 35% de chance de encontrar a espécie anunciada; entre seus encontros, 1 em 48 pode ser Shiny. A campanha fica guardada.')+'</p><div class="bulletin-actions91"><button class="primary" data-act="investigate91" data-id="'+a.period+'" '+(blocked?'disabled':'')+'>'+icon65('adventure',24)+' Investigar rota</button>'+(!fromDex?'<button class="mini" data-act="dismissNews91" data-id="'+a.period+'">Agora não</button>':'')+'</div></div></section>';
}
newsPanel85=function(){return newsHero91(true);};
const journeyBefore91=journeyTrack13;
journeyTrack13=function(){
 const x=investigation91();
 if(!x||x.phase!=='active')return journeyBefore91();
 const routeName=esc(routeTitle85(x.route)),name=esc(DB[x.n].name),j=state.journey;
 const returning=x.returnRequested||x.found||Date.now()>=x.ends;
 return '<section class="investigation-hud91 hunt142" aria-label="Investigação ativa" style="--news-art91:url(\''+noticeImage91(x.route)+'\')">'+
 '<div class="investigation-top91"><div class="hunt142-identity">'+icon65('adventure',35)+'<div><span class="eyebrow">BUSCA SHINY · AVISTAMENTO</span><h2>Procurando '+name+' Shiny</h2><p>'+routeName+'</p></div></div><span class="investigation-time91">'+icon65('hourglass',22)+' <b data-news-until91="'+x.ends+'">'+clock91(x.ends-Date.now())+'</b></span></div>'+
 '<div class="investigation-stats91"><div><b>'+x.encounters+'</b><small>Encontros</small></div><div><b>'+x.targetSeen+'</b><small>'+name+' encontrados</small></div><div><b>'+x.captures+'</b><small>Capturas</small></div></div>'+
 '<div class="investigation-bottom91"><div><b>'+esc(stageDescriptor13().label)+'</b><small>Campanha guardada · '+x.returnProgress+'/'+j.total+' etapas</small></div><button class="mini" data-act="returnInvestigation91" '+(returning?'disabled':'')+'>'+icon65('play',19)+' '+(returning?'Retornando após encontro…':'Voltar à campanha')+'</button></div></section>';
};
const adventureBefore91=adventure;
adventure=function(){
 let h=adventureBefore91();
 // The new bulletin replaces the old slim, same-route report, while legendary trackers remain.
 h=h.replace(/<div class="event-tracker85 report85">[\s\S]*?<button data-tab="dex">Pokédex<\/button><\/div>/,'');
 const x=investigation91();
 if(x?.phase==='queued')return '<section class="card queued91"><div>'+icon65('hourglass',28)+'</div><div><b>Investigação selecionada: '+esc(DB[x.n].name)+'</b><p>Terminando o encontro atual antes de viajar para '+esc(routeTitle85(x.route))+'.</p></div><button data-act="returnInvestigation91">Cancelar</button></section>'+h;
 if(!x){
  const bulletin=newsHero91(false);
  if(bulletin.startsWith('<section class="bulletin91 ')){
   const a=newsReport85(),done=state.newsResult91?.period===a.period&&state.newsResult91.found;
   const ribbon='<section class="news-ribbon114" aria-label="Notícia de avistamento">'+icon65('shiny',28)+'<div><small>BOLETIM DO VALE · '+(done?'CONFIRMADO':'AVISTAMENTO')+'</small><b>'+esc(DB[a.n].name)+' Shiny · '+esc(routeTitle85(a.route))+'</b></div><span><b data-news-until91="'+a.ends+'">'+clock91(a.ends-Date.now())+'</b> restantes</span><button class="mini" data-act="newsJump114">Ver notícia ›</button></section>';
   h=ribbon+h+bulletin.replace('<section class="bulletin91 ','<section id="avistamento114" class="bulletin91 ');
  }else if(bulletin)h=bulletin+h;
 }
 return h;
};
const actionBefore91=action;
action=function(el){const a=el?.dataset?.act;if(a==='investigate91')return requestInvestigation91(el.dataset.id);if(a==='returnInvestigation91')return requestReturn91();if(a==='newsJump114'){document.getElementById('avistamento114')?.scrollIntoView?.({block:'start'});return;}if(a==='reopenNews91'){state.newsDismiss91=null;save();render();document.getElementById('avistamento114')?.scrollIntoView?.({block:'start'});return;}if(a==='dismissNews91'){const r=newsReport85();if(String(r.period)===String(el.dataset.id)){state.newsDismiss91=r.period;save();render();}return;}return actionBefore91(el);};
const renderBefore91=render;
render=function(){const out=renderBefore91();const x=investigation91(),el=$('liveText66');if(x&&el&&!recoveryActive90())el.textContent=x.phase==='queued'?'Investigação aguardando o fim do encontro':'Investigação ativa · '+DB[x.n].name+' Shiny · campanha preservada';return out;};
let bulletinStamp91='';
setInterval(()=>{
 for(const el of document.querySelectorAll?.('[data-news-until91]')||[]){const end=Number(el.dataset.newsUntil91);if(Number.isFinite(end))el.textContent=clock91(end-Date.now());}
 if(!state?.team?.length||document.hidden)return;
 const x=investigation91();if(x&&!state.battle&&!busy&&!captureFx15&&Date.now()>=x.ends){schedule();return;}
 if(tab!=='adventure'&&tab!=='dex')return;
 const a=newsReport85(),stamp=a.period+':'+a.active;
 if(bulletinStamp91&&bulletinStamp91!==stamp)render();
 bulletinStamp91=stamp;
},1000);
window.PokemonLacosSighting91={request:requestInvestigation91,return:requestReturn91,active:activeInvestigation91,rate:INVESTIGATION_TARGET_RATE91};
sanitizeInvestigation91(state);
