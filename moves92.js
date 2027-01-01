'use strict';
// A learned move may be chosen at any moment. Actual sets only change after
// the encounter has ended in the original protected edit window.
let movePick92=null,pendingPower92=null,dragPower92=null,hoverPower92=null,dragClick92=0,applyingPower92=false;
function ownedPower92(uid){return allMons().find(p=>p.uid===uid)||null;}
function availablePower92(p){return !!p&&ownsMon79(p)&&!nurseryHas(p.uid)&&state.training?.uid!==p.uid&&!state.progress37?.trade?.includes(p.uid);}
function powerPlan92(uid,id,slot,kind='equip',expected=undefined,expectedSet=undefined){
 const p=ownedPower92(uid);
 if(!availablePower92(p))return {ok:false,msg:'Companheiro indisponível. Retire da creche, treinamento ou troca antes de editar.'};
 const r=ensureMonMoves79(p);if(!r||!moveKnown79(id))return {ok:false,msg:'Este golpe não está disponível no catálogo.'};
 if(kind==='learn'){
  if(!compatibleTM79(p,id))return {ok:false,msg:'A máquina não é compatível com este Pokémon.'};
  if(r.learned.includes(id))return {ok:false,msg:'Este Pokémon já aprendeu o golpe.'};
  const gate=tmGate158(id,p);if(gate.reasons.length)return {ok:false,msg:'Requer '+gate.reasons.join(' · ')+'.'};
  if(!ensureMoveStateQuick79(state).tm[id])return {ok:false,msg:'Você não possui essa máquina técnica.'};
  return {ok:true,p,r,kind,id};
 }
 if(!Number.isInteger(slot)||slot<0||slot>=4||slot>r.equipped.length)return {ok:false,msg:shortSlots264(p)?'Escolha um espaço ocupado ou o primeiro disponível.':'Escolha um dos quatro espaços equipados.'};
 if(expectedSet!==undefined&&JSON.stringify(r.equipped)!==expectedSet)return {ok:false,msg:'O conjunto mudou desde o agendamento. Selecione novamente.'};
 if(kind==='remove'){
  if(!shortSlots264(p)||r.equipped[slot]!==id)return {ok:false,msg:'O espaço mudou. Selecione novamente.'};
  const next=r.equipped.filter((_,i)=>i!==slot);
  return validSlotSet264(p,r,next)?{ok:true,p,r,kind,id,slot,next,expected:id}:{ok:false,msg:'Mantenha ao menos um golpe ofensivo ou de resposta válido.'};
 }
 if(!r.learned.includes(id))return {ok:false,msg:'Aprenda o golpe antes de equipá-lo.'};
 if(expected!==undefined&&r.equipped[slot]!==expected)return {ok:false,msg:'O espaço mudou desde o agendamento. Selecione novamente.'};
 if(r.equipped[slot]===id)return {ok:true,p,r,kind:'same',id,slot};
 const existing=r.equipped.indexOf(id),next=r.equipped.slice();
 if(existing>=0){if(slot===next.length)return {ok:false,msg:'Este golpe já está equipado. Escolha outro espaço ocupado para trocar a ordem.'};[next[existing],next[slot]]=[next[slot],next[existing]];}
 else next[slot]=id;
 if(!validSlotSet264(p,r,next))return {ok:false,msg:shortSlots264(p)?'Mantenha de um a quatro golpes únicos, incluindo um ofensivo ou de resposta válido.':'Mantenha quatro golpes únicos, incluindo ao menos um ofensivo.'};
 return {ok:true,p,r,kind:existing>=0?'reorder':'equip',slot,id,next,expected:r.equipped[slot]};
}
function activatePowerWindow92(){
 safePowers79=true;state.settings.chain=false;if(state.journey)state.journey.paused=true;
 if(!state.battle&&!busy){clearTimeout(timer);timer=null;}
}
function applyPower92(op){
 if(state.battle||busy||tab!=='powers'||!safePowers79)return false;
 const plan=powerPlan92(op.uid,op.id,op.slot,op.kind,op.expected,op.expectedSet);
 if(!plan.ok){notify(plan.msg);return false;}
 if(plan.kind==='same'){notify('Este golpe já está neste espaço.');return true;}
 if(plan.kind==='learn'){
  const ok=learnTM79(op.uid,op.id);if(ok){powerMode79='learned';movePick92={uid:op.uid,id:op.id};notify(MOVE_DB_12[op.id].name+' aprendido. Escolha um espaço para equipar.');render();}return ok;
 }
 if(plan.kind==='remove'){const ok=removeMove264(op.uid,op.slot,op.id);if(ok)notify('Espaço liberado. O golpe continua aprendido.');return ok;}
 if(plan.kind==='reorder'){
  if(!canEditMoves79(plan.p))return false;
  if(shortSlots264(plan.p)){if(!putSlots264(plan.p,plan.r,plan.next))return false;}else{plan.r.equipped=plan.next;save();}render();notify('Ordem dos poderes atualizada.');return true;
 }
 const ok=equipMove79(op.uid,op.id,op.slot);
 if(ok)notify(MOVE_DB_12[op.id].name+' equipado no espaço '+(op.slot+1)+'.');
 return ok;
}
function requestPower92(uid,id,slot,kind='equip'){
 if(tab!=='powers'||catalogActive87)return false;
 const plan=powerPlan92(uid,id,slot,kind);
 if(!plan.ok){notify(plan.msg);return false;}
 if(pendingPower92){notify('Já há uma ação agendada. Cancele-a ou aguarde o fim do confronto.');return false;}
 if(plan.kind==='same'){notify('Este golpe já está neste espaço.');movePick92=null;render();return true;}
 const op={uid,id,slot,kind:plan.kind==='learn'?'learn':plan.kind==='remove'?'remove':'equip'};
 if(op.kind!=='learn'){op.expected=plan.expected;if(shortSlots264(plan.p))op.expectedSet=JSON.stringify(plan.r.equipped);}
 activatePowerWindow92();movePick92=null;
 if(!state.battle&&!busy){
  const ok=applyPower92(op);if(!ok)notify('Não foi possível editar. Verifique as condições do Pokémon.');
  save();render();schedule();return ok;
 }
 pendingPower92=op;notify('Ação agendada: será aplicada quando este confronto terminar.');save();render();schedule();return true;
}
function clearPowerHover92(){hoverPower92?.classList?.remove('power-drag-hover92');hoverPower92=null;}
function clearPowerDraft92(){pendingPower92=null;movePick92=null;dragPower92=null;clearPowerHover92();}
const statusPowerBase92=powerEditStatus79;
powerEditStatus79=function(p){
 if(!availablePower92(p))return '<aside class="power-note79">'+iconMove79('lock')+'<div><b>Companheiro em atividade</b><p>Retire da creche, treinamento ou troca para alterar seus poderes.</p></div></aside>';
 if(pendingPower92){
  const q=ownedPower92(pendingPower92.uid),m=MOVE_DB_12[pendingPower92.id],extra=state.captureRules16?.awaitingStock?' A captura prioritária aguarda suprimentos; reabasteça e volte para editar.':'';
  return '<aside class="power-note79 power-pending92">'+iconMove79('hourglass')+'<div><b>Ação agendada · '+esc(q?monName88(q):'Companheiro')+'</b><p>'+esc(m.name)+(pendingPower92.kind==='learn'?' será aprendido':pendingPower92.kind==='remove'?' será retirado do espaço '+(pendingPower92.slot+1):' será equipado no espaço '+(pendingPower92.slot+1))+' assim que terminar este confronto. Nenhum golpe muda durante a batalha.'+extra+' Sair desta oficina cancela a ação pendente.</p></div>'+(state.captureRules16?.awaitingStock?'<button data-tab="bag">Reabastecer</button>':'')+'<button data-act="powerCancel92">Cancelar ação</button></aside>';
 }
 if(state.battle||busy)return '<aside class="power-note79">'+iconMove79('hourglass')+'<div><b>O confronto atual está em andamento</b><p>Escolha o golpe e o espaço agora. A alteração será agendada e aplicada automaticamente ao fim do confronto. Você não perde nenhum turno.</p></div>'+(!safePowers79?'<button data-act="safePowers79">Preparar edição</button>':'<span class="pill">Janela aguardando</span>')+'</aside>';
 if(safePowers79)return '<aside class="power-note79 safe-power79">'+iconMove79('check')+'<div><b>Oficina pronta para editar</b><p>Selecione ou arraste um golpe conhecido até um dos quatro espaços. Ao concluir ou sair, a jornada retoma automaticamente.</p></div><button data-act="releasePowers79">Concluir edição e retomar</button></aside>';
 return '<aside class="power-note79">'+iconMove79('check')+'<div><b>Você pode personalizar os poderes</b><p>Ao escolher uma alteração, a oficina abrirá automaticamente a janela segura. Não precisa pressionar “Preparar edição”.</p></div><button data-act="safePowers79">Preparar edição</button></aside>';
};
function moveGuide92(p){
 const picked=movePick92?.uid===p.uid&&MOVE_DB_12[movePick92.id];
 return '<section class="power-guide92'+(picked?' power-guide-picked92':'')+'"><div><small>'+(shortSlots264(p)?'ATÉ QUATRO GOLPES ATIVOS':'QUATRO GOLPES ATIVOS')+'</small><b>'+(picked?esc(picked.name)+' selecionado':'Escolha onde equipar')+'</b><p>'+(picked?'Agora toque em “Colocar aqui” em um dos espaços. Você também pode arrastar o golpe.':(shortSlots264(p)?'Toque em um golpe aprendido e depois no espaço que quer substituir, ou arraste o golpe diretamente sobre uma carta equipada ou o próximo espaço livre.':'Toque em um golpe aprendido e depois no espaço que quer substituir, ou arraste o golpe diretamente sobre a carta equipada.'))+' </p></div>'+(picked?'<button data-act="powerClearPick92">Cancelar escolha</button>':'<span class="power-guide-icon92" aria-hidden="true">⇄</span>')+'</section>';
}
const powerCardBase92=moveCard79;
moveCard79=function(m,extra='',slot=null){
 if(tab!=='powers'||catalogActive87)return powerCardBase92(m,extra,slot);
 const p=selectedPowerMon79();
 if(!p)return powerCardBase92(m,extra,slot);
 const editable=availablePower92(p)&&!pendingPower92;
 if(extra.includes('data-act="powerSlot79"')&&slot!=null){
  const picked=movePick92?.uid===p.uid&&MOVE_DB_12[movePick92.id];
  const selected=slot===powerSlot79;
  const label=picked?'Colocar aqui':selected?'Espaço '+(slot+1)+' selecionado':'Escolher espaço '+(slot+1);
  extra='<button class="slot-select79 '+(selected?'active':'')+'" data-act="powerSlot79" data-n="'+slot+'" '+(!editable?'disabled':'')+' aria-pressed="'+selected+'">'+label+'</button>';
  if(shortSlots264(p)){const r=ensureMonMoves79(p),canRemove=validSlotSet264(p,r,r.equipped.filter((_,i)=>i!==slot));extra+='<button class="slot-remove264 mini" data-act="powerRemove264" data-n="'+slot+'" data-id="'+esc(m.id)+'" '+(!editable||!canRemove?'disabled':'')+'>Retirar golpe</button>';}
  const h=powerCardBase92(m,extra,slot);
  return h.replace('<article class="power-card79"','<article class="power-card79 power-slot92 '+(selected?'power-slot-active92':'')+'" data-power-slot92="'+slot+'" data-power-move92="'+esc(m.id)+'" data-power-uid92="'+esc(p.uid)+'" draggable="'+editable+'"');
 }
 if(extra.includes('data-act="powerEquip79"')){
  const picked=movePick92?.uid===p.uid&&movePick92.id===m.id,plan=powerPlan92(p.uid,m.id,powerSlot79);
  // Learned cards always have two paths: pick then choose a precise space, or direct equip to selected space.
  const badge=extra.match(/<div class="power-rec158">[^<]*<\/div>/)?.[0]||'';
  extra=badge+'<div class="power-learned-actions92"><button class="power-pick92" data-act="powerPick92" data-id="'+esc(m.id)+'" aria-pressed="'+picked+'" '+(!editable?'disabled':'')+'>'+(picked?'Golpe selecionado':'Selecionar golpe')+'</button><button class="power-equip92" data-act="powerEquip79" data-id="'+esc(m.id)+'" '+(!editable||!plan.ok?'disabled':'')+' title="'+esc(plan.ok?'Equipar no espaço selecionado':plan.msg)+'">Equipar no espaço '+(powerSlot79+1)+'</button></div>';
  const h=powerCardBase92(m,extra,slot);
  return h.replace('<article class="power-card79"','<article class="power-card79 power-learned92 '+(picked?'power-picked92':'')+'" data-power-move92="'+esc(m.id)+'" data-power-uid92="'+esc(p.uid)+'" draggable="'+editable+'"');
 }
 if(extra.includes('data-act="powerLearn79"')){
  const plan=powerPlan92(p.uid,m.id,null,'learn');if(plan.ok&&editable)extra=extra.replace(/(<button data-act="powerLearn79"[^>]*?)\s+disabled(?=>)/,'$1').replace('>Aprender</button>','>'+(state.battle||busy?'Agendar aprendizado':'Aprender')+'</button>');
 }
 return powerCardBase92(m,extra,slot);
};
const powersPageBase92=powers79;
powers79=function(){
 const h=powersPageBase92();if(catalogActive87)return h;
 const p=selectedPowerMon79();if(!p)return h;
 // Explicit guide above the four installed slots; learned grid remains native and all atlas/actions survive.
 let page=h.replace('</header><div class="power-grid79">','</header>'+moveGuide92(p)+'<div class="power-grid79 power-equipped92">');
 if(shortSlots264(p)){
  const r=ensureMonMoves79(p),editable=availablePower92(p)&&!pendingPower92,picked=movePick92?.uid===p.uid;
  let empty='';
  for(let i=r.equipped.length;i<4;i++){
   const next=i===r.equipped.length,active=i===powerSlot79;
   empty+='<article class="power-card79 power-slot92 power-empty-slot264 '+(active?'power-slot-active92':'')+'" '+(next?'data-power-slot92="'+i+'" data-power-uid92="'+esc(p.uid)+'"':'')+'><span class="slot-number79">0'+(i+1)+'</span><b>'+(next?'Espaço livre':'Espaço reservado')+'</b><small>'+(next?'Escolha um golpe aprendido.':'Preencha os espaços em ordem.')+'</small><button class="slot-select79 '+(active?'active':'')+'" data-act="powerSlot79" data-n="'+i+'" '+(!editable||!next?'disabled':'')+' aria-pressed="'+active+'">'+(picked&&next?'Colocar aqui':next?'Escolher espaço '+(i+1):'Aguardando espaço anterior')+'</button></article>';
  }
  page=page.replace(/(<div class="power-grid79 power-equipped92">[\s\S]*?)(<\/div>)(<aside class="power-note79)/,'$1'+empty+'$2$3');
 }
 return page;
};
const powerActionBase92=action;
action=function(el){
 const a=el.dataset.act,d=el.dataset;
 if(a==='powerCancel92'){pendingPower92=null;movePick92=null;notify('Ação cancelada.');render();return;}
 if(a==='powerClearPick92'){movePick92=null;render();return;}
 if(a==='powerPick92'){
  const p=selectedPowerMon79(),r=p&&ensureMonMoves79(p);
  if(!availablePower92(p)||pendingPower92||!r?.learned.includes(d.id))return;
  movePick92={uid:p.uid,id:d.id};render();return;
 }
 if(a==='powerSlot79'){
  const slot=Number(d.n),p=selectedPowerMon79();
  if(!Number.isInteger(slot)||slot<0||slot>3||slot>ensureMonMoves79(p)?.equipped.length)return;
  powerSlot79=slot;
  if(movePick92&&p?.uid===movePick92.uid){const pick=movePick92;if(requestPower92(pick.uid,pick.id,slot))return;render();return;}
  render();return;
 }
 if(a==='powerRemove264'){const p=selectedPowerMon79(),slot=Number(d.n);if(!p||ensureMonMoves79(p)?.equipped[slot]!==d.id)return false;return requestPower92(p.uid,d.id,slot,'remove');}
 if(a==='powerEquip79')return requestPower92(selectedPowerMon79()?.uid,d.id,powerSlot79);
 if(a==='powerLearn79')return requestPower92(selectedPowerMon79()?.uid,d.id,null,'learn');
 if(a==='powerSelect79'){movePick92=null;}
 if(a==='releasePowers79'||a==='catalogOpen87'){clearPowerDraft92();}
 if(a==='openPowers79'&&tab!=='powers')clearPowerDraft92();
 return powerActionBase92(el);
};
function cardPower92(e){return e.target?.closest?.('[data-power-move92]');}
function slotPower92(e){return e.target?.closest?.('[data-power-slot92]');}
document.addEventListener('dragstart',e=>{
 const card=cardPower92(e);if(tab!=='powers'||!card)return;
 e.stopImmediatePropagation();const uid=card.dataset.powerUid92,id=card.dataset.powerMove92,p=ownedPower92(uid);
 if(!availablePower92(p)||pendingPower92||!ensureMonMoves79(p).learned.includes(id)||!e.dataTransfer){e.preventDefault();return;}
 dragPower92={uid,id};dragClick92=Date.now()+400;card.classList?.add('power-drag-source92');
 e.dataTransfer.setData('text/plain',id);e.dataTransfer.setData('application/x-lacos-power',uid+':'+id);e.dataTransfer.effectAllowed='move';
},true);
document.addEventListener('dragover',e=>{
 if(tab!=='powers'||!dragPower92)return;
 const target=slotPower92(e);if(!target)return;
 e.stopImmediatePropagation();
 const plan=powerPlan92(dragPower92.uid,dragPower92.id,Number(target.dataset.powerSlot92));
 if(target.dataset.powerUid92!==dragPower92.uid||!plan.ok){clearPowerHover92();if(e.dataTransfer)e.dataTransfer.dropEffect='none';return;}
 e.preventDefault();if(e.dataTransfer)e.dataTransfer.dropEffect='move';
 if(hoverPower92!==target){clearPowerHover92();hoverPower92=target;target.classList?.add('power-drag-hover92');}
},true);
function endPowerDrag92(){dragPower92=null;clearPowerHover92();dragClick92=Date.now()+400;document.querySelectorAll?.('.power-drag-source92').forEach(n=>n.classList.remove('power-drag-source92'));}
document.addEventListener('drop',e=>{
 if(tab!=='powers'||!dragPower92)return;
 e.preventDefault();e.stopImmediatePropagation();
 const q=dragPower92,target=slotPower92(e),payload=e.dataTransfer?.getData?.('application/x-lacos-power');
 endPowerDrag92();
 if(target&&target.dataset.powerUid92===q.uid&&(!payload||payload===q.uid+':'+q.id)){
  powerSlot79=Number(target.dataset.powerSlot92);requestPower92(q.uid,q.id,powerSlot79);
 }
},true);
document.addEventListener('dragend',e=>{if(tab==='powers'&&(dragPower92||cardPower92(e))){e.stopImmediatePropagation();endPowerDrag92();render();}},true);
document.addEventListener('dragleave',e=>{if(hoverPower92&&!hoverPower92.contains?.(e.relatedTarget))clearPowerHover92();},true);
document.addEventListener('click',e=>{
 const nav=e.target?.closest?.('[data-tab]');
 if(nav&&tab==='powers'&&nav.dataset.tab!=='powers'){clearPowerDraft92();return;}
 if(tab!=='powers'||catalogActive87)return;
 const card=cardPower92(e);if(!card)return;
 if(Date.now()<dragClick92){e.preventDefault();e.stopImmediatePropagation();return;}
 if(e.target?.closest?.('button,a,input,select,label,[data-act]'))return;
 e.preventDefault();e.stopImmediatePropagation();
 if(card.dataset.powerSlot92!==undefined)action({dataset:{act:'powerSlot79',n:card.dataset.powerSlot92}});
 else action({dataset:{act:'powerPick92',id:card.dataset.powerMove92}});
},true);
const updatePowerBase92=updatePanel30;
updatePanel30=function(el,html,cache=true){
 // Keep the source card in the DOM while an automatic battle turn repaints.
 if(el?.id==='main'&&tab==='powers'&&dragPower92)return;
 return updatePowerBase92(el,html,cache);
};
const schedulePowerBase92=schedule;
schedule=function(){
 if(tab!=='powers'||catalogActive87){if(pendingPower92)notify('A ação agendada foi cancelada ao sair da oficina.');clearPowerDraft92();}
 else if(pendingPower92&&!applyingPower92&&!state.battle&&!busy){
  const op=pendingPower92;pendingPower92=null;
  applyingPower92=true;activatePowerWindow92();
  try{if(!applyPower92(op)){notify('A ação foi cancelada porque as condições mudaram.');render();}}finally{applyingPower92=false;}
 }
 return schedulePowerBase92();
};
