'use strict';
// Conditional effects are kept in the actual battle state, on the side rather
// than the monster, so team protection persists across a legitimate switch.
(function(){
 const trial=m=>!!m&&(window.PokemonLacosDev184Enabled===true||window.PokemonLacosJohtoMoves234===true)&&['safeguard','mist','protect','detect'].includes(m.id)&&(!MOVE_DB_12[m.id]||m.johtoOnly234===true);
 function turn(b=state.battle){return Math.max(0,Number(b?.turn)||0);}
 function side(p,b=state.battle){if(!p||!b)return null;if(p.uid===b.enemy?.uid)return 'enemy';if(p.uid===state.active&&state.team.some(q=>q.uid===p.uid))return 'ally';return null;}
 function effect(p,k){const b=state.battle,s=side(p,b),x=b?.defense242?.[s]?.[k];return !!(s&&Number.isInteger(x?.until)&&x.until>=turn(b));}
 function entry(p){const b=state.battle,s=side(p,b);if(!s)return null;b.defense242??={};b.defense242[s]??={};return b.defense242[s];}
 function can(p,m){return !!side(p)&&!effect(p,m.id==='detect'?'protect':m.id);}
 const beforeCan=canUseMove11;canUseMove11=function(p,e,m){return trial(m)?can(p,m):beforeCan(p,e,m);};
 const beforeScore=score39;score39=function(p,e,m,mode,c){
  if(!trial(m))return beforeScore(p,e,m,mode,c);
  if(!can(p,m))return -1;
  if(['protect','detect'].includes(m.id))return e.status&&['poison','burn'].includes(e.status.kind)&&p.hp<maxhp(p)*.5?.36:.06;
  const moves=getMoves(e),threat=m.id==='safeguard'?moves.some(x=>x.effect&&x.effect!=='random'):moves.some(x=>x.stages?.target==='foe'&&Object.values(x.stages).some(v=>typeof v==='number'&&v<0));
  return threat&&p.hp>maxhp(p)*.5?.42:.05;
 };
 const beforeStatusBlocked=moveStatusBlocked11;moveStatusBlocked11=function(m,e){return !!m?.effect&&effect(e,'safeguard')||beforeStatusBlocked(m,e);};
 const beforeApply=applyStatus;applyStatus=function(p,k,...a){if(effect(p,'safeguard')){addLog('Salvaguarda protegeu '+DB[p.n].name+'.');return false;}return beforeApply(p,k,...a);};
 const beforeStages=applyStages11;applyStages11=function(a,e,m){
  if(m?.stages?.target==='foe'&&effect(e,'mist')){
   const stages=Object.fromEntries(Object.entries(m.stages).filter(([k,v])=>k==='target'||typeof v!=='number'||v>=0));
   if(Object.keys(stages).length<Object.keys(m.stages).length)addLog('A névoa protetora impediu reduzir os atributos de '+DB[e.n].name+'.');
   if(Object.keys(stages).length===1)return false;
   return beforeStages(a,e,{...m,stages});
  }
  return beforeStages(a,e,m);
 };
 const beforeUtility=stageUtility11;stageUtility11=function(a,e,m){
  if(m?.stages?.target==='foe'&&effect(e,'mist')){
   const stages=Object.fromEntries(Object.entries(m.stages).filter(([k,v])=>k==='target'||typeof v!=='number'||v>=0));return Object.keys(stages).length===1?0:beforeUtility(a,e,{...m,stages});
  }
  return beforeUtility(a,e,m);
 };
 const beforeHit=hit;hit=function(a,e,t,power,name,m,...rest){
  if(trial(m)){
   const x=entry(a),now=turn();if(!x)return {d:0,m:1,critical:false};
   if(['protect','detect'].includes(m.id)){
    const prior=x.protect,last=prior?.lastTurn;if(last===now)return {d:0,m:1,critical:false};const streak=last===now-1?Math.min(5,(prior.streak||0)+1):0;
    const success=streak===0||Math.random()<Math.pow(1/3,streak);
    x.protect={until:success?now:now-1,lastTurn:now,streak};
    addLog(success?DB[a.n].name+' ergueu uma proteção.':DB[a.n].name+' não conseguiu repetir a proteção.');
   }else if(!effect(a,m.id)){x[m.id]={until:now+4};addLog(m.id==='mist'?'Uma névoa protetora cobre este lado.':'Uma salvaguarda protege este lado de novas condições.');}
   return {d:0,m:1,critical:false};
  }
  const directed=m?.category!=='status'||!!m?.effect||m?.stages?.target==='foe';
  if(a?.uid!==e?.uid&&directed&&effect(e,'protect')){addLog(DB[e.n].name+' bloqueou o golpe com Proteção.');return {d:0,m:0,critical:false};}
  return beforeHit(a,e,t,power,name,m,...rest);
 };
 const beforeNorm=normalize;normalize=function(s){
  const out=beforeNorm(s),b=out.battle,x=b?.defense242;if(!x)return out;const cleaned={};
  for(const sideId of ['ally','enemy']){const raw=x[sideId],v={};if(!raw||typeof raw!=='object')continue;
   for(const k of ['safeguard','mist']){const x=raw[k];if(Number.isInteger(x?.until)&&x.until>=turn(b)&&x.until<=turn(b)+4)v[k]={until:x.until};}
   const p=raw.protect;if(Number.isInteger(p?.lastTurn)&&p.lastTurn>=turn(b)-1&&p.lastTurn<=turn(b)&&Number.isInteger(p.until)&&p.until>=p.lastTurn-1&&p.until<=p.lastTurn&&Number.isInteger(p.streak)&&p.streak>=0&&p.streak<=5)v.protect={until:p.until,lastTurn:p.lastTurn,streak:p.streak};
   if(Object.keys(v).length)cleaned[sideId]=v;
  }
  b.defense242=cleaned;return out;
 };
})();
