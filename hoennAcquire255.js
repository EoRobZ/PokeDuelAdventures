'use strict';
// Pre-production contract only; accepts evidence from a future authorized
// runtime but cannot itself mutate state, generate Pokémon, make purchases,
// award badges, debit items or install. No reference to game globals.
const HOENN_STARTERS255=new Set([252,255,258]);
const HOENN_DIRECT255=new Set(['wild','rare','fishing','diving','rock-event']);
const HOENN_QUEST255=new Set(['companion-expedition','research-expedition','detector-event','post-league-expedition']);
const HOENN_EVOLVE255=new Set(['level','branch-level','stone','held-link','beauty-or-link','shed-shell']);
const hoennDeny255=reason=>({ok:false,reason});
function hoennInt255(n,min,max){return Number.isSafeInteger(n)&&n>=min&&n<=max;}
function hoennContext255(c){return c?.rehearsal===true&&c.region==='hoenn'&&hoennInt255(c.badges,0,8)&&hoennInt255(c.league,0,5)&&(!c.league||c.badges===8);}
function hoennRoute255(id){return HOENN_ROUTES255.find(r=>r.id===id)||null;}
function hoennQuestDone255(c,q){return Array.isArray(c.completedQuests)&&c.completedQuests.includes(q);}
function hoennGuardian255(n){return HOENN_GUARDIANS255.find(g=>g.id===n)||null;}
function hoennItemCount255(c,id){return hoennInt255(c.items?.[id],0,1e9)?c.items[id]:0;}
function hoennSource255(n,c){
 const p=hoennRow255(n),s=p?.source,deny=hoennDeny255;
 if(!hoennContext255(c)||!s)return deny('Região ou espécie fora do ensaio.');
 if(c.method==='starter'){
  return HOENN_STARTERS255.has(n)&&c.badges===0&&c.league===0&&!c.initialId&&c.initialChoiceVerified===true?{ok:true,method:'starter',repeatable:false}:deny('Inicial escolhido ou escolha inválida.');
 }
 if(c.badges<(s.badge||0)||s.leagueComplete===true&&c.league!==5)return deny('Porta de insígnias/Liga ainda fechada.');
 if(HOENN_DIRECT255.has(s.method)){
  const r=hoennRoute255(c.route);
  if(!r||c.badges<r.badges||r.leagueComplete&&c.league!==5||c.method!==s.method)return deny('Rota, nível de progresso ou método incompatível.');
  if(s.method==='wild')return r.nativePool.includes(n)?{ok:true,method:'wild',repeatable:true}:deny('Não está no pool ordinário local.');
  if(c.route!==s.route||c.verifiedSource!==s.method)return deny('Ação de campo específica ainda não confirmada.');
  return {ok:true,method:s.method,repeatable:true};
 }
 if(HOENN_QUEST255.has(s.method)){
  const done=hoennQuestDone255(c,s.quest),chosen=s.method==='companion-expedition'&&c.initialId===n;
  const repeatMethod=s.after==='repeatable-wild'?'wild':s.method==='detector-event'?'detector-event':'rare';
  if(c.method===repeatMethod&&c.route===s.route&&(done||chosen)&&(repeatMethod==='wild'||c.verifiedSource===repeatMethod))return {ok:true,method:repeatMethod,repeatable:true,quest:s.quest};
  if(c.method===s.method&&c.route===s.route&&c.verifiedSource===s.quest&&c.questTraversalWon===true&&!done&&!chosen)return {ok:true,method:s.method,repeatable:false,quest:s.quest};
  return deny('Expedição incompleta, recompensa já recebida ou inicial escolhido.');
 }
 if(s.method==='egg'){
  const e=c.hatch;
  if(c.method!=='egg'||e?.ready!==true||e?.claimed===true||e?.compatiblePair!==true||!Array.isArray(e.parents)||e.parents.length!==2||!e.parents.some(x=>s.parents.includes(x))||!e.jobId)return deny('Sem ovo válido e disponível na creche.');
  return {ok:true,method:'egg',repeatable:true,job:e.jobId};
 }
 if(s.method==='fossil-lab'){
  const e=c.restoration;
  if(c.method!=='fossil-lab'||e?.fossil!==s.item||e.geneticsVerified!==true||e.patrolVerified!==true||e.itemDebited!==true||e.claimed===true||!e.jobId||!hoennInt255(e.elapsedMinutes,s.minutes,1e9))return deny('Fóssil, pesquisa, patrulha ou restauração ainda indisponível.');
  return {ok:true,method:'fossil-lab',repeatable:true,job:e.jobId,ball:null};
 }
 if(s.method==='legend-investigation'){
  const g=hoennGuardian255(n),e=c.investigation;
  if(c.method!==s.method||!g||e?.quest!==s.quest||!e?.attemptId||e.claimed===true||e.uniqueActive!==true||!hoennInt255(e.elapsedMinutes,g.minutesMinimum,1e9)||!hoennInt255(e.localWins,g.localWinsMinimum,1e9)||e.sentinelsWon!==3||e.guardianWon!==true||e.ballUsed===true)return deny('Rastreio, travessia, confronto ou tentativa de captura incompleta.');
  if(!g.requiredPriorRaidClears.every(x=>Array.isArray(c.clears)&&c.clears.includes(x)))return deny('Investigações anteriores ainda não vencidas.');
  if(e.ballAvailable!==true)return deny('Nenhuma bola compatível disponível.');
  return {ok:true,method:s.method,repeatable:true,attempt:e.attemptId,oneBall:true,noMasterRequired:true};
 }
 return deny('Esta fonte é evolução; use o contrato de evolução.');
}
function hoennBranch255(uid){
 if(typeof uid!=='string'||!/^[a-z0-9]{1,100}$/.test(uid))return null;
 let h=2166136261;for(let i=0;i<uid.length;i++)h=Math.imul(h^uid.charCodeAt(i),16777619)>>>0;
 return h%2===0?'silcoon':'cascoon';
}
function hoennEvolution255(mon,target,c){
 const p=hoennRow255(target),s=p?.source,fail=hoennDeny255;
 if(!hoennContext255(c)||!s||!HOENN_EVOLVE255.has(s.method)||!mon||!hoennBranch255(mon.uid)||!hoennInt255(mon.lv,1,100)||mon.n!==s.fromId||c.reserved===true||c.combat===true)return fail('Exemplar indisponível ou família incompatível.');
 if(mon.lv<(s.level||1))return fail('Nível insuficiente.');
 if(s.method==='branch-level'&&hoennBranch255(mon.uid)!==s.branchValue)return fail('Evolução estável do UID aponta para outro ramo.');
 const items={};
 if(s.method==='stone'||s.method==='held-link'){
  if(c.explicitChoice!==true||s.method==='held-link'&&c.labLinkVerified!==true)return fail('Escolha explícita e ligação validada necessárias.');
  items[s.item]=1;
 }
 if(s.method==='beauty-or-link'){
  if(c.explicitChoice!==true)return fail('Confirme a evolução.');
  if(c.evolutionPath==='beauty'&&hoennInt255(mon.beauty,s.beauty,255)){}
  else if(c.evolutionPath==='link'&&c.labLinkVerified===true)items[s.item]=1;
  else return fail('Beleza ou ligação por Escama Prismática insuficiente.');
 }
 if(s.method==='shed-shell'){
  if(c.ninjaskEvolutionVerified!==true||c.freePcSlot!==true||c.shellAlreadyCreated===true)return fail('Evolução de Nincada ou espaço indisponível; casca já criada.');
  items.ball=1;
 }
 if(Object.entries(items).some(([id,n])=>hoennItemCount255(c,id)<n))return fail('Material insuficiente.');
 return {ok:true,uid:mon.uid,from:mon.n,to:target,method:s.method,items,newUidRequired:s.method==='shed-shell',preserveShiny:true};
}
