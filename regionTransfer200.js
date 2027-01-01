'use strict';
// DEV-only detached transfer rehearsal. No storage access, no game actions,
// no actual region activation. These helpers model the future atomic switch.
function regionAvailableParty200(s,target,chosen){
 if(!regionBy181(target)||!Array.isArray(s?.team)||!Array.isArray(s?.box)||!Array.isArray(chosen)||chosen.length<1||chosen.length>6||!chosen.every(uid)||new Set(chosen).size!==chosen.length)return null;
 const list=[...s.team,...s.box],map=new Map(list.map(p=>[p?.uid,p]));
 if(map.size!==list.length||list.some(p=>!uid(p?.uid)||!Number.isInteger(p.n)||p.n<1||p.n>1025||!Number.isInteger(p.lv)||p.lv<1||p.lv>100)||!s.team.some(p=>p.uid===s.active))return null;
 const reserved=new Set([s.training?.uid,...(s.nursery?.pairs||[]).flatMap(p=>p.parents||[]),...(s.patrol129?.jobs||[]).flatMap(p=>patrolUIDs157(p))].filter(uid));
 if(chosen.some(id=>!map.has(id)||reserved.has(id)||(map.get(id).originRegion187||'kanto')!==target)||list.length-chosen.length>1000)return null;
 return map;
}
function partitionRegional200(s,target,selected,starter=null){
 if(!Array.isArray(s?.team)||s.team.length<1||s.team.length>6||!Array.isArray(s?.box)||s.box.length>1000||!regionBy181(target)||!s.team.some(p=>p.uid===s.active))return null;
 const old=[...s.team,...s.box],map=new Map(old.map(p=>[p?.uid,p]));
 if(old.length!==map.size||old.some(p=>!uid(p?.uid)||!Number.isInteger(p.n)||p.n<1||p.n>1025||!Number.isInteger(p.lv)||p.lv<1||p.lv>100))return null;
 if(starter){
  if(target!=='johto'||!Array.isArray(selected)||selected.length!==0||old.length>1000||![152,155,158].includes(starter.n)||starter.lv!==5||!uid(starter.uid)||map.has(starter.uid)||starter.originRegion187!==target||starter.shiny!==false||!Number.isFinite(starter.hp)||starter.hp<=0)return null;
  return {team:[copy(starter)],box:old.map(copy),active:starter.uid};
 }
 if(!regionAvailableParty200(s,target,selected))return null;
 const set=new Set(selected);
 return {team:selected.map(id=>copy(map.get(id))),box:old.filter(p=>!set.has(p.uid)).map(copy),active:selected.includes(s.active)?s.active:selected[0]};
}
// A fully detached draft. It is purposely not a valid released game save.
// Capture the exact source fingerprint, revalidate at materialization,
// and preserve everything except region/party/route/journey fields prepared.
function kantoDeparturePreview200(s){
 if(!valid(s)||regionId188(s)!=='kanto'||!kantoStoryGate181(s)||s.battle||s.story97?.absent||s.story97?.returnPending||s.recovery90||s.captureRules16?.awaitingStock||s.field192?.job||s.idle177?.queued)return null;
 const all=[...s.team,...s.box];if(all.length>1000)return null;
 const cat=regionCatalog188(s),johto=johtoCatalog194(),archive={version:1,region:'kanto',owner:owner196(s),savedAt:Date.now(),campaign:copy(s.campaign),route:s.route,routeWins:Object.fromEntries(cat.routes.map(x=>[x.id,s.routeWins?.[x.id]||0])),journey:copy(s.journey),party:s.team.map(p=>p.uid),leader:s.active,story:{returned:true,finalWon:true,epilogueRead:true,escrow:false,initialUid:s.story97.starterUid}};
 if(!validateRecord196(archive,s))return null;
 return {kind:'DEV_NONCOMMITTABLE',from:'kanto',to:'johto',archive,pcAfter:all.length,starterIds:[152,155,158],initialRoute:johto.initialRoute,source:JSON.stringify(s),campaign:{badges:0,league:0},routeWins:Object.fromEntries(johto.routes.map(r=>[r.id,0]))};
}
function materializeKantoDeparture200(s,plan,starter){
 // Neither this function nor its callers can commit a regional save.
 if(plan?.kind!=='DEV_NONCOMMITTABLE'||plan?.source!==JSON.stringify(s))return null;
 const fresh=kantoDeparturePreview200(s);if(!fresh||fresh.source!==plan.source||!plan.starterIds?.includes(starter?.n)||JSON.stringify(fresh.archive)!==JSON.stringify({...plan.archive,savedAt:fresh.archive.savedAt}))return null;
 const part=partitionRegional200(s,'johto',[],starter);if(!part)return null;
 const draft=copy(s);
 draft.activeRegion188='johto';draft.campaign=copy(fresh.campaign);draft.route=fresh.initialRoute;draft.routeWins=copy(fresh.routeWins);draft.journey=null;
 draft.team=part.team;draft.box=part.box;draft.active=part.active;draft.settings.chain=false;
 draft.regionRecords196={version:1,records:{kanto:copy(fresh.archive)}};
 draft.caught=[...new Set([...s.caught,starter.n])];draft.seen=[...new Set([...s.seen,starter.n])];
 // Old receipts and state untouched; an activation adapter must explicitly
 // scope or settle them later. No current release permits this draft.
 return draft;
}
(function(){
 const prior=progression;
 progression=function(...a){
  const h=prior(...a);if(window.PokemonLacosDev184Enabled!==true||!window.PokemonLacosRegion196.eligible?.())return h;
  const p=kantoDeparturePreview200(state);if(!p)return h;
  const names=p.starterIds.map(n=>johtoRow199(n).name);
  return '<div class="card"><span class="eyebrow">JOHTO · PRÉVIA DE DESENVOLVIMENTO</span><h2>Uma nova região, os mesmos laços</h2><p>Na mudança, os '+p.pcAfter+' Pokémon existentes permanecem na coleção, sem perda de nível, IV ou vínculo. Inicial local Nv. 5: '+names.join(', ')+'.</p><button disabled>Johto ainda não liberada</button></div>'+h;
 };
 window.PokemonLacosRegion200=Object.freeze({
  preview:()=>{if(window.PokemonLacosDev184Enabled!==true||!window.PokemonLacosRegion196.eligible?.())return null;const p=kantoDeparturePreview200(state);return p?{kind:p.kind,from:p.from,to:p.to,pcAfter:p.pcAfter,starterIds:p.starterIds.slice(),initialRoute:p.initialRoute}:null;}
 });
})();
