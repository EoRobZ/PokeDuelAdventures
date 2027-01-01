'use strict';
// Circuito do Campeão. Apenas a jornada principal após a Liga.
const CIRCUIT126=['hidden','forest','marsh','granite','celeste','volcano','grove','port','temple','lake','earth','victory','petals','cave'];
const LEVEL126=[95,98];
const postChampion126=s=>regionId188(s)==='kanto'&&s?.campaign?.badges===8&&s?.campaign?.league===5;
function postHistory126(s=state){
 const h=s.postgame126&&typeof s.postgame126==='object'?s.postgame126:{};
 const ids=v=>Array.isArray(v)?v.filter(n=>Number.isInteger(n)&&DB[n]&&!LEGENDARY_IDS_13.has(n)&&n!==149).slice(-24):[];
 // One appearance per habitat is enough to alternate its two established
 // portraits. Sanitize old saves without touching the species history.
 const appearances={};
 for(const id of CIRCUIT126){const art=h.appearances?.[id];if(TRAINERS86[id]?.some(x=>x[1]===art))appearances[id]=art;}
 return s.postgame126={wild:ids(h.wild).slice(-6),trainers:ids(h.trainers),appearances};
}
const stageBase126=stageDescriptor13;
stageDescriptor13=function(s=state){
 const d=stageBase126(s);
 return d.type==='postgame'&&d.region==='kanto'?{...d,routes:CIRCUIT126.filter(id=>ROUTES.some(r=>r.id===id)),goals:CIRCUIT126.map(()=>0),label:'Circuito do Campeão'}:d;
};
const buildCircuitBase126=buildJourneyNodes13;
buildJourneyNodes13=function(d){return buildCircuitBase126(d.type==='postgame'&&d.region==='kanto'?{...d,routes:['hidden'],goals:[5]}:d);};
function circuitRoutes126(s){
 const start=(Math.max(0,Math.floor(Number(s.polish30?.postRuns)||0))*6)%CIRCUIT126.length;
 return Array.from({length:6},(_,i)=>CIRCUIT126[(start+i)%CIRCUIT126.length]);
}
function circuitAssign126(j,s,from=0){
 const routes=circuitRoutes126(s);
 for(let i=from;i<j.nodes.length;i++){
  const k=Math.min(5,Math.floor((i-from)*6/Math.max(1,j.nodes.length-from)));
  j.nodes[i].routeId=routes[k];
 }
 j.circuit126=1;return j;
}
const freshCircuitBase126=freshJourney13;
freshJourney13=function(s=state){
 const j=freshCircuitBase126(s);
 if(!postChampion126(s))return j;
 // 48 continuous nodes, six habitats, five combats per habitat (including
 // one trainer; alternating rare encounters and a second trainer).
 const nodes=[], events=['wild','trainer','wild','rest','wild','supply','wild','coins'];
 const cycle=Math.max(0,Math.floor(Number(s.polish30?.postRuns)||0));
 for(let k=0;k<6;k++){
  const pattern=events.slice();
  pattern[6]=(k+cycle)%3===0?'rare':(k+cycle)%3===1?'trainer':'wild';
  pattern[7]=['coins','cache','mystery','treasure'][(k+cycle)%4];
  if(k===4)pattern[4]='boss';
  for(const event of pattern)nodes.push({index:nodes.length,type:['wild','trainer','rare','boss'].includes(event)?'battle':'event',event,routeId:'hidden',done:false});
 }
 j.nodes=nodes;j.total=nodes.length;j.depth27=true;j.balance105=1;
 j.lastEvent='Circuito do Campeão · seis habitats, adversários variados e apoio durante a travessia.';
 return circuitAssign126(j,s);
};
const ensureCircuitBase126=ensureJourney13;
ensureJourney13=function(s=state){
 const j=ensureCircuitBase126(s);
 if(postChampion126(s)&&j.stageKey==='postgame:0'&&j.circuit126!==1){
  // Preserve completed nodes and the active encounter including its roster.
  const from=Math.min(j.total,j.progress+(s.battle?.journeyNode?1:0));
  circuitAssign126(j,s,from);
 }
 return j;
};
const normCircuitBase126=normalize;
normalize=function(s){
 const out=normCircuitBase126(s),h=postHistory126(out),b=out?.battle;
 // Migration can recover the appearance of the active main-circuit trainer;
 // never rewrite that opponent, its roster or the journey's completed nodes.
 if(postChampion126(out)&&out.journey?.stageKey==='postgame:0'&&b?.journeyNode&&b.routeTrainer86){
  const id=out.journey.nodes?.[b.journeyIndex]?.routeId,art=b.routeTrainer86.art;
  if(TRAINERS86[id]?.some(x=>x[1]===art))h.appearances[id]=art;
 }
 return out;
};
postHistory126(state);
if(postChampion126(state))ensureJourney13(state);
const routeNodeBase126=routeForNode13;
routeForNode13=function(node){
 const r=routeNodeBase126(node);
 if(!postChampion126(state))return r;
 return {...r,level:LEVEL126.slice(),circuit126:true};
};
const rangeBase126=journeyRange105;
journeyRange105=function(r,d){return d?.type==='postgame'&&d.region==='kanto'?LEVEL126.slice():rangeBase126(r,d);};
function safePool126(pool){return [...new Set(pool)].filter(n=>DB[n]&&!LEGENDARY_IDS_13.has(n)&&n!==149);}
function avoid126(pool,history,used=[],minimum=1){
 const clean=safePool126(pool).filter(n=>!used.includes(n));
 if(!clean.length)return [];
 const recent=history.slice();
 while(recent.length&&clean.filter(n=>!recent.includes(n)).length<minimum)recent.shift();
 return clean.filter(n=>!recent.includes(n));
}
const wildPoolBase126=normalPool85;
normalPool85=function(r){
 const p=wildPoolBase126(r);if(!r?.circuit126)return p;
 const local=safePool126([...r.day,...r.night,...r.rain]);
 const recent=postHistory126().wild, wild=safePool126(p).filter(n=>!recent.includes(n));
 if(wild.length)return wild;
 return avoid126(local,recent);
};
const rarePoolBase126=rarePool85;
rarePool85=function(r){
 const p=rarePoolBase126(r);return r?.circuit126?avoid126(p,postHistory126().wild):p;
};
const trainerMetaBase126=routeTrainerMeta86;
routeTrainerMeta86=function(node,r,d){
 const m=trainerMetaBase126(node,r,d);
 if(d?.type!=='postgame'||d.region!=='kanto')return m;
 const h=postHistory126(),history=h.trainers,used=[];
 // Retain the original base roll (and RNG consumption) and switch only
 // an already-seen portrait to the other existing local trainer class.
 // This also works when two trainers occupy the same eight-node habitat.
 const appearances=TRAINERS86[r.id]||[],last=h.appearances[r.id];
 if(appearances.length>1&&m.art===last){
  const next=appearances.find(x=>x[1]!==last);
  if(next){m.name=next[0];m.art=next[1];}
 }
 // A local trainer draws from the entire habitat, including evolved forms.
 // No repeats within a roster. Prefer species absent from the last four teams.
 const local=safePool126([...r.day,...r.night,...r.rain]);
 const broader=safePool126(ROUTES.filter(x=>x.biome===r.biome).flatMap(x=>[...x.day,...x.night,...x.rain]));
 const source=safePool126([...local,...broader]);
 m.team=m.team.map(([,level])=>{
  const lv=Math.max(95,Math.min(99,level));
  const evolve=pool=>safePool126(pool.flatMap(n=>[n,evolveTrainer86(n,lv,m.rank)]));
  const all=evolve(source),native=evolve(local);
  let candidates=native.filter(n=>!used.includes(n)&&!history.includes(n));
  if(!candidates.length)candidates=all.filter(n=>!used.includes(n)&&!history.includes(n));
  if(!candidates.length)candidates=avoid126(all,history,used);
  // All ordinary habitats have enough legal candidates for a six-mon team.
  if(!candidates.length)candidates=avoid126(safePool126(ROUTES.flatMap(x=>[...x.day,...x.night,...x.rain])),history,used);
  const n=choice(candidates);used.push(n);return [n,lv];
 });
 return m;
};
const spawnCircuitBase126=addBattleNode13;
addBattleNode13=function(node){
 const post=postChampion126(state)&&!state.battle&&node?.type==='battle';
 const result=spawnCircuitBase126(node),b=state.battle;
 if(post&&b?.journeyNode&&b.journeyIndex===state.journey.progress){
  const h=postHistory126();
  if(b.routeTrainer86){
   h.trainers=[...h.trainers,...b.routeTrainer86.team.map(x=>x[0])].slice(-24);
   const id=node.routeId,art=b.routeTrainer86.art;
   if(TRAINERS86[id]?.some(x=>x[1]===art))h.appearances[id]=art;
  }
  else if(!b.events85&&!b.journeyTrainer)h.wild=[...h.wild,b.enemy.n].slice(-6);
  save();
 }
 return result;
};
const adventureBase126=adventure;
adventure=function(...args){
 const h=adventureBase126(...args);
 if(!postChampion126(state)||investigation91()||expSelected106()||towerRun100()||rematchRun103()||state.battle?.raid124||state.battle?.storyFinal97)return h;
 const j=ensureJourney13(),next=j.nodes[j.progress],name=next?routeTitle85(next.routeId):'Nova travessia';
 return h+'<section class="card adventure-circuit155"><div class="cardhead"><h2>Circuito do Campeão</h2><span class="pill">Nv. 95–100</span></div><p class="muted small">Próxima região: '+esc(name)+'. Novos habitats e equipes a cada travessia. Investigações lendárias continuam válidas em todos os encontros selvagens e raros do circuito.</p></section>';
};
window.PokemonLacosCircuit126={routes:circuitRoutes126,history:postHistory126};
