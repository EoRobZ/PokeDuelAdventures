'use strict';
// DEV shadow mode: observed trainer practice and route rates, with no new
// unlock requirements or change to game awards. Only confirmed stable saves.
(function(){
 const MIN=60000,STEP=3*MIN,MAX_OFFLINE=8*60*MIN,MAX_GAP=15000,MAX=1e12;
 const TARGETS=Object.freeze({'gym:0':15,'gym:1':35,'gym:2':80,'gym:3':140,'gym:4':210,'gym:5':300,'gym:6':390,'gym:7':500,'league:0':120,'league:1':150,'league:2':180,'league:3':210,'league:4':240,'postgame:0':0});
 const STAGES=Object.keys(TARGETS),routes183=s=>(regionCatalog188(s)?.routes||[]).map(r=>r.id);
 let owner=state,sample=null,writing=false;
 const num=(x,lim=MAX)=>Number.isFinite(x)&&x>=0?Math.min(lim,Math.floor(x)):0;
 const signed=x=>Number.isFinite(x)?Math.max(-MAX,Math.min(MAX,Math.trunc(x))):0;
 const lastReceipt=s=>Math.max(0,...(Array.isArray(s?.idle177?.receipts)?s.idle177.receipts.map(r=>num(r?.until,Number.MAX_SAFE_INTEGER)):[]));
 function normalize183(s,retireOld=false){
  const x=s.trainer183;
  const stages={},routes={};
  for(const key of STAGES){const v=x?.stages?.[key];if(v)stages[key]={active:num(v.active),offline:num(v.offline),prep:num(v.prep)};}
  for(const key of routes183(s)){const v=x?.routes?.[key];if(v)routes[key]={ms:num(v.ms),xp:num(v.xp),net:signed(v.net),wins:num(v.wins),captures:num(v.captures),defeats:num(v.defeats),turns:num(v.turns),samples:num(v.samples)};}
  const prior=x?.version===1?num(x.lastOfflineUntil,Number.MAX_SAFE_INTEGER):0;
  const d={version:1,seq:num(x?.seq,Number.MAX_SAFE_INTEGER),started:Number.isSafeInteger(x?.started)&&x.started>=0?x.started:Date.now(),
   lastOfflineUntil:retireOld||!x?Math.max(prior,lastReceipt(s)):prior,activeTotal:num(x?.activeTotal),offlineTotal:num(x?.offlineTotal),stages,routes};
  s.trainer183=d;return d;
 }
 function data(s=state){return s.trainer183?.version===1?s.trainer183:normalize183(s,true);}
 function stageData(d,key){return d.stages[key]||(d.stages[key]={active:0,offline:0,prep:0});}
 function routeData(d,key){return d.routes[key]||(d.routes[key]={ms:0,xp:0,net:0,wins:0,captures:0,defeats:0,turns:0,samples:0});}
 function eligible(s=state){
  const b=s?.battle;
  return !!(s?.team?.length&&s.settings?.chain&&!s.journey?.paused&&!s.captureRules16?.awaitingStock&&b&&b.kind==='wild'&&(b.journeyNode&&['wild','trainer'].includes(b.journeyEvent)||typeof verifiedPractice184==='function'&&verifiedPractice184(b,s))&&!b.paused&&!b.enemy?.shiny&&!b.events85&&!b.investigation91&&!b.storyFinal97&&!b.raid124Token&&!b.rematch103&&!b.tower100&&routes183(s).includes(s.route)&&STAGES.includes(s.journey?.stageKey));
 }
 function snap(s=state){
  const xp={};for(const p of s.team||[])xp[p.uid]=num(p.expLifetime108);
  const practice=typeof verifiedPractice184==='function'&&verifiedPractice184(s.battle,s);
  const rec=s.mastery184?.practices?.[s.journey?.stageKey];
  return {owner:s,at:Date.now(),region:regionId188(s),eligible:eligible(s),practice,practiceWins:num(rec?.wins)+num(s.research189?.stages?.[s.journey?.stageKey]?.wins),practiceLosses:num(rec?.losses)+num(s.research189?.stages?.[s.journey?.stageKey]?.losses),battle:s.battle,stage:s.journey?.stageKey,route:s.route,
   turns:num(s.profile?.metrics?.battleTurns),wins:num(s.stats?.wins),defeats:num(s.stats?.defeats),captures:num(s.stats?.captures),knockouts:num(s.profile?.metrics?.knockouts),
   balance:num(s.money),xp};
 }
 function difference(a,b,d){
  if(!a||a.owner!==b.owner||a.region!==b.region||!a.eligible||!STAGES.includes(a.stage)||!routes183(a.owner).includes(a.route))return false;
  const elapsed=b.at-a.at;if(!Number.isFinite(elapsed)||elapsed<0||elapsed>MAX_GAP)return false;
  const dt=b.turns-a.turns,dw=b.wins-a.wins,dc=b.captures-a.captures,dl=b.defeats-a.defeats,dk=b.knockouts-a.knockouts;
  if([dt,dw,dc,dl,dk].some(v=>v<0||v>8))return false;
  const dp=a.practice?Math.max(0,b.practiceWins-a.practiceWins)+Math.max(0,b.practiceLosses-a.practiceLosses):0;
  if(dp>1)return false;
  const outcome=dw+dc+dl+dk+dp>0,turn=dt>0;
  // An ordinary battle must actually execute a turn or resolve. Manual
  // shopping/saving and unattended idle with no actions earn no practice.
  const same=a.battle===b.battle,terminal=!b.battle||!same;
  if(!same&&!outcome)return false;
  const category=typeof ledgerContext103==='string'?ledgerContext103:'';
  const autoCost=category==='Reposição automática'&&b.balance<=a.balance;
  const combatMoney=category==='Combate'||category==='Jornada e eventos';
  if(!outcome&&!turn&&!autoCost)return false;
  if(!b.eligible&&!terminal&&!outcome)return false;
  const s=stageData(d,a.stage),r=a.practice?null:routeData(d,a.route);
  const active=outcome||turn?num(elapsed,MAX_GAP):0;
  if(active){s.active=num(s.active+active);d.activeTotal=num(d.activeTotal+active);if(a.practice)s.prep=num((s.prep||0)+active);else{r.ms=num(r.ms+active);r.samples=num(r.samples+1);}}
  if(a.practice)return active>0||outcome||turn;
  r.turns=num(r.turns+dt);r.wins=num(r.wins+dw);r.captures=num(r.captures+dc);r.defeats=num(r.defeats+dl);
  if(outcome||turn){
   let xp=0;for(const [uid,value] of Object.entries(b.xp))if(Object.hasOwn(a.xp,uid))xp+=Math.max(0,value-a.xp[uid]);
   // Lifetime XP is the actual credited amount before the level cap, not necessarily a level gain.
   if(category!=='Treinamento offline')r.xp=num(r.xp+num(xp,1e7));
  }
  if((outcome||turn)&&combatMoney||autoCost)r.net=signed(r.net+signed(b.balance-a.balance));
  return active>0||outcome||turn||autoCost&&b.balance!==a.balance;
 }
 function observeOffline(s,d){
  let changed=false;
  const receipts=(s.idle177?.receipts||[]).slice().sort((a,b)=>a.until-b.until);
  for(const r of receipts){
   if(!Number.isSafeInteger(r?.until)||r.until<=d.lastOfflineUntil||r.until>Date.now())continue;
   // Advance high-water even for unsupported/failed receipts: an old or
   // edited receipt cannot later be passed through the observer as new.
   d.lastOfflineUntil=r.until;changed=true;
   if((r.region??'kanto')!==regionId188(s)||!STAGES.includes(r.stage)||!Number.isSafeInteger(r.from)||r.from<0||r.until<=r.from||!Number.isSafeInteger(r.used)||r.used<STEP||r.used>MAX_OFFLINE||r.used>r.until-r.from||!Number.isSafeInteger(r.wins)||r.wins<1||r.wins>160||r.wins*STEP>r.used||!Number.isSafeInteger(r.attempts)||r.attempts<r.wins||r.attempts>160)continue;
   const credit=Math.floor(r.wins*STEP*.6),st=stageData(d,r.stage);
   st.offline=num(st.offline+credit);d.offlineTotal=num(d.offlineTotal+credit);
  }
  return changed;
 }
 const normalizePrior=normalize,blankPrior=blank;
 normalize=function(s){const r=normalizePrior(s);normalize183(r,true);return r;};
 blank=function(){const r=blankPrior();normalize183(r,true);return r;};
 normalize183(state,true);
 const savePrior=save;
 save=function(...args){
  if(writing||!state?.team?.length||SAVE99.blocked||busy||battleActionTimer12!=null||captureTimer15!=null||!valid(state))return savePrior(...args);
  if(owner!==state){owner=state;sample=null;normalize183(state,true);}
  const d=data(),before=copy(d),next=snap();let changed=difference(sample,next,d);
  if(observeOffline(state,d))changed=true;
  if(changed)d.seq=num(d.seq+1,Number.MAX_SAFE_INTEGER);
  const expectedSeq=d.seq,expectedOwner=state;
  writing=true;
  try{
   const out=savePrior(...args);
   const raw=parseSave99(readRaw99(KEY));
   if(state===expectedOwner&&!SAVE99.detail&&raw?.trainer183?.seq===expectedSeq&&raw.trainer183.lastOfflineUntil===d.lastOfflineUntil&&raw.trainer183.activeTotal===d.activeTotal&&raw.trainer183.offlineTotal===d.offlineTotal&&raw.money===state.money){
    sample=next;
   }else if(state===expectedOwner){
    state.trainer183=before;sample=null;
   }else{owner=state;sample=null;}
   return out;
  }catch(err){if(state===expectedOwner)state.trainer183=before;sample=null;throw err;}finally{writing=false;}
 };
 function fmtTime(ms){const m=Math.floor(ms/MIN);return m>=60?Math.floor(m/60)+'h '+m%60+'min':m+' min';}
 function rate(n,ms){return ms>=2*MIN?fmt(Math.round(n*60*MIN/ms)):'—';}
 function trainingPanel(){
  const d=data(),key=state.journey?.stageKey,stage=d.stages[key]||{active:0,offline:0},gated=typeof qualificationEnabled184==='function'&&qualificationEnabled184(state),target=gated?qualificationTarget184(state):(TARGETS[key]||0)*MIN,total=gated?qualificationEarned184(state):stage.active+stage.offline,pct=target?Math.min(100,Math.round(total/target*100)):100;
  return '<section class="card trainer183-panel"><header><div><span class="eyebrow">'+(publicKanto335(state)?'HISTÓRICO DE FORMAÇÃO':'DESENVOLVIMENTO · OBSERVAÇÃO')+'</span><h2>Domínio do treinador</h2></div><span class="pill">Nível de mérito '+(1+Math.floor((d.activeTotal+d.offlineTotal)/(15*MIN)))+'</span></header><p>O tempo só conta quando a jornada executa ações reais. '+(typeof qualificationEnabled184==='function'&&qualificationEnabled184(state)?'A prática qualifica o próximo desafio sem alterar as insígnias já conquistadas.':(publicKanto335(state)?'Este desafio já está liberado.':'Esta prévia não impede insígnias nem altera recompensas.'))+'</p><div class="trainer183-row"><b>'+(gated?'Domínio acumulado':'Preparação deste trecho')+'</b><strong>'+fmtTime(total)+(target?' / '+fmtTime(target):'')+'</strong></div><div class="trainer183-bar"><i style="width:'+pct+'%"></i></div><small>Em campo '+fmtTime(stage.active)+' · Offline '+fmtTime(stage.offline)+' · Total observado '+fmtTime(d.activeTotal+d.offlineTotal)+'</small></section>';
 }
 function analyzerPanel(){
  const d=data(),r=d.routes[state.route]||null,rows=Object.entries(d.routes).filter(([,r])=>r.ms>0).sort((a,b)=>b[1].ms-a[1].ms).slice(0,8);
  const line=([key,r])=>'<div class="trainer183-rate"><span>'+esc(regionCatalog188(state)?.routes.find(v=>v.id===key)?.title||regionCatalog188(state)?.routes.find(v=>v.id===key)?.name||key)+' <small>'+fmtTime(r.ms)+'</small></span><b>'+rate(r.xp,r.ms)+' EXP/h</b><b>'+rate(r.net,r.ms)+' ₽/h</b></div>';
  return '<details class="card trainer183-analyzer"><summary>Observatório de rendimento · rota atual</summary><p>Taxas medidas nas ações registradas, não previsões. EXP do histórico inclui ganhos ao limite de nível; moedas são líquidas de gastos automáticos observados. Compras manuais e treino offline ficam fora.</p>'+(r?line([state.route,r]):'<p>Minutos de batalha insuficientes nesta rota.</p>')+'<small>Taxas exibidas depois de 2 minutos de amostra; não incluem tempo de menu, deslocamento ocioso ou chefes especiais. Amostras antigas de outras equipes são históricas.</small>'+(rows.length?'<div class="trainer183-rates">'+rows.map(line).join('')+'</div>':'')+'</details>';
 }
 const profilePrior=profilePage;profilePage=function(...args){return profilePrior(...args)+trainingPanel();};
 const progressionPrior=progression;progression=function(...args){return progressionPrior(...args)+(publicKanto335(state)&&typeof qualificationEnabled184==='function'&&qualificationEnabled184(state)?'':trainingPanel())+analyzerPanel();};
 const adventurePrior=adventure;adventure=function(...args){return adventurePrior(...args)+analyzerPanel();};
 // Read-only, diagnostic contract for engine QA.
 window.PokemonLacosTrainer183=Object.freeze({inspect:()=>copy(data()),targets:()=>({...TARGETS})});
})();
