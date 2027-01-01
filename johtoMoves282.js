'use strict';
// Johto native variable strikes, False Swipe and one-round Charge (Gen IV–VIII).
// Multi-strike and no-faint are understood by the existing damage-only raid and
// isolated doubles engines. Charge stays in real single battle.
(function(){
 if(window.PokemonLacosJohtoSandbox221!==true||window.PokemonLacosJohtoMoves234!==true)return;
 const ids=new Set(['bullet-seed','double-slap','pin-missile','rock-blast']);
 const multi=m=>m?.johtoOnly234===true&&m.multi282===true&&ids.has(m.id);
 const noFaint=m=>m?.johtoOnly234===true&&m.noFaint282===true&&m.id==='false-swipe';
 const charge=m=>m?.johtoOnly234===true&&m.charge282===true&&m.id==='charge';
 // Gen V+ per move distribution. The accuracy check is once per attack
 // in performActor12/raidStrike122/duoAct98, then each hit rolls damage/crit.
 const rollHits=(rng=Math.random)=>{const r=rng();return r<.35?2:r<.70?3:r<.85?4:5;};
 const scoped=(b=state.battle)=>!!b&&b===state.battle&&b.region188==='johto'&&!b.raid124Token;
 const side=(p,b=state.battle)=>!scoped(b)||!p?null:p.uid===b.enemy?.uid?'enemy':p.uid===current()?.uid?'ally':null;
 const pair=(a,e,b=state.battle)=>!!side(a,b)&&!!side(e,b)&&side(a,b)!==side(e,b);
 const actor=(s,b)=>s==='ally'?current():b.enemy;
 const key='charge282';
 function sync(b=state.battle){if(!scoped(b)||!b[key])return;
  for(const k of ['ally','enemy']){const q=b[key][k];if(q&&(q.uid!==actor(k,b)?.uid||q.due<b.turn))delete b[key][k];}
  if(!Object.keys(b[key]).length)delete b[key];
 }
 function due(a,b=state.battle){const s=side(a,b);if(!s)return null;sync(b);return b[key]?.[s]||null;}
 const boosted=(m)=>m&&m.t==='E'&&m.category!=='status'&&movePower74(m)>0;
 const boostedMove=(m)=>({...m,basePower:movePower74(m)*2,power:movePower74(m)*2/100,chargeBoost282:true});
 const dp=damagePreview74;
 damagePreview74=function(a,e,m,opts={}){
  const q=pair(a,e)&&!opts.ignoreStages?due(a):null,turn=state.battle?.turn??0;
  if(q&&boosted(m)&&!m.chargeBoost282&&(q.due===turn||(!busy&&q.due===turn+1)))m=boostedMove(m);
  const out=dp(a,e,m,opts);
  if(!out||!m)return out;
  if(multi(m)){
   // Base preview is uniform mean 3.5 but the real distribution is 3.1.
   const f=3.1/3.5;return {...out,average:out.average*f,critAverage:out.critAverage*f,expected:out.expected*f};
  }
  if(noFaint(m)&&Number.isFinite(e?.hp)){
   const cap=Math.max(0,e.hp-1);let normal=0,crit=0;
   const p=damageSetup74(a,e,m,{...opts,critical:false}),c=damageSetup74(a,e,m,{...opts,critical:true});
   for(let roll=85;roll<=100;roll++){normal+=Math.min(cap,damageRoll74(p,roll));crit+=Math.min(cap,damageRoll74(c,roll));}
   normal/=16;crit/=16;
   return {...out,min:Math.min(cap,out.min),max:Math.min(cap,out.max),average:normal,critMin:Math.min(cap,out.critMin),critMax:Math.min(cap,out.critMax),critAverage:crit,expected:(normal*(1-out.critChance)+crit*out.critChance)*out.accuracy,effectiveMin:Math.min(cap,out.effectiveMin),effectiveMax:Math.min(cap,out.effectiveMax),protectedTarget:false};
  }
  return out;
 };
 const can=canUseMove11;
 canUseMove11=function(a,e,m){
  if(charge(m)&&pair(a,e)&&!window.PokemonLacosControl250?.taunted(a,state.battle))return true;
  return can(a,e,m);
 };
 const score=score39;
 score39=function(a,e,m,mode,c){
  if(charge(m)&&pair(a,e)){
   if(!canUseMove11(a,e,m)||due(a)||c?.incoming>=a.hp*.45)return 0;
   const options=getMoves(a).filter(x=>boosted(x)&&mult(x.t,e)>0),best=Math.max(0,...options.map(x=>estimatedDamage11(a,e,x)));
   if(!best||best>=e.hp*.75)return 0;
   return Math.min(.75,.22+(battleStages11(a).spd<6?.28:0)+(best>=e.hp*.24?.15:0))*(mode==='offense'?.6:1);
  }
  if(noFaint(m)&&pair(a,e)&&e.hp<=1)return mult(m.t,e)>0?.001:-1; // legal zero damage, never invented bite
  return score(a,e,m,mode,c);
 };
 const choose=chooseAutoMove;
 chooseAutoMove=function(a,e,sideId='ally'){
  const m=choose(a,e,sideId);if(!pair(a,e)||m?.id!=='emergency-bite')return m;
  // A selected exact move may legally deal zero damage. Do not invent an
  // emergency attack to circumvent immunity or False Swipe's 1 PV rule.
  const known=getMoves(a);return known.find(noFaint)||known.find(multi)||m;
 };
 const hit0=hit;
 hit=function(a,e,t,power,name,m,...rest){
  const b=state.battle;if(!pair(a,e,b))return hit0(a,e,t,power,name,m,...rest);
  sync(b);const s=side(a,b),q=due(a,b);
  if(charge(m)){
   const out=hit0(a,e,t,power,name,m,...rest);
   if(!window.PokemonLacosControl250?.taunted(a,b)&&!m.blockedByTaunt250&&state.battle===b&&a.hp>0){
    b[key]??={};b[key][s]={uid:a.uid,due:b.turn+1};
    addLog(DB[a.n].name+' carregou energia para o golpe elétrico da próxima rodada.');
   }
   return out;
  }
  if(q?.due===b.turn&&boosted(m)){
   const boosted=boostedMove(m);
   const out=hit0(a,e,t,boosted.power,name,boosted,...rest);
   if(state.battle===b&&b[key]?.[s]?.uid===a.uid){delete b[key][s];sync(b);}
   return out;
  }
  return hit0(a,e,t,power,name,m,...rest);
 };
 const perf=performActor12;
 performActor12=function(s,b,...args){
  const q=scoped(b)?due(actor(s,b),b):null;
  const out=perf(s,b,...args);
  // Consumes the next round even if it missed, was immune, protected, skipped,
  // used another move, or failed. Renewed Charge has a different due round.
  if(q?.due===b.turn&&state.battle===b&&b[key]?.[s]===q){delete b[key][s];sync(b);}
  return out;
 };
 const finish=finishRound12;
 finishRound12=function(b,e){if(scoped(b)){sync(b);for(const s of ['ally','enemy'])if(b[key]?.[s]?.due<=b.turn)delete b[key][s];sync(b);}return finish(b,e);};
 const norm=normalize;
 normalize=function(s){
  const out=norm(s),b=out.battle,raw=b?.[key];if(!raw)return out;
  if(b.region188!=='johto'||b.raid124Token||typeof raw!=='object'){delete b[key];return out;}
  const v={};for(const s of ['ally','enemy']){const q=raw[s],uid=s==='ally'?out.active:b.enemy?.uid;if(q?.uid===uid&&typeof uid==='string'&&Number.isSafeInteger(q.due)&&q.due>=b.turn&&q.due<=b.turn+1)v[s]={uid,due:q.due};}
  if(Object.keys(v).length)b[key]=v;else delete b[key];return out;
 };
 window.PokemonLacosMoves282=Object.freeze({multi,noFaint,rollHits,due});
})();
