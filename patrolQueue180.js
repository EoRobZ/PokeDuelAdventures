'use strict';
// Patrulhas: a UI pode registrar uma intenção durante o turno, mas não
// cobra, reserva, sorteia achados ou grava até existir um checkpoint seguro.
(function(){
 let pending=null,retry=null;
 const LIMIT=60000;
 const previousAction=action,previousPage=patrolPage129,previousSchedule=schedule;
 function clear(){
  if(retry!==null){clearTimeout(retry);retry=null;}
  const q=pending;pending=null;return q;
 }
 function currentPending(){
  if(pending&&pending.owner!==state)clear();
  return pending;
 }
 function ready(){return !busy&&battleActionTimer12==null&&captureTimer15==null&&!SAVE99.blocked&&valid(state);}
 function launchReady(key,uids){
  const t=patrolTrail129(key);
  if(!t||!Array.isArray(uids)||uids.length<1||uids.length>3||new Set(uids).size!==uids.length)return false;
  if(uids.some(uid=>typeof uid!=='string'||!uid||patrolReasons129(key,uid).length))return false;
  const members=uids.map(uid=>state.box.find(p=>p.uid===uid));
  return members.every(Boolean)&&new Set(members.map(p=>p.n)).size===members.length;
 }
 function arm(){
  if(retry!==null||!currentPending())return;
  retry=setTimeout(()=>{retry=null;flush();if(currentPending())arm();},350);
 }
 function notice(q){
  const label=q.kind==='send'?'Envio de '+patrolTrail129(q.key)?.name:'Recebimento da patrulha';
  return '<aside class="patrol180-pending" role="status"><div><b>'+esc(label)+' aguardando</b><small>Será confirmado ao terminar o turno. Nenhuma moeda foi debitada por esta solicitação ainda.</small></div><button type="button" class="mini" data-act="patrolQueueCancel180">Cancelar</button></aside>';
 }
 function flush(){
  const q=currentPending();
  if(!q)return false;
  if(SAVE99.blocked||Date.now()-q.at>=LIMIT){
   clear();notify('A solicitação de patrulha expirou ou o save está protegido. Nada foi cobrado.');if(tab==='patrols')render();return false;
  }
  if(!ready())return false;
  // Clear before calling any game function (render/save/schedule can reenter).
  clear();
  if(q.kind==='send'){
   if(!launchReady(q.key,q.uids)||patrolTrail129(q.key)?.cost!==q.cost){
    notify('A equipe, saldo ou vaga mudou antes do envio. Escolha novamente; nada foi cobrado.');if(tab==='patrols')render();return false;
   }
   const ok=patrolLaunchTeam157(q.key,q.uids);
   if(ok){
    if(patrolSelectedTrail129===q.key){patrolCustom157=null;patrolSelectedUid129='';}
    if(tab==='patrols')render();
   }else if(tab==='patrols')render();
   return ok;
  }
  const ok=patrolClaim129(q.id);
  if(!ok&&tab==='patrols')render();
  return ok;
 }
 function enqueue(q){
  if(currentPending()){notify('Já existe uma solicitação de patrulha aguardando.');return false;}
  pending={...q,owner:state,at:Date.now()};
  notify('Pedido registrado. Aguarde o fim do turno; você pode cancelar.');
  if(tab==='patrols')render();
  arm();return true;
 }
 patrolPage129=function(){
  const h=previousPage(),q=currentPending();
  return q?h.replace('<div class="patrol129 patrol157">','<div class="patrol129 patrol157">'+notice(q)):h;
 };
 action=function(el){
  const a=el?.dataset?.act;
  if(a==='patrolQueueCancel180'){
   if(currentPending()){clear();notify('Pedido cancelado. Nada foi cobrado.');if(tab==='patrols')render();}return true;
  }
  if(a!=='patrolSend157'&&a!=='patrolClaim129')return previousAction(el);
  if(currentPending()){notify('Aguarde ou cancele a solicitação de patrulha anterior.');return false;}
  if(!busy&&battleActionTimer12==null&&captureTimer15==null)return previousAction(el);
  if(SAVE99.blocked||tab!=='patrols')return previousAction(el);
  if(a==='patrolSend157'){
   let uids;try{uids=JSON.parse(el.dataset.uids);}catch(_){return false;}
   const key=el.dataset.id;
   if(key!==patrolSelectedTrail129||JSON.stringify(uids)!==JSON.stringify(patrolDraft157(key).map(p=>p.uid))||!launchReady(key,uids)){
    notify('Equipe ou destino mudou. Confira a recomendação antes de enviar.');render();return false;
   }
   return enqueue({kind:'send',key,uids:uids.slice(),cost:patrolTrail129(key).cost});
  }
  const id=Number(el.dataset.id),job=patrolState129().jobs.find(j=>j.id===id);
  if(!job||Date.now()<job.end)return previousAction(el);
  return enqueue({kind:'claim',id});
 };
 schedule=function(...args){
  // The scheduler is called after complete turns and encounter transitions;
  // only a fully valid state can commit a queued request.
  flush();return previousSchedule(...args);
 };
})();
