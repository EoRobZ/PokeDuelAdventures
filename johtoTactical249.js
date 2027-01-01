'use strict';
// Private Johto tactical moves. Track only current combat, never economy or account state.
(function(){
 if(window.PokemonLacosJohtoSandbox221!==true||window.PokemonLacosJohtoMoves234!==true)return;
 const sides=['ally','enemy'];
 const scoped=(b=state.battle)=>!!b&&b===state.battle&&b.region188==='johto'&&!b.raid124Token;
 const other=s=>s==='ally'?'enemy':'ally';
 const actor=(s,b)=>s==='ally'?current():b.enemy;
 function side(p,b=state.battle){if(!scoped(b)||!p)return null;if(p.uid===b.enemy?.uid)return 'enemy';if(p.uid===current()?.uid)return 'ally';return null;}
 const genuine=m=>!!m&&m.johtoOnly234===true;
 const conditional=m=>genuine(m)&&['counter','mirror-coat','endeavor'].includes(m.id);
 function data(b=state.battle,create=false){
  if(!scoped(b))return null;
  if(!b.tactics249&&create)b.tactics249={hits:{},wish:{},reveal:{},entrants:{ally:current()?.uid||'',enemy:b.enemy?.uid||''}};
  return b.tactics249||null;
 }
 function sync(b=state.battle){
  const q=data(b);if(!q)return;
  for(const s of sides){const uid=actor(s,b)?.uid||'';if(q.entrants[s]===uid)continue;
   q.entrants[s]=uid;delete q.reveal[s];delete q.hits[s];delete q.hits[other(s)];
  }
 }
 function revealed(e,b=state.battle){const s=side(e,b),q=data(b);return !!s&&q?.entrants[s]===e.uid&&q.reveal[s]===e.uid;}
 function protectedNow(e,b){const s=side(e,b);return !!s&&b.defense242?.[s]?.protect?.until===b.turn;}
 const nativeMult=mult;
 mult=function(t,e){if(e&&['N','L'].includes(t)&&revealed(e)&&DB[e.n]?.code.includes('H'))return typeMultiplier74(t,DB[e.n].code.replaceAll('H',''));return nativeMult(t,e);};
 const nativeAccuracy=moveAccuracyD74;
 moveAccuracyD74=function(a,e,m,opts={}){
  if(!opts.ignoreStages&&revealed(e)){const def=stagesDamage74(e,opts,'defender');if((def.eva||0)>0)return nativeAccuracy(a,e,m,{...opts,defenderStages:{...def,eva:0}});}
  return nativeAccuracy(a,e,m,opts);
 };
 // Fixed response is the actual loss of HP, not theoretical damage, and only
 // from this exact opponent and action turn. Weather, seed, recoil, status,
 // prior rounds and a previous active are deliberately excluded.
 function amount(a,e,m,b=state.battle){
  if(!conditional(m)||!scoped(b)||!side(a,b)||!side(e,b)||a.hp<=0||e.hp<=0||mult(m.t,e)<=0)return 0;
  if(m.id==='endeavor')return Math.max(0,Math.floor(e.hp-a.hp));
  const s=side(a,b),h=data(b)?.hits[s];
  return h&&h.turn===b.turn&&h.from===e.uid&&h.to===a.uid&&h.category===m.conditional249&&!h.used?Math.max(0,Math.floor(h.damage*2)):0;
 }
 function readyWish(p,e,b=state.battle){const s=side(p,b);return !!s&&actualPair125(p,e,b)&&!data(b)?.wish[s]&&count125(b,'heals',p.uid)<RECOVERY_LIMIT125;}
 const canBase=canUseMove11;
 canUseMove11=function(p,e,m){
  const b=state.battle;if(!scoped(b)||!genuine(m))return canBase(p,e,m);
  if(m.id==='wish')return readyWish(p,e,b);
  if(['foresight','odor-sleuth'].includes(m.id))return !!side(p,b)&&!!side(e,b)&&!revealed(e,b);
  if(m.id==='swagger')return !!side(p,b)&&!!side(e,b)&&!moveStatusBlocked11(m,e);
  if(conditional(m))return !!side(p,b)&&!!side(e,b)&&mult(m.t,e)>0;
  return canBase(p,e,m);
 };
 const previewBase=damagePreview74;
 damagePreview74=function(a,e,m,opts={}){
  if(!conditional(m)||m.fixedDamage74||opts.ignoreStages||!scoped())return previewBase(a,e,m,opts);
  const n=amount(a,e,m);return previewBase(a,e,n>0?{...m,fixedDamage74:n}:m,opts);
 };
 const hitBase=hit;
 hit=function(a,e,t,power,name,m,...rest){
  const b=state.battle;if(!scoped(b)||!side(a,b)||!side(e,b))return hitBase(a,e,t,power,name,m,...rest);
  sync(b);const s=side(a,b),target=side(e,b),before=e.hp;
  if(genuine(m)&&m.id==='wish'){
   if(!readyWish(a,e,b)){addLog('Desejo indisponível neste confronto.');return {d:0,m:1,critical:false};}
   const result=hitBase(a,e,t,power,name,m,...rest);
   data(b,true).wish[s]={due:b.turn+1,amount:Math.max(1,Math.floor(maxhp(a)/2)),from:a.uid};increment125(b,'heals',a.uid,RECOVERY_LIMIT125);
   addLog(DB[a.n].name+' deixou um Desejo para a próxima rodada.');return {...result,m:1};
  }
  if(genuine(m)&&['foresight','odor-sleuth'].includes(m.id)){
   if(protectedNow(e,b)){addLog(DB[e.n].name+' bloqueou '+name+' com Proteção.');return {d:0,m:0,critical:false};}
   if(revealed(e,b)){addLog('O adversário já foi revelado.');return {d:0,m:1,critical:false};}
   const result=hitBase(a,e,t,power,name,m,...rest);data(b,true).reveal[target]=e.uid;addLog(DB[e.n].name+' foi revelado por '+name+'.');return {...result,m:1};
  }
  let result;
  if(conditional(m)){
   const n=amount(a,e,m,b);
   if(n<=0){addLog(DB[a.n].name+' tentou '+name+', mas a condição do golpe não foi satisfeita.');return {d:0,m:mult(t,e),critical:false};}
   if(m.id!=='endeavor')data(b).hits[s].used=true;
   // Native hit preserves capture clamp, Protect, damage logs, metrics and FX.
   result=hitBase(a,e,t,power,name,{...m,fixedDamage74:n},...rest);
  }else result=hitBase(a,e,t,power,name,m,...rest);
  const loss=Math.max(0,before-e.hp);
  if(loss>0&&m&&['physical','special'].includes(m.category)&&state.battle===b){
   data(b,true).hits[target]={from:a.uid,to:e.uid,turn:b.turn,category:m.category,damage:loss,used:false};
  }
  return result;
 };
 const baseScore=score39;
 score39=function(p,e,m,mode,c){
  const b=state.battle;if(!genuine(m)||!scoped(b))return baseScore(p,e,m,mode,c);
  if(m.id==='swagger'){
   if(!canUseMove11(p,e,m)||e.hp<maxhp(e)*.4||p.hp<maxhp(p)*.4)return 0;
   // Favor special foes; giving a strong physical attacker +2 attack is unsafe.
   const physical=Math.max(0,...getMoves(e).filter(x=>x.category==='physical'&&!conditional(x)).map(x=>estimatedDamage11(e,p,x)));
   const special=Math.max(0,...getMoves(e).filter(x=>x.category==='special'&&!conditional(x)).map(x=>estimatedDamage11(e,p,x)));
   return physical*1.65>=p.hp*.6||physical>=special*.8?0:.44;
  }
  if(m.id==='wish'){
   if(!readyWish(p,e,b)||p.hp>maxhp(p)*.72)return 0;
   const danger=(c?.incoming||0);return p.hp>danger*1.55&&danger<maxhp(p)*.36?.65+(1-p.hp/maxhp(p))*.34:0;
  }
  if(['foresight','odor-sleuth'].includes(m.id)){
   if(!canUseMove11(p,e,m))return 0;
   const options=getMoves(p).filter(x=>!conditional(x)&&x.category!=='status'&&['N','L'].includes(x.t));
   return DB[e.n].code.includes('H')&&options.length&&(c?.best||0)<e.hp*.45?.75:((battleStages11(e).eva||0)>=2?.4:0);
  }
  if(conditional(m)){
   if(!canUseMove11(p,e,m))return 0;
   if(m.id==='endeavor'){const n=amount(p,e,m,b);return n>0?1.95*Math.min(1,n/Math.max(1,e.hp)):0;}
   // Select before the opponent acts. Do not peek at its chosen move, infer a
   // risk from known attacking possibilities and require survival of the hit.
   const known=getMoves(e).filter(x=>x.category!=='status'&&!conditional(x)&&movePower74(x)>0&&mult(x.t,p)>0);
   const expected=known.map(x=>({x,d:estimatedDamage11(e,p,x)})).sort((a,z)=>z.d-a.d);
   const strongest=expected[0];if(!strongest||strongest.x.category!==m.conditional249||strongest.d<=0||strongest.d>=p.hp*.70)return 0;
   const possible=2*strongest.d;return possible>0?(mode==='safe'?.7:1)*1.6*Math.min(1,possible/Math.max(1,e.hp)):0;
  }
  return baseScore(p,e,m,mode,c);
 };
 const actorBase=performActor12;
 performActor12=function(s,b,...a){if(scoped(b))sync(b);return actorBase(s,b,...a);};
 function resolveWish(b=state.battle){
  const q=data(b);if(!q)return false;let healed=false;
  for(const s of sides){const w=q.wish[s];if(!w||w.due>b.turn)continue;delete q.wish[s];
   const p=actor(s,b);if(!p||p.hp<=0)continue;
   const heal=Math.min(w.amount,maxhp(p)-p.hp);if(heal>0){p.hp+=heal;healed=true;addLog(DB[p.n].name+' recebeu o Desejo: '+heal+' PV.');}
  }
  return healed;
 }
 const finishBase=finishRound12;
 finishRound12=function(b,e){
  if(scoped(b)&&state.battle===b&&b.enemy===e){
   if(window.PokemonLacosFieldMoves246?.residual(b))return;
   if(state.battle===b&&b.enemy===e)resolveWish(b);
  }
  return finishBase(b,e);
 };
 const norm=normalize;
 normalize=function(s){
  const out=norm(s),b=out.battle,q=b?.tactics249;
  if(!q)return out;if(b.region188!=='johto'||b.raid124Token||typeof q!=='object'){delete b.tactics249;return out;}
  const fixed={hits:{},wish:{},reveal:{},entrants:{}};const uids={ally:out.active,enemy:b.enemy?.uid};
  const uid=v=>typeof v==='string'&&/^[a-z0-9]{1,100}$/.test(v);
  for(const k of sides){
   fixed.entrants[k]=uid(q.entrants?.[k])?q.entrants[k]:uids[k];
   if(q.reveal?.[k]===uids[k]&&fixed.entrants[k]===uids[k])fixed.reveal[k]=uids[k];
   const h=q.hits?.[k];if(h&&h.from===uids[other(k)]&&h.to===uids[k]&&h.turn===b.turn&&['physical','special'].includes(h.category)&&Number.isInteger(h.damage)&&h.damage>0&&h.damage<=10000)fixed.hits[k]={from:h.from,to:h.to,turn:h.turn,category:h.category,damage:h.damage,used:h.used===true};
   const w=q.wish?.[k];if(w&&uid(w.from)&&Number.isInteger(w.due)&&w.due>=b.turn&&w.due<=b.turn+1&&Number.isInteger(w.amount)&&w.amount>0&&w.amount<=1000)fixed.wish[k]={from:w.from,due:w.due,amount:w.amount};
  }
  b.tactics249=fixed;return out;
 };
 const infoBase=moveInfo79;
 moveInfo79=function(m){const h=infoBase(m);return conditional(m)?h.replace(/<b>0<\/b><small>Potência<\/small>/,'<b>Cond.</b><small>Potência</small>'):h;};
 window.PokemonLacosTactical249=Object.freeze({amount,resolveWish,sync,revealed});
})();
