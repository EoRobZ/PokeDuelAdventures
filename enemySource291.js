'use strict';
// DEV ONLY — v3 immutable source provenance, not cryptographic anti-tamper.
// Only new marked Johto encounters; existing no-marker saves remain native.
(function(){
 const key=(r)=>r?.id;
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const quests=s=>JOHTO_COMPANION223.filter(a=>s.companion136?.claimed?.[a.id]?.n===a.n).map(a=>a.id).sort();
 const nativeCtx=(s,hour)=>({rehearsal:true,region:'johto',badges:s.campaign.badges,league:s.campaign.league,hour,initialId:s.sandbox221?.initialId,completedQuests:quests(s)});
 const contextProof=(s,hour,weather)=>({hour,weather,badges:s.campaign.badges,league:s.campaign.league,initialId:s.sandbox221?.initialId,completedQuests:quests(s)});
 const ctx=(p)=>({rehearsal:true,region:'johto',badges:p.badges,league:p.league,hour:p.hour,initialId:p.initialId,completedQuests:p.completedQuests});
 function plausibleContext(p,s){
  if(!p||!Number.isInteger(p.hour)||p.hour<0||p.hour>23||!['Sol','Nublado','Chuva'].includes(p.weather)||
     p.badges!==s.campaign.badges||p.league!==s.campaign.league||p.initialId!==s.sandbox221?.initialId||
     !Array.isArray(p.completedQuests)||new Set(p.completedQuests).size!==p.completedQuests.length||
     !same([...p.completedQuests].sort(),p.completedQuests)||p.completedQuests.some(q=>!quests(s).includes(q)))return false;
  return johtoContext206(ctx(p));
 }
 const sourcePool=(r,p,s,request='wild')=>johtoHabitat214(r.id,ctx(p),p.weather,request,s);
 const nonSpecial=n=>!LEGENDARY_IDS_13.has(n)&&![138,139,140,141,142,149].includes(n);
 function levelRange(q,b,s,r){
  if(q.source==='field'){const cap=levelCap105(s);return r.level.map(v=>Math.min(cap,v));}
  if(q.source==='journey')return b.journeyEvent==='boss'?[Math.min(100,r.level[1]+2),Math.min(100,r.level[1]+2)]:r.level.slice();
  if(q.source==='practice'){
   // Pure Johto equivalent of native journeyRange105: beginner107's Kanto
   // route IDs do not match Johto. Chapter-range phase uses the saved stage.
   const d=stageDescriptor13(s),j=s.journey;
   let range=r.level.slice();
   if(d.type==='gym'&&d.index>=1&&j.pacing106===1&&j.stageKey===d.key){
    const phase=j.progress/Math.max(1,j.total);
    range=phase<1/3?[Math.max(1,range[0]-3),Math.max(1,range[0]+1)]:phase<2/3?[range[0],Math.max(range[0],range[1]-2)]:[range[0]+2,range[1]];
   }
   return range.map(v=>Math.max(1,v-2));
  }
  return null;
 }
 function create(b,q,s,practice){
  if(q.source==='campaign')return null;
  const r=regionCatalog188(s)?.routes?.find(x=>x.id===q.route);if(!r)return undefined;
  let raw,draw,event=null,known=[];
  if(q.source==='field'){raw=b.johtoField233;draw=raw.method;}
  else if(q.source==='journey'){raw=b.johtoSource221;draw=raw.drawMethod;event=b.journeyEvent;}
  else if(q.source==='practice'){raw=practice;draw='wild';known=practice?.known||[];}
  if(!raw||!Number.isInteger(raw.hour)||typeof raw.weather!=='string'||!['wild','rare'].includes(draw))return undefined;
  const p={version:1,...contextProof(s,raw.hour,raw.weather),draw,event,range:levelRange(q,b,s,r),known:[...known]};
  if(q.source==='practice'&&!same(p.range,practice.range))return undefined;
  return p;
 }
 function validate(b,q,s){
  if(q.source==='campaign')return q.sourceProof===null;
  const p=q.sourceProof,r=regionCatalog188(s)?.routes?.find(x=>x.id===q.route);
  if(!r||!p||p.version!==1||!plausibleContext(p,s)||!same(p.range,levelRange(q,b,s,r))||!Array.isArray(p.known)||new Set(p.known).size!==p.known.length||
     b.enemy.lv<p.range[0]||b.enemy.lv>p.range[1])return false;
  if(q.source==='field'){
   const f=b.johtoField233,pool=sourcePool(r,p,s,f?.method);
   return !!f&&p.draw===f.method&&p.event===null&&!p.known.length&&p.hour===f.hour&&p.weather===f.weather&&
      !!pool&&pool.method===p.draw&&pool.species.includes(b.enemy.n);
  }
  if(q.source==='journey'){
   const origin=b.johtoSource221,node=s.journey?.nodes?.[q.index],event=node?.event;
   if(!origin||!node||node.type!=='battle'||node.index!==q.index||node.routeId!==q.route||p.event!==event||b.journeyEvent!==event||
      !['wild','rare','trainer','boss'].includes(event)||p.hour!==origin.hour||p.weather!==origin.weather||p.draw!==origin.drawMethod||p.known.length)return false;
   const isWild=event==='wild'||event==='rare',pool=sourcePool(r,p,s,event==='rare'?'rare':'wild');
   return !!pool&&pool.method===p.draw&&pool.species.includes(b.enemy.n)&&b.journeyTrainer===!isWild&&q.method===(isWild?p.draw:'trainer');
  }
  if(q.source==='practice'){
   const d=stageDescriptor13(s),wins=s.mastery184?.practices?.[s.journey.stageKey]?.wins||0,
      expectedRoute=d.routes[wins%d.routes.length]||regionCatalog188(s)?.routes?.[0]?.id;
   if(q.route!==expectedRoute||p.event!==null||p.draw!=='wild'||!b.journeyTrainer)return false;
   const actual=sourcePool(r,p,s,'wild')?.species?.filter(nonSpecial)||[];
   // A caught list can grow during a long saved encounter (e.g. collection
   // changes). Persist the genuine at-spawn known subset, verify it remains
   // a subset of the lawful habitat and present caught records. Never
   // re-rank the current opponent after a reload.
   if(p.known.some(n=>!actual.includes(n)||!s.caught.includes(n)))return false;
   const allowed=p.known.length?p.known:actual.length?actual:[16];
   return allowed.includes(b.enemy.n);
  }
  return false;
 }
 window.PokemonLacosEnemySource291=Object.freeze({create,validate,nativeCtx});
})();
