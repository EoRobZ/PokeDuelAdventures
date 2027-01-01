'use strict';
// Raid real · checkpoint transacional, sem reinterpretar o motor 1 × 1.
// O rastro é uma oportunidade persistente. A campanha continua até a partida.
const RAID_REAL_IDS124=new Set([144,145,146,150,151,...(window.PokemonLacosJohtoSandbox221===true?[243,244,245,249,250,251]:[])]);
let raidFailure124=false,raidSettling124=false;
function raidState124(s=state){
 if(!s.raid124||s.raid124.version!==1)s.raid124={version:1,manual:false,current:null,last:null,found:0,wins:0,losses:0,captures:0};
 return s.raid124;
}
const raidCurrent124=()=>raidState124().current;
function raidInCombat124(s=state){const x=s.raid124?.current,b=s.battle;return !!x&&['active','capture'].includes(x.phase)&&b?.raid124Token===x.token;}
function raidMonValid124(p){return !!p&&DB[p.n]&&Number.isInteger(p.lv)&&p.lv>=1&&p.lv<=100&&typeof p.uid==='string'&&typeof p.shiny==='boolean'&&Number.isFinite(p.hp)&&p.hp>=0&&validHp73(p);}
function raidEnemyValid124(p){return raidMonValid124(p)&&p.hp>0&&RAID_REAL_IDS124.has(p.n)&&/^[a-z0-9]{1,100}$/.test(p.uid);}
function raidRunValid124(r,x,s){
 if(!r||r.id!==x.enemy.n||r.totalHP!==Math.round(maxhp(x.enemy)*RAID122_PRESETS[r.id].hp)||!r.boss||r.boss.n!==r.id||r.boss.lv!==x.enemy.lv||!Number.isInteger(r.boss.hp)||r.boss.hp<0||r.boss.hp>r.totalHP||!Array.isArray(r.party)||r.party.length!==6||!Array.isArray(x.partyIds)||x.partyIds.length!==6||new Set(x.partyIds).size!==6||!x.partyIds.every(u=>s.team.some(p=>p.uid===u)))return false;
 if(!r.party.every((p,i)=>raidMonValid124(p)&&p.n===s.team.find(q=>q.uid===x.partyIds[i])?.n))return false;
 if(!Number.isInteger(r.round)||r.round<0||r.round>36||![1,2,3].includes(r.phase)||!Array.isArray(r.logs)||!r.logs.every(t=>typeof t==='string')||!r.trail123||!Number.isInteger(r.trail123.index)||r.trail123.index<0||r.trail123.index>4||!Number.isInteger(r.trail123.round)||r.trail123.round<0||r.trail123.round>16||!Array.isArray(r.trail123.progress)||typeof r.trail123.done!=='boolean')return false;
 const t=r.trail123;if(t.done!== (t.index===4)||t.enemy&&!raidMonValid124(t.enemy))return false;
 if(x.phase==='capture'&&(r.result!=='Vitória'||r.boss.hp!==0))return false;
 if(x.phase==='active'&&r.result)return false;
 return true;
}
// Regional found records require an authenticated method, elapsed real search
// and verified encounter count. Existing Kanto raids keep their legacy shape.
function raidRegionSourceValid231(x,s=state){
 if(window.PokemonLacosJohtoSandbox221!==true)return true;
 if(x?.enemy?.n<=151)return regionId188(s)==='kanto';
 const limits={243:[15,12],244:[20,15],245:[20,15],249:[30,20],250:[30,20],251:[40,24]},v=limits[x?.enemy?.n],q=x?.source231;
 return !!(v&&regionId188(s)==='johto'&&x.region231==='johto'&&q?.quest===johtoRow199(x.enemy.n)?.source?.quest&&Number.isSafeInteger(q.wins)&&q.wins>=v[1]&&Number.isFinite(q.started)&&Number.isFinite(x.foundAt)&&q.started>=0&&x.foundAt-q.started>=v[0]*60000&&x.foundAt<=Date.now());
}
function normalizeRaid124(s){
 const l=raidState124(s),x=l.current;
 l.manual=!!l.manual;for(const k of ['found','wins','losses','captures'])l[k]=Math.max(0,Math.min(1e8,Math.floor(Number(l[k])||0)));
 if(l.last&&(!RAID_REAL_IDS124.has(l.last.n)||typeof l.last.text!=='string'||window.PokemonLacosJohtoSandbox221===true&&((l.last.n>151)!==(regionId188(s)==='johto'))))l.last=null;
 if(!x||!raidEnemyValid124(x.enemy)||!raidRegionSourceValid231(x,s)||x.token!==x.enemy.uid||!['ready','queued','active','capture'].includes(x.phase)||!Number.isInteger(x.seed)||x.seed<0||x.seed>0xffffffff){
  l.current=null;if(s.battle?.raid124Token)s.battle=null;return s;
 }
 if(['active','capture'].includes(x.phase)){
  const b=s.battle;
  if(!b||b.raid124Token!==x.token||b.enemy.n!==x.enemy.n||!raidRunValid124(x.run,x,s)){
   // A checkpoint incoerente não pode finalizar nem cobrar: devolve o rastro para preparação.
   x.phase='ready';delete x.run;delete x.partyIds;delete x.captureAt;if(b?.raid124Token===x.token)s.battle=null;
  }else{x.run.config=RAID122_PRESETS[x.enemy.n];x.run.logs=x.run.logs.slice(-50);if(x.phase==='capture'&&!Number.isFinite(x.captureAt))x.captureAt=Date.now();}
 }else if(s.battle?.raid124Token===x.token){s.battle=null;}
 return s;
}
const raidNorm124=normalize;normalize=function(s){return normalizeRaid124(raidNorm124(s));};
const raidBlank124=blank;blank=function(){return normalizeRaid124(raidBlank124());};
normalizeRaid124(state);
function raidRand124(x){x.seed=(Math.imul(x.seed,1664525)+1013904223)>>>0;return x.seed/4294967296;}
function raidTx124(fn,verify){
 if(busy||SAVE99.blocked||!state.team.length||!valid(state)){notify('Aguarde um checkpoint seguro. Nenhuma alteração foi realizada.');return false;}
 const before=copy(state),logs=log.slice(),raw=readRaw99(KEY);
 try{
  fn();if(!valid(state))throw Error('Checkpoint inválido');
  raidSettling124=true;ledgerWith103('Raid lendária',()=>save());raidSettling124=false;
  const saved=parseSave99(readRaw99(KEY));
  if(!saved||JSON.stringify(saved)!==JSON.stringify(state)||!verify(saved))throw Error('Checkpoint não gravado');
  raidFailure124=false;return true;
 }catch(error){
  raidSettling124=false;state=before;log=logs;
  if(raw&&parseSave99(raw)&&readRaw99(KEY)!==raw)preserve99(KEY,raw);
  raidFailure124=true;clearTimeout(timer);timer=null;notify('Não foi possível gravar o checkpoint da raid. Tente novamente em Aventura; nada foi cobrado.');try{render();if(!raidInCombat124())schedule();}catch(_){}return false;
 }
}
function raidDiscover124(b){
 const j=state.journey,node=j?.nodes?.[j.progress];
 if(raidCurrent124()||!b||b!==state.battle||b.events85?.kind!=='legend'||!RAID_REAL_IDS124.has(b.enemy?.n)||b.turn>0||!b.journeyNode||b.journeyIndex!==j?.progress||!node)return false;
 const e=copy(b.enemy),token=e.uid;
 if(!raidEnemyValid124(e))return false;
 const seed=hash85(Date.now()^hash27(token))>>>0;
 if(!raidTx124(()=>{
   const l=raidState124();l.current={phase:'ready',token,enemy:e,seed,foundAt:Date.now()};l.found++;if(typeof guardianMark171==='function')guardianMark171(e.n,'trace');
   node.done=true;j.progress=Math.min(j.total,j.progress+1);j.lastEvent='Rastro de '+DB[e.n].name+' localizado. A travessia foi registrada nos Segredos do Vale.';
   state.battle=null;state.captureRules16.awaitingStock=false;addLog(j.lastEvent);
 },s=>s.raid124?.current?.token===token&&s.raid124.current.phase==='ready'&&!s.battle))return false;
 notify('Rastro lendário localizado! Prepare os seis companheiros para a travessia.');render();return true;
}
// Durante uma oportunidade pendente, não gerar outro guardião e não substituir o rastro.
// Dragonite continua como encontro raro, fora do sistema lendário.
const raidQuestChance124=questChance85;
questChance85=function(q,node,s=state,now=Date.now()){
 if(q&&s.raid124?.current)return 0;
 return raidQuestChance124(q,node,s,now);
};
function raidReadyToStart124(){
 return !!state.team.length&&state.team.length===6&&!state.battle&&!busy&&!captureFx15&&battleActionTimer12==null&&captureTimer15==null&&!centerVisit&&!recoveryActive90()&&!editing91()&&!investigation91()&&!towerRun100()&&!towerState100().queued&&!rematchRun103()&&rematchState103().queued===null&&!expSelected106()&&!state.captureRules16?.awaitingStock&&!window.PokemonLacosEntry111?.pending();
}
function raidQueue124(){
 const x=raidCurrent124();if(!x||x.phase!=='ready'||state.team.length!==6){notify('Prepare os seis companheiros da equipe.');return false;}
 if(busy){notify('Aguarde concluir a ação atual e toque novamente.');return false;}
 if(!raidTx124(()=>{x.phase='queued';addLog('Travessia lendária agendada para a próxima etapa segura.');},s=>s.raid124.current?.phase==='queued'))return false;
 navigate77('adventure');schedule();return true;
}
function raidStartReal124(){
 const x=raidCurrent124();if(x?.phase!=='queued'||!raidReadyToStart124()||!raidRegionSourceValid231(x))return false;
 const r=raidCreate122(x.enemy.n,state.team,true);if(!r)return false;
 // O posto de preparação da investigação fornece PV cheios na entrada, não no chefe.
 // O desgaste de todos os duelos é transportado à raid e só é aplicado ao time de verdade ao liquidar.
 const e=copy(x.enemy);e.lv=Math.min(levelCap(),Math.max(e.lv,Math.round(state.team.reduce((s,p)=>s+p.lv,0)/6)+5));
 e.hp=maxhp(e);r.boss=copy(e);r.boss.uid='raid124boss';r.boss.status=null;r.totalHP=Math.round(maxhp(e)*r.config.hp);r.boss.hp=r.totalHP;
 const partyIds=state.team.map(p=>p.uid);
 if(!raidTx124(()=>{
  x.enemy=e;x.run=r;x.partyIds=partyIds;x.phase='active';if(typeof guardianPath171==='function')guardianPath171(x);
  state.battle={enemy:copy(e),kind:'wild',...(x.region231==='johto'?{region188:'johto'}:{}),turn:0,paused:false,weather:r.config.weather,stages:freshBattleStages12(),journeyNode:false,journeyTrainer:false,raid124Token:x.token,events85:{kind:'legend',id:e.n,routeId:state.route}};
  addLog('Travessia de '+DB[e.n].name+' iniciada. Jornada normal guardada no mesmo ponto.');
 },s=>raidInCombat124(s)&&s.raid124.current.phase==='active'))return false;
 clearTimeout(raidTimer122);raidTimer122=null;raid122=null;render();return true;
}
function raidApplyHealth124(x,retreat=false){
 const r=x.run;for(let i=0;i<x.partyIds.length;i++){
  const p=state.team.find(m=>m.uid===x.partyIds[i]);if(!p)continue;
  const hp=Math.max(0,Math.min(maxhp(p),r.party[i].hp));
  p.hp=retreat?Math.min(p.hp,hp):hp;
  // A preparação de campo cura condições; efeitos próprios de raid são transitórios.
  if(!retreat)p.status=null;
 }
 if(!current()||current().hp<=0)state.active=(state.team.find(p=>p.hp>0)||state.team[0]).uid;
}
function raidSettle124(x,outcome,ball=null,Chance=0){
 const l=raidState124(),e=x.enemy,win=x.phase==='capture',retreat=outcome==='retreat',caughtNow=outcome==='captured';
 if(x.run&&x.partyIds)raidApplyHealth124(x,retreat&&!win);
 ensureProfile();
 if(win){
  l.wins++;state.stats.wins++;state.profile.metrics.knockouts++;
  for(const p of state.team.filter(p=>p.hp>0))addBond108(p,3);
  const p=current();if(p?.hp>0)awardTeamXP(p,20+e.lv*6);
 }else if(!retreat){l.losses++;state.stats.defeats++;}
 if(caughtNow)l.captures++;
 if(typeof guardianOutcome171==='function')guardianOutcome171(e.n,outcome);
 let text=win?(caughtNow?DB[e.n].name+' foi capturado! O vínculo foi registrado no Caderno de Ecos.':outcome==='escaped'?'Vitória! '+DB[e.n].name+' escapou da única Poké Bola. O guardião retornou ao seu refúgio.':'Vitória! O guardião decidiu partir.'):retreat?'Travessia encerrada. O rastro foi consumido.':'A equipe foi derrotada na travessia. O guardião permanece em seu refúgio.';
 if(!win&&e.shiny)state.profile.metrics.shinyMissed++;
 if(win&&!caughtNow&&e.shiny)state.profile.metrics.shinyMissed++;
 record85(e.n).coolUntil=Math.max(record85(e.n).coolUntil,Date.now()+EVENT_COOLDOWN85);
 l.last={n:e.n,shiny:!!e.shiny,at:Date.now(),outcome,text,ball,chance:Chance};
 l.current=null;state.battle=null;
 state.captureRules16.awaitingStock=false;
 if(state.journey)state.journey.lastEvent=text;
 addLog(text);
}
function raidTickReal124(){
 const x=raidCurrent124();if(x?.phase!=='active'||!raidInCombat124())return false;
 const token=x.token;
 const ok=raidTx124(()=>{
   raidStep122(x.run,()=>raidRand124(x));
   // Canonical battle enemy retains legal HP; the raid's extended bar lives in its own checkpoint.
   state.battle.turn=Math.min(10000,(state.battle.turn||0)+1);ensureProfile();state.profile.metrics.battleTurns++;
   if(x.run.result==='Vitória'){x.phase='capture';state.battle.enemy.hp=1;x.captureAt=Date.now()+2800;addLog('Guardião superado! Uma única oportunidade de captura.');}
   else if(x.run.result)raidSettle124(x,'defeat');
   if(typeof guardianPath171==='function')guardianPath171(x);
 },s=>s.raid124?.current?.token===token||(!s.raid124?.current&&s.raid124?.last?.outcome==='defeat'));
 if(ok){render();schedule();}return ok;
}
function raidBall124(item){
 const x=raidCurrent124(),b=state.battle;
 if(x?.phase!=='capture'||!captureEncounter168(b)||!raidInCombat124()||x.run?.result!=='Vitória'||!['ball','great','ultra','master'].includes(item)||!state.items[item]||state.box.length>=1000){notify('A tentativa não está disponível. Confira o estoque e o espaço do PC.');return false;}
 const e=b.enemy,chance=captureChance24(e,item),token=x.token,oldStock=state.items[item];
 let output=null;
 if(!raidTx124(()=>{
  state.items[item]--;ensureProfile();state.profile.metrics.balls++;
  const ok=raidRand124(x)<chance;
  if(ok){
   const p=make(e.n,e.lv,e.shiny);p.ivs=copy(e.ivs);p.evs=evsFor73(e);p.nature27=e.nature27;ensureStats73(p);p.hp=1;
   stampOrigin108(p,'capture',state);state.box.push(p);caught(e.n);recordCapture24(p,e,item,chance);state.stats.captures++;if(e.shiny)state.profile.metrics.shinyCaught++;
   output=p.uid;raidSettle124(x,'captured',item,chance);
  }else{
   ensureCapture84();state.capture84.fled++;state.capture84.history.push({n:e.n,shiny:e.shiny,lv:e.lv,at:Date.now(),attempts:1,ball:item,chance,reason:'limit'});state.capture84.history=state.capture84.history.slice(-80);
   raidSettle124(x,'escaped',item,chance);
  }
 },s=>!s.raid124.current&&s.items[item]===oldStock-1&&(output?s.box.some(p=>p.uid===output)&&s.raid124.last.outcome==='captured':s.raid124.last.outcome==='escaped')))return false;
 notify(raidState124().last.text);render();schedule();return true;
}
function raidAbandon124(){
 const x=raidCurrent124();if(!x)return false;
 const prompt=x.phase==='capture'?'Liberar o lendário sem tentar capturá-lo?':x.phase==='queued'?'Cancelar a partida e guardar o rastro para tentar depois?':'Encerrar esta investigação? O rastro será consumido; será preciso localizar outro.';
 if(!confirm(prompt))return false;
 const queued=x.phase==='queued',ready=x.phase==='ready';
 if(!raidTx124(()=>{
  if(queued)x.phase='ready';
  else if(ready){
   const l=raidState124(),text='Rastro de '+DB[x.enemy.n].name+' dispensado. A jornada normal continua.';
   if(x.enemy.shiny){ensureProfile();state.profile.metrics.shinyMissed++;}
   record85(x.enemy.n).coolUntil=Math.max(record85(x.enemy.n).coolUntil,Date.now()+EVENT_COOLDOWN85);l.last={n:x.enemy.n,shiny:!!x.enemy.shiny,at:Date.now(),outcome:'retreat',text};if(typeof guardianOutcome171==='function')guardianOutcome171(x.enemy.n,'retreat');l.current=null;addLog(text);
  }else raidSettle124(x,'retreat');
 },s=>queued?s.raid124.current?.phase==='ready':!s.raid124.current))return false;
 render();schedule();return true;
}
function raidCaptureAuto124(){
 const x=raidCurrent124(),e=state.battle?.enemy;
 return x?.phase==='capture'&&!raidState124().manual&&state.settings.autoCapture&&CAPTURE_ELIGIBLE_BASE18(e)&&state.box.length<1000?chooseCaptureBall16(e):null;
}
const raidNormalSchedule124=schedule;
schedule=function(...args){
 if(!bootComplete77||!state.team.length||window.PokemonLacosEntry111?.pending())return raidNormalSchedule124(...args);
 if(raidSettling124)return;
 const b=state.battle,x=raidCurrent124();
 if(raidFailure124){
  if(raidInCombat124()||(!x&&b?.events85?.kind==='legend'&&b.journeyNode&&(b.turn||0)===0)){clearTimeout(timer);timer=null;return;}
  return raidNormalSchedule124(...args);
 }
 if(!x&&b?.events85?.kind==='legend'&&RAID_REAL_IDS124.has(b.enemy?.n)&&b.journeyNode&&(b.turn||0)===0){
  clearTimeout(timer);timer=null;
  if(raidDiscover124(b))return schedule();
  if(raidFailure124)return;
 }
 if(x?.phase==='queued'&&raidReadyToStart124()){
  clearTimeout(timer);timer=null;
  if(raidStartReal124())return schedule();
  if(raidFailure124)return;
 }
 if(raidInCombat124()){
  clearTimeout(timer);timer=null;
  if(x.phase==='active')timer=setTimeout(()=>{timer=null;if(raidCurrent124()?.token===x.token)raidTickReal124();},Math.max(400,Math.round(1700/Math.max(1,state.speed))));
  else if(x.phase==='capture'&&raidCaptureAuto124())timer=setTimeout(()=>{timer=null;if(raidCurrent124()?.token===x.token){const ball=raidCaptureAuto124();if(ball)raidBall124(ball);}},Math.max(100,x.captureAt-Date.now()));
  return;
 }
 return raidNormalSchedule124(...args);
};
const raidOldAttack124=attack,raidOldCounter124=counter,raidOldCapture124=capture,raidOldEnd124=endBattle;
attack=function(...a){if(raidInCombat124())return false;return raidOldAttack124(...a);};
counter=function(...a){if(raidInCombat124())return false;return raidOldCounter124(...a);};
capture=function(...a){if(raidInCombat124())return false;return raidOldCapture124(...a);};
endBattle=function(...a){if(raidInCombat124())return false;return raidOldEnd124(...a);};
function raidBanner124(){
 const l=raidState124(),x=l.current;
 if(raidFailure124)return '<section class="raid-real-banner124"><b>Checkpoint da raid protegido.</b><p>Não foi possível salvar. O último estado seguro foi mantido.</p><button data-act="raidRetry124">Tentar salvar e continuar</button></section>';
 if(!x)return l.last?'<section class="raid-real-banner124 raid-result124 '+(l.last.outcome==='captured'?'raid-captured124':'')+'">'+spr({n:l.last.n,shiny:!!l.last.shiny},1.15)+'<div><span class="eyebrow">'+(l.last.outcome==='captured'?'✦ REGISTRO LENDÁRIO CONCLUÍDO':l.last.outcome==='escaped'?'GUARDIÃO RETORNOU AO REFÚGIO':'DIÁRIO DA INVESTIGAÇÃO')+'</span><b>'+esc(l.last.text)+'</b></div><button data-act="raidDismiss124">Dispensar</button></section>':'';
 const name=DB[x.enemy.n].name,shiny=x.enemy.shiny?' ✧ Shiny':'';
 if(x.phase==='ready'||x.phase==='queued')return '<section class="raid-real-banner124">'+spr(x.enemy,1.6)+'<div><span class="eyebrow">SEGREDOS DO VALE · RASTRO '+(x.enemy.shiny?'RADIANTE':'LOCALIZADO')+'</span><h2>'+esc(name+shiny)+'</h2><p>'+(x.phase==='queued'?'Partida agendada para o checkpoint seguro.':'O guardião deixou sinais. Prepare seis companheiros; uma equipe recuperada parte na travessia. A jornada normal será preservada.')+'</p></div><div class="raid-real-buttons124">'+(x.phase==='ready'?'<button class="primary" data-act="raidQueue124" '+(state.team.length!==6?'disabled':'')+'>Iniciar travessia real</button>':'<button data-act="raidAbandon124">Cancelar partida</button>')+'<button data-tab="team">Ver equipe · '+state.team.length+'/6</button><button data-act="raidMode124" aria-pressed="'+l.manual+'">Captura: '+(l.manual?'decisão manual':'automática conforme regras')+'</button>'+(x.phase==='ready'?'<button class="danger" data-act="raidAbandon124">Dispensar rastro</button>':'')+'</div></section>';
 return '<section class="raid-real-banner124"><b>Travessia de '+esc(name)+' em andamento</b><button data-tab="adventure">Ver raid ao vivo</button></section>';
}
function raidCapturePanel124(x){
 const e=state.battle.enemy,l=raidState124(),auto=raidCaptureAuto124();
 return '<section class="raid-real-banner124 raid-capture124">'+spr(e,2.9)+'<div><span class="eyebrow">VITÓRIA · OPORTUNIDADE ÚNICA</span><h2>'+esc(DB[e.n].name)+(e.shiny?' ✧ Shiny':'')+' enfraqueceu!</h2><p>Uma única tentativa. Se falhar, o guardião abandona o encontro. Nada será consumido sem a tentativa efetiva.</p><p>'+(auto?'A captura automática escolheu '+ITEMS[auto].name+'.':'Escolha uma bola disponível ou libere o guardião.')+'</p></div><div class="raid-real-buttons124">'+['ball','great','ultra','master'].map(k=>'<button data-act="raidBall124" data-item="'+k+'" '+(!state.items[k]||state.box.length>=1000?'disabled':'')+'>'+icon65(k,22)+' '+ITEMS[k].name+' · '+capturePercent84(captureChance24(e,k))+' · '+state.items[k]+' un.</button>').join('')+'<button data-act="raidMode124" aria-pressed="'+l.manual+'">Captura: '+(l.manual?'manual':'automática')+'</button><button data-tab="bag">Suprimentos</button><button class="danger" data-act="raidAbandon124">Liberar guardião</button></div></section>';
}
function raidRealPanel124(x){
 const prev=raid122,choice=raidChoice122;
 try{
  raid122=x.run;raidChoice122=x.enemy.n;
  const h=raidPanel122().replace('LABORATÓRIO TÁTICO · RAID 6 × 1','SEGREDOS DO VALE · RAID REAL 6 × 1').replace('>SIMULAÇÃO<','>INVESTIGAÇÃO REAL<').replace('data-act="raidClose122">Encerrar treino','data-act="raidAbandon124">Retirar equipe').replace('data-act="raidClose122">Voltar à seleção','data-act="raidAbandon124">Liberar guardião');
  return title('Travessia dos Guardiões','O percurso normal está preservado; a investigação avança automaticamente.','SEGREDOS DO VALE')+(raidFailure124?raidBanner124():'')+(x.phase==='capture'?raidCapturePanel124(x):'')+h;
 }finally{raid122=prev;raidChoice122=choice;}
}
const raidAdvBefore124=adventure;
adventure=function(...args){const x=raidCurrent124();if(raidInCombat124())return raidRealPanel124(x);const h=raidAdvBefore124.apply(this,args),banner=raidBanner124();return (!x&&!raidFailure124&&banner&&typeof notice142==='function'?notice142(banner,'Resultado da raid'):banner)+h;};
const raidRightBefore124=rightPanel;
rightPanel=function(...args){if(!raidInCombat124())return raidRightBefore124.apply(this,args);const x=raidCurrent124();return '<div class="card"><h3>Investigação ativa</h3><p>'+esc(DB[x.enemy.n].name)+'</p><p>O percurso regular está preservado. O time se encontra na travessia.</p><button data-tab="adventure">Acompanhar</button></div>';};
const raidLegendBefore124=legendPanel85;
legendPanel85=function(...args){return raidBanner124()+raidLegendBefore124.apply(this,args).replace('O Pokémon só pode aparecer nos encontros selvagens da etapa indicada, por uma chance pequena e sem garantia.','Um rastro lendário raro abre uma travessia real. Prepare a equipe e inicie quando quiser; a captura só é possível após superar o guardião. Dragonite mantém o encontro raro normal.');};
const raidActionBefore124=action;
action=function(el){
 const a=el?.dataset?.act;
 if(a==='raidQueue124')return raidQueue124();
 if(a==='raidBall124')return raidBall124(el.dataset.item);
 if(a==='raidAbandon124')return raidAbandon124();
 if(a==='raidRetry124'){raidFailure124=false;schedule();render();return true;}
 if(a==='raidDismiss124'){if(raidState124().last&&raidTx124(()=>raidState124().last=null,s=>!s.raid124.last)){render();schedule();return true;}return false;}
 if(a==='raidMode124'){if(raidTx124(()=>raidState124().manual=!raidState124().manual,s=>s.raid124.manual===raidState124().manual)){render();schedule();return true;}return false;}
 if(raidInCombat124()&&['heal','capture','flee','toggleBattlePause','pauseExpedition','startExpedition','center','raidStart122','raidTrail123'].includes(a)){notify('A investigação segue automaticamente. Acompanhe a travessia.');return false;}
 return raidActionBefore124(el);
};
const raidResetBefore124=resetTransient30;
resetTransient30=function(...args){raidFailure124=false;return raidResetBefore124.apply(this,args);};
window.PokemonLacosRaid124={state:()=>copy(raidState124()),discover:raidDiscover124,start:raidStartReal124,tick:raidTickReal124,queue:raidQueue124,capture:raidBall124,normalize:normalizeRaid124};
if(state.team.length){render();schedule();}
