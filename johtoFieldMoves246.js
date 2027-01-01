'use strict';
// DEV only: single-battle volatile effects, distinct from the experimental 6x1 raid motor.
// All residual/entry damage uses the native capture guard; no new global state or rewards.
(function(){
 if(window.PokemonLacosJohtoSandbox221!==true||window.PokemonLacosJohtoMoves234!==true)return;
 const ids=new Set(['rapid-spin','spikes','leech-seed','sandstorm']);
 const trial=m=>!!m&&ids.has(m.id)&&m.johtoOnly234===true;
 const scoped=b=>!!b&&b===state.battle&&b.region188==='johto'&&!b.raid124Token;
 const actor=(side,b)=>side==='ally'?current():b.enemy;
 const other=side=>side==='ally'?'enemy':'ally';
 function side(p,b=state.battle){if(!scoped(b)||!p)return null;if(p.uid===b.enemy?.uid)return 'enemy';if(p.uid===current()?.uid)return 'ally';return null;}
 function data(b=state.battle,create=false){if(!scoped(b))return null;if(!b.field246&&create)b.field246={spikes:{ally:0,enemy:0},seed:{},entrants:{ally:current()?.uid||'',enemy:b.enemy?.uid||''},lastTick:-1};return b.field246||null;}
 const protectedNow=(p,b)=>{const s=side(p,b),x=b?.defense242?.[s]?.protect;return !!s&&x?.until===b.turn;};
 const grounded=p=>!!p&&!DB[p.n].code.includes('V')&&abilityKey74(p)!=='levitate';
 const sandImmune=p=>/[RTM]/.test(DB[p.n].code);
 function hurt(p,fraction,reason){if(!p||p.hp<=0)return 0;const d=Math.min(p.hp,captureClamp74(p,Math.max(1,Math.floor(maxhp(p)*fraction)),true));p.hp-=d;if(d)addLog(DB[p.n].name+' perdeu '+d+' PV · '+reason+'.');return d;}
 function entry(b,s){
  const q=data(b),p=actor(s,b);if(!q||!p||q.entrants[s]===p.uid)return 0;
  q.entrants[s]=p.uid;
  if(q.seed[s]&&q.seed[s]!==p.uid)delete q.seed[s];
  const layer=q.spikes[s];return layer&&grounded(p)?hurt(p,[0,1/8,1/6,1/4][layer],'Espinhos'):0;
 }
 function sync(b){
  if(!scoped(b)||!b.field246)return false;
  // Incoming opponents may faint to hazards; let native battle completion award
  // and advance precisely once. Party replacements are selected normally.
  entry(b,'enemy');if(b.enemy.hp<=0){endBattle(true);return true;}
  entry(b,'ally');
  for(let i=0;i<6&&current()?.hp<=0;i++){
   if(!autoSwitchFainted(b.enemy)){endBattle(false);return true;}
   entry(b,'ally');
  }
  return !current()||current().hp<=0;
 }
 const canBase=canUseMove11;
 canUseMove11=function(p,e,m){
  if(!trial(m)||!scoped(state.battle))return canBase(p,e,m);
  const b=state.battle,s=side(p,b),t=side(e,b),q=data(b);
  if(m.id==='spikes')return !!s&&!!t&&(q?.spikes[t]||0)<3;
  if(m.id==='leech-seed')return !!s&&!!t&&!DB[e.n].code.includes('G')&&q?.seed[t]!==e.uid;
  if(m.id==='sandstorm')return state.battle.weather!=='Areia';
  return canBase(p,e,m);
 };
 const hitBase=hit;
 hit=function(p,e,t,power,name,m,...rest){
  const b=state.battle;if(!trial(m)||!scoped(b))return hitBase(p,e,t,power,name,m,...rest);
  const s=side(p,b),target=side(e,b);
  if(m.id==='spikes'){
   if(s&&target&&canUseMove11(p,e,m)){const q=data(b,true);q.spikes[target]++;addLog('Espinhos espalhados pelo lado '+(target==='ally'?'da equipe':'adversário')+' · '+q.spikes[target]+'/3.');}
   return {d:0,m:1,critical:false};
  }
  if(m.id==='leech-seed'){
   if(protectedNow(e,b)){addLog(DB[e.n].name+' bloqueou a semente com Proteção.');return {d:0,m:0,critical:false};}
   if(DB[e.n].code.includes('G')){addLog(DB[e.n].name+' é imune à semente.');return {d:0,m:0,critical:false};}
   if(s&&target&&canUseMove11(p,e,m)){const q=data(b,true);q.seed[target]=e.uid;addLog(DB[e.n].name+' recebeu uma semente parasita.');}
   return {d:0,m:1,critical:false};
  }
  if(m.id==='sandstorm'){
   const out=hitBase(p,e,t,power,name,m,...rest);if(b.weather==='Areia')data(b,true);return out;
  }
  const out=hitBase(p,e,t,power,name,m,...rest);
  if(m.id==='rapid-spin'&&s&&p.hp>0&&out?.m>0){const q=data(b);
   if(q&&(q.spikes[s]||q.seed[s])){q.spikes[s]=0;delete q.seed[s];addLog(DB[p.n].name+' limpou Espinhos e sementes do próprio lado.');}
   applyStages11(p,e,{stages:{target:'self',spe:1}});
  }
  return out;
 };
 const beforeScore=score39;
 score39=function(p,e,m,mode,c){
  if(!trial(m)||!scoped(state.battle))return beforeScore(p,e,m,mode,c);
  const b=state.battle,s=side(p,b),t=side(e,b),q=data(b),own=s?q?.spikes[s]:0;
  if(m.id==='spikes'){
   const rivals=t==='ally'?state.team.filter(x=>x.hp>0).length-1:(b.aiRoster75?.reserve?.filter(x=>x?.hp>0).length??Math.max(0,(campaignBattle(b)?.team?.length||1)-1));
   return canUseMove11(p,e,m)&&rivals>0&&p.hp>=maxhp(p)*.6?.20+Math.min(.24,rivals*.05):0;
  }
  if(m.id==='leech-seed')return canUseMove11(p,e,m)&&p.hp>maxhp(p)*.35&&e.hp>maxhp(e)*.55?.50:0;
  const base=beforeScore(p,e,m,mode,c);
  return m.id==='rapid-spin'&&base>=0&&s&&(own||q?.seed[s])?base+.55:base;
 };
 const beforeActor=performActor12;
 performActor12=function(s,b,...a){if(sync(b))return {stop:true};return beforeActor(s,b,...a);};
 function residual(b){
  const q=data(b);if(!q||q.lastTick===b.turn||b.turn<=0)return false;
  q.lastTick=b.turn;
  if(sync(b))return true;
  if(b.weather==='Areia'){
   for(const s of ['ally','enemy']){const p=actor(s,b);if(p?.hp>0&&!sandImmune(p))hurt(p,1/16,'Tempestade de areia');}
  }
  // One drain per seeded active target, heal the current source side (the
  // trainer may have legitimately swapped), including when the seed KOs.
  for(const s of ['ally','enemy']){
   const p=actor(s,b),recipient=actor(other(s),b);
   if(p?.hp>0&&q.seed[s]===p.uid){const d=hurt(p,1/8,'Semente parasita');if(d&&recipient?.hp>0){const heal=Math.min(d,maxhp(recipient)-recipient.hp);if(heal>0){recipient.hp+=heal;addLog(DB[recipient.n].name+' recuperou '+heal+' PV pela semente.');}}}
  }
  if(b.enemy.hp<=0){endBattle(true);return true;}
  if(current()?.hp<=0){for(let i=0;i<6&&current()?.hp<=0;i++){if(!autoSwitchFainted(b.enemy)){endBattle(false);return true;}entry(b,'ally');}}
  return false;
 }
 const beforeFinish=finishRound12;
 finishRound12=function(b,e){if(state.battle===b&&b.enemy===e&&scoped(b)&&residual(b))return;return beforeFinish(b,e);};
 const norm=normalize;
 normalize=function(s){
  const out=norm(s),b=out.battle,q=b?.field246;if(!q)return out;
  if(b.region188!=='johto'||b.raid124Token||typeof q!=='object'){delete b.field246;return out;}
  const fixed={spikes:{},seed:{},entrants:{},lastTick:Number.isInteger(q.lastTick)&&q.lastTick>=-1&&q.lastTick<=b.turn?q.lastTick:-1};
  for(const k of ['ally','enemy']){
   fixed.spikes[k]=Number.isInteger(q.spikes?.[k])?Math.max(0,Math.min(3,q.spikes[k])):0;
   const uid=k==='ally'?out.active:b.enemy?.uid;
   fixed.entrants[k]=typeof q.entrants?.[k]==='string'&&q.entrants[k].length<=128?q.entrants[k]:uid;
   if(q.seed?.[k]===uid)fixed.seed[k]=uid;
  }
  b.field246=fixed;return out;
 };
 const oldArena=arena;
 arena=function(...a){const html=oldArena(...a),b=state.battle,q=data(b);if(!q)return html;
  const labels=[];if(b.weather==='Areia')labels.push('Tempestade de areia');for(const s of ['ally','enemy']){const name=s==='ally'?'Equipe':'Adversário';if(q.spikes[s])labels.push(name+' · Espinhos '+q.spikes[s]+'/3');if(q.seed[s])labels.push(name+' · Semente parasita');}
  if(!labels.length)return html;return html.replace(/(<div class="arena [^"]*"[^>]*>)/,'$1<div class="field-conditions246" role="status" style="position:absolute;top:44px;left:50%;transform:translateX(-50%);z-index:2;background:#102536c9;border:1px solid #9d875b;border-radius:9px;font-size:11px;padding:4px 9px;max-width:80%;text-align:center;pointer-events:none;color:#ffe6b5">'+labels.map(esc).join(' · ')+'</div>');
 };
 window.PokemonLacosFieldMoves246=Object.freeze({entry,residual,sync,grounded});
})();
