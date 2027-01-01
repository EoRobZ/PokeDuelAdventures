'use strict';
// Private diagnostic module. Flag enables snapshots ONLY on native new
// battle constructors; loaded legacy battles are never retrofitted.
// Snapshot is battle-owned, never copied into captured Pokémon.
(function(){
 if(window.PokemonLacosJohtoSandbox221!==true||window.PokemonLacosJohtoMoves234!==true||(window.PokemonLacosComposed322!==true&&window.PokemonLacosUnified326!==true)||!(KEY===HOENN_INACTIVE_STORAGE260||(hoennEnabled260()&&KEY===HOENN_STORAGE260)))return;
 const legacyGet=getMoves;
 const plan=(p,ctx)=>p&&p.n>=152&&p.n<=251&&johtoRow199(p.n)?planEnemy273(johtoRow199(p.n),p.lv,ctx):null;
 const ctxFor=(q)=>q.source==='field'||q.source==='journey'&&q.method!=='trainer'?'wild':'trainer';
 // Legacy and HOLD records explicitly carry no frozen technique list: native
 // beginner107 and special-case restrictions must remain untouched.
 function slotRecord(p,slot,q){
  const policy=window.PokemonLacosEnemyPolicy284;
  const expected=p.n>=152?policy.legal[p.n][ctxFor(q)].filter(e=>e[0]<=p.lv).at(-1):[1,'legacy',policy.legacy[p.n]];
  return {uid:p.uid,n:p.n,lv:p.lv,slot,mode:expected[1],slots:expected[1]==='legal'?expected[2].slice():null};
 }
 function init(b,source,practiceProof=null){
  if(window.PokemonLacosEnemySnapshots284!==true||!b||b!==state.battle||b.enemyLoadout284||b.region188!=='johto'||regionId188(state)!=='johto'||!sandboxRegion221(state)||b.turn!==0||b.raid124Token)return;
  const q={version:3,source,kind:b.kind,route:state.route,reservePending:source==='campaign',records:[]};
  if(source==='field'&&window.PokemonLacosField233.verified(b,state)){q.token=b.johtoField233.token;q.method=b.johtoField233.method;}
  else if(source==='journey'&&b.journeyNode&&b.johtoSource221?.route===state.route&&(b.journeyTrainer&&b.johtoSource221.method==='trainer'||!b.journeyTrainer&&captureEncounter168(b,state))){q.index=b.journeyIndex;q.stage=state.journey.stageKey;q.method=b.johtoSource221.method;}
  else if(source==='practice'&&verifiedPractice184(b,state)){q.stage=b.prep184.stage;}
  else if(source==='campaign'&&campaignBattle(b,state)){q.stage=b.stage;}
  else return;
  q.sourceProof=window.PokemonLacosEnemySource291.create(b,q,state,practiceProof);
  if(q.sourceProof===undefined||!window.PokemonLacosEnemySource291.validate(b,q,state))return;
  q.records.push(slotRecord(b.enemy,source==='campaign'?b.index:null,q));
  b.enemyLoadout284=q;
 }
 // aiRoster75's new-instance branch calls this before its first return.
 // No reconstruction of already loaded reserves, no earlier random draws.
 function initReserve(b,r){
  const q=b?.enemyLoadout284;
  if(!q||q.source!=='campaign'||!q.reservePending||b!==state.battle)return;
  for(const [i,p] of r.reserve.entries())if(p)q.records.push(slotRecord(p,i,q));
  q.reservePending=false;
 }
 function record(p,b=state?.battle){
  if(!b||!p||p!==b.enemy&&!b.aiRoster75?.reserve?.includes(p)||ownsMon79(p))return null;
  const r=b.enemyLoadout284?.records?.find(x=>x.uid===p.uid);
  return r&&r.n===p.n&&r.lv===p.lv?r:null;
 }
 const legalRecord=(p,b=state?.battle)=>{const r=record(p,b);return r?.mode==='legal'?r:null};
 function semantic(s){
  if(!window.PokemonLacosEnemySchema284.valid(s))return false;
  const b=s?.battle,q=b?.enemyLoadout284;if(!q)return true;
  if(!window.PokemonLacosEnemySource291.validate(b,q,s))return false;
  if(q.source==='field'&&!window.PokemonLacosField233.verified(b,s))return false;
  if(q.source==='practice'&&!verifiedPractice184(b,s))return false;
  if(q.source==='journey'&&!(b.journeyTrainer&&q.method==='trainer'&&trainerEncounter168(b,s)||!b.journeyTrainer&&captureEncounter168(b,s)))return false;
  for(const r of q.records){
   const p={n:r.n,lv:r.lv},proposal=plan(p,ctxFor(q));
   if(r.mode==='legal'){
    if(!(proposal?.status==='CANDIDATE_NATIVE_REHEARSAL'||proposal?.blockers.includes('no_legal_supported_direct_attack_do_not_invent'))||r.slots.some(id=>!proposal.legal.includes(id)||!MOVE_DB_12[id]))return false;
   }else if(r.mode==='hold'){
    if(proposal?.status!=='HOLD_NOT_ACTIVE'||r.slots!==null)return false;
   }else if(proposal||r.slots!==null)return false;
  }
  return true;
 }
 const validBase=valid;
 valid=function(s){return validBase(s)&&semantic(s)};
 getMoves=function(p){const r=legalRecord(p);return r?r.slots.map(id=>({...MOVE_DB_12[id]})):legacyGet(p);};
 const after=chooseAutoMove,canBase=canUseMove11;
 const WAIT={id:'wait-enemy284',name:'Aguardar ação',category:'status',t:'N',power:0,basePower:0,accuracy:1};
 function allowed(a,m,r){return !!m&&r.slots.includes(m.id);}
 function immune(a,e,m,r){
  const forced=window.PokemonLacosVolatile254?.forced(a,state.battle,busy?state.battle.turn:state.battle.turn+1);
  if(!allowed(a,m,r)||m.category==='status'||mult(m.t,e)!==0||forced)return false;
  // Ask the native selector whether immunity alone prevents this legal move.
  // Other native restrictions (e.g. sleep-only Snore) must still apply.
  const realMult=mult;
  try{mult=(t,target)=>t===m.t&&target===e?1:realMult(t,target);return canBase(a,e,m);}
  finally{mult=realMult;}
 }
 function select(a,e,side='enemy'){
  const r=side==='enemy'?legalRecord(a):null,m=after(a,e,side);
  if(!r)return m;
  // A forced move is from the same saved slots, as negotiated by native
  // Encore. Do not substitute a more profitable action.
  if(allowed(a,m,r)&&canBase(a,e,m))return m;
  const moves=getMoves(a),usable=moves.find(x=>canBase(a,e,x));
  if(usable)return usable;
  const attempted=moves.find(x=>immune(a,e,x,r));if(attempted)return {...attempted,immuneAttempt284:true};
  // All status actions blocked, or no valid direct move: an actual no-action.
  // No damage, no movesUsed increment, no fabricated last action/cooldown.
  return {...WAIT};
 }
 chooseAutoMove=select;
 canUseMove11=function(a,e,m){
  const r=legalRecord(a);if(!r)return canBase(a,e,m);
  if(m?.immuneAttempt284===true&&immune(a,e,m,r))return true;
  if(m?.id===WAIT.id)return false; // reselect at actual action time
  return allowed(a,m,r)&&canBase(a,e,m);
 };
 function correct(a,e,m,b,side){
  const r=side==='enemy'?legalRecord(a,b):null;if(!r)return m;
  if(m?.id===WAIT.id||allowed(a,m,r))return m;
  return select(a,e,side);
 }
 // Native 80-round safety guard terminates ordinary fights as real losses,
 // never as victories. Its protected wild exception must not silently
 // sacrifice priority creatures: pause that encounter at the same cap
 // instead, leaving balls/capture state/HP intact for manual decision.
 const nativeAttack=attack,previousCanRun=canRunJourney66,previousResume=resumeJourney66,previousSchedule=schedule;
 function protectedPause(b=state.battle){return b?.enemyLoadout284?.protectedPause||null;}
 function resumeWithNewLead(){
  const b=state.battle,pause=protectedPause(b),ally=current();
  if(!pause||!ally||ally.hp<=0||ally.uid===pause.allyUid)return false;
  delete b.enemyLoadout284.protectedPause;
  const record=b.guard125?.rounds?.find(x=>x[0]===b.enemy.uid);if(record)record[1]=0;
  state.settings.chain=pause.chain;state.journey.paused=pause.journeyPaused;b.paused=false;
  addLog('Confronto protegido retomado com novo Pokémon ativo.');save();return true;
 }
 canRunJourney66=function(...args){return !protectedPause()&&previousCanRun(...args);};
 resumeJourney66=function(...args){if(!protectedPause())return previousResume(...args);};
 schedule=function(...args){
  const b=state.battle;
  if(protectedPause(b)&&!resumeWithNewLead()){
   b.paused=true;state.settings.chain=false;clearTimeout(timer);timer=null;return;
  }
  return previousSchedule(...args);
 };
 attack=function(...a){
  const b=state.battle,e=b?.enemy;
  if(protectedPause(b)&&!resumeWithNewLead())return;
  if(b&&!busy&&!b.paused&&e?.hp>0&&current()?.hp>0&&legalRecord(e,b)&&count125(b,'rounds',e.uid)>=DUEL_LIMIT125&&b.kind==='wild'&&!trainerEncounter168(b)&&state.settings.autoCapture&&priorityCapture24(e)){
   b.enemyLoadout284.protectedPause={allyUid:current().uid,enemyUid:e.uid,turn:b.turn,chain:!!state.settings.chain,journeyPaused:!!state.journey.paused};
   clearTimeout(timer);timer=null;b.paused=true;state.settings.chain=false;
   addLog('Confronto protegido pausado após '+DUEL_LIMIT125+' rodadas, sem perder o encontro. Revise as opções de captura ou retirada.');save();render();schedule();return;
  }
  return nativeAttack(...a);
 };
 // game.js load runs early. If the structural gate accepted a forged but
 // semantically invalid move, fail closed before scheduled actions/imports.
 if((window.PokemonLacosEnemyPending284&&JSON.stringify(state?.battle?.enemyLoadout284)!==window.PokemonLacosEnemyLoaded284)||(state?.battle?.enemyLoadout284&&!semantic(state))){
  SAVE99.blocked=true;SAVE99.status='damaged';SAVE99.detail='Snapshot adversário inválido. Arquivo preservado.';
  clearTimeout(timer);timer=null;state.settings.chain=false;if(state.battle)state.battle.paused=true;
 }else if(protectedPause()){state.battle.paused=true;state.settings.chain=false;clearTimeout(timer);timer=null;}
 window.PokemonLacosEnemyPending284=false;delete window.PokemonLacosEnemyLoaded284;
 window.PokemonLacosEnemy284=Object.freeze({init,initReserve,record,semantic,correct,canWait:(a,b)=>!!legalRecord(a,b)});
})();
