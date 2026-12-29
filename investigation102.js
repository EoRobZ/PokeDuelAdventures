'use strict';
// Stable detour arena and deferred entry. Keep the campaign checkpoint separate from the active hunt.
function investigationNight102(s=state){const h=new Date(Date.now()+(Number(s.clockOffset)||0)).getHours();return h<6||h>=19;}
function investigationScene102(x,s=state){
 const key=worldKey42({routeId:x.route,index:0},x.route),entry=WORLD_ART42[key]||WORLD_ART42.forest;
 if(typeof x.artNight102!=='boolean')x.artNight102=investigationNight102(s);
 return {key:'investigation-'+x.route,path:scenePath64('assets/scenery/'+entry[0],!entry[2]&&x.artNight102),label:routeTitle85(x.route),routeId:x.route,indoor:entry[2]};
}
function normalizeHunt102(s=state){
 const x=s.investigation91;if(!x||x.phase!=='active'||!ROUTES.some(r=>r.id===x.route))return s;
 const b=s.battle;
 // An old save that captured a transition while a campaign encounter still existed must finish
 // that encounter first; never reinterpret it as a hunt or discard the Pokémon in battle.
 if(b&&b.investigation91?.period!==x.period){
  x.phase='queued';
  const node=b.journeyNode?s.journey?.nodes?.[b.journeyIndex]:null;
  const back=node?.routeId||x.returnRoute;
  if(ROUTES.some(r=>r.id===back))s.route=back;
  return s;
 }
 s.route=x.route;investigationScene102(x,s);return s;
}
const huntNorm102=normalize;normalize=function(s){return normalizeHunt102(huntNorm102(s));};
normalizeHunt102(state);
const huntStart102=startInvestigation91;
startInvestigation91=function(x){const was=x?.phase;if(was==='queued'&&x&&routeBy91(x.route))x.artNight102=investigationNight102();return huntStart102(x);};
const huntScene102=arenaScene20;
arenaScene20=function(){const x=investigation91();return x?.phase==='active'?investigationScene102(x):huntScene102();};
const huntImage102=noticeImage91;
noticeImage91=function(id){const x=investigation91();return x?.phase==='active'&&x.route===id?investigationScene102(x).path:huntImage102(id);};
let finishingHunt102=0;
const huntEnd102=endBattle;
endBattle=function(...args){finishingHunt102++;try{return huntEnd102(...args);}finally{finishingHunt102--;}};
const huntSchedule102=schedule;
schedule=function(){
 const x=investigation91();
 if(x?.phase==='active')state.route=x.route;
 if(finishingHunt102&&x?.phase==='queued'&&!state.battle&&!busy&&!recoveryActive90()&&!captureFx15&&!editing91()){
  // Existing campaign wrappers may still advance a stage or restore a checkpoint after endBattle.
  // Defer leaving for the report until those wrappers have all finished.
  clearTimeout(timer);timer=null;const token=++scheduleToken14;
  timer=setTimeout(()=>{timer=null;if(token===scheduleToken14)schedule();},Math.max(100,Math.round(250/state.speed)));
  return;
 }
 return huntSchedule102();
};
const huntArena102=arena;
arena=function(...args){const h=huntArena102(...args),x=investigation91();if(x?.phase!=='active')return h;
 return h.replace(/(<span class="arena-title">)[^<]*/,'$1Busca Shiny · '+esc(DB[x.n].name));
};
const huntAdventure102=adventure;
adventure=function(){
 const h=huntAdventure102(),x=investigation91();if(x?.phase!=='active')return h;
 let out=h.replace('<small>DESAFIO FINAL</small>','<small>CAMPANHA GUARDADA</small>').replace('<small>ETAPA ATUAL</small>','<small>ETAPA PRESERVADA</small>');
 if(!state.battle)out=out.replace(/(<div class="auto-status-copy"><b>)[^<]*(<\/b><small>)[^<]*/,'$1Procurando próximo encontro$2A investigação continua nesta mesma região; o percurso principal está guardado.');
 return out;
};
window.PokemonLacosHunt102={scene:()=>investigation91()?.phase==='active'?investigationScene102(investigation91()):null};
