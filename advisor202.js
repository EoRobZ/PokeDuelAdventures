'use strict';
// DEV-only recommendation: actual damage model, no game RNG, no mutation in
// preview. Only the existing explicit Apply recommendation action moves UIDs.
(function(){
 const prior=recommend39;let cache=null;
 function target202(){
  const d=stageDescriptor13();
  if(d.type==='gym'||d.type==='league'){
   const cat=regionCatalog188(state),g=(d.type==='gym'?cat.gyms:cat.league)[d.index];
   return g?.team?.length?{id:d.key,name:g.leader,kind:d.type,index:d.index,team:g.team}:null;
  }
  const x=state.story97;
  if(state.campaign.badges===8&&state.campaign.league===5&&x?.returned&&!x.finalWon&&Array.isArray(FINAL_ROSTER99))return {id:'final',name:'O último chamado',kind:'final',index:0,team:FINAL_ROSTER99};
  return null;
 }
 function enemy202(n,lv,t,i){
  const high=t.kind==='final'?21:Math.min(31,12+t.index*2+(t.kind==='league'?8:0));
  const p={uid:'advisor202'+i,n,lv,xp:0,hp:1,shiny:false,bond:0,status:null,nature27:t.kind==='final'?'neutral':challengeMeta30(t.kind,t.index)[1],ivs:{hp:high,atk:high,def:high,spa:21,spd:21,spe:21},evs:Object.fromEntries(STAT_KEYS73.map(k=>[k,0])),held27:null};
  p.hp=maxhp(p);return p;
 }
 const opts202={ignoreStages:true,ignoreCampaign:true,weather:'Nublado',roll:92};
 function averageHit202(a,e){
  let best=0;
  for(const m of getMoves(a)){
   if(m.category==='status'||movePower74(m)<=0&&!m.fixedDamage74)continue;
   const rolls=Array.isArray(m.hits)?(m.hits[0]+m.hits[1])/2:(Number(m.hits)||1);
   const d=damageCore74(a,e,m,opts202).d*moveAccuracyD74(a,e,m,opts202)*Math.max(1,rolls);
   if(Number.isFinite(d))best=Math.max(best,d);
  }
  return best;
 }
 function match202(mon,foe,t){
  const p=copy(mon);p.hp=maxhp(p);p.status=null;
  const outgoing=Math.min(1.5,averageHit202(p,foe)/Math.max(1,maxhp(foe)));
  const multiplier=t.kind==='final'?1:challengeMeta30(t.kind,t.index)[2];
  const incoming=Math.min(1.5,averageHit202(foe,p)*multiplier/Math.max(1,maxhp(p)));
  const first=combatStat73(p,'spe')>=combatStat73(foe,'spe')?.95:.82;
  // A useful counter must both land damage and survive. Strong OHKO moves
  // earn credit independently of incoming damage; no claimed win certainty.
  const ratio=outgoing<=0?0:outgoing/(.08+incoming)*first;
  return Math.min(4,Math.max(0,ratio+outgoing*.65+(outgoing>=1?.4:0)));
 }
 function stagePlan202(){
  const target=target202();
  if(!target||!target.team.every(x=>DB[x[0]]))return null;
  const all=allMons().filter(eligible39).filter(p=>p.hp>0||state.team.some(x=>x.uid===p.uid));
  if(!all.length)return null;
  // Limit expensive damage computations to a diverse shortlist. The active
  // party is always included; take the top candidates per attack type too.
  const candidates=all.map(p=>({p,cp:Math.max(1,cp13(p)),types:[...new Set(getMoves(p).filter(m=>m.category!=='status').map(m=>m.t))]})).sort((a,b)=>b.cp-a.cp||a.p.uid.localeCompare(b.p.uid));
  const byId=new Map(),add=c=>byId.set(c.p.uid,c);
  candidates.slice(0,24).forEach(add);
  for(const code of Object.keys(types))candidates.filter(c=>c.types.includes(code)).slice(0,4).forEach(add);
  candidates.filter(c=>state.team.some(x=>x.uid===c.p.uid)).forEach(add);
  const list=[...byId.values()],healthKey=list.map(c=>[c.p.uid,c.p.n,c.p.lv,c.p.hp,c.p.xp,c.p.held27,c.p.ivs,c.p.evs,c.p.nature27,c.p.moves79?.equipped,c.p.status]);
  const key=JSON.stringify([target.id,target.team,healthKey,state.team.map(x=>x.uid)]);
  if(cache?.key===key)return cache.result;
  const foes=target.team.map(([n,lv],i)=>enemy202(n,lv,target,i)),peak=candidates[0].cp;
  for(const c of list){c.match=foes.map(f=>match202(c.p,f,target));c.mean=c.match.reduce((a,b)=>a+b,0)/foes.length;c.health=c.p.hp/maxhp(c.p);}
  const covered=foes.map(()=>0),chosen=[],species=new Set(),former=state.team.map(p=>p.uid);
  while(chosen.length<Math.min(6,list.length)){
   let best=null,score=-Infinity;
   for(const c of list){
    if(chosen.includes(c))continue;
    const contribution=c.match.reduce((a,m,i)=>a+Math.max(0,m-covered[i]),0);
    const value=contribution*2.3+c.mean*1.2+1.05*c.cp/peak+.15*c.health+(species.has(c.p.n)?0:.6)+(former.includes(c.p.uid)?.1:0);
    if(value>score){score=value;best=c;}
   }
   if(!best)break;
   chosen.push(best);species.add(best.p.n);best.match.forEach((m,i)=>covered[i]=Math.max(covered[i],m));
  }
  chosen.sort((a,b)=>b.match[0]-a.match[0]||b.mean-a.mean||b.cp-a.cp);
  const coverage=party=>foes.map((_,i)=>Math.max(0,...party.map(x=>x.match[i])));
  const current=list.filter(c=>former.includes(c.p.uid)),old=coverage(current);
  const result={target:target.name,key:target.id,ids:chosen.map(c=>c.p.uid),coverageBefore:old,coverageAfter:coverage(chosen),names:chosen.map(c=>DB[c.p.n].name)};
  // If this heuristic worsens both the whole confrontation and the weakest
  // matchup, keep the user's current eligible formation.
  const sum=a=>a.reduce((x,y)=>x+y,0);
  if(current.length===chosen.length&&sum(result.coverageAfter)<sum(old)&&Math.min(...result.coverageAfter)<Math.min(...old)){
   result.ids=former.slice();result.coverageAfter=old;result.names=state.team.map(c=>DB[c.n].name);
  }
  cache={key,result};return result;
 }
 recommend39=function(){
  if(window.PokemonLacosMeritEnabled210!==true||busy||state.battle)return prior();
  const p=stagePlan202();return p?.ids?.length?p.ids.slice():prior();
 };
 const panel=tacticsPanel39;tacticsPanel39=function(){
  const h=panel();if(window.PokemonLacosMeritEnabled210!==true||busy||state.battle)return h;
  const p=stagePlan202();if(!p)return h;
  return h.replace('<h3>Sugestão para o próximo desafio</h3>','<h3>Sugestão para '+esc(p.target)+'</h3><small class="muted">Estimativa de dano, resistência, velocidade e cobertura contra a equipe inteira; não garante vitória. Recupere os companheiros antes do confronto.</small>');
 };
 window.PokemonLacosAdvisor202=Object.freeze({target:()=>{const t=target202();return t?copy(t):null;},inspect:()=>{if(window.PokemonLacosMeritEnabled210!==true||busy||state.battle)return null;const p=stagePlan202();return p?copy(p):null;}});
})();
