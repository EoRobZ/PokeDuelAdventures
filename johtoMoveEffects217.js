'use strict';
// DEV only: enhance three candidate objects without registering them in
// MOVE_DB_12, learned powers, TMs or either player's available move list.
(function(){
 const candidate=m=>(window.PokemonLacosDev184Enabled===true||window.PokemonLacosJohtoMoves234===true)&&m&&Object.hasOwn(JOHTO_MOVE_CANDIDATES199,m.id)&&(!MOVE_DB_12[m.id]||m.johtoOnly234===true);
 const powderImmune=(m,e)=>candidate(m)&&m.id==='cotton-spore'&&DB[e?.n]?.code.includes('G');
 const oldUtility=stageUtility11;
 stageUtility11=function(a,e,m){return powderImmune(m,e)?0:oldUtility(a,e,m);};
 const oldCan=canUseMove11;
 canUseMove11=function(a,e,m){return !powderImmune(m,e)&&oldCan(a,e,m);};
 const previous=hit;
 hit=function(a,e,t,power,name,m,...rest){
  if(!candidate(m))return previous(a,e,t,power,name,m,...rest);
  if(powderImmune(m,e)){addLog(DB[e.n].name+' é imune aos esporos.');return {d:0,m:0,critical:false};}
  // In the existing three-weather model, sunny grants 2/3, neutral 1/2
  // and rain 1/4. The existing per-fight heal limit still runs.
  if(m.id==='synthesis'){
   const w=state.battle?.weather||weather(),fraction=w==='Sol'?2/3:(w==='Chuva'||w==='Areia')?1/4:1/2;
   return previous(a,e,t,power,name,{...m,drain:-fraction},...rest);
  }
  const result=previous(a,e,t,power,name,m,...rest);
  if(m.id==='bubble'&&result?.d>0&&result.m>0&&e.hp>0&&Math.random()<.1)applyStages11(a,e,{stages:{target:'foe',spe:-1}});
  return result;
 };
})();
