'use strict';
// 1.0.25 — A finite tactical recovery budget and a per-opponent safety limit.
// Never changes levels, base stats, capture odds, normal timers or raid rules.
const RECOVERY_LIMIT125=2, DUEL_LIMIT125=80, PRESSURE_TURN125=16;
function ordinaryBattle125(b=state.battle){
 return !!(b?.enemy&&!b.raid124Token&&!raidInCombat124());
}
function ledger125(b){
 const old=b.guard125, clean={version:1,rounds:[],heals:[]};
 const uid=x=>typeof x==='string'&&/^[a-z0-9]{1,100}$/.test(x);
 if(old?.version===1){
  for(const [name,limit] of [['rounds',DUEL_LIMIT125],['heals',RECOVERY_LIMIT125]]){
   if(!Array.isArray(old[name]))continue;
   const entries=new Map();
   for(const row of old[name].slice(0,64))if(Array.isArray(row)&&uid(row[0])&&Number.isFinite(row[1]))entries.set(row[0],Math.max(entries.get(row[0])||0,Math.min(limit,Math.max(0,Math.floor(row[1])))));
   clean[name]=[...entries];
  }
 }else if((b.turn||0)>=120&&b.enemy?.uid){
  // A legacy saved fight may have consumed many heals already. Give it
  // thirty further actual action rounds to resolve, never reset a healthy save.
  clean.rounds.push([b.enemy.uid,DUEL_LIMIT125-30]);
  clean.heals.push([b.enemy.uid,RECOVERY_LIMIT125-1]);
 }
 b.guard125=clean;return clean;
}
function count125(b,name,uid){
 if(!b?.guard125||b.guard125.version!==1)ledger125(b);
 return b.guard125[name].find(x=>x[0]===uid)?.[1]||0;
}
function increment125(b,name,uid,limit){
 const l=b.guard125||ledger125(b),rows=l[name],r=rows.find(x=>x[0]===uid);
 if(r)r[1]=Math.min(limit,r[1]+1);else rows.push([uid,1]);
}
function actualPair125(a,e,b=state.battle){
 return ordinaryBattle125(b)&&((a===current()&&e===b.enemy)||(a===b.enemy&&e===current()));
}
function selfRecovery125(m){return m?.category==='status'&&Number(m.drain)<0;}
const oldCan125=canUseMove11;
canUseMove11=function(a,e,m){
 if(selfRecovery125(m)&&actualPair125(a,e)&&count125(state.battle,'heals',a.uid)>=RECOVERY_LIMIT125)return false;
 return oldCan125(a,e,m);
};
const oldHit125=hit;
hit=function(a,e,t,power,name,m,...rest){
 const b=state.battle;
 if(selfRecovery125(m)&&actualPair125(a,e,b)){
  if(count125(b,'heals',a.uid)>=RECOVERY_LIMIT125){addLog(DB[a.n].name+' esgotou sua recuperação neste combate.');return {d:0,m:1,critical:false};}
  const before=a.hp,result=oldHit125(a,e,t,power,name,m,...rest);
  if(a.hp>before)increment125(b,'heals',a.uid,RECOVERY_LIMIT125);
  return result;
 }
 return oldHit125(a,e,t,power,name,m,...rest);
};
const oldChoose125=chooseAutoMove;
chooseAutoMove=function(p,e,side='ally'){
 const m=oldChoose125(p,e,side),b=state.battle;
 if(!actualPair125(p,e,b)||!m||count125(b,'rounds',b.enemy.uid)<PRESSURE_TURN125||aiProtected75(p,e,side))return m;
 // Keep effective recovery, but after a long duel stop cycling sleep/buffs
 // when a real damaging move is equipped. No new move is taught.
 if(m.category==='status'&&!selfRecovery125(m)){
  const best=aiBest75(p,e);if(best.m&&best.d>0)return best.m;
 }
 return m;
};
const oldSwitch125=tacticalSwitch11;
tacticalSwitch11=function(p,e){
 const chosen=oldSwitch125(p,e),b=state.battle;
 if(chosen||!actualPair125(p,e,b)||count125(b,'rounds',e.uid)<12||state.tactics39.mode==='offense'||(b.autoSwitchCount||0)>=2||b.turn-(b.lastAutoSwitchTurn??-99)<3||aiProtected75(p,e,'ally'))return chosen;
 const currentD=aiBest75(p,e).d;
 if(currentD>=e.hp*.9)return null;
 // In tank matchups prioritise a genuinely better equipped physical or
 // special attack rather than a nominal advantage in type alone.
 const next=state.team.filter(q=>q!==p&&q.hp>0).map(q=>({q,d:aiBest75(q,e).d,incoming:aiBest75(e,q).d})).filter(x=>x.incoming<x.q.hp*.45&&x.d>=Math.max(currentD*2,currentD+maxhp(e)*.04)).sort((a,b)=>b.d-a.d)[0];
 return next?.q||null;
};
const oldAttack125=attack;
attack=function(...args){
 const b=state.battle;
 if(!ordinaryBattle125(b)||busy||b.paused||!current()||current().hp<=0||b.enemy.hp<=0)return oldAttack125.apply(this,args);
 const rounds=count125(b,'rounds',b.enemy.uid);
 // Priority wild encounters must retain the existing capture/stock path.
 const protectedWild=b.kind==='wild'&&!b.journeyTrainer&&state.settings.autoCapture&&priorityCapture24(b.enemy);
 if(rounds>=DUEL_LIMIT125&&!protectedWild){
  const name=DB[b.enemy.n].name;
  addLog('Limite de confronto: '+name+' resistiu por '+DUEL_LIMIT125+' rodadas. Retirada tática, sem vitória ou recompensa. Revise a cobertura dos golpes e a equipe.');
  clearTimeout(timer);timer=null;busy=false;
  endBattle(false);
  notify('Confronto prolongado encerrado. Revise a equipe e os golpes; a jornada segue as regras de derrota.');
  return;
 }
 increment125(b,'rounds',b.enemy.uid,DUEL_LIMIT125);
 return oldAttack125.apply(this,args);
};
const oldNormalize125=normalize;
normalize=function(s){
 const out=oldNormalize125(s);
 if(out.battle&&!out.battle.raid124Token)ledger125(out.battle);
 return out;
};
if(state.battle&&!state.battle.raid124Token)ledger125(state.battle);
window.PokemonLacosGuard125={limit:DUEL_LIMIT125,heals:RECOVERY_LIMIT125};
