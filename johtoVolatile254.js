'use strict';
// Private single-battle Johto trial: UID-scoped volatile effects, using the
// existing scheduler, action/accuracy, damage, capture, and faint boundaries.
// No new rewards, no changes to Kanto or the six-versus-one raid engine.
(function(){
 if(window.PokemonLacosJohtoSandbox221!==true||window.PokemonLacosJohtoMoves234!==true)return;
 const sides=['ally','enemy'], other=s=>s==='ally'?'enemy':'ally';
 const scoped=(b=state.battle)=>!!b&&b===state.battle&&b.region188==='johto'&&!b.raid124Token;
 const actor=(s,b)=>s==='ally'?current():b.enemy;
 function side(p,b=state.battle){if(!scoped(b)||!p)return null;if(p.uid===b.enemy?.uid)return 'enemy';if(p.uid===current()?.uid)return 'ally';return null;}
 const pair=(p,e,b=state.battle)=>!!side(p,b)&&side(e,b)===other(side(p,b));
 const genuine=m=>!!m&&m.johtoOnly234===true;
 const present=(p,k,b=state.battle)=>{const s=side(p,b);return s&&data(b)?.[k]?.[s]?.uid===p.uid?data(b)[k][s]:null;};
 function data(b=state.battle,create=false){
  if(!scoped(b))return null;
  if(!b.volatile254&&create)b.volatile254={entrants:{ally:current()?.uid||'',enemy:b.enemy?.uid||''},last:{},encore:{},rage:{},endure:{},trap:{},perish:{},lastTick:-1};
  return b.volatile254||null;
 }
 function sync(b=state.battle){
  const q=data(b);if(!q)return;
  for(const s of sides){
   const uid=actor(s,b)?.uid||'';
   if(q.entrants[s]===uid)continue;
   q.entrants[s]=uid;
   for(const k of ['last','encore','rage','endure','trap','perish'])delete q[k][s];
   // A trap belongs to the encounter between two exact (living) Pokémon.
   delete q.trap[other(s)];
  }
 }
 const protectedNow=(p,b)=>{const s=side(p,b),x=b?.defense242?.[s]?.protect;return !!s&&x?.until===b.turn;};
 const forbiddenEncore=new Set(['encore','emergency-bite','struggle','mimic','sketch','transform','mirror-move','sleep-talk','assist','metronome']);
 const known=(p,id)=>id&&MOVE_DB_12[id]&&!forbiddenEncore.has(id)?getMoves(p).find(x=>x.id===id)||null:null;
 function lastKnown(p,b=state.battle){const x=present(p,'last',b);return x?known(p,x.id):null;}
 function forced(p,b=state.battle,turn=b?.turn){
  const x=present(p,'encore',b);return x&&x.until>=turn?known(p,x.id):null;
 }
 function enduring(p,b=state.battle){const x=present(p,'endure',b);return !!x&&x.turn===b.turn;}
 function trapped(p,b=state.battle){
  const s=side(p,b),x=present(p,'trap',b),source=s&&actor(other(s),b);
  return !!(x&&source&&source.hp>0&&source.uid===x.from&&!DB[p.n].code.includes('H'));
 }
 function perish(p,b=state.battle){return present(p,'perish',b);}
 function captureProtected(p,b=state.battle){return p===b?.enemy&&p.hp>0&&captureClamp74(p,p.hp)<p.hp;}
 function last(p,m,b){if(!side(p,b)||!m?.id)return;data(b,true).last[side(p,b)]={uid:p.uid,id:m.id,turn:b.turn};}
 function clearRage(p,id,b){const s=side(p,b),q=data(b);if(q&&s&&id!=='rage')delete q.rage[s];}
 const canBase=canUseMove11;
 canUseMove11=function(p,e,m){
  const b=state.battle;if(!m||!pair(p,e,b))return canBase(p,e,m);
  sync(b);
  // The original utility predicate would reject a buff already at its limit,
  // an immune damage move, or a status that cannot be reapplied. Encore must
  // still repeat that exact move and let the real action report failure.
  if(forced(p,b)?.id===m.id)return true;
  if(!genuine(m))return canBase(p,e,m);
  if(m.category==='status'&&window.PokemonLacosControl250.taunted(p,b))return false;
  if(m.id==='encore')return !!lastKnown(e,b)&&!forced(e,b);
  if(m.id==='endure')return !enduring(p,b);
  if(m.id==='mean-look')return !DB[e.n].code.includes('H')&&!trapped(e,b);
  if(m.id==='perish-song')return !perish(p,b)||!perish(e,b);
  return canBase(p,e,m);
 };
 const chooseBase=chooseAutoMove;
 chooseAutoMove=function(p,e,s='ally'){
  const b=state.battle;if(pair(p,e,b)){
   sync(b);const m=forced(p,b,busy?b.turn:b.turn+1);if(m)return m;
  }
  return chooseBase(p,e,s);
 };
 const scoreBase=score39;
 function reserves(s,b){
  return s==='ally'?state.team.filter(x=>x.uid!==current()?.uid&&x.hp>0):
   (b.aiRoster75?.reserve?.filter(x=>x?.hp>0)||[]);
 }
 score39=function(p,e,m,mode,c){
  const b=state.battle;if(!genuine(m)||!pair(p,e,b))return scoreBase(p,e,m,mode,c);
  if(!['encore','endure','mean-look','perish-song'].includes(m.id))return scoreBase(p,e,m,mode,c);
  if(!canUseMove11(p,e,m)||forced(p,b))return 0;
  const s=side(p,b),incoming=c?.incoming||0,best=c?.best||0,low=p.hp<maxhp(p)*.45;
  if(m.id==='encore'){
   const lm=lastKnown(e,b);
   if(!lm||lm.category!=='status'||lm.drain<0||low||incoming>p.hp*.55)return 0;
   return best<e.hp*.55?.48:0;
  }
  if(m.id==='endure'){
   // Resistir gives no free heal or immunity. Only select to buy an
   // actual residual round instead of a pointless survival/damage loop.
   if(captureProtected(e,b)||incoming<p.hp||best>=e.hp)return 0;
   const foeDoom=perish(e,b)?.due===b.turn+1&&!perish(p,b),foeResidual=['poison','burn'].includes(e.status?.kind)&&e.hp<=maxhp(e)/8;
   return foeDoom||foeResidual?.8:0;
  }
  if(m.id==='mean-look'){
   if(low||incoming>p.hp*.35||best>=e.hp*.7)return 0;
   return reserves(other(s),b).length>0&&battleSpeed12(p)>=battleSpeed12(e)?.27:0;
  }
  // Only sing voluntarily if we have an actual safe retreat and the rival
  // cannot do the same. Avoid intentionally sacrificing a last combatant.
  if(mode==='offense'||low||trapped(p,b)||captureProtected(e,b)||best>=e.hp*.4||incoming>=p.hp*.32)return 0;
  const budget=s==='ally'?(b.autoSwitchCount||0)<2:(b.aiRoster75?.switches||0)<2;
  return budget&&reserves(s,b).length>0&&!reserves(other(s),b).length?.46:0;
 };
 const hitBase=hit;
 hit=function(p,e,t,power,name,m,...rest){
  const b=state.battle;if(!pair(p,e,b))return hitBase(p,e,t,power,name,m,...rest);
  sync(b);const s=side(p,b),target=side(e,b);
  last(p,m,b);clearRage(p,m?.id,b);
  // Taunt is authoritative even for our outer wrapper; it must consume the
  // attempted action (including an Encore-selected status), not apply effects.
  if(m?.category==='status'&&(m.blockedByTaunt250||window.PokemonLacosControl250.taunted(p,b)))return hitBase(p,e,t,power,name,m,...rest);
  if(genuine(m)&&m.id==='encore'){
   const move=lastKnown(e,b),q=data(b,true);
   if(protectedNow(e,b)){addLog(DB[e.n].name+' bloqueou Bis com Proteção.');return {d:0,m:0,critical:false};}
   if(!move||forced(e,b)){addLog(DB[p.n].name+' tentou Bis, mas não havia um novo golpe válido para repetir.');return {d:0,m:1,critical:false};}
   const acted=b.control250?.acted?.[target]?.uid===e.uid&&b.control250.acted[target].turn===b.turn||q.last[target]?.turn===b.turn;
   // If the target already acted, count three upcoming action rounds;
   // otherwise count this round plus the two following.
   q.encore[target]={uid:e.uid,id:move.id,until:b.turn+(acted?3:2)};
   addLog(DB[e.n].name+' foi obrigado a repetir '+move.name+' por três rodadas.');return {d:0,m:1,critical:false};
  }
  if(genuine(m)&&m.id==='endure'){
   const q=data(b,true);b.defense242??={};b.defense242[s]??={};
   const d=b.defense242[s],prior=d.protect,now=b.turn,lastTurn=prior?.lastTurn;
   if(lastTurn===now)return {d:0,m:1,critical:false};
   const streak=lastTurn===now-1?Math.min(5,(prior.streak||0)+1):0,success=streak===0||Math.random()<Math.pow(1/3,streak);
   // Shared sequence with Protect and Detect, but explicitly NOT protection.
   d.protect={until:now-1,lastTurn:now,streak};
   if(success)q.endure[s]={uid:p.uid,turn:now};
   else delete q.endure[s];
   addLog(success?DB[p.n].name+' preparou-se para resistir com pelo menos 1 PV.':DB[p.n].name+' não conseguiu repetir a defesa.');
   return {d:0,m:1,critical:false};
  }
  if(genuine(m)&&m.id==='mean-look'){
   if(protectedNow(e,b)){addLog(DB[e.n].name+' bloqueou Olhar maligno com Proteção.');return {d:0,m:0,critical:false};}
   if(DB[e.n].code.includes('H')){addLog(DB[e.n].name+' é imune ao aprisionamento.');return {d:0,m:0,critical:false};}
   if(trapped(e,b)){addLog('O alvo já está aprisionado.');return {d:0,m:1,critical:false};}
   data(b,true).trap[target]={uid:e.uid,from:p.uid};addLog(DB[e.n].name+' não pode trocar ou fugir enquanto '+DB[p.n].name+' permanecer em campo.');
   return {d:0,m:1,critical:false};
  }
  if(genuine(m)&&m.id==='perish-song'){
   const q=data(b,true);let marks=0;
   for(const k of sides){
    const x=actor(k,b);if(x?.hp>0&&!perish(x,b)){q.perish[k]={uid:x.uid,due:b.turn+3};marks++;}
   }
   if(marks)addLog('A Canção do fim marcou '+marks+' Pokémon em campo: três rodadas para trocar.');
   else addLog('A Canção do fim já está ressoando; a contagem não reinicia.');
   return {d:0,m:1,critical:false};
  }
  const out=hitBase(p,e,t,power,name,m,...rest);
  if(genuine(m)&&m.id==='rage'&&out?.m>0&&p.hp>0){
   const q=data(b,true);if(q.rage[s]?.uid!==p.uid)addLog(DB[p.n].name+' entrou em Fúria.');
   q.rage[s]={uid:p.uid};
  }
  return out;
 };
 const damageBase=damage;
 damage=function(p,e,t,power,m,...a){
  const out=damageBase(p,e,t,power,m,...a),b=state.battle;
  if(!pair(p,e,b)||m?.category==='status'||!out||out.d<=0)return out;
  sync(b);
  let result=out;
  if(enduring(e,b)&&out.d>=e.hp){
   result={...out,d:Math.max(0,e.hp-1)};addLog(DB[e.n].name+' resistiu ao golpe.');
  }
  // This is the native per-strike damage function, not a prediction. Only a
  // direct hit that actually removes HP and leaves Rage's owner conscious
  // increases Attack; recoil, poison, weather and hazards bypass it.
  if(result.d>0&&result.d<e.hp&&present(e,'rage',b)){
   applyStages11(e,p,{stages:{target:'self',atk:1}});
  }
  return result;
 };
 const nativeActor=performActor12;
 performActor12=function(s,b,hint=null,expectedUid=null,...a){
  if(!scoped(b))return nativeActor(s,b,hint,expectedUid,...a);
  sync(b);const p=actor(s,b),uid=p?.uid,prior=state.profile?.metrics?.movesUsed||0;
  const activeForce=forced(p,b,b.turn),selected=activeForce||hint,expected=activeForce?uid:expectedUid;
  const out=nativeActor(s,b,selected,expected,...a);
  // Also record real misses (hit was not called); do not record an item or a
  // status skip or mistakenly give the incoming replacement the old move.
  if(state.battle===b&&actor(s,b)?.uid===uid&&(state.profile?.metrics?.movesUsed||0)>prior){
   const id=s==='ally'?b.lastAllyMove:b.lastEnemyMove;
   if(id){last(p,{id},b);clearRage(p,id,b);}
  }
  sync(b);return out;
 };
 const switchBase=tacticalSwitch11;
 tacticalSwitch11=function(p,e){
  const b=state.battle;if(pair(p,e,b)){
   sync(b);if(trapped(p,b))return null;
   if(perish(p,b)?.due<=b.turn+1&&state.tactics39.mode!=='offense'&&(b.autoSwitchCount||0)<2){
    const next=chooseBestSwitch(e,p.uid);if(next?.hp>0)return next;
   }
  }
  return switchBase(p,e);
 };
 const enemyChoiceBase=aiEnemyChoice75;
 aiEnemyChoice75=function(b,p){
  if(scoped(b)){
   sync(b);if(trapped(b.enemy,b))return -1;
   if(perish(b.enemy,b)?.due<=b.turn+1){
    const r=aiRoster75(b);if(r&&r.switches<2){
     const options=r.reserve.map((e,i)=>({e,i})).filter(x=>x.e?.hp>0).sort((a,z)=>aiMatch75(z.e,p)-aiMatch75(a.e,p));
     if(options.length)return options[0].i;
    }
   }
  }
  return enemyChoiceBase(b,p);
 };
 const enemySwitchBase=aiEnemySwitch75;
 aiEnemySwitch75=function(b,i){
  if(scoped(b)&&b.enemy.hp>0&&trapped(b.enemy,b))return false;
  const out=enemySwitchBase(b,i);sync(b);return out;
 };
 const actionBase=action;
 action=function(el){
  if(el?.dataset?.act==='flee'&&scoped()&&trapped(current())){notify('Olhar maligno impede fugir enquanto o adversário estiver em campo.');return false;}
  return actionBase(el);
 };
 function residual(b=state.battle){
  if(!scoped(b))return false;
  sync(b);const q=data(b);if(!q||q.lastTick===b.turn||b.turn<=0)return false;
  q.lastTick=b.turn;
  // Both currently marked battlers resolve simultaneously. Respect the
  // capture clamp before any enemy KO, and the existing faint/roster rules.
  let changed=false;
  for(const s of sides){
   const p=actor(s,b),v=perish(p,b);if(!v||p.hp<=0)continue;
   if(v.due>b.turn){addLog(DB[p.n].name+' · Canção do fim: '+(v.due-b.turn));continue;}
   delete q.perish[s];const d=captureClamp74(p,p.hp,true);p.hp=Math.max(0,p.hp-d);changed=true;
   addLog(DB[p.n].name+(p.hp<=0?' desmaiou pela Canção do fim.':' resistiu com 1 PV para a tentativa de captura.'));
  }
  if(!changed)return false;
  // If both were marked and the player's last companion fainted, a draw
  // must never be credited as a win; retreat follows the native defeat path.
  if(current()?.hp<=0&&!autoSwitchFainted(b.enemy)){endBattle(false);return true;}
  if(b.enemy.hp<=0){endBattle(true);return true;}
  sync(b);return false;
 }
 const finishBase=finishRound12;
 finishRound12=function(b,e){
  if(scoped(b)&&b.enemy===e){
   // Resolve existing field residuals once; the earlier wrappers also run
   // the guarded residual function, so no duplicate ticks after this call.
   if(window.PokemonLacosFieldMoves246?.residual(b))return;
   if(residual(b))return;
  }
  return finishBase(b,e);
 };
 const normBase=normalize;
 normalize=function(s){
  const out=normBase(s),b=out.battle,q=b?.volatile254;
  if(!q)return out;if(b.region188!=='johto'||b.raid124Token||typeof q!=='object'){delete b.volatile254;return out;}
  const uids={ally:out.active,enemy:b.enemy?.uid};
  const uid=v=>typeof v==='string'&&/^[a-z0-9]{1,100}$/.test(v);
  const fixed={entrants:{},last:{},encore:{},rage:{},endure:{},trap:{},perish:{},lastTick:Number.isInteger(q.lastTick)&&q.lastTick>=-1&&q.lastTick<=b.turn?q.lastTick:-1};
  for(const k of sides){
   fixed.entrants[k]=uid(q.entrants?.[k])?q.entrants[k]:uids[k];
   if(fixed.entrants[k]!==uids[k])continue;
   const x=q.last?.[k];if(x?.uid===uids[k]&&typeof x.id==='string'&&MOVE_DB_12[x.id]&&Number.isInteger(x.turn)&&x.turn>=0&&x.turn<=b.turn)fixed.last[k]={uid:x.uid,id:x.id,turn:x.turn};
   const e=q.encore?.[k];if(e?.uid===uids[k]&&typeof e.id==='string'&&MOVE_DB_12[e.id]&&!forbiddenEncore.has(e.id)&&Number.isInteger(e.until)&&e.until>=b.turn&&e.until<=b.turn+3)fixed.encore[k]={uid:e.uid,id:e.id,until:e.until};
   if(q.rage?.[k]?.uid===uids[k])fixed.rage[k]={uid:uids[k]};
   if(q.endure?.[k]?.uid===uids[k]&&q.endure[k].turn===b.turn)fixed.endure[k]={uid:uids[k],turn:b.turn};
   const t=q.trap?.[k];if(t?.uid===uids[k]&&t.from===uids[other(k)]&&q.entrants?.[other(k)]===uids[other(k)])fixed.trap[k]={uid:t.uid,from:t.from};
   const p=q.perish?.[k];if(p?.uid===uids[k]&&Number.isInteger(p.due)&&p.due>=b.turn&&p.due<=b.turn+3)fixed.perish[k]={uid:p.uid,due:p.due};
  }
  b.volatile254=fixed;return out;
 };
 const arenaBase=arena;
 arena=function(...a){
  const html=arenaBase(...a),b=state.battle,q=data(b);if(!q)return html;
  const labels=[];
  for(const s of sides){
   const p=actor(s,b),label=s==='ally'?'Equipe':'Adversário';
   if(!p)continue;
   if(forced(p,b))labels.push(label+' · Bis');
   if(present(p,'rage',b))labels.push(label+' · Fúria');
   if(enduring(p,b))labels.push(label+' · Resistir');
   if(trapped(p,b))labels.push(label+' · Aprisionado');
   if(perish(p,b))labels.push(label+' · Canção '+Math.max(0,perish(p,b).due-b.turn));
  }
  if(!labels.length)return html;const text=labels.map(esc).join(' · ');
  if(html.includes('class="field-conditions246"'))return html.replace(/(<div class="field-conditions246"[^>]*>[^<]*)(<\/div>)/,'$1 · '+text+'$2');
  return html.replace(/(<div class="arena [^"]*"[^>]*>)/,'$1<div class="field-conditions246" role="status" style="position:absolute;top:44px;left:50%;transform:translateX(-50%);z-index:2;background:#102536c9;border:1px solid #9d875b;border-radius:9px;font-size:11px;padding:4px 9px;max-width:80%;text-align:center;pointer-events:none;color:#ffe6b5">'+text+'</div>');
 };
 window.PokemonLacosVolatile254=Object.freeze({sync,forced,enduring,trapped,perish,residual});
})();
