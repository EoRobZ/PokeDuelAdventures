'use strict';
// Optional, read-only preparation advice. Keep the same preview and apply action.
// A small coverage improvement alone must not replace a dramatically stronger Pokémon.
(function(){
 const prior=recommend39;
 function plan174(){
  const pool=allMons().filter(eligible39);if(!pool.length)return [];
  const d=stageDescriptor13(),target=d.type==='gym'?GYMS[d.index]:d.type==='league'?LEAGUE[d.index]:null;
  const foes=target?.team?.map(([n])=>({n})).filter(x=>DB[x.n])||[];
  const teamIds=new Set(state.team.map(p=>p.uid));
  // Individual equipped moves are important; two specimens of one species may differ.
  const candidates=pool.map(p=>{
   const cp=Math.max(1,Number(cp13(p))||1),moves=getMoves(p).filter(m=>m.category!=='status'&&m.t&&m.power>0);
   const counter=foes.map(e=>Math.max(0,...moves.map(m=>mult(m.t,e)>=2?1:0)));
   const quality=foes.map(e=>Math.max(0,...moves.map(m=>Math.min(4,mult(m.t,e))*(Math.min(1.6,m.power)/1.6)*(m.accuracy??1)*(DB[p.n].code.includes(m.t)?1.5:1))));
   const avg=quality.length?quality.reduce((a,b)=>a+b,0)/quality.length:0;
   return {p,cp,counter,avg,healthy:Math.max(0,Math.min(1,(Number(p.hp)||0)/Math.max(1,maxhp(p))))};
  });
  const peak=Math.max(...candidates.map(c=>c.cp)),covered=new Set(),species=new Set(),chosen=[];
  while(candidates.length&&chosen.length<6){
   const strongest=Math.max(...candidates.map(c=>c.cp));
   // Compare against the best remaining slot, allowing tactical flexibility up to 20% CP.
   // This is a suggestion, not a rule: the player can still choose any legal team.
   let best=null,score=-Infinity;
   for(const c of candidates){
    if(c.cp<strongest*.8)continue;
    const newCounters=c.counter.reduce((s,v,i)=>s+(v&&!covered.has(i)?1:0),0);
    const value=100*c.cp/peak+8*c.avg+3*newCounters+2*c.healthy+(species.has(c.p.n)?0:2)+(teamIds.has(c.p.uid)?1:0);
    if(value>score){best=c;score=value;}
   }
   if(!best)break;
   chosen.push(best.p.uid);species.add(best.p.n);best.counter.forEach((v,i)=>{if(v)covered.add(i);});candidates.splice(candidates.indexOf(best),1);
  }
  return chosen.length===Math.min(6,pool.length)?chosen:prior();
 }
 recommend39=function(){return plan174();};
 const priorPanel=tacticsPanel39;tacticsPanel39=function(){return priorPanel().replace('<h3>Sugestão para o próximo desafio</h3>','<h3>Sugestão para o próximo desafio</h3><small class="muted">Considera força, golpes equipados e cobertura contra o adversário. Confira a formação antes de aplicar.</small>');};
})();
