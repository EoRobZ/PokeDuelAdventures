'use strict';
// Private regional move trial. No new battle loop, enemy loadouts, or raid changes.
(function(){
 if(window.PokemonLacosJohtoSandbox221!==true||window.PokemonLacosJohtoMoves234!==true)return;
 const sides=['ally','enemy'],other=s=>s==='ally'?'enemy':'ally';
 const scoped=(b=state.battle)=>!!b&&b===state.battle&&b.region188==='johto'&&!b.raid124Token;
 const actor=(s,b)=>s==='ally'?current():b.enemy;
 function side(p,b=state.battle){return !scoped(b)||!p?null:p.uid===b.enemy?.uid?'enemy':p.uid===current()?.uid?'ally':null;}
 const pair=(a,e,b=state.battle)=>!!side(a,b)&&side(e,b)===other(side(a,b));
 const genuine=m=>!!m&&m.johtoOnly234===true;
 const ghosts=p=>DB[p.n].code.includes('H');
 const cure=p=>['poison','burn','paralysis'].includes(p.status?.kind);
 const curseStages={target:'self',atk:1,def:1,spe:-1};
 function data(b=state.battle,create=false){if(!scoped(b))return null;if(!b.recovery256&&create)b.recovery256={curse:{},entrants:{ally:current()?.uid||'',enemy:b.enemy?.uid||''},lastTick:-1};return b.recovery256||null;}
 function sync(b=state.battle){const q=data(b);if(!q)return;for(const s of sides){const id=actor(s,b)?.uid||'';if(q.entrants[s]!==id){q.entrants[s]=id;delete q.curse[s];}}}
 function cursed(p,b=state.battle){const s=side(p,b),q=data(b);return !!s&&q?.curse[s]===p.uid&&q.entrants[s]===p.uid;}
 const forced=(p,b=state.battle,turn=b?.turn)=>window.PokemonLacosVolatile254?.forced(p,b,turn);
 function snoreKnown(p){return getMoves(p).find(m=>genuine(m)&&m.id==='snore')||null;}
 const canBase=canUseMove11;
 canUseMove11=function(a,e,m){
  const b=state.battle;if(!genuine(m)||!pair(a,e,b))return canBase(a,e,m);
  sync(b);if(forced(a,b)?.id===m.id)return canBase(a,e,m);
  if(m.category==='status'&&window.PokemonLacosControl250.taunted(a,b))return false;
  if(m.id==='refresh')return cure(a);
  if(m.id==='curse')return ghosts(a)?!cursed(e,b):battleStages11(a).atk<6||battleStages11(a).def<6;
  if(m.id==='snore')return a.status?.kind==='sleep'&&mult(m.t,e)>0;
  return canBase(a,e,m);
 };
 const chooseBase=chooseAutoMove;
 chooseAutoMove=function(a,e,s='ally'){
  const b=state.battle;if(pair(a,e,b)&&a.status?.kind==='sleep'){
   const m=snoreKnown(a),lock=forced(a,b,busy?b.turn:b.turn+1);
   if(m&&(!lock||lock.id==='snore')&&mult(m.t,e)>0)return m;
  }
  return chooseBase(a,e,s);
 };
 // Exact 101 equiprobable outcomes from 50 to 150% level; floor and
 // minimum 1. Predictions are deterministic, not another random roll.
 const wave=(p,r)=>Math.max(1,Math.floor(p.lv*r/100));
 const previewBase=damagePreview74;
 damagePreview74=function(a,e,m,opts={}){
  if(!genuine(m)||m.id!=='psywave'||m.fixedDamage74||!a||!e)return previewBase(a,e,m,opts);
  const x=previewBase(a,e,m,opts),effectiveness=mult(m.t,e),rolls=Array.from({length:101},(_,i)=>effectiveness>0?wave(a,i+50):0);
  const min=rolls[0],max=rolls.at(-1),average=rolls.reduce((v,n)=>v+n,0)/101,clamp=d=>Math.min(e.hp,d);
  let effectiveMin=clamp(min),effectiveMax=clamp(max),protectedTarget=false;
  if(opts.captureGuard||opts.actual){const prior=effectiveMax;effectiveMin=captureClamp74(e,effectiveMin);effectiveMax=captureClamp74(e,effectiveMax);protectedTarget=prior!==effectiveMax;}
  return {...x,min,max,average,expected:average*x.accuracy,multiplier:effectiveness,effectiveness,power:0,fixedDamage:null,variablePower:true,critChance:0,critMin:min,critMax:max,critAverage:average,single:{min,max,average,critMin:min,critMax:max,critAverage:average},hitMin:1,hitMax:1,effectiveMin,effectiveMax,protectedTarget};
 };
 const scoreBase=score39;
 score39=function(a,e,m,mode,c){
  const b=state.battle;if(!genuine(m)||!pair(a,e,b))return scoreBase(a,e,m,mode,c);
  if(m.id==='refresh'){
   if(!canUseMove11(a,e,m))return 0;const incoming=c?.incoming||0;
   return incoming<a.hp*.7&&((c?.best||0)<e.hp*.9)?.75:0;
  }
  if(m.id==='curse'){
   if(!canUseMove11(a,e,m)||window.PokemonLacosControl250.taunted(a,b))return 0;
   const incoming=c?.incoming||0,best=c?.best||0;
   if(ghosts(a))return a.hp>maxhp(a)*.8&&incoming<a.hp*.22&&best<e.hp*.35&&!(e===b.enemy&&captureClamp74(e,e.hp)<e.hp)?.55:0;
   return a.hp>maxhp(a)*.55&&incoming<a.hp*.38&&best<e.hp*.60&&(battleStages11(a).atk<3||battleStages11(a).def<3)?.45:0;
  }
  if(m.id==='snore')return a.status?.kind==='sleep'&&canUseMove11(a,e,m)?1.5:0;
  return scoreBase(a,e,m,mode,c);
 };
 const hitBase=hit;
 hit=function(a,e,t,power,name,m,...rest){
  const b=state.battle;if(!genuine(m)||!pair(a,e,b))return hitBase(a,e,t,power,name,m,...rest);
  sync(b);const s=side(a,b),target=side(e,b);
  if(m.category==='status'&&(m.blockedByTaunt250||window.PokemonLacosControl250.taunted(a,b)))return hitBase(a,e,t,power,name,m,...rest);
  if(m.id==='refresh'){
   if(!cure(a)){addLog(DB[a.n].name+' não possuía condição curável por Revigorar.');return hitBase(a,e,t,power,name,m,...rest);}
   const out=hitBase(a,e,t,power,name,m,...rest),prior=a.status?.kind;
   if(cure(a)){a.status=null;ensureProfile();state.profile.metrics.statusCured++;addLog(DB[a.n].name+' removeu '+STATUS_NAMES_10[prior]+' com Revigorar.');}
   return {...out,m:1};
  }
  if(m.id==='psywave'){
   // The ordinary fixed damage core retains immunity, Protect and capture
   // clamp. No critical, no invented stable base power, no raid fallback.
   return hitBase(a,e,t,power,name,{...m,fixedDamage74:wave(a,rand(50,150))},...rest);
  }
  if(m.id==='curse'){
   if(!ghosts(a))return {...hitBase(a,e,t,power,name,{...m,stages:curseStages},...rest),m:1};
   if(cursed(e,b)){addLog('O alvo já está amaldiçoado.');return hitBase(a,e,t,power,name,m,...rest);}
   const out=hitBase(a,e,t,power,name,m,...rest);
   const cost=Math.min(a.hp,Math.max(1,Math.floor(maxhp(a)/2)));a.hp-=cost;data(b,true).curse[target]=e.uid;
   addLog(DB[a.n].name+' sacrificou '+cost+' PV e amaldiçoou '+DB[e.n].name+'.');return {...out,m:1};
  }
  if(m.id==='snore'){
   if(a.status?.kind!=='sleep'){addLog(DB[a.n].name+' não pode roncar acordado.');return hitBase(a,e,t,0,name,{...m,category:'status',basePower:0},...rest);}
   const before=e.hp,out=hitBase(a,e,t,power,name,m,...rest);
   if(out?.m>0&&e.hp>0&&e.hp<before){
    b.control250??={taunt:{},flinch:{},acted:{},entrants:{ally:current()?.uid||'',enemy:b.enemy?.uid||''}};
    window.PokemonLacosControl250.sync(b);
    if((b.control250.acted[target]?.turn!==b.turn||b.control250.acted[target]?.uid!==e.uid)&&Math.random()<.3){b.control250.flinch[target]={uid:e.uid,turn:b.turn};addLog(DB[e.n].name+' recuou com o Ronco.');}
   }
   return out;
  }
  return hitBase(a,e,t,power,name,m,...rest);
 };
 let snoreActor=null;
 const actorBase=performActor12;
 performActor12=function(s,b,hint=null,expectedUid=null,...a){
  if(!scoped(b))return actorBase(s,b,hint,expectedUid,...a);
  sync(b);const p=actor(s,b),e=actor(other(s),b);
  const selected=forced(p,b,b.turn)||(hint&&(!expectedUid||expectedUid===p?.uid)?hint:null)||(!hint&&p?.status?.kind==='sleep'?snoreKnown(p):null);
  const previous=snoreActor;
  snoreActor=genuine(selected)&&selected.id==='snore'?{b,uid:p?.uid,s}:null;
  try{return actorBase(s,b,selected||hint,selected?p?.uid:expectedUid,...a);}finally{snoreActor=previous;}
 };
 const actBase=canAct;
 canAct=function(p,s,...a){
  const b=state.battle;
  if(!scoped(b)||snoreActor?.b!==b||snoreActor.uid!==p?.uid||snoreActor.s!==s||p.status?.kind!=='sleep')return actBase(p,s,...a);
  const sleep=p.status,left=Number.isInteger(sleep.turns)?sleep.turns:1;
  // This engine decrements sleep and skips the wake-up action. Keep that
  // behavior; only a still-asleep battler can use Snore. Preserve the
  // existing control/flinch wrapper's actual action accounting.
  if(left<=1)return actBase(p,s,...a);
  p.status=null;
  let can;
  try{can=actBase(p,s,...a);}finally{sleep.turns=left-1;p.status=sleep;}
  return can;
 };
 function residual(b=state.battle){
  sync(b);const q=data(b);if(!q||q.lastTick===b.turn||b.turn<=0)return false;q.lastTick=b.turn;
  for(const s of sides){const p=actor(s,b);if(p?.hp<=0||!cursed(p,b))continue;const raw=Math.max(1,Math.floor(maxhp(p)/4)),d=Math.min(p.hp,captureClamp74(p,raw,true));p.hp-=d;if(d)addLog(DB[p.n].name+' perdeu '+d+' PV pela Maldição.');}
  if(current()?.hp<=0&&!autoSwitchFainted(b.enemy)){endBattle(false);return true;}
  if(b.enemy.hp<=0){endBattle(true);return true;}
  sync(b);return false;
 }
 const finishBase=finishRound12;
 finishRound12=function(b,e){if(scoped(b)&&b.enemy===e){if(window.PokemonLacosFieldMoves246?.residual(b))return;if(residual(b))return;}return finishBase(b,e);};
 const normBase=normalize;
 normalize=function(s){
  const out=normBase(s),b=out.battle,q=b?.recovery256;
  if(!q)return out;if(b.region188!=='johto'||b.raid124Token||typeof q!=='object'){delete b.recovery256;return out;}
  const uids={ally:out.active,enemy:b.enemy?.uid},fixed={curse:{},entrants:{},lastTick:Number.isInteger(q.lastTick)&&q.lastTick>=-1&&q.lastTick<=b.turn?q.lastTick:-1};
  for(const k of sides){fixed.entrants[k]=typeof q.entrants?.[k]==='string'&&q.entrants[k].length<=128?q.entrants[k]:uids[k];if(q.curse?.[k]===uids[k]&&fixed.entrants[k]===uids[k])fixed.curse[k]=uids[k];}
  b.recovery256=fixed;return out;
 };
 const infoBase=moveInfo79;
 moveInfo79=function(m){const h=infoBase(m);return genuine(m)&&m.id==='psywave'?h.replace(/<b>0<\/b><small>Potência<\/small>/,'<b>Variável</b><small>Potência</small>'):h;};
 window.PokemonLacosRecovery256=Object.freeze({sync,cursed,residual,wave});
})();
