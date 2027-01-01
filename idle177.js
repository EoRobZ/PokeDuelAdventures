'use strict';
// Treino de campo offline conservador. A viagem real permanece no checkpoint;
// não executa encontros, captura, raids, saques de rota ou passos da história.
(function(){
 const VERSION=1,STEP=3*60*1000,MAX=8*60*60*1000,STORAGE=KEY+'-idle177-clock',MAX_RECEIPTS=20;
 const EXCLUDED=new Set([138,139,140,141,142,144,145,146,147,148,149,150,151]);
 let owner=state,pending=null,applying=false,capturing=false,savePrior=save;
 let ackOwner=state,ackQueued=new Set(),unreadDetailsOpen=false;
 function n(v,limit=Number.MAX_SAFE_INTEGER){return Number.isFinite(v)&&v>=0?Math.min(limit,Math.floor(v)):0;}
 function clock(){return n(Date.now());}
 function profileID(s=state){return typeof s?.profile?.id==='string'&&s.profile.id.length<=120?s.profile.id:'';}
 function normalizeStamp(v,s){
  if(!v||(v.region??'kanto')!==regionId188(s)||v.version!==VERSION||!Number.isSafeInteger(v.at)||v.at<=0||typeof v.eligible!=='boolean'||v.owner!==profileID(s))return null;
  return {version:VERSION,region:v.region??'kanto',owner:v.owner,at:v.at,eligible:v.eligible,route:typeof v.route==='string'?v.route:'',stage:typeof v.stage==='string'?v.stage:'',reason:typeof v.reason==='string'?v.reason.slice(0,160):''};
 }
 function record177(x){
  if(!x||typeof x.id!=='string'||!Number.isSafeInteger(x.from)||!Number.isSafeInteger(x.until)||x.until<x.from)return null;
  return {id:x.id.slice(0,160),region:x.region??'kanto',stage:typeof x.stage==='string'&&/^(gym:[0-7]|league:[0-4]|postgame:0)$/.test(x.stage)?x.stage:'',from:x.from,until:x.until,elapsed:n(x.elapsed),used:n(x.used,MAX),attempts:n(x.attempts,MAX/STEP),wins:n(x.wins,MAX/STEP),xp:n(x.xp,1e8),coins:n(x.coins,1e7),levels:n(x.levels,600),ack:!!x.ack,reason:typeof x.reason==='string'?x.reason.slice(0,240):'',rows:Array.isArray(x.rows)?x.rows.filter(r=>r&&Number.isInteger(r.n)&&DB[r.n]).slice(0,6).map(r=>({uid:String(r.uid||'').slice(0,120),n:r.n,name:String(r.name||DB[r.n].name).slice(0,80),xp:n(r.xp,1e8),lv:n(r.lv,100),levels:n(r.levels,100)})):[]};
 }
 function idleState177(s=state){
  const old=s.idle177;
  if(!old||old.version!==VERSION){s.idle177={version:VERSION,enabled:true,stamp:null,receipts:[],queued:null};}
  else {old.enabled=old.enabled!==false;old.stamp=normalizeStamp(old.stamp,s);old.receipts=Array.isArray(old.receipts)?old.receipts.map(record177).filter(Boolean).slice(-MAX_RECEIPTS):[];}
  if(hoennEnabled260()&&regionId188(s)==='hoenn'){s.idle177.enabled=false;s.idle177.queued=null;}
  return s.idle177;
 }
 function queueSnapshot177(q){
  if(!q)return null;
  return {version:VERSION,region:q.region??'kanto',id:q.id,from:q.from,until:q.until,elapsed:q.elapsed,used:q.used,stamp:q.stamp,eligible:!!q.eligible,reason:q.reason,team:copy(q.team),seen:[...q.seen],stage:q.stage,route:q.route};
 }
 function restoreQueue177(){
  const d=idleState177(),q=d.queued,id=profileID(),h=high177(id),oldClock=predecessorIdle305();
  if(!q||oldClock===null||window.PokemonLacosUnified305===true&&(oldClock[id]||0)>=q.until||(q.region??'kanto')!==regionId188(state)||q.version!==VERSION||q.id!==id||!Number.isSafeInteger(q.from)||!Number.isSafeInteger(q.until)||q.until<=q.from||q.until>clock()||h===null||h<q.until||!Number.isSafeInteger(q.elapsed)||q.elapsed!==q.until-q.from||q.used!==Math.min(MAX,q.elapsed)||q.elapsed<STEP||typeof q.eligible!=='boolean'||!Array.isArray(q.team)||q.team.length>6||q.team.some(p=>!p||!DB[p.n]||typeof p.uid!=='string'||!Number.isInteger(p.lv)||p.lv<1||p.lv>100||!Number.isFinite(p.hp)||p.hp<=0)||!Array.isArray(q.seen)||q.seen.length>playableSpeciesIds181().length||new Set(q.seen).size!==q.seen.length||q.seen.some(n=>!DB[n]||!regionContentEnabled181(n))||d.receipts.some(r=>r.id===id+'@'+q.until)||SAVE99.status==='recovered'||SAVE99.status==='imported'){
   d.queued=null;return false;
  }
  pending={...q,region:q.region??'kanto',owner:state,reason:String(q.reason||'').slice(0,240)};return true;
 }
 function ledgerOne177(key){
  const raw=localStorage.getItem(key);if(raw==null)return Object.create(null);const d=JSON.parse(raw);
  if(!d||d.version!==VERSION||!Array.isArray(d.rows))return null;const out=Object.create(null);
  for(const r of d.rows){if(Array.isArray(r)&&typeof r[0]==='string'&&r[0].length<=120&&Number.isSafeInteger(r[1])&&r[1]>0)out[r[0]]=Math.max(out[r[0]]||0,r[1]);}
  return out;
 }
 function predecessorIdle305(){
  const out=Object.create(null);
  const keys=window.PokemonLacosUnified315===true?['pokemon-lacos-hoenn-sandbox-301-v1-idle177-clock','pokemon-lacos-hoenn-sandbox-300-v1-idle177-clock','pokemon-lacos-hoenn-league-303-private-v1-idle177-clock','pokemon-lacos-hoenn-storage304-private-v1-idle177-clock','pokemon-lacos-hoenn-sandbox-305-v1-idle177-clock','pokemon-lacos-hoenn-unified-311-private-v1-idle177-clock','pokemon-lacos-hoenn-acq-310-private-v1-idle177-clock','pokemon-lacos-hoenn-acq-310-r2-private-v1-idle177-clock','pokemon-lacos-hoenn-storage-313-private-v1-idle177-clock','pokemon-lacos-hoenn-unified-314-private-v1-idle177-clock',...(window.PokemonLacosRare317===true?['pokemon-lacos-hoenn-unified-315-private-v1-idle177-clock']:[]),...(window.PokemonLacosRare322===true?['pokemon-lacos-hoenn-rare-317-private-v1-idle177-clock']:[])]:window.PokemonLacosAcq310===true?['pokemon-lacos-hoenn-sandbox-301-v1-idle177-clock','pokemon-lacos-hoenn-sandbox-300-v1-idle177-clock','pokemon-lacos-hoenn-league-303-private-v1-idle177-clock','pokemon-lacos-hoenn-storage304-private-v1-idle177-clock','pokemon-lacos-hoenn-sandbox-305-v1-idle177-clock','pokemon-lacos-hoenn-unified-311-private-v1-idle177-clock','pokemon-lacos-hoenn-acq-310-private-v1-idle177-clock','pokemon-lacos-hoenn-acq-310-r2-private-v1-idle177-clock']:window.PokemonLacosUnified311===true?['pokemon-lacos-hoenn-sandbox-301-v1-idle177-clock','pokemon-lacos-hoenn-sandbox-300-v1-idle177-clock','pokemon-lacos-hoenn-league-303-private-v1-idle177-clock','pokemon-lacos-hoenn-storage304-private-v1-idle177-clock','pokemon-lacos-hoenn-sandbox-305-v1-idle177-clock',...(window.PokemonLacosIntegratedStorage313===true?['pokemon-lacos-hoenn-unified-311-private-v1-idle177-clock']:[])]:window.PokemonLacosUnified305===true?['pokemon-lacos-hoenn-sandbox-301-v1-idle177-clock','pokemon-lacos-hoenn-sandbox-300-v1-idle177-clock']:window.PokemonLacosLeague303===true?['pokemon-lacos-hoenn-sandbox-301-v1-idle177-clock']:[];
  if(window.PokemonLacosShedShell322===true)keys.push("pokemon-lacos-hoenn-rare-317-private-v1-idle177-clock");
  if(window.PokemonLacosComposed322===true)keys.push("pokemon-lacos-hoenn-unified-316-private-v1-idle177-clock","pokemon-lacos-hoenn-rare-317-private-v1-idle177-clock");
  if(window.PokemonLacosUnified326===true)keys.push("pokemon-lacos-hoenn-unified-316-private-v1-idle177-clock","pokemon-lacos-hoenn-composed-322-private-v1-idle177-clock","pokemon-lacos-hoenn-rare-322-private-v1-idle177-clock","pokemon-lacos-hoenn-shed-shell-322-private-v1-idle177-clock");
  if(window.PokemonLacosUnified331===true)keys.push("pokemon-lacos-hoenn-integrated-326-private-v1-idle177-clock");
  if(window.PokemonLacosUnified334===true)keys.push("pokemon-lacos-hoenn-own-entry-331-private-v1-idle177-clock");
  if(window.PokemonLacosPublicCompat335===true)keys.push("pokemon-lacos-hibrido-01-v1-idle177-clock");
  if(window.PokemonLacosUnified348===true)keys.push("pokemon-lacos-hoenn-johto-rehearsal-334-private-v1-idle177-clock");
  try{for(const key of new Set(keys)){
   const d=ledgerOne177(key);if(!d)return null;
   for(const [id,at] of Object.entries(d))out[id]=Math.max(out[id]||0,at);
  }return out;}catch(_){return null;}
 }
 function ledgerRead177(){
  try{const d=ledgerOne177(STORAGE),old=predecessorIdle305();if(!d||!old)return null;
   for(const [id,at] of Object.entries(old))d[id]=Math.max(d[id]||0,at);
   return d;
  }catch(_){return null;}
 }
 function setHigh177(id,at){
  if(!id||!Number.isSafeInteger(at)||at<=0)return false;
  try{const d=ledgerRead177();if(!d)return false;if((d[id]||0)>=at)return true;d[id]=at;
   const rows=Object.entries(d).sort((a,b)=>b[1]-a[1]).slice(0,128);
   const raw=JSON.stringify({version:VERSION,rows});localStorage.setItem(STORAGE,raw);return localStorage.getItem(STORAGE)===raw;
  }catch(_){return false;}
 }
 function high177(id){const d=ledgerRead177();return d?d[id]||0:null;}
 function ordinaryBlock177(s=state,{ignoreTransient=false}={}){
  if(typeof window.fieldActive192==='function'&&window.fieldActive192(s))return 'A equipe está em formação de campo; esta sessão tem recibo próprio.';
  if(!s?.team?.length||!s.journey)return 'Jornada indisponível.';
  if(s.captureRules16?.awaitingStock)return 'Captura prioritária protegida.';
  if(!s.settings?.chain||s.journey.paused)return 'Jornada pausada.';
  if(s.recovery90||!s.team.some(p=>p.hp>0))return 'A equipe precisa concluir a recuperação.';
  if(s.story97?.separationReady128&&!s.story97.separated||s.story97?.separationScene128?.status==='pending'||s.story97?.returnPending||s.finalQueue108)return 'Há uma cena ou reencontro pendente.';
  if(s.investigation91||s.raid124?.current||s.tower100?.queued||s.rematch103?.queued!=null&&s.rematch103.queued!==null)return 'Há uma atividade especial pendente.';
  if(s===state&&typeof storyActivity128==='function'&&storyActivity128())return 'Há uma atividade especial pendente.';
  if(s.journey.progress>=s.journey.total&&!(typeof qualificationPending184==='function'&&qualificationPending184(s)))return 'Há um desafio de campanha pendente.';
  const b=s.battle;
  if(!b&&['rare','boss'].includes(s.journey.nodes?.[s.journey.progress]?.event))return 'Há uma etapa rara ou chefe pendente.';
  if(b){
   const regularTrainer=b.kind==='wild'&&b.journeyNode&&b.journeyEvent==='trainer'&&trainerEncounter168(b,s);
   const ordinaryWild=b.kind==='wild'&&b.journeyNode&&b.journeyEvent==='wild'&&!trainerEncounter168(b,s)&&b.enemy&&s.caught.includes(b.enemy.n)&&!EXCLUDED.has(b.enemy.n)&&!s.captureSpecies24?.always?.includes(b.enemy.n)&&!b.captureProtected18;
   const prep=typeof verifiedPractice184==='function'&&verifiedPractice184(b,s);
   if(!(regularTrainer||ordinaryWild||prep)||!b.enemy||b.enemy.shiny||b.events85||b.investigation91||b.storyFinal97||b.raid124Token||b.rematch103||b.tower100||b.paused)return 'Há um encontro prioritário ou desafio especial.';
  }
  if(!ignoreTransient&&s===state&&(window.PokemonLacosEntry111?.pending()||['team','center','minigames'].includes(tab)||tab==='powers'&&typeof safePowers79!=='undefined'&&safePowers79||typeof modalOpen128==='function'&&modalOpen128()||busy||captureFx15||battleActionTimer12!=null))return 'A sessão estava em edição, recuperação ou decisão.';
  return '';
 }
 function stamp177(s=state){
  const d=idleState177(s),id=profileID(s),h=high177(id),at=Math.max(clock(),d.stamp?.at||0,h||0);
  const reason=!d.enabled?'Treino offline desativado.':ordinaryBlock177(s);
  return {version:VERSION,region:regionId188(s),owner:id,at,eligible:!!id&&h!==null&&!reason,route:s.route||'',stage:s.journey?.stageKey||'',reason};
 }
 function captureWindow177(){
  if(applying||capturing||pending||owner!==state||!state.team?.length||SAVE99.blocked)return false;
  const d=idleState177(),stamp=d.stamp,now=clock(),id=profileID();
  if(!stamp||stamp.owner!==id||!d.enabled)return false;
  const high=high177(id);if(high===null)return false;
  const start=Math.max(stamp.at,high),elapsed=now-start;
  if(!Number.isSafeInteger(elapsed)||elapsed<STEP)return false;
  // Never award the same time twice, even across refresh/import of an earlier
  // checkpoint. Reserve before credit; failure favours safety, not duplication.
  if(!setHigh177(id,now))return false;
  const raw=parseSave99(readRaw99(KEY)),saved=raw&&profileID(raw)===id?raw:state;
  const validStart=stamp.eligible&&(stamp.region??'kanto')===regionId188(saved)&&regionId188(saved)===regionId188(state)&&saved.journey?.stageKey===stamp.stage&&saved.route===stamp.route;
  // Do NOT recheck chain=false at initial boot; it is deliberately normalized
  // by load(). Authority is the last recorded eligible checkpoint.
  pending={owner:state,id,from:start,until:now,elapsed,used:Math.min(MAX,elapsed),stamp,eligible:!!validStart,reason:validStart?'':stamp.reason||'O checkpoint não estava em jornada comum.',region:regionId188(saved),team:copy(saved.team).filter(p=>p.hp>0),seen:[...saved.seen],stage:saved.journey?.stageKey,route:saved.route};
  // Persist reservation alongside the real saved state. A refresh during the
  // unfinished ordinary battle resumes exactly this queued window, not a new
  // one. Import clears the queue and clock; it cannot replay old reservations.
  d.queued=queueSnapshot177(pending);capturing=true;
  // If a hidden tab froze mid-turn, don't write an invalid partially applied
  // battle. Keep the reservation in memory until the next safe save callback.
  try{if(!(busy&&battleActionTimer12!=null)){save();if(parseSave99(readRaw99(KEY))?.idle177?.queued?.until!==pending.until){pending=null;d.queued=null;return false;}}}
  finally{capturing=false;}
  return true;
 }
 function enemy177(n,lv,i){
  const p={uid:'idle177'+(i+1).toString(36),n,lv,hp:0,xp:0,bond:0,shiny:false,status:null,nature27:'neutral',ivs:Object.fromEntries(STAT_KEYS73.map(k=>[k,15])),evs:Object.fromEntries(STAT_KEYS73.map(k=>[k,0])),stats73:1};
  p.hp=maxhp(p);return p;
 }
 function bestHit177(a,e,role){
  const opts={ignoreStages:true,ignoreCampaign:true,weather:'Nublado',attackerStages:{},defenderStages:{}};
  // Use the same move, accuracy, type, held-item, ability and six-stat
  // damage model, but fixed conservative rolls; not a random encounter.
  let best=0;
  for(const m of getMoves(a)){
   if(m.category==='status')continue;
   const accuracy=moveAccuracyD74(a,e,m,opts),base=damageCore74(a,e,m,{...opts,roll:role==='ally'?85:100,critical:false}).d;
   const hits=Array.isArray(m.hits)?m.hits[role==='ally'?0:1]:m.hits;
   let d=base*Math.max(1,n(Number(hits),5)||1)*(role==='ally'?accuracy:1);
   // Penalize recoil; do not credit guaranteed healing or status cheese.
   if(role==='ally'&&m.recoil)d*=Math.max(.3,1-Math.abs(m.recoil));
   best=Math.max(best,d);
  }
  return best;
 }
 function practice177(team,e){
  const candidates=[];
  for(const p of team){
   if(p.hp<=0||['sleep','freeze'].includes(p.status?.kind))continue;
   const attack=bestHit177(p,e,'ally');if(attack<=0)continue;
   const turns=Math.ceil(e.hp/attack);if(turns>8)continue;
   const incoming=bestHit177(e,p,'enemy');
   const faster=combatStat73(p,'spe')>combatStat73(e,'spe')&&p.status?.kind!=='paralysis';
   const risk=Math.ceil(incoming*Math.max(0,turns-(faster?1:0)));
   // Only completed, survivable practice bouts are credited. Recovery time
   // is included in the fixed 3 minute cadence, no healing of the real team.
   if(risk>=p.hp||risk>maxhp(p)*.75)continue;
   candidates.push({p,score:turns+risk/Math.max(1,p.hp)});
  }
  return candidates.sort((a,b)=>a.score-b.score)[0]?.p||null;
 }
 function xpCapacity177(p){
  const cap=levelCap105(state);if(p.lv>=cap)return 0;
  let total=Math.max(0,xpNeed(p)-p.xp);for(let lv=p.lv+1;lv<cap;lv++)total+=xpNeed({lv});
  return Math.max(0,Math.floor(total));
 }
 function grantXP177(p,requested){
  if(!requested||!xpCapacity177(p))return 0;
  const before=p.lv,xp0=p.xp,cap=xpCapacity177(p);
  // gain() includes the game's normal bond bonus and level/evolution logic;
  // constrain credited practice so it doesn't bank EXP above the chapter cap.
  gain(p,Math.max(1,Math.min(Math.floor(requested),Math.floor(cap/1.1)||1)));
  let net=p.xp-xp0;for(let lv=before;lv<p.lv;lv++)net+=xpNeed({lv});
  return Math.max(0,n(net));
 }
 function simulate177(q){
  const result={id:q.id+'@'+q.until,region:q.region??'kanto',stage:q.stage,from:q.from,until:q.until,elapsed:q.elapsed,used:q.eligible?q.used:0,attempts:0,wins:0,xp:0,coins:0,levels:0,ack:false,reason:q.reason||'',rows:[]};
  if(!q.eligible)return result;
  if((q.region??'kanto')!==regionId188(state)){result.reason='A sessão pertence a outra região.';return result;}
  const r=regionCatalog188(state)?.routes.find(r=>r.id===q.route),desc=stageDescriptor13();
  if(!r||!q.team.length){result.reason='Nenhum campo de treinamento disponível.';return result;}
  const pool=(sandboxRegion221(state)?johtoOfflinePool221(r,state):[...new Set([...(r.day||[]),...(r.night||[]),...(r.rain||[])])]).filter(n=>DB[n]&&q.seen.includes(n)&&!EXCLUDED.has(n)).sort((a,b)=>a-b);
  if(!pool.length){result.reason='Conheça primeiro adversários comuns desta rota.';return result;}
  const range=desc.type==='postgame'?[95,99]:journeyRange105(r,desc);
  const lo=Math.max(1,Math.min(levelCap105(state),n(range[0]))),hi=Math.max(lo,Math.min(levelCap105(state),n(range[1])));
  const rate=q.field192===true?.15:.25,count=Math.floor(q.used/STEP),old=q.team.map(p=>({...p})),credits=new Map();
  // No RNG, captures, win counter, quest, item, trail progress, EV or friendship.
  // The same saved team must be healthy enough; practice/rests are virtual.
  // Cache the outcome for each fixed opponent/level: max 96 distinct sets.
  const cache=new Map();
  for(let i=0;i<count;i++){
   const n=pool[i%pool.length],lv=lo+((i+Math.floor(i/pool.length))%(hi-lo+1)),key=n+':'+lv;
   if(!cache.has(key)){const e=enemy177(n,lv,i);cache.set(key,practice177(old,e)?.uid||null);}
   const winner=cache.get(key);result.attempts++;
   if(!winner)continue;
   result.wins++;
   // 25% of the ordinary non-trainer reward; excludes travel bonuses and drops.
   result.coins+=Math.floor((35+lv*8)*rate);
   for(const p of old){
    const leader=p.uid===winner,base=Math.floor((18+lv*10)*rate*(leader?1:.4)*xpBattleFactor105(p,{lv}));
    credits.set(p.uid,(credits.get(p.uid)||0)+Math.max(0,base));
   }
  }
  // DEV195 dry-run: exact deterministic outcomes before any XP, ledger or
  // currency mutation. No encounter rolls or time reservations.
  if(q.preview195===true){
   result.coins=Math.min(20000,n(result.coins));
   return result;
  }
  for(const [uid,xp] of credits){
   const p=state.team.find(p=>p.uid===uid);
   if(!p||p.hp<=0||!q.team.some(v=>v.uid===uid))continue;
   const before=p.lv,net=grantXP177(p,xp);
   const lv=p.lv-before;
   if(net||lv){result.rows.push({uid,n:p.n,name:monName88(p),xp:net,lv:p.lv,levels:lv});result.xp+=net;result.levels+=lv;}
  }
  if(!result.wins)result.reason='O grupo não concluiu nenhum treino seguro nesta rota.';
  // Cap ordinary offline currency independently; no market/auto purchase.
  result.coins=Math.min(20000,n(result.coins));state.money+=result.coins;
  return result;
 }
 function displayDuration177(ms){
  const m=Math.floor(ms/60000),h=Math.floor(m/60);return h?h+'h '+String(m%60).padStart(2,'0')+'min':m+' min';
 }
 function applyPending177(){
  const q=pending;if(!q||applying||q.owner!==state||q.id!==profileID()||!state.team.length||SAVE99.blocked)return false;
  if(window.PokemonLacosEntry111?.pending()||busy||q.eligible&&state.battle||captureFx15||battleActionTimer12!=null||q.eligible&&centerVisit||typeof modalOpen128==='function'&&modalOpen128())return false;
  if(['team','center','minigames'].includes(tab))return false;
  // If normal gameplay changed stages/started a special while catching up,
  // preserve that outcome, don't retroactively train through it.
  if(q.eligible&&((q.region??'kanto')!==regionId188(state)||q.stage!==state.journey?.stageKey||typeof storyActivity128==='function'&&storyActivity128()||state.story97?.separationReady128&&!state.story97.separated||state.story97?.separationScene128?.status==='pending'||state.story97?.returnPending)){
   q.eligible=false;q.reason='A jornada chegou a uma decisão ou atividade especial.';
  }
  pending=null;const before=copy(state),raw=readRaw99(KEY),beforeLog=log.slice();
  applying=true;
  try{
   const result=simulate177(q),d=idleState177();d.queued=null;d.receipts.push(result);d.receipts=d.receipts.slice(-MAX_RECEIPTS);
   if(result.xp||result.coins)addLog('Treino offline: '+result.wins+' práticas, +'+result.xp+' EXP, +₽ '+result.coins+'.');
   const expected=state.money,receiptId=result.id;
   ledgerWith103('Treinamento offline',()=>save());
   const written=parseSave99(readRaw99(KEY));
   if(!written||written.money!==expected||!written.idle177?.receipts?.some(x=>x.id===receiptId&&x.xp===result.xp&&x.coins===result.coins))throw Error('Não foi possível confirmar crédito offline');
   try{render();}catch(_){}
   return true;
  }catch(err){
   // Restore the safe original save and never repeat a reserved interval.
   state=before;owner=state;log=beforeLog;pending=null;idleState177().queued=null;
   if(raw&&parseSave99(raw)&&readRaw99(KEY)!==raw)preserve99(KEY,raw);
   try{notify('A sessão offline não foi gravada; o progresso anterior está preservado.');}catch(_){}
   return false;
  }finally{applying=false;}
 }
 function receipt177(r,history=false){
  if(!r)return '';
  return '<article class="idle177-receipt '+(history?'idle177-history':'')+'"><header><div><span class="eyebrow">TREINO DE CAMPO · SEM JOGO ABERTO</span><h3>'+(r.wins?'Bem-vindo de volta!':'Retorno à jornada')+'</h3></div>'+icon65('hourglass',35)+'</header><p>Ausência de <b>'+displayDuration177(r.elapsed)+'</b> · contabilizado '+displayDuration177(r.used)+' (limite 8 horas).</p>'+(r.reason?'<p class="idle177-note">'+esc(r.reason)+'</p>':'')+'<div class="idle177-stats"><div><b>'+r.wins+'/'+r.attempts+'</b><small>Práticas concluídas</small></div><div><b>+'+fmt(r.xp)+'</b><small>EXP total recebido</small></div><div><b>+₽ '+fmt(r.coins)+'</b><small>Moedas recebidas</small></div><div><b>+'+r.levels+'</b><small>Níveis conquistados</small></div></div>'+(r.rows.length?'<details><summary>Ver companheiros treinados</summary>'+r.rows.map(p=>'<div class="idle177-mon"><b>'+esc(p.name)+'</b><span>+'+fmt(p.xp)+' EXP · Nv. '+p.lv+'</span></div>').join('')+'</details>':'')+'<small>Treino virtual e reduzido: sem capturas, itens, vitórias da campanha, insígnias ou progresso de etapas. As compras automáticas usuais podem ocorrer ao retomar (veja o extrato).</small>'+(!history&&!r.ack?'<button class="primary" data-act="idleAck177" data-id="'+esc(r.id)+'">Entendi, continuar</button>':'')+'</article>';
 }
 function combinedReceipt186(unread){
  if(unread.length<2)return unread.length?receipt177(unread[0]):'';
  const total=Object.fromEntries(['elapsed','used','attempts','wins','xp','coins','levels'].map(k=>[k,unread.reduce((a,r)=>a+r[k],0)]));
  const ids=esc(JSON.stringify(unread.map(r=>r.id)));
  return '<article class="idle177-receipt idle186-combined" aria-label="'+unread.length+' resumos de treino offline"><header><div><span class="eyebrow">TREINO DE CAMPO · '+unread.length+' RETORNOS</span><h3>'+(total.wins?'Bem-vindo de volta!':'Retorno à jornada')+'</h3></div>'+icon65('hourglass',35)+'</header><p>Desde a última leitura: <b>'+displayDuration177(total.used)+'</b> de treino contabilizado em '+unread.length+' sessões. Limite de 8 horas por ausência.</p><div class="idle177-stats"><div><b>'+total.wins+'/'+total.attempts+'</b><small>Práticas concluídas</small></div><div><b>+'+fmt(total.xp)+'</b><small>EXP já recebido</small></div><div><b>+₽ '+fmt(total.coins)+'</b><small>Moedas já recebidas</small></div><div><b>+'+total.levels+'</b><small>Níveis conquistados</small></div></div><div class="idle186-actions"><button class="primary" data-act="idleAckAll186" data-ids="'+ids+'">Entendi, continuar</button><button class="mini" data-tab="settings">Histórico completo</button></div><small>Recompensas já registradas no save. Nenhuma nova captura, insígnia ou etapa é concedida por fechar este resumo.</small><details id="idle186-unread" '+(unreadDetailsOpen?'open':'')+'><summary>Consultar as '+unread.length+' sessões separadamente</summary>'+unread.slice().reverse().map(r=>receipt177(r,true)).join('')+'</details></article>';
 }
 function unreadReceipt186(){
  if(ackOwner!==state){ackOwner=state;ackQueued.clear();unreadDetailsOpen=false;}
  const unread=idleState177().receipts.filter(r=>!r.ack&&!ackQueued.has(r.id));
  return combinedReceipt186(unread);
 }
 function queueAck186(ids){
  if(ackOwner!==state){ackOwner=state;ackQueued.clear();}
  const known=new Set(idleState177().receipts.filter(r=>!r.ack).map(r=>r.id));
  for(const id of ids)if(typeof id==='string'&&known.has(id))ackQueued.add(id);
  if(!ackQueued.size)return;
  unreadDetailsOpen=false;
  // Immediate visual dismissal; the next stable save acknowledges only the
  // receipts visible when clicked, never an arriving/replayed reward.
  if(!busy&&battleActionTimer12==null&&captureTimer15==null)save();
  render();
 }
 document.addEventListener('toggle',e=>{if(e.target?.id==='idle186-unread')unreadDetailsOpen=!!e.target.open;},true);
 function offlineSettings177(){
  const d=idleState177();
  return '<section class="card idle177-settings"><h2>Treino de campo offline</h2><p>Quando a jornada comum está ativa, uma ausência de pelo menos 3 minutos pode render EXP e moedas. Até 8 horas por ausência; uma prática a cada 3 minutos, recompensas reduzidas conforme força e rota. Atividades especiais, encontros prioritários, chefes, histórias e etapas exigem o jogo aberto. Um treinador comum só é retomado ao voltar; o resumo offline aparece depois do confronto.</p><button data-act="idleToggle177" aria-pressed="'+d.enabled+'">'+(d.enabled?'Treino offline ligado':'Treino offline desligado')+'</button><p class="muted small">O recurso começa a contar após atualizar o jogo. Recuperações, pesquisas, patrulhas e outros temporizadores existentes usam o próprio prazo. Este save local usa o relógio do aparelho; não é à prova de edição externa.</p>'+(d.receipts.length?'<details><summary>Histórico de treino offline ('+d.receipts.length+')</summary>'+d.receipts.slice().reverse().map(r=>receipt177(r,true)).join('')+'</details>':'')+'</section>';
 }
 // Add one controlled ledger category using the existing observer and export.
 if(!LEDGER_CATEGORIES103.includes('Treinamento offline'))LEDGER_CATEGORIES103.push('Treinamento offline');
 // Restore/refresh/visibility may not retroactively claim an imported snapshot.
 save=function(...args){
  if(!state?.team?.length||SAVE99.blocked||busy&&battleActionTimer12!=null)return savePrior(...args);
  const changed=owner!==state;
  if(changed){owner=state;pending=null;const d=idleState177();d.stamp=null;d.queued=null;}
  if(!valid(state))return savePrior(...args);ensureProfile();
  const d=idleState177(),oldStamp=d.stamp,next=stamp177();
  d.stamp=next;
  if(ackOwner!==state){ackOwner=state;ackQueued.clear();unreadDetailsOpen=false;}
  for(const id of ackQueued)if(!d.receipts.some(r=>r.id===id&&!r.ack))ackQueued.delete(id);
  const ids=!busy&&battleActionTimer12==null&&captureTimer15==null?[...ackQueued]:[];
  for(const r of d.receipts)if(ids.includes(r.id))r.ack=true;
  const priorWrite=SAVE99.lastWrite;
  const out=savePrior(...args);
  const ok=!SAVE99.detail&&SAVE99.lastWrite>=priorWrite&&SAVE99.lastWrite>0;
  if(ok)setHigh177(next.owner,next.at);
  else d.stamp=oldStamp;
  if(ids.length){
   const raw=ok?parseSave99(readRaw99(KEY)):null;
   if(raw&&ids.every(id=>raw.idle177?.receipts?.some(r=>r.id===id&&r.ack))){for(const id of ids)ackQueued.delete(id);}
   else {for(const r of d.receipts)if(ids.includes(r.id))r.ack=false;ackQueued.clear();notify('O recibo ainda não foi confirmado no save. Seu progresso permanece intacto.');}
  }
  return out;
 };
 const schedulePrior=schedule;
 schedule=function(...args){
  if(!applying&&pending&&owner===state)applyPending177();
  return schedulePrior(...args);
 };
 const advPrior=adventure;
 adventure=function(...args){
  return (pending?'<section class="card idle177-note">Treino offline registrado. O resumo aparecerá ao concluir o encontro atual, sem modificar esta batalha.</section>':'')+unreadReceipt186()+advPrior(...args);
 };
 const settingsPrior=settings;
 settings=function(...args){return offlineSettings177()+settingsPrior(...args);};
 const actionPrior=action;
 action=function(el){
  const a=el?.dataset?.act;
  if(a==='idleToggle177'){
   const d=idleState177();d.enabled=!d.enabled;pending=null;d.queued=null;save();render();schedule();return;
  }
  if(a==='idleAck177'){queueAck186([el.dataset.id]);return;}
  if(a==='idleAckAll186'){try{const ids=JSON.parse(el.dataset.ids||'[]');if(Array.isArray(ids))queueAck186(ids.slice(0,MAX_RECEIPTS));}catch(_){}return;}
  return actionPrior(el);
 };
 function closeCheckpoint177(){
  if(owner!==state||!state.team?.length||SAVE99.blocked||busy&&battleActionTimer12!=null)return;
  save();
 }
 // Capture-phase visible event runs ahead of prior resume/save callbacks.
 document.addEventListener('visibilitychange',()=>{if(document.hidden)closeCheckpoint177();else{captureWindow177();schedule();}},true);
 window.addEventListener('pagehide',closeCheckpoint177);
 window.addEventListener('pageshow',()=>{captureWindow177();schedule();});
 if(typeof window.registerFieldEvaluator192==='function')window.registerFieldEvaluator192(q=>simulate177(q));
 window.PokemonLacosIdle177={capture:()=>captureWindow177(),apply:()=>applyPending177(),state:()=>copy(idleState177()),pending:()=>!!pending,limit:MAX,cadence:STEP,block:()=>ordinaryBlock177()};
 // Initialize from the exact saved stamp only. The first release cannot infer
 // historical absences; it starts from now. Do not bypass the existing login.
 if(!restoreQueue177())captureWindow177();
 if(state.team?.length){if(!pending)save();schedule();render();}
})();
