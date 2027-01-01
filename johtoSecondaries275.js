'use strict';
// Native Johto single-battle secondaries, only after actual damaging hits.
// No guessed stage outcome in the standalone raid/dupla engines.
(function(){
 if(window.PokemonLacosJohtoSandbox221!==true||window.PokemonLacosJohtoMoves234!==true)return;
 const ids=new Set(['mud-shot','steel-wing','iron-tail']);
 const scoped=(b,a,e)=>!!b&&b===state.battle&&b.region188==='johto'&&!b.raid124Token&&!!a&&!!e&&((a.uid===current()?.uid&&e.uid===b.enemy?.uid)||(e.uid===current()?.uid&&a.uid===b.enemy?.uid));
 const hitBase=hit;
 hit=function(a,e,t,power,name,m,...rest){
  const b=state.battle,prior=e?.hp;
  const out=hitBase(a,e,t,power,name,m,...rest);
  if(!scoped(b,a,e)||m?.johtoOnly234!==true||!ids.has(m.id)||!m.stageOnHit275||!(out?.d>0&&out.m>0&&e.hp<prior))return out;
  // True secondary chance: no random draw for immunity, protection, miss or a foe already removed.
  const {chance,...stages}=m.stageOnHit275;
  const receiver=stages.target==='self'?a:e;
  if(receiver.hp>0&&(chance===1||Math.random()<chance))applyStages11(a,e,{stages});
  return out;
 };
})();
