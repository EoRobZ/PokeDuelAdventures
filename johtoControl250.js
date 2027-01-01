'use strict';
// Private Johto control-move effects. Temporary, UID-scoped, not a new battle loop.
(function(){
 if(window.PokemonLacosJohtoSandbox221!==true||window.PokemonLacosJohtoMoves234!==true)return;
 const sides=['ally','enemy'];
 const scoped=(b=state.battle)=>!!b&&b===state.battle&&b.region188==='johto'&&!b.raid124Token;
 const actor=(s,b)=>s==='ally'?current():b.enemy;
 function side(p,b=state.battle){if(!scoped(b)||!p)return null;if(p.uid===b.enemy?.uid)return 'enemy';if(p.uid===current()?.uid)return 'ally';return null;}
 const genuine=m=>!!m&&m.johtoOnly234===true;
 function data(b=state.battle,create=false){
  if(!scoped(b))return null;
  if(!b.control250&&create)b.control250={taunt:{},flinch:{},acted:{},entrants:{ally:current()?.uid||'',enemy:b.enemy?.uid||''}};
  return b.control250||null;
 }
 function sync(b=state.battle){
  const q=data(b);if(!q)return;
  for(const s of sides){const uid=actor(s,b)?.uid||'';if(q.entrants[s]!==uid){q.entrants[s]=uid;delete q.taunt[s];delete q.flinch[s];delete q.acted[s];}}
 }
 function taunted(p,b=state.battle){const s=side(p,b),q=data(b),x=q?.taunt[s];return !!s&&x?.uid===p.uid&&q.entrants[s]===p.uid&&Number.isInteger(x.until)&&x.until>=b.turn;}
 const protectedNow=(p,b)=>{const s=side(p,b);return !!s&&b.defense242?.[s]?.protect?.until===b.turn;};
 const canBase=canUseMove11;
 canUseMove11=function(p,e,m){
  if(!scoped()||!m)return canBase(p,e,m);
  if(m.blockedByTaunt250)return taunted(p);
  if(taunted(p)&&m.category==='status')return false;
  if(genuine(m)&&m.id==='taunt')return !!side(p)&&!!side(e)&&!taunted(e);
  return canBase(p,e,m);
 };
 const scoreBase=score39;
 score39=function(p,e,m,mode,c){
  if(!scoped()||!m)return scoreBase(p,e,m,mode,c);
  if(taunted(p)&&m.category==='status')return -1;
  if(genuine(m)&&m.id==='taunt'){
   if(!canUseMove11(p,e,m)||p.hp<maxhp(p)*.4)return 0;
   const statuses=getMoves(e).filter(x=>x.category==='status');
   const healing=statuses.some(x=>x.drain<0||['wish','rest'].includes(x.id));
   return statuses.length>=2?.35+(healing?.22:0):0;
  }
  return scoreBase(p,e,m,mode,c);
 };
 const hitBase=hit;
 hit=function(p,e,t,power,name,m,...rest){
  const b=state.battle;if(!scoped(b)||!side(p,b)||!side(e,b))return hitBase(p,e,t,power,name,m,...rest);
  const s=side(p,b),target=side(e,b);sync(b);
  if(m?.category==='status'&&(m.blockedByTaunt250||taunted(p,b))){addLog(DB[p.n].name+' não conseguiu usar '+name+' por causa da provocação.');return {d:0,m:1,critical:false};}
  if(genuine(m)&&m.id==='taunt'){
   if(protectedNow(e,b)){addLog(DB[e.n].name+' bloqueou Provocar com Proteção.');return {d:0,m:0,critical:false};}
   if(taunted(e,b)){addLog(DB[e.n].name+' já está provocado.');return {d:0,m:1,critical:false};}
   const result=hitBase(p,e,t,power,name,m,...rest);
   data(b,true).taunt[target]={uid:e.uid,until:b.turn+2};addLog(DB[e.n].name+' foi provocado por três rodadas.');return {...result,m:1};
  }
  if(genuine(m)&&m.id==='growth'&&b.weather==='Sol'){
   return hitBase(p,e,t,power,name,{...m,stages:{target:'self',atk:2,spa:2}},...rest);
  }
  const old=e.hp,result=hitBase(p,e,t,power,name,m,...rest);
  if(genuine(m)&&m.id==='astonish'&&result?.m>0&&e.hp>0&&old>e.hp){
   const q=data(b,true);
   if(q.acted[target]?.turn!==b.turn||q.acted[target]?.uid!==e.uid){
    if(Math.random()<.3){q.flinch[target]={uid:e.uid,turn:b.turn};addLog(DB[e.n].name+' foi surpreendido e pode perder a ação.');}
   }
  }
  return result;
 };
 let acting=null;
 const canActBase=canAct;
 canAct=function(p,s,...a){
  const result=canActBase(p,s,...a),b=state.battle;
  if(!scoped(b)||acting?.b!==b||side(p,b)!==acting.side)return result;
  sync(b);const sideId=side(p,b),q=data(b,true);q.acted[sideId]={uid:p.uid,turn:b.turn};const f=q.flinch[sideId];
  if(f&&f.uid===p.uid&&f.turn===b.turn){delete q.flinch[sideId];if(result)addLog(DB[p.n].name+' recuou e perdeu a ação.');return false;}
  return result;
 };
 const actorBase=performActor12;
 performActor12=function(s,b,hint=null,expectedUid=null,...a){
  if(!scoped(b))return actorBase(s,b,hint,expectedUid,...a);
  sync(b);const p=actor(s,b);if(p?.hp>0){data(b,true).acted[s]={uid:p.uid,turn:b.turn};}
  const selected=(hint&&hint.category==='status'&&taunted(p,b)&&(!expectedUid||expectedUid===p?.uid))?{...hint,blockedByTaunt250:true,alwaysHit:true,accuracy:1}:hint;
  const prior=acting;acting={b,side:s,uid:p?.uid};
  try{return actorBase(s,b,selected,expectedUid,...a);}finally{acting=prior;}
 };
 const norm=normalize;
 normalize=function(s){
  const out=norm(s),b=out.battle,q=b?.control250;
  if(!q)return out;if(b.region188!=='johto'||b.raid124Token||typeof q!=='object'){delete b.control250;return out;}
  const fixed={taunt:{},flinch:{},acted:{},entrants:{}},uids={ally:out.active,enemy:b.enemy?.uid},uid=v=>typeof v==='string'&&/^[a-z0-9]{1,100}$/.test(v);
  for(const k of sides){
   fixed.entrants[k]=uid(q.entrants?.[k])?q.entrants[k]:uids[k];
   if(fixed.entrants[k]!==uids[k])continue;
   const t=q.taunt?.[k];if(t?.uid===uids[k]&&Number.isInteger(t.until)&&t.until>=b.turn&&t.until<=b.turn+2)fixed.taunt[k]={uid:t.uid,until:t.until};
   for(const f of ['flinch','acted']){const x=q[f]?.[k];if(x?.uid===uids[k]&&x.turn===b.turn)fixed[f][k]={uid:x.uid,turn:x.turn};}
  }
  b.control250=fixed;return out;
 };
 window.PokemonLacosControl250=Object.freeze({taunted,sync});
})();
