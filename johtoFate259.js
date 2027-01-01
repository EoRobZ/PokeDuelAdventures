'use strict';
// Private ordinary Johto battle effects. No enemy loadouts, loot, raids,
// public activation, or Kanto changes. The native scheduler/faint engine owns
// all progression and settlement.
(function(){
 if(window.PokemonLacosJohtoSandbox221!==true||window.PokemonLacosJohtoMoves234!==true)return;
 const sides=['ally','enemy'],other=s=>s==='ally'?'enemy':'ally',ROOT_TICKS=8;
 const scoped=(b=state.battle)=>!!b&&b===state.battle&&b.region188==='johto'&&!b.raid124Token;
 const actor=(s,b)=>s==='ally'?current():b.enemy;
 function side(p,b=state.battle){return !scoped(b)||!p?null:p.uid===b.enemy?.uid?'enemy':p.uid===current()?.uid?'ally':null;}
 const pair=(a,e,b=state.battle)=>!!side(a,b)&&side(e,b)===other(side(a,b));
 const genuine=m=>!!m&&m.johtoOnly234===true;
 const present=m=>genuine(m)&&m.id==='present'&&m.present259===true&&!m.presentRolled259;
 const forced=(p,b=state.battle,turn=b?.turn)=>window.PokemonLacosVolatile254?.forced(p,b,turn);
 const captureProtected=(p,b=state.battle)=>p===b?.enemy&&p.hp>0&&captureClamp74(p,p.hp)<p.hp;
 const protectedNow=(p,b)=>{const s=side(p,b);return !!s&&b.defense242?.[s]?.protect?.until===b.turn;};
 function data(b=state.battle,create=false){
  if(!scoped(b))return null;
  if(!b.fate259&&create)b.fate259={roots:{},bond:{},heals:[],entrants:{ally:current()?.uid||'',enemy:b.enemy?.uid||''},lastTick:-1};
  return b.fate259||null;
 }
 function sync(b=state.battle){
  const q=data(b);if(!q)return;
  for(const s of sides){const id=actor(s,b)?.uid||'';if(q.entrants[s]!==id){q.entrants[s]=id;delete q.roots[s];delete q.bond[s];}}
 }
 function rooted(p,b=state.battle){const s=side(p,b),q=data(b);return !!s&&q?.roots[s]===p.uid&&q.entrants[s]===p.uid;}
 function armed(p,b=state.battle){const s=side(p,b),q=data(b),x=q?.bond[s];return !!s&&x?.uid===p.uid&&q.entrants[s]===p.uid;}
 function heals(p,b=state.battle){return data(b)?.heals.find(x=>x[0]===p.uid)?.[1]||0;}
 function increment(p,b){const q=data(b,true),r=q.heals.find(x=>x[0]===p.uid);if(r)r[1]=Math.min(ROOT_TICKS,r[1]+1);else if(q.heals.length<64)q.heals.push([p.uid,1]);}
 const keys=Object.keys(freshBattleStages12().ally);
 const clampStage=v=>Math.max(-6,Math.min(6,Math.trunc(Number(v)||0)));
 const differs=(a,e)=>keys.some(k=>clampStage(battleStages11(a)[k])!==clampStage(battleStages11(e)[k]));
 let activeAction=null,mutual=null;
 const repeating=(p,b)=>activeAction?.b===b&&activeAction.uid===p.uid&&activeAction.oldBond===true;
 const nativeMult=mult;
 mult=function(t,e){
  // Ingrain grounds its owner even if aerial or Levitate in a future roster.
  if(t==='T'&&e&&rooted(e))return typeMultiplier74(t,DB[e.n].code.replaceAll('V',''));
  return nativeMult(t,e);
 };
 // Present is a real variable damaging move, including for a freshly caught
 // Delibird (whose reference contains only Present). Do not invent Tackle.
 // It still has zero fixed/base power in the registry, so no damage-only
 // raid fallback and no misleading guaranteed power.
 const damageMoveBase=isDamageMove79;
 isDamageMove79=function(id){return present(MOVE_DB_12[id])||damageMoveBase(id);};
 const canBase=canUseMove11;
 canUseMove11=function(a,e,m){
  const b=state.battle;if(!genuine(m)||!pair(a,e,b))return canBase(a,e,m);
  sync(b);if(forced(a,b)?.id===m.id)return canBase(a,e,m);
  if(m.category==='status'&&window.PokemonLacosControl250.taunted(a,b))return false;
  if(m.id==='psych-up')return differs(a,e);
  if(m.id==='ingrain')return !rooted(a,b)&&heals(a,b)<ROOT_TICKS;
  if(m.id==='destiny-bond')return repeating(a,b)||!armed(a,b);
  // A sole natural Present may legally attempt an immune target (and fail).
  // Avoid teaching a fictional generic emergency attack to Delibird.
  if(present(m))return true;
  return canBase(a,e,m);
 };
 const chooseBase=chooseAutoMove;
 chooseAutoMove=function(a,e,s='ally'){
  const b=state.battle;if(pair(a,e,b)){
   const lock=forced(a,b,busy?b.turn:b.turn+1);if(lock)return lock;
   const moves=getMoves(a),p=moves.find(present);
   if(p&&moves.length===1)return p;
  }
  return chooseBase(a,e,s);
 };
 const probabilities=[[40,.4],[80,.3],[120,.1]];
 const giftRoll=()=>{const n=Math.floor(Math.random()*10);return n<2?0:n<6?40:n<9?80:120;};
 const healAmount=p=>Math.max(1,Math.floor(maxhp(p)/4));
 const rolled=(m,power)=>({...m,basePower:power,power:power/100,presentRolled259:true});
 // Present has a real damaging distribution but zero registered base power.
 // Run the same variable-damage accuracy modifiers as each actual branch,
 // so a Precision Lens and current stages agree with the preview.
 const accuracyBase=moveAccuracyD74;
 moveAccuracyD74=function(a,e,m,opts={}){return accuracyBase(a,e,present(m)?rolled(m,40):m,opts);};
 const previewBase=damagePreview74;
 damagePreview74=function(a,e,m,opts={}){
  if(!present(m)||!a||!e)return previewBase(a,e,m,opts);
  // Deterministic weighted distribution of actual native integer damage
  // previews. Heal is a zero-damage result; report its expectation separately.
  const parts=probabilities.map(([power,chance])=>({chance,p:previewBase(a,e,rolled(m,power),opts)})),x=parts[0].p,last=parts.at(-1).p;
  const avg=k=>parts.reduce((n,row)=>n+row.chance*row.p[k],0);
  const average=avg('average'),critAverage=avg('critAverage'),heal=x.multiplier>0?.2*x.accuracy*Math.min(Math.max(0,maxhp(e)-e.hp),healAmount(e)):0;
  return {...x,power:0,variablePower:true,min:0,max:last.max,average,expected:avg('expected'),critChance:avg('critChance'),critMin:0,critMax:last.critMax,critAverage,single:{min:0,max:last.max,average,critMin:0,critMax:last.critMax,critAverage},effectiveMin:0,effectiveMax:last.effectiveMax,protectedTarget:parts.some(row=>row.p.protectedTarget),healChance:x.multiplier>0?.2:0,expectedTargetHeal:heal};
 };
 const scoreBase=score39;
 function reserveCount(s,b){return s==='ally'?state.team.filter(x=>x.uid!==current()?.uid&&x.hp>0).length:(b.aiRoster75?.reserve?.filter(x=>x?.hp>0).length||0);}
 score39=function(a,e,m,mode,c){
  const b=state.battle;if(!genuine(m)||!pair(a,e,b))return scoreBase(a,e,m,mode,c);
  if(present(m)){
   const v=scoreBase(a,e,m,mode,c);if(mult(m.t,e)<=0)return 0;
   return Math.max(.02,v-2*damagePreview74(a,e,m).expectedTargetHeal/Math.max(1,e.hp));
  }
  if(!['psych-up','ingrain','destiny-bond'].includes(m.id))return scoreBase(a,e,m,mode,c);
  if(!canUseMove11(a,e,m)||window.PokemonLacosControl250.taunted(a,b))return 0;
  const incoming=c?.incoming||0,best=c?.best||0,s=side(a,b);
  if(m.id==='psych-up'){
   const own=battleStages11(a),foe=battleStages11(e),weight={atk:1,def:.8,spa:1,spd:.8,spe:.5,acc:.7,eva:.7,crit:.65};
   const net=keys.reduce((n,k)=>n+(clampStage(foe[k])-clampStage(own[k]))*weight[k],0);
   return net>1.5&&a.hp>incoming*2&&best<e.hp*.72?Math.min(.95,.30+net*.09):0;
  }
  if(m.id==='ingrain'){
   // Rooting to the ground is a commitment: avoid it against an imminent
   // Perish counter or when a powerful opponent will force a retreat.
   const p=b.volatile254?.perish?.[s];if(p?.uid===a.uid)return 0;
   return mode!=='offense'&&a.hp>maxhp(a)*.55&&incoming<a.hp*.28&&best<e.hp*.40?.43:0;
  }
  return !repeating(a,b)&&reserveCount(s,b)>0&&!captureProtected(e,b)&&incoming>=a.hp&&battleSpeed12(a)>=battleSpeed12(e)&&best<e.hp?.85:0;
 };
 const hitBase=hit;
 function afterDirect(a,e,m,b,before,out){
  if(!pair(a,e,b)||m?.category==='status'||before<=0||e.hp>0||a.hp<=0||!(out?.d>0)||!armed(e,b))return out;
  const q=data(b);delete q.bond[side(e,b)];
  const loss=captureClamp74(a,a.hp,true);a.hp=Math.max(0,a.hp-loss);
  addLog(DB[e.n].name+' acionou Laço do destino: '+DB[a.n].name+(a.hp<=0?' também desmaiou.':' permaneceu com 1 PV para a captura.'));
  if(a.hp<=0)mutual={b,attacker:a.uid,target:e.uid,turn:b.turn};
  return out;
 }
 hit=function(a,e,t,power,name,m,...rest){
  const b=state.battle;if(!pair(a,e,b))return hitBase(a,e,t,power,name,m,...rest);
  sync(b);const s=side(a,b),before=e.hp;
  if(m?.category==='status'&&(m.blockedByTaunt250||window.PokemonLacosControl250.taunted(a,b)))return hitBase(a,e,t,power,name,m,...rest);
  if(present(m)){
   if(mult(m.t,e)<=0||protectedNow(e,b))return hitBase(a,e,t,0,name,rolled(m,0),...rest);
   const power=giftRoll(),out=hitBase(a,e,t,power/100,name,rolled(m,power),...rest);
   if(power)return afterDirect(a,e,m,b,before,out);
   if(out?.m>0&&e.hp>0){const heal=Math.min(maxhp(e)-e.hp,healAmount(e));e.hp+=Math.max(0,heal);addLog(heal>0?DB[e.n].name+' recebeu um Presente curativo: +'+heal+' PV.':'O Presente curativo não recuperou PV: alvo já saudável.');}
   return out;
  }
  if(genuine(m)&&m.id==='psych-up'){
   const from=battleStages11(e),to=battleStages11(a),changed=differs(a,e),out=hitBase(a,e,t,power,name,m,...rest);
   for(const k of keys)to[k]=clampStage(from[k]);
   addLog(changed?DB[a.n].name+' copiou todos os estágios de '+DB[e.n].name+'.':'Os estágios já eram idênticos.');
   return {...out,m:1};
  }
  if(genuine(m)&&m.id==='ingrain'){
   const out=hitBase(a,e,t,power,name,m,...rest);
   if(rooted(a,b)||heals(a,b)>=ROOT_TICKS){addLog('Enraizar não pode renovar a recuperação deste confronto.');return {...out,m:1};}
   data(b,true).roots[s]=a.uid;addLog(DB[a.n].name+' criou raízes e não pode trocar ou fugir.');return {...out,m:1};
  }
  if(genuine(m)&&m.id==='destiny-bond'){
   const q=data(b,true),repeat=armed(a,b)||repeating(a,b),out=hitBase(a,e,t,power,name,m,...rest);
   if(repeat){delete q.bond[s];addLog('Laço do destino falhou ao ser repetido.');return {...out,m:1};}
   q.bond[s]={uid:a.uid,turn:b.turn};addLog(DB[a.n].name+' preparou um Laço do destino até sua próxima ação.');return {...out,m:1};
  }
  const out=hitBase(a,e,t,power,name,m,...rest);return afterDirect(a,e,m,b,before,out);
 };
 const actorBase=performActor12;
 performActor12=function(s,b,...args){
  if(!scoped(b))return actorBase(s,b,...args);
  sync(b);const p=actor(s,b),oldBond=armed(p,b),prior=activeAction,priorMutual=mutual;
  if(oldBond)delete data(b).bond[s];
  activeAction={b,uid:p?.uid,oldBond};mutual=null;
  try{return actorBase(s,b,...args);}finally{activeAction=prior;mutual=priorMutual;sync(b);}
 };
 function mutualKO(b,a,e){return scoped(b)&&!!mutual&&mutual.b===b&&mutual.attacker===a.uid&&mutual.target===e.uid&&mutual.turn===b.turn&&a.hp<=0&&e.hp<=0;}
 const switchBase=tacticalSwitch11;
 tacticalSwitch11=function(a,e){if(pair(a,e)){sync();if(rooted(a))return null;}return switchBase(a,e);};
 const enemyChoiceBase=aiEnemyChoice75;
 aiEnemyChoice75=function(b,a){if(scoped(b)){sync(b);if(rooted(b.enemy,b))return -1;}return enemyChoiceBase(b,a);};
 const enemySwitchBase=aiEnemySwitch75;
 aiEnemySwitch75=function(b,i){if(scoped(b)&&b.enemy.hp>0&&rooted(b.enemy,b))return false;const out=enemySwitchBase(b,i);sync(b);return out;};
 const actionBase=action;
 action=function(el){if(el?.dataset?.act==='flee'&&scoped()&&rooted(current())){notify('As raízes impedem a fuga enquanto este Pokémon permanecer em campo.');return false;}return actionBase(el);};
 function residual(b=state.battle){
  sync(b);const q=data(b);if(!q||q.lastTick===b.turn||b.turn<=0)return false;q.lastTick=b.turn;
  for(const s of sides){
   const p=actor(s,b);if(!p||p.hp<=0||!rooted(p,b)||heals(p,b)>=ROOT_TICKS)continue;
   const n=Math.min(maxhp(p)-p.hp,Math.max(1,Math.floor(maxhp(p)/16)));
   if(n>0){p.hp+=n;increment(p,b);addLog(DB[p.n].name+' recuperou '+n+' PV pelas raízes ('+heals(p,b)+'/'+ROOT_TICKS+').');}
  }
  return false;
 }
 const finishBase=finishRound12;
 finishRound12=function(b,e){if(scoped(b)&&b.enemy===e){if(window.PokemonLacosFieldMoves246?.residual(b))return;residual(b);}return finishBase(b,e);};
 const normBase=normalize;
 normalize=function(s){
  const out=normBase(s),b=out.battle,q=b?.fate259;
  if(!q)return out;if(b.region188!=='johto'||b.raid124Token||typeof q!=='object'){delete b.fate259;return out;}
  const uids={ally:out.active,enemy:b.enemy?.uid},validUid=v=>typeof v==='string'&&/^[a-z0-9]{1,100}$/.test(v),spent=new Map();
  if(Array.isArray(q.heals))for(const row of q.heals.slice(0,64))if(Array.isArray(row)&&validUid(row[0])&&Number.isInteger(row[1]))spent.set(row[0],Math.max(spent.get(row[0])||0,Math.min(ROOT_TICKS,Math.max(0,row[1]))));
  const fixed={roots:{},bond:{},heals:[...spent],entrants:{},lastTick:Number.isInteger(q.lastTick)&&q.lastTick>=-1&&q.lastTick<=b.turn?q.lastTick:-1};
  for(const k of sides){
   fixed.entrants[k]=validUid(q.entrants?.[k])?q.entrants[k]:uids[k];if(fixed.entrants[k]!==uids[k])continue;
   if(q.roots?.[k]===uids[k])fixed.roots[k]=uids[k];
   const x=q.bond?.[k];if(x?.uid===uids[k]&&Number.isInteger(x.turn)&&x.turn>=0&&x.turn<=b.turn)fixed.bond[k]={uid:x.uid,turn:x.turn};
  }
  b.fate259=fixed;return out;
 };
 const infoBase=moveInfo79;
 moveInfo79=function(m){const h=infoBase(m);return present(m)?h.replace(/<b>0<\/b><small>Potência<\/small>/,'<b>Variável</b><small>Potência</small>'):h;};
 const arenaBase=arena;
 arena=function(...args){
  const h=arenaBase(...args),b=state.battle,q=data(b);if(!q)return h;
  const labels=[];for(const s of sides){const p=actor(s,b),who=s==='ally'?'Equipe':'Adversário';if(rooted(p,b))labels.push(who+' · Raízes '+heals(p,b)+'/'+ROOT_TICKS);if(armed(p,b))labels.push(who+' · Laço do destino');}
  if(!labels.length)return h;const label=labels.map(esc).join(' · ');
  if(h.includes('class="field-conditions246"'))return h.replace(/(<div class="field-conditions246"[^>]*>[^<]*)(<\/div>)/,'$1 · '+label+'$2');
  return h.replace(/(<div class="arena [^"]*"[^>]*>)/,'$1<div class="field-conditions246" role="status" style="position:absolute;top:44px;left:50%;transform:translateX(-50%);z-index:2;background:#102536c9;border:1px solid #9d875b;border-radius:9px;font-size:11px;padding:4px 9px;max-width:80%;text-align:center;pointer-events:none;color:#ffe6b5">'+label+'</div>');
 };
 window.PokemonLacosFate259=Object.freeze({sync,rooted,armed,heals,residual,mutualKO});
})();
