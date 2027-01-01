'use strict';
// PRIVATE QA ONLY. The distinct storage key in game.js is mandatory.
// This adapter has no public activation UI and is not shipped.
(function(){
 if(window.PokemonLacosJohtoSandbox221!==true)return;
 if(KEY!==HOENN_INACTIVE_STORAGE260&&!(hoennEnabled260()&&KEY===HOENN_STORAGE260))throw Error('Sandbox requires its own save namespace');
 function context(s=state){return {rehearsal:true,region:'johto',badges:s.campaign.badges,league:s.campaign.league,hour:new Date(Date.now()+s.clockOffset).getHours(),initialId:s.sandbox221.initialId,completedQuests:JOHTO_COMPANION223.filter(a=>s.companion136?.claimed?.[a.id]?.n===a.n).map(a=>a.id)};}
 function poolFor(r,node='wild',s=state){return johtoHabitat214(r.id,context(s),weather(),node,s);}
 // Only existing implemented engine moves are equipped, from the species'
 // own reference learnset. No generic high-powered type repertoire at Lv5.
 const oldEntry=entryMoves158,oldNatural=learnedNatural79,oldProfiles=moveProfilesFor79;
 function localMoves(p){
  const row=johtoRow199(p.n);if(!row)return null;
  return row.levelUp.filter(x=>(x.implementedReference||MOVE_DB_12[x.id]?.johtoOnly234)&&MOVE_DB_12[x.id]&&x.level<=p.lv&&naturalAllowed158(p,x.id)).map(x=>x.id);
 }
 entryMoves158=function(p){
  if(sketchSpecies270(p))return sketchLearned270(p).slice(0,4);
  if(reactiveWobb264(p))return naturalWobb264(p);
  const ids=localMoves(p);if(!ids)return oldEntry(p);
  const out=[...new Set(ids)].slice(-4);if(!out.some(isDamageMove79)){
   // DEV331 narrow private own Johto entry rule: retain the latest earlier
   // naturally available attack when Tackle would otherwise be fabricated.
   // Existing equipped/learned/manual/TM records are never rewritten here.
   const prior=window.PokemonLacosUnified331===true&&window.PokemonLacosOwnEntry331===true&&p.originRegion187==='johto'&&!ids.includes('tackle')?ids.slice().reverse().find(isDamageMove79):null;
   if(out.length===4)out.pop();out.unshift(prior||'tackle');
  }
  return out;
 };
 learnedNatural79=function(p){if(sketchSpecies270(p))return sketchLearned270(p);const ids=localMoves(p);return ids?[...new Set([...entryMoves158(p),...ids])]:oldNatural(p);};
 moveProfilesFor79=function(p){
  const row=johtoRow199(p.n);if(!row)return oldProfiles(p);
  const entries=row.levelUp.filter(x=>(x.implementedReference||MOVE_DB_12[x.id]?.johtoOnly234)&&MOVE_DB_12[x.id]).map(x=>({id:x.id,level:x.level,source:'level'}));
  return {base:entryMoves158(p),family:[...new Set(entries.map(x=>x.id))],entries,evolution:[],codes:[...DB[p.n].code],stage:evolutionStage79(p.n)};
 };
 const oldProgression=progression;progression=function(...args){return sandboxRegion221(state)?johtoProgression219(state):oldProgression(...args);};
 function localTeamEligible(p,s=state){return !(s.sandbox221||s.hoenn260)||!!p&&(p.originRegion187||'kanto')===regionId188(s);}
 const oldReserve=canReserve63;canReserve63=function(p){return localTeamEligible(p)&&oldReserve(p);};
 const oldEligible=eligible39;eligible39=function(p){return localTeamEligible(p)&&oldEligible(p);};
 const oldPlan=planResult78;planResult78=function(uid,zone,toUid='',slot=-1){
  const p=oldPlan(uid,zone,toUid,slot);if(!p.ok)return p;
  if((p.from.zone==='box'&&zone==='team'&&!localTeamEligible(p.from.p))||(p.from.zone==='team'&&zone==='box'&&p.to&&!localTeamEligible(p.to.p)))return {ok:false,msg:'Este companheiro pertence à equipe de outra região.'};
  return p;
 };
 const priorRoute=route;route=function(){if(!sandboxRegion221(state))return priorRoute();const r=regionCatalog188(state).routes.find(x=>x.id===state.route);if(!r)throw Error('Rota Johto inválida');const p=poolFor(r);return {...r,day:p.species,night:p.species,rain:p.species};};
 const priorNode=addBattleNode13;
 addBattleNode13=function(node){
  if(!sandboxRegion221(state))return priorNode(node);
  if(state.battle||busy||!node||node.type!=='battle'||node.index!==state.journey.progress||!['wild','trainer','rare','boss'].includes(node.event))return false;
  const r=regionCatalog188(state).routes.find(x=>x.id===node.routeId),provenance=window.PokemonLacosEnemySnapshots284===true,originCtx=provenance?context():null,originWeather=provenance?weather():null,
      p=r&&(provenance?johtoHabitat214(r.id,originCtx,originWeather,node.event==='rare'?'rare':'wild',state):poolFor(r,node.event==='rare'?'rare':'wild'));
  if(!p?.species.length)return false;
  const wild=['wild','rare'].includes(node.event),n=choice(p.species),lv=node.event==='boss'?Math.min(100,r.level[1]+2):rand(...r.level),shiny=wild&&Math.random()<1/128,e=make(n,lv,shiny);
  state.route=r.id;state.battle={enemy:e,kind:'wild',region188:'johto',turn:0,lastAllyMove:null,lastEnemyMove:null,paused:shiny,weather:provenance?originWeather:weather(),stages:freshBattleStages12(),journeyNode:true,journeyIndex:node.index,journeyEvent:node.event,journeyTrainer:!wild,autoSwitchCount:0,johtoSource221:{method:wild?p.method:'trainer',route:r.id,hour:provenance?originCtx.hour:context().hour,...(provenance?{weather:originWeather,drawMethod:p.method}:{})}};
  window.PokemonLacosEnemy284?.init(state.battle,'journey');
  seen(n);if(shiny){ensureProfile();state.profile.metrics.shinySeen++;}
  addLog('Johto · '+DB[n].name+' apareceu em '+r.title+'.');state.journey.lastEvent='Encontro em '+r.title;save();render();schedule();return true;
 };
 const previousEncounter=encounter;encounter=function(...args){if(sandboxRegion221(state))return false;return previousEncounter(...args);};
 const previousCaptureAllowed=captureEncounter168;captureEncounter168=function(b,s=state){
  if(regionId188(s)!=='johto')return previousCaptureAllowed(b,s);
  if(!sandboxRegion221(s))return false;
  if(!previousCaptureAllowed(b,s)||b.region188!=='johto'||!b.johtoSource221||b.johtoSource221.method==='trainer'||b.johtoSource221.route!==s.route)return false;
  const a=b.johtoSource221,c={...context(s),hour:a.hour};
  const originWeather=b.enemyLoadout284?.version===3&&b.enemyLoadout284.source==='journey'?b.enemyLoadout284.sourceProof?.weather:b.weather;
  const p=johtoHabitat214(a.route,c,originWeather,a.method==='rare'?'rare':'wild',s);return !!p&&p.species.includes(b.enemy.n)&&p.method===a.method;
 };
 // DEV348: a successful cross-region action means a durable, read-back
 // validated commit, not just an in-memory state change. Old flags are exact.
 function commitRegional348(draft,destinationTab=tab){
  if(window.PokemonLacosUnified348!==true){state=draft;log=state.history.slice();tab=destinationTab;save();render();return true;}
  if(KEY!=="pokemon-lacos-previa-johto-robson-352-v1"||SAVE99.blocked||busy||state.battle||centerVisit||!valid(state)||!valid(draft))return false;
  const prior=state,priorLedger=ledgerObject103,logs=log.slice(),priorTab=tab,raw=readRaw99(KEY),physical=localStorage.getItem(KEY),durable=parseSave99(raw);
  if(!raw||!physical||!durable||!valid(durable)||!beforeReplace99()){notify('Não foi possível preservar o progresso antes da viagem.');return false;}
  state=draft;log=state.history.slice();tab=destinationTab;
  const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),fields=['activeRegion188','team','box','active','campaign','journey','route','routeWins','items','money','regionRecords196','regionPractice215','sandbox221','caught','seen','stats','captureHistory24','captureRules16'];
  const goal={region:draft.activeRegion188,leader:draft.active,owner:draft.profile.id,coin:draft.money,items:copy(draft.items),archive:copy(draft.regionRecords196),party:draft.team.map(x=>x.uid),box:draft.box.map(x=>x.uid)};
  let ok=false;
  try{save();const saved=parseSave99(readRaw99(KEY));ok=!!saved&&!SAVE99.detail&&valid(saved)&&valid(state)&&saved.activeRegion188===goal.region&&saved.active===goal.leader&&saved.profile.id===goal.owner&&saved.money===goal.coin&&eq(saved.items,goal.items)&&eq(saved.regionRecords196,goal.archive)&&eq(saved.team.map(x=>x.uid),goal.party)&&eq(saved.box.map(x=>x.uid),goal.box)&&saved.settings.chain===false&&saved.journey.paused===true&&fields.every(k=>eq(saved[k],state[k]));}catch(_){ok=false;}
  if(!ok){
   state=prior;ledgerObject103=priorLedger;log=logs;tab=priorTab;
   if(localStorage.getItem(KEY)!==physical){try{localStorage.setItem(KEY,physical);}catch(_){}}
   if(localStorage.getItem(KEY)!==physical||readRaw99(KEY)!==raw){SAVE99.blocked=true;SAVE99.detail='Não foi possível restaurar a viagem. Exporte o progresso preservado.';clearTimeout(timer);timer=null;}
   render();notify('A viagem não foi confirmada. O progresso anterior foi preservado.');return false;
  }
  clearTimeout(timer);timer=null;render();return true;
 }
 window.PokemonLacosJohtoSandboxApi221=Object.freeze({
  pool:(r,s=state)=>sandboxRegion221(s)?poolFor(r,'wild',s)?.species||[]:[],
  offlinePool:(r,s=state)=>johtoOfflinePool221(r,s),
  arrive(n){
   if(![152,155,158].includes(n)||state.sandbox221||state.battle||state.raid124?.current||busy||regionId188(state)!=='kanto')return false;
   const plan=kantoDeparturePreview200(state),starter=make(n,5,false);starter.originRegion187='johto';stampOrigin108(starter,'initial',state);
   const draft=scopePractice215(state,materializeKantoDeparture200(state,plan,starter));
   if(!draft)return false;draft.sandbox221={version:1,owner:draft.profile.id,initialId:n,raidKanto231:copy(state.raid124),eventsKanto231:copy(state.events85)};draft.events85={version:1,seed:hash85(Date.now()),epoch:Date.now(),active:0,records:{},news:null};draft.raid124={version:1,manual:!!state.raid124.manual,current:null,last:null,found:0,wins:0,losses:0,captures:0};
   draft.journey=freshJourney13(draft);draft.journey.paused=true;draft.settings.chain=false;
   if(!valid(draft))throw Error('Sandbox regional state invalid');
   return commitRegional348(draft,'adventure');
  },
  revisitKanto(){
   if(!sandboxRegion221(state)||state.battle||state.raid124?.current||state.sandbox221?.field233||busy||state.field192?.job||state.idle177?.queued||state.captureRules16?.awaitingStock||centerVisit)return false;
   const a=state.regionRecords196.records.kanto,part=partitionRegional200(state,'kanto',a.party),practice=regionalPracticeRestore215(state,'kanto');
   if(!part||!practice)return false;
   const draft=copy(state);draft.sandbox221.raidJohto231=copy(state.raid124);draft.sandbox221.eventsJohto231=copy(state.events85);draft.events85=copy(draft.sandbox221.eventsKanto231||{version:1,seed:hash85(Date.now()),epoch:Date.now(),active:0,records:{},news:null});draft.raid124=copy(draft.sandbox221.raidKanto231||{version:1,manual:false,current:null,last:null,found:0,wins:0,losses:0,captures:0});draft.sandbox221.johto={campaign:copy(state.campaign),route:state.route,routeWins:copy(state.routeWins),journey:copy(state.journey),party:state.team.map(p=>p.uid),leader:state.active,practice:Object.fromEntries(REGION_PRACTICE_KEYS215.map(k=>[k,copy(state[k])]))};
   Object.assign(draft,part,practice,{activeRegion188:'kanto',campaign:copy(a.campaign),route:a.route,routeWins:copy(a.routeWins),journey:copy(a.journey),active:a.leader});
   draft.settings.chain=false;draft.journey.paused=true;draft.idle177.stamp=null;draft.idle177.queued=null;
   if(!valid(draft))throw Error('Kanto revisit invalid');
   return commitRegional348(draft);
  },
  resumeJohto(){
   if(!sandboxKanto221(state)||state.battle||state.raid124?.current||state.sandbox221?.field233||busy||state.field192?.job||state.idle177?.queued||state.captureRules16?.awaitingStock||centerVisit)return false;
   const a=state.sandbox221.johto,part=partitionRegional200(state,'johto',a.party);
   if(!part)return false;
   const draft=copy(state),k=draft.regionRecords196.records.kanto;draft.sandbox221.raidKanto231=copy(state.raid124);draft.sandbox221.eventsKanto231=copy(state.events85);draft.events85=copy(draft.sandbox221.eventsJohto231||{version:1,seed:hash85(Date.now()),epoch:Date.now(),active:0,records:{},news:null});draft.raid124=copy(draft.sandbox221.raidJohto231||{version:1,manual:false,current:null,last:null,found:0,wins:0,losses:0,captures:0});
   Object.assign(k,{campaign:copy(state.campaign),route:state.route,routeWins:copy(state.routeWins),journey:copy(state.journey),party:state.team.map(p=>p.uid),leader:state.active,savedAt:Date.now()});
   draft.regionPractice215.records.kanto=Object.fromEntries(REGION_PRACTICE_KEYS215.map(key=>[key,copy(state[key])]));
   const p=copy(a.practice);p.trainer183.lastOfflineUntil=Math.max(p.trainer183.lastOfflineUntil||0,state.trainer183.lastOfflineUntil||0,...(state.idle177?.receipts||[]).map(r=>r.until||0));
   Object.assign(draft,part,p,{activeRegion188:'johto',campaign:copy(a.campaign),route:a.route,routeWins:copy(a.routeWins),journey:copy(a.journey),active:a.leader});
   draft.settings.chain=false;draft.journey.paused=true;draft.idle177.stamp=null;draft.idle177.queued=null;
   if(!valid(draft))throw Error('Johto revisit invalid');
   return commitRegional348(draft);
  }
 });
})();
