'use strict';
// Private structural gate: loaded before game.js so malformed imports/boot
// snapshots are rejected before original load/normalize overwrites bytes.
(function(){
 const uid=x=>typeof x==='string'&&/^[a-z0-9]{1,100}$/.test(x),id=x=>typeof x==='string'&&/^[a-z0-9-]{1,64}$/.test(x);
 function valid(s){
  const b=s?.battle,q=b?.enemyLoadout284;
  if(!q)return b?.enemyLoadout284===undefined&&![...(Array.isArray(s?.team)?s.team:[]),...(Array.isArray(s?.box)?s.box:[])].some(p=>p?.enemyLoadout284!==undefined);
  if(s?.activeRegion188!=='johto'||b.region188!=='johto'||b.raid124Token||q.version!==3||!Array.isArray(q.records)||q.records.length<1||q.records.length>6||
     !['field','journey','practice','campaign'].includes(q.source)||q.route!==s.route||typeof q.reservePending!=='boolean'||
     !Array.isArray(s.team)||!Array.isArray(s.box)||!b.enemy||[...s.team,...s.box].some(p=>p.enemyLoadout284!==undefined))return false;
  const policy=window.PokemonLacosEnemyPolicy284,ctx=q.source==='field'||q.source==='journey'&&q.method!=='trainer'?'wild':'trainer';
  if(policy?.version!==2)return false;
  const own=new Set([...s.team,...s.box].map(p=>p.uid)),seen=new Set(),slots=new Set();
  const actual=[b.enemy,...(Array.isArray(b.aiRoster75?.reserve)?b.aiRoster75.reserve.filter(Boolean):[])];
  if(q.source==='campaign'){if(q.sourceProof!==null)return false;}
  else {
   const x=q.sourceProof;
   if(!x||x.version!==1||!Number.isInteger(x.hour)||x.hour<0||x.hour>23||!['Sol','Nublado','Chuva'].includes(x.weather)||
      !Array.isArray(x.range)||x.range.length!==2||x.range.some(n=>!Number.isInteger(n)||n<1||n>100)||x.range[0]>x.range[1]||b.enemy.lv<x.range[0]||b.enemy.lv>x.range[1]||
      !['wild','rare'].includes(x.draw)||!Array.isArray(x.completedQuests)||!Array.isArray(x.known))return false;
  }
  const current=q.records.find(r=>r.uid===b.enemy.uid);
  if(!current)return false;
  if(q.protectedPause!==undefined){
   const pause=q.protectedPause;
   if(!pause||!uid(pause.allyUid)||!own.has(pause.allyUid)||pause.enemyUid!==b.enemy.uid||!Number.isInteger(pause.turn)||pause.turn!==b.turn||typeof pause.chain!=='boolean'||typeof pause.journeyPaused!=='boolean'||q.kind!=='wild'||q.method==='trainer'||q.source==='practice'||b.guard125?.rounds?.find(x=>x[0]===b.enemy.uid)?.[1]!==80)return false;
  }
  for(const r of q.records){
   if(!uid(r.uid)||own.has(r.uid)||seen.has(r.uid)||!Number.isInteger(r.n)||!DB[r.n]||r.n<1||r.n>251||!Number.isInteger(r.lv)||r.lv<1||r.lv>100||
      !['legal','hold','legacy'].includes(r.mode)||r.mode==='legal'&&(r.n<152||r.n===202||r.n===235)||(r.mode==='legal'?(!Array.isArray(r.slots)||r.slots.length>4||r.slots.some(x=>!id(x)||x==='emergency-bite'||x==='struggle')||new Set(r.slots).size!==r.slots.length):r.slots!==null))return false;
   const expected=r.n>=152?policy.legal[r.n]?.[ctx]?.filter(e=>e[0]<=r.lv).at(-1):[1,'legacy',policy.legacy[r.n]];
   if(!expected||r.mode!==expected[1]||JSON.stringify(r.slots)!==JSON.stringify(r.mode==='legal'?expected[2]:null))return false;
   if(q.source==='campaign'){
    if(!Number.isInteger(r.slot)||r.slot<0||r.slot>5||slots.has(r.slot))return false;
    slots.add(r.slot);
   }else if(r.slot!==null||q.records.length!==1||q.reservePending)return false;
   seen.add(r.uid);
  }
  if(actual.some(p=>!q.records.some(r=>r.uid===p.uid&&r.n===p.n&&r.lv===p.lv)))return false;
  if(q.source==='campaign'){
   if(!['gym','league'].includes(b.kind)||q.stage!==b.stage||q.kind!==b.kind||current.slot!==b.index)return false;
   if(q.reservePending){if(b.aiRoster75||b.turn!==0||q.records.length!==1)return false;}
   else{
    const g=campaignBattle(b,s),r=b.aiRoster75;
    if(!g||!r||!Array.isArray(r.reserve)||r.reserve.length!==g.team.length||!Array.isArray(r.defeated)||q.records.length!==g.team.length)return false;
    if(q.records.some(e=>g.team[e.slot]?.[0]!==e.n||g.team[e.slot]?.[1]!==e.lv||!(e.uid===b.enemy.uid||r.reserve[e.slot]?.uid===e.uid||r.defeated.includes(e.slot))))return false;
    if(r.reserve.some((p,i)=>p&&(!q.records.some(e=>e.uid===p.uid&&e.slot===i))))return false;
   }
  }else{
   if(b.kind!=='wild'||q.kind!==b.kind)return false;
   if(q.source==='field'&&(!b.johtoField233||q.token!==b.johtoField233.token||q.method!==b.johtoField233.method||b.journeyNode||b.journeyTrainer))return false;
   if(q.source==='journey'&&(!b.journeyNode||q.index!==b.journeyIndex||q.method!==b.johtoSource221?.method||q.route!==b.johtoSource221?.route||q.stage!==s.journey?.stageKey||s.journey?.nodes?.[q.index]?.routeId!==q.route))return false;
   if(q.source==='practice'&&(!b.prep184||q.stage!==b.prep184.stage||q.route!==b.prep184.route||!b.journeyTrainer||b.journeyNode))return false;
  }
  return true;
 }
 window.PokemonLacosEnemySchema284={valid};
})();
