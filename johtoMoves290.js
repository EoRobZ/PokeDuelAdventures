'use strict';
// DEV only, native Reversal, Octazooka and Moonlight. The other three use
// existing exact-power, critical and self-recovery mechanisms.
(function(){
 if(window.PokemonLacosJohtoSandbox221!==true||window.PokemonLacosJohtoMoves234!==true)return;
 const rev=m=>m?.johtoOnly234===true&&m.reversal290===true&&m.id==='reversal';
 const octa=m=>m?.johtoOnly234===true&&m.octa290===true&&m.id==='octazooka';
 const moon=m=>m?.johtoOnly234===true&&m.moonlight290===true&&m.id==='moonlight';
 const scoped=(b,a,e)=>!!b&&b===state.battle&&b.region188==='johto'&&!b.raid124Token&&!!a&&!!e&&((a.uid===current()?.uid&&e.uid===b.enemy?.uid)||(e.uid===current()?.uid&&a.uid===b.enemy?.uid));
 function reversalPower(a){
  const f=Math.max(1,Math.floor(a.hp*48/Math.max(1,maxhp(a))));
  return f<2?200:f<5?150:f<10?100:f<17?80:f<33?40:20;
 }
 function realMove(m,a){const n=reversalPower(a);return {...m,basePower:n,power:n/100};}
 function fraction(w){return w==='Sol'?2/3:(w==='Chuva'||w==='Areia')?1/4:1/2;}
 const oldSetup=damageSetup74;damageSetup74=function(a,e,m,opts={}){return oldSetup(a,e,rev(m)?realMove(m,a):m,opts);};
 const oldPreview=damagePreview74;damagePreview74=function(a,e,m,opts={}){return oldPreview(a,e,rev(m)&&a?realMove(m,a):m,opts);};
 const oldScore=score39;score39=function(a,e,m,mode,c){
  if(moon(m)&&scoped(state.battle,a,e))return oldScore(a,e,{...m,drain:-fraction(state.battle.weather)},mode,c);
  return oldScore(a,e,m,mode,c);
 };
 const oldChoose=chooseAutoMove;chooseAutoMove=function(a,e,s='ally'){
  const m=oldChoose(a,e,s);
  if(m?.id==='emergency-bite'&&scoped(state.battle,a,e))return getMoves(a).find(rev)||getMoves(a).find(octa)||m;
  return m;
 };
 const oldHit=hit;hit=function(a,e,t,power,name,m,...rest){
  const b=state.battle,prior=e?.hp;
  if(moon(m)&&scoped(b,a,e))return oldHit(a,e,t,power,name,{...m,drain:-fraction(b.weather)},...rest);
  const result=oldHit(a,e,t,power,name,m,...rest);
  if(octa(m)&&scoped(b,a,e)&&result?.d>0&&result.m>0&&e.hp>0&&e.hp<prior&&Math.random()<.5)applyStages11(a,e,{stages:{target:'foe',acc:-1}});
  return result;
 };
 window.PokemonLacosMoves290=Object.freeze({reversalPower,fraction});
})();
