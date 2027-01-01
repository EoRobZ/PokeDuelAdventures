'use strict';
// Explicitly gated, isolated development entry. Not a production module.
(function(){
 if(!hoennEnabled260())return;
 if(KEY!==HOENN_STORAGE260)throw Error('Hoenn preview requires its own save namespace');
 const active=(s=state)=>s?.activeRegion188==='hoenn';
 const boundary=()=>({runtimeValidated:valid(state),rehearsal:true,busy:!!busy,centerVisit:!!centerVisit,saveBlocked:!!SAVE99.blocked,modalOpen:modalOpen128()});
 function eligible(){return !state.hoenn260&&!storyActivity128()&&!state.finalQueue108&&!state.training&&!state.lab117?.job&&!state.fossil129?.job&&!state.campus166?.job&&!state.progress37?.trade?.length&&!state.patrol129?.jobs?.length&&!state.nursery?.pairs?.some(p=>p.job||p.parents?.length)&&!state.nursery?.incubators?.some(Boolean)&&hoennDeparture255(state,boundary());}
 function preserves(prior,next,n,archive,uid){
  if(!next||next.activeRegion188!=='hoenn'||next.hoenn260?.initialUid!==uid||next.team.length!==1||next.team[0].uid!==uid||next.team[0].n!==n)return false;
  const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  return same(next.hoenn260.johtoArchive,archive)&&same(next.box,[...prior.team,...prior.box])&&['money','items','moves79','captureHistory24','shinyCaught','shinySeen24','masterBallRewarded18','regionRecords196','regionPractice215'].every(k=>same(prior[k],next[k]))&&same(next.idle177?.receipts,prior.idle177?.receipts)&&same(next.caught,[...new Set([...prior.caught,n])])&&same(next.seen,[...new Set([...prior.seen,n])]);
 }
 const api={
  canDepart:()=>!!eligible(),
  arrive(n){
   const plan=eligible();if(!plan||!HOENN_STARTERS255.has(n)||!hoennSource255(n,{rehearsal:true,region:'hoenn',badges:0,league:0,method:'starter',initialChoiceVerified:true}).ok)return false;
   const prior=state,rawBefore=readRaw99(KEY),oldTab=tab,oldLog=log.slice(),archive=hoennSnapshot260(prior);
   if(!archive.regional||!rawBefore||!parseSave99(rawBefore)||!beforeReplace99())return false;
   let mon=null;for(let i=0;i<32;i++){const candidate=make(n,5,false);if(!hoennRoster255(prior).some(x=>x.uid===candidate.uid)){mon=candidate;break;}}if(!mon)return false;mon.originRegion187='hoenn';
   const proposed=hoennStarterDraft255(prior,plan,mon,boundary());if(!proposed)return false;
   const draft=copy(prior);Object.assign(draft,proposed.proposed);draft.routeWins={[HOENN_ROUTE260]:0};delete draft.sandbox221;
   draft.hoenn260={version:1,owner:draft.profile.id,initialId:n,initialUid:mon.uid,johtoArchive:archive};
   stampOrigin108(draft.team[0],'initial',draft);
   if(!draft.caught.includes(n))draft.caught.push(n);if(!draft.seen.includes(n))draft.seen.push(n);
   const oldReceipt=Math.max(prior.trainer183?.lastOfflineUntil||0,...(prior.idle177?.receipts||[]).map(r=>Number.isSafeInteger(r.until)?r.until:0),0);
   draft.trainer183={version:1,seq:0,started:Date.now(),lastOfflineUntil:oldReceipt,activeTotal:0,offlineTotal:0,stages:{},routes:{}};
   draft.mastery184={version:1,enabled:true,first:0,practices:{},baseline:qualificationCounters185(draft)};
   draft.research189={version:1,mode:'practice',route:null,stages:{}};
   draft.field192={version:1,stages:{},job:null,last:null};
   draft.events85={version:1,seed:hash85(Date.now()),epoch:Date.now(),active:0,records:{},news:null};
   draft.raid124={version:1,manual:true,current:null,last:null,found:0,wins:0,losses:0,captures:0};
   draft.idle177.stamp=null;draft.idle177.queued=null;draft.idle177.enabled=false;
   draft.settings.chain=false;draft.settings.autoBattle=true;hoennDraft260=draft;try{draft.journey=freshJourney13(draft);}finally{hoennDraft260=null;}draft.journey.paused=true;
   if(!valid(draft))return false;
   clearTimeout(timer);timer=null;state=draft;log=draft.history.slice();tab='adventure';
   save();
   const persisted=parseSave99(readRaw99(KEY));
   if(!preserves(prior,persisted,n,archive,mon.uid)){
    state=prior;log=oldLog;tab=oldTab;
    if(readRaw99(KEY)!==rawBefore)preserve99(KEY,rawBefore);
    render();notify('Transferência não confirmada. Johto foi preservado.');return false;
   }
   render();return true;
  },
  status:()=>({active:active(),route:state.route,implementedSpecies:HOENN_PREVIEW_IDS260.filter(n=>hoennUnlockedSpecies265(n,state)),nativeWildPool:hoennPool260(state.route,state),complete:active()&&hoennTerminal271(state)})
 };
 window.PokemonLacosHoennSandboxApi260=Object.freeze(api);
 // Explicit safe continuation of a completed DEV260 first slice. The 8 nodes
 // actually played remain byte-equivalent, and new nodes are appended only once.
 function extend265(){
  if(!active()||!valid(state)||hoennExtended265(state)||state.journey.progress!==8||state.journey.total!==8||state.battle||busy||centerVisit||SAVE99.blocked||modalOpen128())return false;
  const raw=readRaw99(KEY),prior=state,draft=copy(state);if(!raw||!parseSave99(raw)||!beforeReplace99())return false;
  draft.hoenn260.chapter265={version:1,openedAt:Date.now()};
  const newNodes=hoennNodes265(true).slice(8);draft.journey.nodes.push(...newNodes);draft.journey.total=draft.journey.nodes.length;
  draft.journey.lastEvent='A trilha para Petalburg está aberta. Continue até Roxanne.';draft.routeWins[HOENN_TRAIL265]=0;draft.routeWins[HOENN_WOODS265]=0;
  draft.settings.chain=false;draft.journey.paused=true;
  if(!valid(draft))return false;
  clearTimeout(timer);timer=null;state=draft;log=draft.history.slice();save();
  const after=parseSave99(readRaw99(KEY)),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  if(!after||!hoennExtended265(after)||after.journey.progress!==8||!same(after.journey.nodes.slice(0,8),prior.journey.nodes)||!['money','items','moves79','team','box','regionRecords196','regionPractice215'].every(k=>same(after[k],prior[k]))){state=prior;log=prior.history.slice();if(readRaw99(KEY)!==raw)preserve99(KEY,raw);render();notify('A extensão não foi confirmada; o primeiro habitat foi preservado.');return false;}
  render();return true;
 }
 function advanceBrawly271(){
  if(!active()||!valid(state)||!hoennExtended265(state)||hoennBrawly271(state)||hoennWattson276(state)||state.campaign.badges!==1||!hoennGymProof265(state)||state.journey.progress!==50||state.journey.total!==50||state.journey.stageKey!=='postgame:0'||state.battle||busy||centerVisit||SAVE99.blocked||modalOpen128())return false;
  const raw=readRaw99(KEY),prior=state,draft=copy(state);if(!raw||!parseSave99(raw)||!beforeReplace99())return false;
  const archive={journey:copy(prior.journey),routeWins:copy(prior.routeWins),chapter265:copy(prior.hoenn260.chapter265)};
  draft.hoenn260.chapter271={version:1,openedAt:Date.now(),roxanneArchive:archive};
  const nodes=hoennNodes271();draft.journey={version:1,region:'hoenn',stageKey:'gym:1',stageType:'gym',stageIndex:1,label:'Brawly · Insígnia Punho',progress:0,total:nodes.length,nodes,attempts:0,paused:true,lastEvent:'A costa de Dewford aguarda. Comece pela Pedreira de Rustboro.',startedAt:Date.now(),balance105:1,streak:0,bestStreak:0,rewardedStreaks:[],depth27:true,pacing106:0};
  draft.route=HOENN_ROUTES271[0];for(const id of HOENN_ROUTES271)draft.routeWins[id]=0;
  draft.settings.chain=false;
  if(!valid(draft))return false;
  clearTimeout(timer);timer=null;state=draft;log=draft.history.slice();tab='adventure';save();
  const after=parseSave99(readRaw99(KEY)),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  if(!after||!hoennBrawly271(after)||after.campaign.badges!==1||after.journey.progress!==0||!same(after.hoenn260.chapter271.roxanneArchive,archive)||!same(after.hoenn260.chapter265,prior.hoenn260.chapter265)||!same(after.hoenn260.johtoArchive,prior.hoenn260.johtoArchive)||!['money','items','moves79','team','box','regionRecords196','regionPractice215'].every(k=>same(after[k],prior[k]))){state=prior;log=prior.history.slice();if(readRaw99(KEY)!==raw)preserve99(KEY,raw);render();notify('A passagem para Dewford não foi confirmada. A primeira insígnia foi preservada.');return false;}
  render();return true;
 }
 function advanceWattson276(){
  if(!active()||!valid(state)||!hoennBrawly271(state)||hoennWattson276(state)||state.campaign.badges!==2||!hoennBrawlyProof271(state)||state.journey.progress!==72||state.journey.total!==72||state.journey.stageKey!=='postgame:0'||state.battle||busy||centerVisit||SAVE99.blocked||modalOpen128())return false;
  const raw=readRaw99(KEY),prior=state,draft=copy(state);if(!raw||!parseSave99(raw)||!beforeReplace99())return false;
  const archive={journey:copy(prior.journey),routeWins:copy(prior.routeWins),chapter271:copy(prior.hoenn260.chapter271)};
  draft.hoenn260.chapter276={version:1,openedAt:Date.now(),brawlyArchive:archive};
  const nodes=hoennNodes276();draft.journey={version:1,region:'hoenn',stageKey:'gym:2',stageType:'gym',stageIndex:2,label:'Wattson · Insígnia Dínamo',progress:0,total:nodes.length,nodes,attempts:0,paused:true,lastEvent:'A trilha de Slateport está aberta. Restabeleça os circuitos de treinamento de Mauville.',startedAt:Date.now(),balance105:1,streak:0,bestStreak:0,rewardedStreaks:[],depth27:true,pacing106:0};
  draft.route=HOENN_ROUTES276[0];for(const id of HOENN_ROUTES276)draft.routeWins[id]=0;
  draft.settings.chain=false;
  if(!valid(draft))return false;
  clearTimeout(timer);timer=null;state=draft;log=draft.history.slice();tab='adventure';save();
  const after=parseSave99(readRaw99(KEY)),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  if(!after||!hoennWattson276(after)||after.campaign.badges!==2||after.journey.progress!==0||!same(after.hoenn260.chapter276.brawlyArchive,archive)||!same(after.hoenn260.chapter271,prior.hoenn260.chapter271)||!same(after.hoenn260.chapter265,prior.hoenn260.chapter265)||!same(after.hoenn260.johtoArchive,prior.hoenn260.johtoArchive)||!['money','items','moves79','team','box','regionRecords196','regionPractice215'].every(k=>same(after[k],prior[k]))){state=prior;log=prior.history.slice();if(readRaw99(KEY)!==raw)preserve99(KEY,raw);render();notify('A passagem para Mauville não foi confirmada. As insígnias anteriores foram preservadas.');return false;}
  render();return true;
 }
 function advanceFlannery283(){
  if(!active()||!valid(state)||!hoennWattson276(state)||hoennFlannery283(state)||state.campaign.badges!==3||!hoennWattsonProof276(state)||state.journey.progress!==96||state.journey.total!==96||state.journey.stageKey!=='postgame:0'||state.battle||busy||centerVisit||SAVE99.blocked||modalOpen128())return false;
  const raw=readRaw99(KEY),prior=state,draft=copy(state);if(!raw||!parseSave99(raw)||!beforeReplace99())return false;
  const archive={journey:copy(prior.journey),routeWins:copy(prior.routeWins),chapter276:copy(prior.hoenn260.chapter276)};
  draft.hoenn260.chapter283={version:1,openedAt:Date.now(),wattsonArchive:archive};
  const nodes=hoennNodes283();draft.journey={version:1,region:'hoenn',stageKey:'gym:3',stageType:'gym',stageIndex:3,label:'Flannery · Insígnia Calor',progress:0,total:nodes.length,nodes,attempts:0,paused:true,lastEvent:'As trilhas vulcânicas estão abertas. Percorra os habitats do Monte Chaminé e Fallarbor.',startedAt:Date.now(),balance105:1,streak:0,bestStreak:0,rewardedStreaks:[],depth27:true,pacing106:0};
  draft.route=HOENN_ROUTES283[0];for(const id of HOENN_ROUTES283)draft.routeWins[id]=0;
  draft.settings.chain=false;
  if(!valid(draft))return false;
  clearTimeout(timer);timer=null;state=draft;log=draft.history.slice();tab='adventure';save();
  const after=parseSave99(readRaw99(KEY)),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  if(!after||!hoennFlannery283(after)||after.campaign.badges!==3||after.journey.progress!==0||!same(after.hoenn260.chapter283.wattsonArchive,archive)||!same(after.hoenn260.chapter276,prior.hoenn260.chapter276)||!same(after.hoenn260.chapter271,prior.hoenn260.chapter271)||!same(after.hoenn260.chapter265,prior.hoenn260.chapter265)||!same(after.hoenn260.johtoArchive,prior.hoenn260.johtoArchive)||!['money','items','moves79','team','box','regionRecords196','regionPractice215'].every(k=>same(after[k],prior[k]))){state=prior;log=prior.history.slice();if(readRaw99(KEY)!==raw)preserve99(KEY,raw);render();notify('A passagem para Lavaridge não foi confirmada. As insígnias anteriores foram preservadas.');return false;}
  render();return true;
 }
 function advanceNorman293(){
  if(window.PokemonLacosNorman293!==true||!active()||!valid(state)||!hoennFlannery283(state)||hoennNorman293(state)||state.campaign.badges!==4||!hoennFlanneryProof283(state)||state.journey.progress!==104||state.journey.total!==104||state.journey.stageKey!=='postgame:0'||state.battle||busy||centerVisit||SAVE99.blocked||modalOpen128()||state.field192?.job||state.hoenn260?.revisit286)return false;
  const raw=readRaw99(KEY),prior=state,draft=copy(state);if(!raw||!parseSave99(raw)||!beforeReplace99())return false;
  const archive={journey:copy(prior.journey),routeWins:copy(prior.routeWins),chapter283:copy(prior.hoenn260.chapter283)};
  draft.hoenn260.chapter293={version:1,openedAt:Date.now(),flanneryArchive:archive};
  const nodes=hoennNodes293();
  draft.journey={version:1,region:'hoenn',stageKey:'gym:4',stageType:'gym',stageIndex:4,label:'Norman · Insígnia Equilíbrio',progress:0,total:nodes.length,nodes,attempts:0,paused:true,lastEvent:'A promessa de voltar: Norman pede que você observe a reserva, as correntes e o clima antes de discutir o vínculo com seus companheiros.',startedAt:Date.now(),balance105:1,streak:0,bestStreak:0,rewardedStreaks:[],depth27:true,pacing106:0};
  draft.route=HOENN_ROUTES293[0];for(const id of HOENN_ROUTES293)draft.routeWins[id]=0;draft.settings.chain=false;
  if(!valid(draft))return false;
  clearTimeout(timer);timer=null;state=draft;log=draft.history.slice();tab='adventure';save();
  const after=parseSave99(readRaw99(KEY)),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  if(!after||!hoennNorman293(after)||after.campaign.badges!==4||after.journey.progress!==0||!same(after.hoenn260.chapter293.flanneryArchive,archive)||!['chapter265','chapter271','chapter276','chapter283','johtoArchive'].every(k=>same(after.hoenn260[k],prior.hoenn260[k]))||!['money','items','moves79','team','box','regionRecords196','regionPractice215','field192','trainer183','mastery184'].every(k=>same(after[k],prior[k]))){state=prior;log=prior.history.slice();if(readRaw99(KEY)!==raw)preserve99(KEY,raw);render();notify('A passagem para Petalburg não foi confirmada. O capítulo anterior foi preservado.');return false;}
  render();return true;
 }
 // One explicit story choice after actual route evidence. Pure narrative:
 // no coins, XP, merit, source unlock, capture or badge is awarded here.
 function recordNormanCare293(choice){
  if(!active()||!valid(state)||!['habitat','partnership'].includes(choice)||!hoennNormanMissionReady293(state)||hoennTerminal271(state)||state.hoenn260.chapter293.careReport||state.field192?.job||state.hoenn260?.revisit286||state.battle||busy||centerVisit||SAVE99.blocked||modalOpen128()||state.settings.chain||!state.journey.paused)return false;
  const raw=readRaw99(KEY),prior=state,d=copy(state);if(!raw||!parseSave99(raw)||!beforeReplace99())return false;
  d.hoenn260.chapter293.careReport={owner:d.profile.id,choice,at:Date.now(),routeWins:Object.fromEntries(HOENN_ROUTES293.map(id=>[id,d.routeWins[id]]))};
  if(!valid(d))return false;
  state=d;log=d.history.slice();save();
  const after=parseSave99(readRaw99(KEY)),eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  if(!after||!hoennNormanCareProof293(after)||!eq(after.hoenn260.chapter293.careReport,d.hoenn260.chapter293.careReport)||!['campaign','journey','money','items','moves79','team','box','regionRecords196','field192','trainer183','mastery184','stats','routeWins','caught','captureHistory24'].every(k=>eq(after[k],prior[k]))){state=prior;log=prior.history.slice();if(readRaw99(KEY)!==raw)preserve99(KEY,raw);render();notify('O relato não foi gravado. Sua travessia foi preservada.');return false;}
  render();return true;
 }
 function advanceWinona296(){
  if(window.PokemonLacosWinona296!==true||!active()||!valid(state)||!hoennNorman293(state)||hoennWinona296(state)||state.campaign.badges!==5||!hoennNormanProof293(state)||state.journey.progress!==96||state.journey.total!==96||state.journey.stageKey!=='postgame:0'||state.battle||busy||centerVisit||SAVE99.blocked||modalOpen128()||state.field192?.job||state.hoenn260?.revisit286)return false;
  const raw=readRaw99(KEY),prior=state,d=copy(state);if(!raw||!parseSave99(raw)||!beforeReplace99())return false;
  const archive={journey:copy(prior.journey),routeWins:copy(prior.routeWins),chapter293:copy(prior.hoenn260.chapter293)};
  d.hoenn260.chapter296={version:1,openedAt:Date.now(),normanArchive:archive};
  const nodes=hoennNodes296();d.journey={version:1,region:'hoenn',stageKey:'gym:5',stageType:'gym',stageIndex:5,label:'Winona · Insígnia Pena',progress:0,total:nodes.length,nodes,attempts:0,paused:true,lastEvent:'Mensagens sobre as copas: Winona pede que observe os voadores entre as copas e o santuário.',startedAt:Date.now(),balance105:1,streak:0,bestStreak:0,rewardedStreaks:[],depth27:true,pacing106:0};
  d.route=HOENN_ROUTES296[0];for(const id of HOENN_ROUTES296)d.routeWins[id]=0;d.settings.chain=false;
  if(!valid(d))return false;
  clearTimeout(timer);timer=null;state=d;log=d.history.slice();tab='adventure';save();
  const after=parseSave99(readRaw99(KEY)),eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  if(!after||!hoennWinona296(after)||after.campaign.badges!==5||after.journey.progress!==0||!eq(after.hoenn260.chapter296.normanArchive,archive)||!['chapter265','chapter271','chapter276','chapter283','chapter293','johtoArchive'].every(k=>eq(after.hoenn260[k],prior.hoenn260[k]))||!['money','items','moves79','team','box','regionRecords196','regionPractice215','field192','trainer183','mastery184'].every(k=>eq(after[k],prior[k]))){state=prior;log=prior.history.slice();if(readRaw99(KEY)!==raw)preserve99(KEY,raw);render();notify('A passagem para Fortree não foi confirmada. Seu progresso foi preservado.');return false;}
  render();return true;
 }
 function recordWinonaWeather296(choice){
  if(!active()||!valid(state)||!['canopy','sanctuary'].includes(choice)||!hoennWinonaMissionReady296(state)||hoennTerminal271(state)||state.hoenn260.chapter296.weatherReport||state.field192?.job||state.hoenn260?.revisit286||state.battle||busy||centerVisit||SAVE99.blocked||modalOpen128()||state.settings.chain||!state.journey.paused)return false;
  const raw=readRaw99(KEY),prior=state,d=copy(state);if(!raw||!parseSave99(raw)||!beforeReplace99())return false;
  d.hoenn260.chapter296.weatherReport={owner:d.profile.id,choice,at:Date.now(),routeWins:Object.fromEntries(HOENN_ROUTES296.map(id=>[id,d.routeWins[id]]))};
  if(!valid(d))return false;
  state=d;log=d.history.slice();save();const after=parseSave99(readRaw99(KEY)),eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  if(!after||!hoennWinonaWeatherProof296(after)||!eq(after.hoenn260.chapter296.weatherReport,d.hoenn260.chapter296.weatherReport)||!['campaign','journey','money','items','moves79','team','box','regionRecords196','field192','trainer183','mastery184','stats','routeWins','caught','captureHistory24'].every(k=>eq(after[k],prior[k]))){state=prior;log=prior.history.slice();if(readRaw99(KEY)!==raw)preserve99(KEY,raw);render();notify('O relato não foi gravado. Sua travessia foi preservada.');return false;}
  render();return true;
 }
 function advanceTate299(){
  if(window.PokemonLacosTateRoute299!==true||!active()||!valid(state)||!hoennWinona296(state)||hoennTate299(state)||state.campaign.badges!==6||!hoennWinonaProof296(state)||state.journey.progress!==64||state.journey.total!==64||state.journey.stageKey!=='postgame:0'||state.battle||busy||centerVisit||SAVE99.blocked||modalOpen128()||state.field192?.job||state.hoenn260?.revisit286)return false;
  const raw=readRaw99(KEY),prior=state,d=copy(state);if(!raw||!parseSave99(raw)||!beforeReplace99())return false;
  const archive={journey:copy(prior.journey),routeWins:copy(prior.routeWins),chapter296:copy(prior.hoenn260.chapter296)};
  d.hoenn260.chapter299={version:1,openedAt:Date.now(),winonaArchive:archive};
  const nodes=hoennNodes299();d.journey={version:1,region:'hoenn',stageKey:'gym:6',stageType:'gym',stageIndex:6,label:'Tate e Liza · Insígnia Mente (dupla bloqueada)',progress:0,total:nodes.length,nodes,attempts:0,paused:true,lastEvent:'Duas vozes, uma decisão: investigue o eco entre o Monte Pira e os recifes de Lilycove.',startedAt:Date.now(),balance105:1,streak:0,bestStreak:0,rewardedStreaks:[],depth27:true,pacing106:0};
  d.route=HOENN_ROUTES299[0];for(const id of HOENN_ROUTES299)d.routeWins[id]=0;d.settings.chain=false;
  if(!valid(d))return false;
  clearTimeout(timer);timer=null;state=d;log=d.history.slice();tab='adventure';save();
  const after=parseSave99(readRaw99(KEY)),eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  if(!after||!hoennTate299(after)||after.campaign.badges!==6||after.journey.progress!==0||!eq(after.hoenn260.chapter299.winonaArchive,archive)||!['chapter265','chapter271','chapter276','chapter283','chapter293','chapter296','johtoArchive'].every(k=>eq(after.hoenn260[k],prior.hoenn260[k]))||!['money','items','moves79','team','box','regionRecords196','regionPractice215','field192','trainer183','mastery184'].every(k=>eq(after[k],prior[k]))){state=prior;log=prior.history.slice();if(readRaw99(KEY)!==raw)preserve99(KEY,raw);render();notify('A passagem para Monte Pira não foi confirmada. Seu progresso foi preservado.');return false;}
  render();return true;
 }
 function recordTateReport299(which,choice){
  const i=HOENN_TATE_REPORTS299.findIndex(([k])=>k===which),config=HOENN_TATE_REPORTS299[i];
  if(!active()||!valid(state)||!config||!config[1].includes(choice)||!hoennTateRoutesReady299(state)||state.hoenn260.chapter299[which]||i&&!hoennTateReportValid299(state,i-1)||state.field192?.job||state.hoenn260?.revisit286||state.battle||busy||centerVisit||SAVE99.blocked||modalOpen128()||state.settings.chain||!state.journey.paused)return false;
  const raw=readRaw99(KEY),prior=state,d=copy(state);if(!raw||!parseSave99(raw)||!beforeReplace99())return false;
  d.hoenn260.chapter299[which]={owner:d.profile.id,choice,at:Date.now(),routeWins:Object.fromEntries(HOENN_ROUTES299.map(id=>[id,d.routeWins[id]]))};
  if(!valid(d))return false;
  state=d;log=d.history.slice();save();const after=parseSave99(readRaw99(KEY)),eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  if(!after||!hoennTateReportValid299(after,i)||!eq(after.hoenn260.chapter299[which],d.hoenn260.chapter299[which])||!['campaign','journey','money','items','moves79','team','box','regionRecords196','regionPractice215','field192','trainer183','mastery184','stats','routeWins','caught','captureHistory24'].every(k=>eq(after[k],prior[k]))){state=prior;log=prior.history.slice();if(readRaw99(KEY)!==raw)preserve99(KEY,raw);render();notify('O relato não foi gravado. Sua travessia foi preservada.');return false;}
  render();return true;
 }
 function advanceWallace301(){
  if(window.PokemonLacosWallace301!==true||!active()||!valid(state)||!hoennTate299(state)||hoennWallace301(state)||state.campaign.badges!==7||!hoennTateTerminalProof299(state)||state.journey.progress!==64||state.journey.total!==64||state.journey.stageKey!=='postgame:0'||state.hoenn260.chapter299.duel298||state.battle||busy||centerVisit||SAVE99.blocked||modalOpen128()||state.field192?.job||state.hoenn260?.revisit286)return false;
  const raw=readRaw99(KEY),prior=state,d=copy(state);if(!raw||!parseSave99(raw)||!beforeReplace99())return false;
  const archive={journey:copy(prior.journey),routeWins:copy(prior.routeWins),chapter299:copy(prior.hoenn260.chapter299)};
  d.hoenn260.chapter301={version:1,openedAt:Date.now(),tateArchive:archive};
  const nodes=hoennNodes301();d.journey={version:1,region:'hoenn',stageKey:'gym:7',stageType:'gym',stageIndex:7,label:'Wallace · Insígnia Chuva',progress:0,total:nodes.length,nodes,attempts:0,paused:true,lastEvent:'O coração de Sootopolis: investigue as marés e o lago alterado.',startedAt:Date.now(),balance105:1,streak:0,bestStreak:0,rewardedStreaks:[],depth27:true,pacing106:0};
  d.route=HOENN_ROUTES301[0];for(const id of HOENN_ROUTES301)d.routeWins[id]=0;d.settings.chain=false;
  if(!valid(d))return false;
  clearTimeout(timer);timer=null;state=d;log=d.history.slice();tab='adventure';save();
  const after=parseSave99(readRaw99(KEY)),eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  if(!after||!hoennWallace301(after)||after.campaign.badges!==7||after.journey.progress!==0||!eq(after.hoenn260.chapter301.tateArchive,archive)||!['chapter265','chapter271','chapter276','chapter283','chapter293','chapter296','chapter299','johtoArchive'].every(k=>eq(after.hoenn260[k],prior.hoenn260[k]))||!['money','items','moves79','team','box','regionRecords196','regionPractice215','field192','trainer183','mastery184'].every(k=>eq(after[k],prior[k]))){state=prior;log=prior.history.slice();if(readRaw99(KEY)!==raw)preserve99(KEY,raw);render();notify('A passagem para Sootopolis não foi confirmada. Seu progresso foi preservado.');return false;}
  render();return true;
 }
 function recordWallaceReport301(which,choice){
  const i=HOENN_WALLACE_REPORTS301.findIndex(([k])=>k===which),config=HOENN_WALLACE_REPORTS301[i];
  if(!active()||!valid(state)||!config||!config[1].includes(choice)||!hoennWallaceRoutesReady301(state)||hoennTerminal271(state)||state.hoenn260.chapter301[which]||i&&!hoennWallaceReportValid301(state,i-1)||state.field192?.job||state.hoenn260?.revisit286||state.battle||busy||centerVisit||SAVE99.blocked||modalOpen128()||state.settings.chain||!state.journey.paused)return false;
  const raw=readRaw99(KEY),prior=state,d=copy(state);if(!raw||!parseSave99(raw)||!beforeReplace99())return false;
  d.hoenn260.chapter301[which]={owner:d.profile.id,choice,at:Date.now(),routeWins:Object.fromEntries(HOENN_ROUTES301.map(id=>[id,d.routeWins[id]]))};
  if(!valid(d))return false;
  state=d;log=d.history.slice();save();const after=parseSave99(readRaw99(KEY)),eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  if(!after||!hoennWallaceReportValid301(after,i)||!eq(after.hoenn260.chapter301[which],d.hoenn260.chapter301[which])||!['campaign','journey','money','items','moves79','team','box','regionRecords196','regionPractice215','field192','trainer183','mastery184','stats','routeWins','caught','captureHistory24'].every(k=>eq(after[k],prior[k]))){state=prior;log=prior.history.slice();if(readRaw99(KEY)!==raw)preserve99(KEY,raw);render();notify('O relato não foi gravado. Sua travessia foi preservada.');return false;}
  render();return true;
 }
 function stageNodes271(d){if(d.routes.includes(HOENN_ROUTE303))return hoennLeagueNodes303(d.type==='postgame'?4:d.index);return d.routes.some(id=>HOENN_ROUTES301.includes(id))?hoennNodes301():d.routes.some(id=>HOENN_ROUTES299.includes(id))?hoennNodes299():d.routes.some(id=>HOENN_ROUTES296.includes(id))?hoennNodes296():d.routes.some(id=>HOENN_ROUTES293.includes(id))?hoennNodes293():d.routes.some(id=>HOENN_ROUTES283.includes(id))?hoennNodes283():d.routes.some(id=>HOENN_ROUTES276.includes(id))?hoennNodes276():d.routes.some(id=>HOENN_ROUTES271.includes(id))?hoennNodes271():hoennNodes265(d.routes.length>1)}
 const oldLength=journeyLength86;journeyLength86=function(d){return d.region==='hoenn'?stageNodes271(d).length:oldLength(d)};
 const oldBuild=buildJourneyNodes13;buildJourneyNodes13=function(d){return d.region==='hoenn'?stageNodes271(d):oldBuild(d)};
 function closed265(s){const j=s.journey,leader=hoennStageLeader276(s);return {...j,region:'hoenn',stageKey:'postgame:0',stageType:'postgame',stageIndex:0,label:leader+(['Roxanne','Flannery','Winona'].includes(leader)?' vencida':' vencido')+' · fim da prévia',progress:j.total,paused:true,lastEvent:'Insígnia '+hoennStageBadge276(s)+' conquistada. '+hoennNextHint276(s)};}
 const oldFresh=freshJourney13;freshJourney13=function(s=state){
  if(hoennLeague303(s))return hoennLeagueFresh303(s);
  if(active(s)&&hoennTerminal271(s)&&hoennStageProof276(s))return closed265(s);
  const j=oldFresh(s);if(active(s)){j.nodes=hoennWallace301(s)?hoennNodes301():hoennTate299(s)?hoennNodes299():hoennWinona296(s)?hoennNodes296():hoennNorman293(s)?hoennNodes293():hoennFlannery283(s)?hoennNodes283():hoennWattson276(s)?hoennNodes276():hoennBrawly271(s)?hoennNodes271():hoennNodes265(hoennExtended265(s));j.total=j.nodes.length;j.depth27=true;j.balance105=1;j.pacing106=0;j.lastEvent='Inicie o percurso de teste de Hoenn.';}return j
 };
 // Genuine native merit prep: named actual regional roster, no capture; no
 // artificial merit, XP, level, coins or badges. The existing engine accounts for time.
 const oldPractice=practiceRoster184;practiceRoster184=function(s=state){
  if(!active(s))return oldPractice(s);
  const routes=hoennStageRoutes276(s),winCount=s.mastery184?.practices?.[s.journey?.stageKey]?.wins||0,chosen=hoennFlannery283(s)?routes[winCount%routes.length]:routes.at(-1);
  const r=regionCatalog188(s).routes.find(x=>x.id===chosen),pool=hoennPool260(r.id,s).filter(n=>s.caught.includes(n));
  return {r,n:choice(pool.length?pool:hoennPool260(r.id,s)),lv:rand(Math.max(1,r.level[0]-2),r.level[1]+1)};
 };
 const oldChallenge=startCampaignChallenge13;startCampaignChallenge13=function(...args){
  if(!active())return oldChallenge(...args);
  const j=state.journey;
  if(hoennLeague303(state)){if(state.campaign.league===5)return false;if(j.progress!==j.total||state.battle||busy||centerVisit)return false;if(qualificationPending184())return startPractice184();if(!hoennLeagueReceiptReady303(state))return false;if(state.team.some(p=>p.hp<maxhp(p)||p.status)&&state.tactics39?.prep!==false){visitCenter(true);return true;}return campaignAction("campaignLeague",{dataset:{id:String(state.campaign.league)}});}
  if(!hoennExtended265(state)||hoennTerminal271(state)){state.settings.chain=false;j.paused=true;j.lastEvent=hoennTerminal271(state)?('Insígnia '+hoennStageBadge276(state)+' conquistada. '+hoennNextHint276(state)):'Primeiro habitat concluído. A trilha de Petalburg pode ser aberta.';save();render();return true;}
  if(j.progress!==j.total||state.battle||busy||centerVisit)return false;
  if(!hoennChapterTaskReady296(state)){
   state.settings.chain=false;j.paused=true;j.lastEvent=hoennWallace301(state)?'Wallace aguarda os três relatos sobre as marés.' : hoennTate299(state)?'As duas travessias estão completas. Registre os três relatos antes da preparação.' : hoennWinona296(state)?'As travessias estão completas. Winona aguarda seu relato antes do ginásio.':'As três travessias estão completas. Norman aguarda seu relato; confirme-o antes do ginásio.';save();render();return false;
  }
  if(qualificationPending184())return startPractice184();
  if(hoennTate299(state)&&!hoennWallace301(state)){state.settings.chain=false;j.paused=true;j.lastEvent='Duas vozes, uma decisão: percurso e mérito concluídos. Duelo duplo nativo ainda em validação; a Insígnia Mente permanece bloqueada.';save();render();return false;}
  const stage=hoennCurrentStage271(state),g=regionCatalog188(state).gyms[stage];
  if(!gymReady(g)){state.settings.chain=false;j.paused=true;save();render();notify('Requisitos do percurso incompletos.');return false;}
  if(state.team.some(p=>p.hp<maxhp(p)||p.status)&&state.tactics39?.prep!==false){visitCenter(true);return true;}
  return campaignAction('campaignGym',{dataset:{id:String(stage)}});
 };
 const oldNode=addBattleNode13;addBattleNode13=function(node){
  if(!active())return oldNode(node);
  if(!sandboxHoenn260(state)||hoennFieldActive290(state)||hoennRevisitState286(state)||state.battle||busy||node!==state.journey.nodes[state.journey.progress]||node.type!=='battle'||node.event!=='wild')return false;
  const r=hoennRoute255(node.routeId),pool=hoennPool260(node.routeId,state),relief=hoennBrawly271(state)?retryOffset105():0,levels=hoennOrdinaryRange295(r,state,relief);if(!levels||!pool.length)return false;const n=hoennTateChooseWild299(r,pool),lv=rand(...levels),shiny=Math.random()<1/128,e=make(n,lv,shiny);
  state.route=r.id;
  state.battle={enemy:e,kind:'wild',region188:'hoenn',turn:0,lastAllyMove:null,lastEnemyMove:null,paused:shiny,weather:weather(),stages:freshBattleStages12(),journeyNode:true,journeyIndex:node.index,journeyEvent:'wild',journeyTrainer:false,autoSwitchCount:0,hoennSource260:{method:'wild',route:r.id,...hoennSourceRange295(r,state,relief)}};
  seen(n);if(shiny){ensureProfile();state.profile.metrics.shinySeen++;}
  state.journey.lastEvent=DB[n].name+' apareceu em '+r.title+'.';addLog(state.journey.lastEvent);save();render();schedule();return true;
 };
 // Deterministic Wurmple branch; same native applyEvolution, UID and Shiny.
 const oldEvolve=evolveIfReady;evolveIfReady=function(p){
  if(active()&&p?.n===265&&p.originRegion187==='hoenn'&&hoennExpandedLocal265(p)){
   const target=hoennBranch255(p.uid)==='silcoon'?266:268,q=hoennEvolution255(p,target,{rehearsal:true,region:'hoenn',badges:state.campaign.badges,league:0});
   if(q.ok){applyEvolution(p,target,'nível');oldEvolve(p);return true;}
  }
  return oldEvolve(p);
 };
 function hoennExpandedLocal265(p){return hoennExtended265(state)&&state.team.some(q=>q.uid===p.uid)}
 // Record proof only at the actual final native roster defeat. Native campaign
 // engine still handles XP, win, prize, badge and transition.
 // The native AI creates real reserves once; strict new chapters bind every
 // actor UID to its actual slot before any knockouts. Do not let the native
 // legacy repair routine convert malformed missing slots into wins.
 const oldRoster296=aiRoster75;aiRoster75=function(b){
  if(!active()||b?.kind!=='gym'||b.stage<5)return oldRoster296(b);
  const g=hoennExpectedGym296(b.stage);
  if(!g||!hoennLedgerLive296(b,g,true))throw Error('Hoenn gym roster proof invalid');
  const r=oldRoster296(b);
  if(!b.hoennGym296&&!hoennLedgerInit296(b,g,r))throw Error('Hoenn gym identities not initialized');
  return r;
 };
 const oldFinish=finishCampaignBattle;finishCampaignBattle=function(win,b,p){
  if(active()&&hoennExtended265(state)&&!win&&b?.kind==='gym')hoennChapter271(state).retryDecision=true;
  if(active()&&hoennExtended265(state)&&win&&b?.kind==='gym'&&b.enemy.hp<=0&&b.stage===hoennCurrentStage271(state)){
   const g=HOENN_GYMS255[b.stage],r=aiRoster75(b);
   if(b.stage>=5){
    if(hoennChapter271(state).gymClear||!hoennRecordKO296(b,g))throw Error('Hoenn gym knockout proof invalid');
    if(r.reserve.every(q=>q===null)){
     const proof=hoennBuildGymProof296(b,g,state.profile.id,Date.now());
     if(!proof)throw Error('Hoenn gym clear proof incomplete');
     hoennChapter271(state).gymClear=proof;
    }
   }else{
    const defeated=[...new Set([...(r?.defeated||[]),b.index])].sort((a,b)=>a-b);
    if(defeated.length===g.teamProposed.length&&defeated.every((slot,i)=>slot===i)&&!r?.reserve.some(q=>q&&q.hp>0))hoennChapter271(state).gymClear={leader:g.leader,at:Date.now(),defeated,turns:Math.max(1,b.turn)};
   }
  }
  if(active()&&win&&b?.kind==='gym'&&b.stage>=5){
   hoennKOTransaction296=b;
   try{return oldFinish(win,b,p)}finally{hoennKOTransaction296=null;}
  }
  return oldFinish(win,b,p);
 };
 const oldSave=save;save=function(...args){if(hoennLeague303(state)&&state.hoenn260.chapter303.clears.length===state.campaign.league&&state.journey.stageKey!==hoennLeagueDescriptor303(state).key)hoennLeagueAdvanceAfterClear303(state,state.campaign.league-1);if(active()&&!hoennLeague303(state)&&hoennTerminal271(state)&&hoennStageProof276(state)&&state.journey.stageKey!=='postgame:0'){state.journey=closed265(state);state.settings.chain=false;}return oldSave(...args)};
 const oldEncounter=encounter;encounter=function(...args){return active()?false:oldEncounter(...args)};
 const oldCapture=captureEncounter168;captureEncounter168=function(b,s=state){if(s.activeRegion188!=='hoenn')return oldCapture(b,s);return active(s)&&sandboxHoenn260(s)&&b===s.battle&&oldCapture(b,s)&&b.kind==='wild'&&!b.prep184&&(b.journeyNode||hoennRevisitBattle286(b,s))&&b.hoennSource260.route===s.route&&(hoennPool260(s.route,s).includes(b.enemy.n)&&b.hoennSource260?.method==='wild'&&!b.hoennRare317&&!b.hoennRare322||window.PokemonLacosRare317===true&&typeof hoennRareBattle317==='function'&&hoennRareBattle317(b,s)||window.PokemonLacosRare322===true&&typeof hoennRareBattle322==='function'&&hoennRareBattle322(b,s));};
 const oldRate=speciesRate24;speciesRate24=function(n){if(!hoennRuntimeSpecies260(n))return oldRate(n);return Math.max(.055,Math.min(.92,.75*captureRateBase84(n)+.25*(.10+.72*Math.sqrt(hoennRow255(n).captureRate/255))));};
 const oldAbility=ability27;ability27=function(n){if(n>=252&&n<=260&&hoennRuntimeSpecies260(n))return n<=254?'overgrow':n<=257?'blaze':'torrent';return oldAbility(n)};
 const oldGender=gender27;gender27=function(n,uid){if(!hoennRuntimeSpecies260(n))return oldGender(n,uid);const rate=hoennRow255(n).genderRate;return rate<0?'none':hash27(uid+'gender')%8<rate?'female':'male'};
 // Only actual implemented reference moves from this family are legal.
 // DEV260 reload used the earlier generic initializer before our late module;
 // revalidate only new, private Hoenn records, never prior PC moves.
 const oldEntry=entryMoves158,oldNatural=learnedNatural79,oldProfiles=moveProfilesFor79,oldEnsure=ensureMonMoves79,oldMoves=getMoves;
 function entries(p){
  const rows=[],visited=new Set();let row=hoennRow255(p.n);
  while(row&&!visited.has(row.id)){visited.add(row.id);rows.push(...row.levelUp);row=hoennRow255(row.evolvesFromSpeciesId);}
  return rows.map(x=>({id:x.id,level:x.level,source:'level'})).filter(x=>MOVE_DB_12[x.id]&&!MOVE_DB_12[x.id].johtoOnly234);
 }
 function natural(p){return [...new Set(entries(p).filter(x=>x.level<=p.lv&&naturalAllowed158(p,x.id)).map(x=>x.id))];}
 function legal(p){const ids=natural(p);if(!ids.some(isDamageMove79))ids.unshift('tackle');return ids}
 entryMoves158=function(p){if(!hoennRuntimeSpecies260(p.n))return oldEntry(p);const ids=legal(p),out=ids.slice(-4);if(!out.some(isDamageMove79)){if(out.length===4)out.pop();out.unshift(ids.find(isDamageMove79));}return out};
 learnedNatural79=function(p){return hoennRuntimeSpecies260(p.n)?legal(p):oldNatural(p)};
 moveProfilesFor79=function(p){return hoennRuntimeSpecies260(p.n)?{base:entryMoves158(p),family:[...new Set(entries(p).map(x=>x.id))],entries:entries(p),evolution:[],codes:[...DB[p.n].code],stage:evolutionStage79(p.n)}:oldProfiles(p)};
 ensureMonMoves79=function(p){
  if(!hoennRuntimeSpecies260(p?.n))return oldEnsure(p);
  const learned=legal(p),prior=Array.isArray(p.moves79?.equipped)?p.moves79.equipped:[],equipped=[...new Set(prior.filter(id=>learned.includes(id)))].slice(0,4);
  for(const id of [...entryMoves158(p),...learned])if(equipped.length<4&&!equipped.includes(id))equipped.push(id);
  if(!equipped.some(isDamageMove79)){if(equipped.length===4)equipped.pop();equipped.unshift(learned.find(isDamageMove79));}
  p.moves79={version:1,species:p.n,level:p.lv,learned,equipped};return p.moves79;
 };
 getMoves=function(p){if(!hoennRuntimeSpecies260(p?.n))return oldMoves(p);const ids=ownsMon79(p)?ensureMonMoves79(p).equipped:entryMoves158(p);return ids.map(id=>({...MOVE_DB_12[id]}))};
 function prepareTeam265(){
  if(!active()||!hoennExtended265(state)||state.battle||busy||centerVisit||SAVE99.blocked)return false;
  const foes=(hoennLeague303(state)?HOENN_LEAGUE255[Math.min(4,state.campaign.league)]:HOENN_GYMS255[hoennCurrentStage271(state)]).teamProposed.map(([n,lv])=>({n,lv})),pool=allMons().filter(p=>p.originRegion187==='hoenn'&&eligible39(p));
  function movesFor(p){return ((hoennLegacyNormanSpecies293(p.n,state)||hoennLegacyTateSpecies299(p.n,state)||hoennLegacyWallaceSpecies301(p.n,state)||hoennLeagueOwned303(state)&&HOENN_LEAGUE_OLDER303.includes(p.n))?ensureMonMoves79(p).learned:legal(p)).map(id=>MOVE_DB_12[id]).filter(Boolean);}
  function scoreMove(m,p){return foes.reduce((sum,e)=>sum+(m.category==='status'?0:mult(m.t,e)*(movePower74(m)||1)*(m.accuracy??1)*(DB[p.n].code.includes(m.t)?1.5:1)),0)/foes.length;}
  const candidates=pool.map(p=>{const ms=movesFor(p),cp=cp13(p),quality=Math.max(0,...ms.map(m=>scoreMove(m,p)));return {p,cp,quality,ms}});
  const peak=Math.max(1,...candidates.map(c=>c.cp)),ids=[],species=new Set();
  while(candidates.length&&ids.length<6){
   const highest=Math.max(...candidates.map(c=>c.cp)),choices=candidates.filter(c=>c.cp>=highest*.8).sort((a,b)=>(b.cp-a.cp)*100/peak+(b.quality-a.quality)*.08+(species.has(b.p.n)?0:2)-(species.has(a.p.n)?0:2));
   const chosen=choices[0];ids.push(chosen.p.uid);species.add(chosen.p.n);candidates.splice(candidates.indexOf(chosen),1);
  }
  if(!ids.length)return false;
  const raw=readRaw99(KEY),before=copy(state);if(!applyPreset39(ids))return false;
  for(const p of state.team){const r=ensureMonMoves79(p),ranked=r.learned.slice().sort((a,b)=>scoreMove(MOVE_DB_12[b],p)-scoreMove(MOVE_DB_12[a],p));r.equipped=[...new Set(ranked)].slice(0,4);}
  addLog('Formação de Hoenn ajustada pelo jogador: apenas golpes de referência já aprendidos.');save();
  const after=parseSave99(readRaw99(KEY));
  if(!after||JSON.stringify(after.team.map(p=>p.uid))!==JSON.stringify(ids)||JSON.stringify(after.items)!==JSON.stringify(before.items)||after.money!==before.money){state=before;log=before.history.slice();if(raw&&parseSave99(raw)&&readRaw99(KEY)!==raw)preserve99(KEY,raw);render();return false;}
  render();return true;
 }
 // Optional explicit batch of real post-qualification sparring. A completed
 // bout consumes one request; no stat, merit or XP is minted by the button.
 const oldPending=qualificationPending184;qualificationPending184=function(s=state){return active(s)&&!hoennLeague303(s)&&hoennExtended265(s)&&!hoennTerminal271(s)&&s.journey.progress===s.journey.total&&(hoennChapter271(s).extraPracticeRemaining||0)>0||oldPending(s)};
 const oldRecordPractice=recordPractice184;recordPractice184=function(b,s=state,win=true){const ok=oldRecordPractice(b,s,win);if(ok&&active(s)&&hoennExtended265(s)&&hoennChapter271(s).extraPracticeRemaining>0)hoennChapter271(s).extraPracticeRemaining--;return ok};
 const oldRestock=tryAutoRestock16;tryAutoRestock16=function(){return active()?false:oldRestock()};
 const oldHealRestock=healingRestock105;healingRestock105=function(){return active()?false:oldHealRestock()};
 const oldResume=resumeJourney66;resumeJourney66=function(){if(active())return;return oldResume()};
 const oldSchedule=schedule;schedule=function(...args){
  if(active()&&!busy&&!sandboxHoenn260(state)){clearTimeout(timer);timer=null;return;}
  if(active()&&!busy&&!centerVisit){
   if(hoennRevisitState286(state)){if(state.battle&&!state.battle.paused)return oldSchedule(...args);clearTimeout(timer);timer=null;return;}
   const j=state.journey,done=j.progress>=j.total,terminal=done&&(!hoennExtended265(state)||hoennTerminal271(state));
   if(!hoennLeague303(state)&&hoennExtended265(state)&&hoennChapter271(state).retryDecision&&!state.battle){state.settings.chain=false;j.paused=true;j.lastEvent=(hoennStageLeader276(state)+' venceu.')+' Você pode escolher treinamento extra ou uma nova tentativa.';clearTimeout(timer);timer=null;save();render();return;}
   if(terminal&&!state.battle){if(hoennLeague303(state)){clearTimeout(timer);timer=null;return;}
    if(state.settings.chain||!j.paused){state.settings.chain=false;j.paused=true;j.lastEvent=hoennTerminal271(state)?('Insígnia '+hoennStageBadge276(state)+' conquistada. '+hoennNextHint276(state)):'Primeiro habitat concluído. Abra a trilha de Petalburg.';save();render();}
    clearTimeout(timer);timer=null;return;
   }
   if(j.paused||!state.settings.chain&&!state.battle){clearTimeout(timer);timer=null;return;}
  }
  return oldSchedule(...args);
 };
 const oldResAllowed=resumeAllowed77;resumeAllowed77=function(){return active()?!!state.settings.chain&&!state.journey.paused&&!hoennTerminal271(state)&&(state.journey.progress<state.journey.total||hoennExtended265(state))&&tab==='adventure':oldResAllowed()};
 // Narrow preview UI: unsupported systems are read-only; no Kanto/Johto event actions.
 const oldProgression=progression;
 progression=function(...args){
  if(hoennLeague303(state))return hoennLeagueMarkup303(false);
  if(active())return title('Hoenn · prévia privada','Fundação regional, ainda não lançada.')+'<section class="card"><h2>'+esc(hoennExtended265(state)?hoennStageLeader276(state)+' · Insígnia '+hoennStageBadge276(state):'Campos de Littleroot')+'</h2><p>'+state.campaign.badges+'/8 insígnias · 0/5 Liga. Somente percurso de teste; missões narrativas e demais líderes ainda indisponíveis.</p>'+ (state.campaign.badges>=1?'<p>Roxanne vencida em combate real.</p>':'')+(state.campaign.badges>=2?'<p>Brawly vencido em combate real.</p>':'')+(state.campaign.badges>=3?'<p>Wattson vencido em combate real.</p>':'')+(state.campaign.badges>=4?'<p>Flannery vencida em combate real.</p>':'')+(state.campaign.badges>=5?'<p>Norman vencido em combate real.</p>':'')+(state.campaign.badges===6?'<p>Winona vencida em combate real.</p>':'')+'</section>';
  const page=oldProgression(...args);
  if(state.activeRegion188!=='johto')return page;
  return page+'<section class="card"><h2>DEV · Prévia privada de Hoenn</h2><p>Transferência de teste para o primeiro habitat. Johto permanece arquivado; seu inventário e PC continuam únicos. Esta prévia não é uma temporada lançada.</p>'+[252,255,258].map(n=>'<button class="primary" data-act="hoennArrive260" data-n="'+n+'" '+(eligible()?'':'disabled')+'>'+DB[n].name+'</button>').join(' ')+'</section>';
 };
 const oldAdventure=adventure;adventure=function(...args){
  if(!active())return oldAdventure(...args);if(hoennLeague303(state))return hoennLeagueMarkup303(true);const j=state.journey,expanded=hoennExtended265(state),complete=j.progress>=j.total,terminal=complete&&(!expanded||hoennTerminal271(state)),r=hoennRoute255(state.route);
  const next=!expanded&&complete?'<button class="primary" data-act="hoennExtend265">Abrir trilha de Petalburg</button>':!hoennBrawly271(state)&&state.campaign.badges===1&&complete?'<button class="primary" data-act="hoennBrawly271">Abrir caminho para Dewford</button>':!hoennWattson276(state)&&state.campaign.badges===2&&complete?'<button class="primary" data-act="hoennWattson276">Abrir caminho para Mauville</button>':!hoennFlannery283(state)&&state.campaign.badges===3&&complete?'<button class="primary" data-act="hoennFlannery283">Abrir passagem para Lavaridge</button>':window.PokemonLacosNorman293===true&&!hoennNorman293(state)&&state.campaign.badges===4&&complete?'<button class="primary" data-act="hoennNorman293">Abrir retorno a Petalburg</button>':window.PokemonLacosWinona296===true&&!hoennWinona296(state)&&state.campaign.badges===5&&complete?'<button class="primary" data-act="hoennWinona296">Abrir passagem para Fortree</button>':window.PokemonLacosTateRoute299===true&&!hoennTate299(state)&&state.campaign.badges===6&&complete?'<button class="primary" data-act="hoennTate299">Investigar Monte Pira</button>':window.PokemonLacosWallace301===true&&!hoennWallace301(state)&&state.campaign.badges===7&&complete?'<button class="primary" data-act="hoennWallace301">Abrir caminho para Sootopolis</button>':'';
  const leagueNext=window.PokemonLacosLeague303===true&&hoennWallace301(state)&&state.campaign.badges===8&&complete?'<button class="primary" data-act="hoennLeague303">Abrir caminho para Ever Grande</button>':'';
  const merit=expanded&&!hoennTerminal271(state)?'<p>Domínio real do trecho: '+Math.floor(qualificationEarned184()/60000)+'/'+Math.ceil(qualificationTarget184()/60000)+' min. '+(complete?hoennStageLeader276(state)+' após qualificação.':'')+'</p>':'';
  const badge=(state.campaign.badges>=1?'<img width="54" height="54" src="assets/badges/hoenn/stone.png" alt="Insígnia Pedra">':'')+(state.campaign.badges>=2?'<img width="54" height="54" src="assets/badges/hoenn/knuckle.png" alt="Insígnia Punho">':'')+(state.campaign.badges>=3?'<img width="54" height="54" src="assets/badges/hoenn/dynamo.png" alt="Insígnia Dínamo">':'')+(state.campaign.badges>=4?'<img width="54" height="54" src="assets/badges/hoenn/heat.png" alt="Insígnia Calor">':'')+(state.campaign.badges>=5?'<img width="54" height="54" src="assets/badges/hoenn/balance.png" alt="Insígnia Equilíbrio">':'')+(state.campaign.badges>=6?'<img width="54" height="54" src="assets/badges/hoenn/feather.png" alt="Insígnia Pena">':'')+(state.campaign.badges>=7?'<img width="54" height="54" src="assets/badges/hoenn/mind.png" alt="Insígnia Mente">':'')+(state.campaign.badges===8?'<img width="54" height="54" src="assets/badges/hoenn/rain.png" alt="Insígnia Chuva">':'');
  const recommend=expanded&&!state.battle&&!busy&&!hoennTerminal271(state)?'<button data-act="hoennRecommend265">Recomendar equipe e golpes para '+hoennStageLeader276(state)+'</button> '+(complete&&qualificationMet184()&&!state.settings.chain&&(!hoennTate299(state)||hoennWallace301(state))?'<button data-act="hoennPractice265">Treinar mais 10 duelos reais</button>':''):'';
  const running=state.battle?!j.paused:state.settings.chain,portrait=state.battle?.kind==='gym'?'<div class="row">'+([2,5,7].includes(state.battle.stage)?'':'<img src="assets/trainers/hoenn/'+(['roxanne','brawly',null,'flannery','norman'][state.battle.stage])+'.png" width="72" height="72" style="object-fit:contain" alt="'+HOENN_GYMS255[state.battle.stage].leader+'">')+'<b>Ginásio de '+(['Rustboro · Roxanne','Dewford · Brawly','Mauville · Wattson','Lavaridge · Flannery','Petalburg · Norman','Fortree · Winona','Mossdeep · Tate e Liza','Sootopolis · Wallace'][state.battle.stage])+'</b></div>':'';
  const tateScenes=()=>{const choices=[['researchReport','Um eco cruzado','As leituras de Monte Pira e do recife parecem responder umas às outras.','readings','Comparar as leituras','listening','Ouvir os responsáveis'],['tideReport','O homem entre as marés','Drax observa o mar e menciona Cerulean. Algo nas correntes parece trazer lembranças antigas.','memory','Escutar a lembrança','observe','Observar as marés'],['pairReport','Pensar em dupla','Tate e Liza explicam que dois companheiros precisam compartilhar decisões e proteger um ao outro.','coverage','Preparar cobertura mútua','strategy','Ouvir a estratégia']];return '<section class="card"><small>DUAS VOZES, UMA DECISÃO</small><h2>Investigações cruzadas</h2>'+HOENN_ROUTES299.map(id=>'<p>'+esc(hoennRoute255(id).title)+' · '+j.nodes.filter(n=>n.routeId===id&&n.done).length+'/32 etapas · '+(state.routeWins[id]||0)+' vitórias</p>').join('')+choices.map((c,i)=>'<h3>'+c[1]+'</h3><p>'+c[2]+'</p>'+(hoennTateReportValid299(state,i)?'<p>Relato registrado.</p>':hoennTateRoutesReady299(state)&&(!i||hoennTateReportValid299(state,i-1))?'<button data-act="hoennTateReport299" data-slot="'+c[0]+'" data-id="'+c[3]+'">'+c[4]+'</button> <button data-act="hoennTateReport299" data-slot="'+c[0]+'" data-id="'+c[5]+'">'+c[6]+'</button>':'<p>Conclua a etapa anterior.</p>')).join('')+'<p>Relatos sem prêmio, captura, mérito ou vantagem artificial.</p><p><b>Duelo duplo nativo: em validação. Insígnia Mente bloqueada nesta prévia.</b> '+(hoennTateGate299(state)?'Percurso, relatos e mérito concluídos.':'Conclua as travessias, relatos e qualificação.')+'</p><button disabled>Desafiar Tate e Liza · indisponível</button></section>';};
  const wallaceScenes=()=>{const choices=[['lakeReport','O lago que mudou','Wallace: Dois ciclos se encontram nesta bacia. Não há inimigo no próprio ritmo da natureza.','margins','Comparar as margens','fishers','Ouvir os pescadores'],['controlReport','O preço do controle','Nikolai tentou concentrar as forças naturais num núcleo. Nenhum guardião foi capturado; os dados precisam de cuidado.','isolate','Isolar a máquina','data','Proteger os dados para Pertile'],['tideReport','Marés do destino','Wallace: Não precisamos aprisionar um guardião para preservar o equilíbrio. A Liga é outro desafio.','choice','Registrar a escolha','partners','Agradecer aos companheiros']];return '<section class="card"><small>O CORAÇÃO DE SOOTOPOLIS</small><h2>O equilíbrio das marés</h2>'+HOENN_ROUTES301.map(id=>'<p>'+esc(hoennRoute255(id).title)+' · '+j.nodes.filter(n=>n.routeId===id&&n.done).length+'/32 etapas · '+(state.routeWins[id]||0)+' vitórias</p>').join('')+choices.map((c,i)=>'<h3>'+c[1]+'</h3><p>'+c[2]+'</p>'+(hoennWallaceReportValid301(state,i)?'<p>Relato registrado.</p>':hoennWallaceRoutesReady301(state)&&(!i||hoennWallaceReportValid301(state,i-1))?'<button data-act="hoennWallaceReport301" data-slot="'+c[0]+'" data-id="'+c[3]+'">'+c[4]+'</button> <button data-act="hoennWallaceReport301" data-slot="'+c[0]+'" data-id="'+c[5]+'">'+c[6]+'</button>':'<p>Conclua a etapa anterior.</p>')).join('')+'<p>Relatos sem prêmio, captura, mérito ou vantagem artificial.</p><p>A Liga permanece bloqueada nesta prévia.</p></section>';};
  const care=hoennWallace301(state)?wallaceScenes():hoennTate299(state)?tateScenes():hoennWinona296(state)?'<section class="card"><small>MENSAGENS SOBRE AS COPAS</small><h2>As asas do santuário</h2><p>Winona: O Instituto do Clima nos alertou para mudanças nas correntes. Observe os voadores sem perturbar seu ninho.</p>'+HOENN_ROUTES296.map(id=>'<p>'+esc(hoennRoute255(id).title)+' · '+j.nodes.filter(n=>n.routeId===id&&n.done).length+'/32 etapas · '+(state.routeWins[id]||0)+' vitórias registradas</p>').join('')+(hoennWinonaWeatherProof296(state)?'<p>Relato registrado: '+(state.hoenn260.chapter296.weatherReport.choice==='canopy'?'Preservar a passagem pelas copas.':'Resguardar o santuário dos voadores.')+'</p>':hoennWinonaMissionReady296(state)?'<p>Escolha um compromisso. Nenhuma recompensa é concedida.</p><button data-act="hoennWinonaWeather296" data-id="canopy">Preservar as copas</button> <button data-act="hoennWinonaWeather296" data-id="sanctuary">Cuidar do santuário</button>':'<p>Conclua as duas travessias para responder.</p>')+'</section>':hoennNorman293(state)?'<section class="card"><small>A PROMESSA DE VOLTAR</small><h2>Relato dos três habitats</h2><p>Norman: Não me importa se a sua equipe é a mais forte. O que aprendeu ao visitar lugares tão diferentes?</p>'+HOENN_ROUTES293.map(id=>'<p>'+esc(hoennRoute255(id).title)+' · '+j.nodes.filter(n=>n.routeId===id&&n.done).length+'/32 etapas · '+(state.routeWins[id]||0)+' vitórias registradas</p>').join('')+(hoennNormanCareProof293(state)?'<p>Relato registrado: '+(state.hoenn260.chapter293.careReport.choice==='habitat'?'Preservar o lar de quem escolhe viver livre.':'Respeitar a escolha de cada companheiro.')+'</p><p>Norman: É um bom começo. O nosso confronto dirá como transforma essa escolha em ação.</p>':hoennNormanMissionReady293(state)?'<p>Escolha a sua resposta. Nenhuma concede bônus ou recompensa.</p><button data-act="hoennNormanCare293" data-id="habitat">Preservar o habitat</button> <button data-act="hoennNormanCare293" data-id="partnership">Respeitar os companheiros</button>':'<p>Conclua as três travessias para responder.</p>')+'</section>':'';
  return title(r.title,hoennWallace301(state)?'DEV301 · Sootopolis privado':hoennTate299(state)?'DEV299 · travessias privadas':window.PokemonLacosNorman293===true?'DEV293 · fundação privada de Hoenn':'DEV290 · fundação privada de Hoenn')+'<section class="card">'+portrait+badge+'<b>'+j.progress+'/'+j.total+' etapas reais</b><p>'+esc(j.lastEvent)+'</p>'+merit+'<button class="primary" data-act="hoennStart260" '+(terminal||running||hoennTateGate299(state)?'disabled':'')+'>Iniciar percurso</button> <button data-act="hoennPause260" '+(!running?'disabled':'')+'>Pausar</button> '+next+' '+leagueNext+' '+recommend+'</section>'+care+arena();
 };
 const oldNav=navSummary;navSummary=function(...args){return active()?'<div class="card"><small>Hoenn · ensaio privado</small><b>'+esc(hoennRoute255(state.route).title)+'</b></div>':oldNav(...args)};
 const oldRight=rightPanel;rightPanel=function(...args){return active()?'<div class="card"><h3>Equipe de Hoenn</h3>'+state.team.map(p=>'<p>'+esc(DB[p.n].name)+' · Nv. '+p.lv+' · '+p.hp+'/'+maxhp(p)+' PV</p>').join('')+'<small>PC global preservado · '+state.box.length+' companheiros.</small></div>':oldRight(...args)};
 const oldScene=arenaScene20;arenaScene20=function(){if(!active())return oldScene();const r=hoennRoute255(state.route);if(hoennLeague303(state)&&state.battle?.kind==='league'){const leader=HOENN_LEAGUE255[state.battle.stage];return {key:'hoenn-league-'+leader.leader.toLowerCase(),path:leader.arenaCandidate,label:'Liga · '+leader.leader,routeId:r.id,indoor:true};}if(state.battle?.kind==='gym'){const stage=state.battle.stage,leader=['roxanne','brawly','wattson','flannery','norman','winona','tate-liza','wallace'][stage];return {key:'hoenn-'+leader,path:'assets/scenery/hoenn/'+leader+'.webp',label:'Ginásio de '+['Rustboro · Roxanne','Dewford · Brawly','Mauville · Wattson','Lavaridge · Flannery','Petalburg · Norman','Fortree · Winona','Mossdeep · Tate e Liza','Sootopolis · Wallace'][stage],routeId:r.id,indoor:true}}const indoor=r.biome==='cave',suffix=!indoor&&isNight()&&!['chimney-volcanic','ash-valley','climate-research','lilycove-reef','ever-grande-canyon'].includes(r.visualSet)?'-night':'';return {key:'hoenn-'+r.visualSet+suffix,path:'assets/scenery/hoenn/habitats/'+r.visualSet+suffix+'.webp',label:r.title,routeId:r.id,indoor}};
 const oldArena=arena;arena=function(...args){const h=oldArena(...args);return active()&&!h.includes(' illustrated64')?h.replace(/<div class="arena ([^"]*)"/,'<div class="arena $1 illustrated64" data-illustrated64="'+(isNight()?'night':'day')+'"'):h};
 const oldSettings=settings;settings=function(...args){return active()?title('Configurações · DEV276','Save isolado; não substitui nenhum save de Kanto ou Johto.')+'<section class="card"><h2>Progresso privado</h2><p>Treino offline e demais módulos estão desativados neste ensaio. Importe somente cópias de teste.</p><button data-act="export">Exportar save JSON</button> <button data-act="import">Importar save JSON</button> <button data-act="downloadBackup99">Baixar checkpoint</button> <button data-act="downloadReplaced99">Baixar cópia anterior</button><input id="importFile" type="file" accept=".json,application/json" hidden></section>':oldSettings(...args)};
 const oldNavigate=navigate77;navigate77=function(next){if(active()&&!['adventure','progression','settings','center'].includes(next)){notify('Sistema fora do escopo desta prévia privada.');return false;}return oldNavigate(next)};
 const oldAction=action;action=function(el){
  const a=el?.dataset?.act;
  if(a==='hoennArrive260')return api.arrive(Number(el.dataset.n));
  if(!active())return oldAction(el);
  if(a==='hoennExtend265')return extend265();
  if(a==='hoennBrawly271')return advanceBrawly271();
  if(a==='hoennWattson276')return advanceWattson276();
  if(a==='hoennFlannery283')return advanceFlannery283();
  if(a==='hoennNorman293')return advanceNorman293();
  if(a==='hoennNormanCare293'&&!hoennWinona296(state))return recordNormanCare293(el.dataset.id);
  if(a==='hoennWinona296')return advanceWinona296();
  if(a==='hoennWinonaWeather296'&&!hoennTate299(state))return recordWinonaWeather296(el.dataset.id);
  if(a==='hoennTate299')return advanceTate299();
  if(a==='hoennTateReport299'&&!hoennWallace301(state))return recordTateReport299(el.dataset.slot,el.dataset.id);
  if(a==='hoennWallace301')return advanceWallace301();
  if(a==='hoennLeague303')return window.PokemonLacosLeague303===true&&typeof hoennOpenLeague303==='function'&&hoennOpenLeague303();
  if(a==='hoennWallaceReport301')return recordWallaceReport301(el.dataset.slot,el.dataset.id);
  if(a==='hoennRecommend265')return prepareTeam265();
  if(a==='hoennPractice265'&&!hoennLeague303(state)&&(!hoennTate299(state)||hoennWallace301(state))&&hoennExtended265(state)&&!hoennTerminal271(state)&&state.journey.progress===state.journey.total&&qualificationMet184()&&!state.battle&&!busy&&!centerVisit&&!SAVE99.blocked){const c=hoennChapter271(state);if(c.extraPracticeRemaining>0)return false;c.extraPracticeRemaining=10;c.retryDecision=false;state.settings.chain=true;state.journey.paused=false;save();render();schedule();return true;}
  if(a==='hoennStart260'&&!hoennTateGate299(state)&&(state.journey.progress<state.journey.total||hoennExtended265(state)&&!hoennTerminal271(state))&&!busy){if(hoennExtended265(state))hoennChapter271(state).retryDecision=false;state.settings.chain=true;state.journey.paused=false;if(state.battle)state.battle.paused=false;save();render();schedule();return true;}
  if(a==='hoennPause260'){state.settings.chain=false;state.journey.paused=true;clearTimeout(timer);timer=null;save();render();return true;}
  // Narrow actions only. No shops, claims, raids, old-region travel, or minigames.
  if(['resumeBattle','toggleBattlePause','capture','useBall','save','export','exportSave','import','downloadBackup99','downloadReplaced99','speed','close','closeModal','goCenter','heal','centerBack','retryView77'].includes(a))return oldAction(el);
  notify('Ação não habilitada neste ensaio.');
 };
 const oldCampaign=campaignAction;campaignAction=function(a,el){if(!active())return oldCampaign(a,el);if(hoennLeague303(state)){if(a==='campaignLeague'&&Number(el?.dataset?.id)===state.campaign.league&&hoennLeagueGate303(state))return oldCampaign(a,el);return !!a?.startsWith('campaign');}if(hoennTate299(state)&&!hoennWallace301(state)&&a==='campaignGym')return false;if(a==='campaignGym'&&hoennExtended265(state)&&!hoennTerminal271(state)&&state.journey.progress===state.journey.total&&Number(el?.dataset?.id)===hoennCurrentStage271(state)&&qualificationMet184()&&hoennChapterTaskReady296(state))return oldCampaign(a,el);return !!a?.startsWith('campaign')};
 if(active()){state.settings.chain=false;state.journey.paused=true;clearTimeout(timer);timer=null;for(const p of [...state.team,...state.box])if(p.originRegion187==='hoenn')ensureMonMoves79(p);save();render();}
})();
