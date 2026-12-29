'use strict';
// Team/PC workspace: one atomic mutation used for mouse drag, tap and old button actions.
// Pending movement is a UI intent only. It never changes party or pauses a battle.
let selectedMove78=null,pendingMove78=null,dragMove78=null,hoverMove78=null,dragClickUntil78=0,applyingMove78=false;
function location78(uid){
 const ti=state.team.findIndex(p=>p.uid===uid),bi=state.box.findIndex(p=>p.uid===uid);
 if(ti>=0&&bi<0)return {zone:'team',index:ti,p:state.team[ti]};
 if(bi>=0&&ti<0)return {zone:'box',index:bi,p:state.box[bi]};
 return null;
}
function movable78(p){
 return !!p&&!nurseryHas(p.uid)&&state.training?.uid!==p.uid&&!state.progress37?.trade?.includes(p.uid);
}
function movementWindow78(){if(typeof recoveryEditBlocked90==='function'&&recoveryEditBlocked90())return false;return !state.battle&&!busy;}
function queueAllowed78(){return tab==='team'&&!!state.battle&&!teamSafe63;}
function planResult78(uid,zone,toUid='',slot=-1){
 const from=location78(uid),to=toUid?location78(toUid):null;
 if(!from||!movable78(from.p))return {ok:false,msg:'Este Pokémon está ocupado ou indisponível.'};
 if(!['team','box'].includes(zone))return {ok:false,msg:'Escolha uma área da equipe ou PC.'};
 if(toUid&&(!to||to.zone!==zone||!movable78(to.p)))return {ok:false,msg:'O Pokémon de destino está ocupado ou não está mais neste local.'};
 if(toUid===uid)return {ok:false,msg:'Escolha outro espaço.'};
 const isSlot=Number.isInteger(slot)&&slot>=0&&slot<6;
 if(zone==='team'&&isSlot&&!toUid&&slot<state.team.length)return {ok:false,msg:'Este espaço foi ocupado. Escolha novamente.'};
 let kind;
 if(from.zone===zone){
  if(zone==='team'&&to)kind='reorder';
  else if(zone==='team'&&isSlot&&slot>=state.team.length)kind='reorderEnd';
  else return {ok:false,msg:'O Pokémon já está nesta área.'};
 }else if(to)kind='swap';
 else if(zone==='team'){
  if(state.team.length>=6)return {ok:false,msg:'Equipe cheia. Solte sobre o Pokémon que será substituído.'};
  kind='withdraw';
 }else {
  if(state.team.length<=1)return {ok:false,msg:'Mantenha ao menos um Pokémon na equipe.'};
  if(state.box.length>=1000)return {ok:false,msg:'PC cheio. Troque por um Pokémon do PC para reorganizar.'};
  kind='deposit';
 }
 return {ok:true,kind,from,to,zone,slot:isSlot?slot:-1};
}
function movementLabel78(kind){return ({reorder:'Ordem da equipe atualizada',reorderEnd:'Ordem da equipe atualizada',swap:'Companheiros trocados',withdraw:'Pokémon adicionado à equipe',deposit:'Pokémon enviado ao PC'})[kind]||'Equipe atualizada';}
function executeMove78(uid,zone,toUid='',slot=-1,quiet=false){
 if(!movementWindow78())return false;
 const plan=planResult78(uid,zone,toUid,slot);
 if(!plan.ok){if(!quiet)notify(plan.msg);return false;}
 const team=state.team.slice(),box=state.box.slice(),a=plan.from,b=plan.to;
 if(plan.kind==='swap'){
  const source=a.zone==='team'?team:box,dest=b.zone==='team'?team:box;
  // References are transferred, never cloned or recreated: all IV/EV, items, locked/favorite UIDs and history survive.
  source[a.index]=b.p;dest[b.index]=a.p;
 }else if(plan.kind==='reorder'){
  [team[a.index],team[b.index]]=[team[b.index],team[a.index]];
 }else if(plan.kind==='reorderEnd'){
  team.push(team.splice(a.index,1)[0]);
 }else if(plan.kind==='withdraw'){
  box.splice(a.index,1);team.push(a.p);
 }else if(plan.kind==='deposit'){
  team.splice(a.index,1);box.push(a.p);
 }
 const before=[...state.team,...state.box].map(p=>p.uid),after=[...team,...box].map(p=>p.uid),afterSet=new Set(after);
 if(!team.length||team.length>6||box.length>1000||before.length!==after.length||new Set(after).size!==after.length||before.some(u=>!afterSet.has(u))){
  if(!quiet)notify('Troca protegida: nenhuma alteração foi feita.');return false;
 }
 let active=team.find(p=>p.uid===state.active);
 if(!active){
  // If swapping the current leader, prefer the incoming companion when healthy.
  active=(plan.kind==='swap'&&a.p.uid===state.active&&b?.p.hp>0&&team.includes(b.p)?b.p:null)
    ||(plan.kind==='swap'&&b?.p.uid===state.active&&a.p.hp>0&&team.includes(a.p)?a.p:null)
    ||team.find(p=>p.hp>0)||team[0];
 }
 state.team=team;state.box=box;state.active=active.uid;
 if(selectedMove78?.uid===uid)selectedMove78=null;
 pendingMove78=null;
 if(!quiet)notify(movementLabel78(plan.kind)+'.');
 commit();return true;
}
function requestMove78(uid,zone,toUid='',slot=-1){
 const plan=planResult78(uid,zone,toUid,slot);
 if(!plan.ok){notify(plan.msg);return false;}
 if(movementWindow78())return executeMove78(uid,zone,toUid,slot);
 if(queueAllowed78()){
  pendingMove78={uid,zone,toUid,slot,when:Date.now()};selectedMove78=null;
  notify('Troca agendada para o fim do confronto.');render();schedule();return true;
 }
 notify('Aguarde a conclusão do confronto para reorganizar.');return false;
}
function cancelMove78(redraw=true){
 selectedMove78=null;pendingMove78=null;dragMove78=null;clearHover78();
 if(redraw&&tab==='team')render();
}
function movementBanner78(){
 const queued=pendingMove78,selected=selectedMove78,loc=location78((queued||selected)?.uid);
 if(queued&&loc){
  const dst=queued.toUid?location78(queued.toUid):null;
  return '<section class="transfer-banner78 is-queued78" aria-live="polite"><div><small>TROCA AGENDADA</small><b>'+esc(DB[loc.p.n].name)+' → '+(dst?esc(DB[dst.p.n].name):queued.zone==='team'?'equipe':'PC')+'</b><p>A mudança será aplicada ao fim do confronto, se os Pokémon continuarem disponíveis. Você pode cancelar ou sair desta tela.</p></div><button data-act="cancelMove78">Cancelar troca</button></section>';
 }
 if(selected&&loc){
  return '<section class="transfer-banner78 is-picking78" aria-live="polite"><div><small>MODO DE TROCA</small><b>'+esc(DB[loc.p.n].name)+' selecionado</b><p>Toque em “Trocar aqui”, em um espaço livre da equipe ou escolha a área de destino.</p></div><button data-act="cancelMove78">Cancelar seleção</button></section>';
 }
 return '<section class="transfer-banner78"><div><small>ORGANIZAÇÃO TÁTICA</small><b>Arraste, solte e reorganize</b><p>Arraste um Pokémon para um espaço da equipe ou sobre outro Pokémon para trocar diretamente. No celular, toque em “Mover”. A ficha abre ao tocar no retrato.</p></div><span class="transfer-icon78" aria-hidden="true">⇄</span></section>';
}
function moveButtons78(p,inTeam){
 const loc=location78(p.uid),ready=movable78(p)&&(movementWindow78()||queueAllowed78()),picked=selectedMove78?.uid===p.uid;
 if(!loc)return '';
 let h='<button class="move-pick78'+(picked?' picked78':'')+'" data-act="'+(picked?'cancelMove78':'pickMove78')+'" data-uid="'+esc(p.uid)+'" aria-pressed="'+String(picked)+'" '+(!ready?'disabled':'')+'><span aria-hidden="true">⇄</span> '+(picked?'Selecionado':'Mover')+'</button>';
 if(selectedMove78&&!picked){
  const plan=planResult78(selectedMove78.uid,loc.zone,p.uid);
  if(plan.ok)h='<button class="move-target78" data-act="applyMove78" data-zone="'+loc.zone+'" data-target="'+esc(p.uid)+'" '+(!(movementWindow78()||queueAllowed78())?'disabled':'')+'>Trocar aqui</button>'+h;
 }
 return h;
}
function slotHTML78(n){
 const ready=selectedMove78&&planResult78(selectedMove78.uid,'team','',n).ok&&(movementWindow78()||queueAllowed78());
 return '<div class="empty-slot team-empty78" data-slot78="'+n+'"><small class="slot-number78">ESPAÇO '+(n+1)+'/6</small><span aria-hidden="true">+</span><small>Espaço livre</small>'+(ready?'<button class="move-target78" data-act="applyMove78" data-zone="team" data-slot="'+n+'">Colocar aqui</button>':'')+'</div>';
}
const cardBase78=monCard;
monCard=function(p,inTeam){
 let h=cardBase78(p,inTeam),ready=movable78(p)&&(movementWindow78()||queueAllowed78()),idx=inTeam?state.team.findIndex(x=>x.uid===p.uid):-1;
 h=h.replace('class="mon-card ','class="mon-card transfer-card78 '+(selectedMove78?.uid===p.uid?'picked-card78 ':''))
 .replace(/draggable="(?:true|false)"/,'draggable="'+String(ready)+'"'+(idx>=0?' data-slot78="'+idx+'"':''))
 .replace(/(<button class="mon-portrait"[^>]*>)/,'$1<span class="open-dossier78">Abrir ficha</span>')
 .replace('<div class="mon-actions">','<div class="mon-actions">'+moveButtons78(p,inTeam))
 .replace('>Ficha / itens</button>','>Equipamento</button>');
 if(idx>=0)h=h.replace(/(<button class="mon-portrait"[^>]*>)/,'$1<span class="slot-number78">ESPAÇO '+(idx+1)+'/6</span>');
 return h;
};
const safeCardBase78=safeMon63;
safeMon63=function(p,active){
 return safeCardBase78(p,active)
 .replace('<article class="safe-mon63">','<article class="safe-mon63 transfer-card78'+(selectedMove78?.uid===p.uid?' picked-card78':'')+'" data-mon="'+esc(p.uid)+'" data-origin="'+(active?'team':'box')+'" draggable="'+String(movable78(p)&&movementWindow78())+'"'+(active?' data-slot78="'+state.team.findIndex(x=>x.uid===p.uid)+'"':'')+'>')
 .replace('<div class="safe-mon-controls63">','<div class="safe-mon-controls63">'+moveButtons78(p,active)+'<button data-act="genetics27" data-uid="'+esc(p.uid)+'">Equipamento</button>');
};
const teamBase78=team;team=function(){
 let h=teamBase78();if(tab!=='team')return h;
 const safe=h.includes('class="safe-team63"');
 if(safe){
  let grids=0;
  h=h.replace(/class="safe-grid63"/g,()=> 'class="safe-grid63 transfer-zone78" data-drop="'+(grids++===0?'team':'box')+'"');
 }else{
  let n=state.team.length;
  h=h.replace(/<div class="empty-slot">\+<small>Espaço livre<\/small><\/div>/g,()=>slotHTML78(n++));
 }
 if(selectedMove78){
  const p=location78(selectedMove78.uid);
  if(p&&p.zone==='team'&&planResult78(p.p.uid,'box').ok)h=h.replace('data-drop="box">','data-drop="box"><button class="transfer-deposit78" data-act="applyMove78" data-zone="box">Enviar selecionado ao PC</button>');
  if(safe&&p&&p.zone==='box'&&planResult78(p.p.uid,'team').ok)h=h.replace('data-drop="team">','data-drop="team"><button class="transfer-deposit78" data-act="applyMove78" data-zone="team">Adicionar selecionado à equipe</button>');
 }
 return movementBanner78()+h;
};
function targetFrom78(el){
 const zoneEl=el?.closest?.('[data-drop]'),zone=zoneEl?.dataset?.drop;if(!zoneEl||!['team','box'].includes(zone))return null;
 const target=el.closest?.('[data-mon]'),slot=el.closest?.('[data-slot78]');
 return {zone,toUid:target?.dataset?.mon||'',slot:slot&&Number.isInteger(Number(slot.dataset.slot78))?Number(slot.dataset.slot78):-1,node:target||slot||zoneEl};
}
function clearHover78(){hoverMove78?.classList?.remove('drag-target78');hoverMove78=null;}
function setHover78(node){if(node!==hoverMove78){clearHover78();hoverMove78=node;node?.classList?.add('drag-target78');}}
function dragStart78(e){
 const card=e.target?.closest?.('[data-mon]');if(!card||tab!=='team')return;
 e.stopImmediatePropagation();const loc=location78(card.dataset.mon);
 if(!loc||!movable78(loc.p)||!(movementWindow78()||queueAllowed78())||!e.dataTransfer){e.preventDefault();return;}
 dragMove78={uid:loc.p.uid};dragClickUntil78=Date.now()+400;
 e.dataTransfer.setData('text/plain',loc.p.uid);e.dataTransfer.setData?.('application/x-lacos-mon',loc.p.uid);e.dataTransfer.effectAllowed='move';card.classList?.add('drag-source78');
}
function dragOver78(e){
 const dest=targetFrom78(e.target);if(!dragMove78||tab!=='team'||!dest)return;
 e.stopImmediatePropagation();
 const plan=planResult78(dragMove78.uid,dest.zone,dest.toUid,dest.slot);
 if(plan.ok){e.preventDefault();if(e.dataTransfer)e.dataTransfer.dropEffect='move';setHover78(dest.node);}
 else {if(e.dataTransfer)e.dataTransfer.dropEffect='none';clearHover78();}
}
function dragDrop78(e){
 if(tab!=='team'||!dragMove78)return;
 e.preventDefault();e.stopImmediatePropagation();
 const src=dragMove78,dest=targetFrom78(e.target);
 dragMove78=null;clearHover78();dragClickUntil78=Date.now()+400;
 document.querySelectorAll?.('.drag-source78').forEach(n=>n.classList.remove('drag-source78'));
 if(dest&&(!e.dataTransfer?.getData||!e.dataTransfer.getData('text/plain')||e.dataTransfer.getData('text/plain')===src.uid))requestMove78(src.uid,dest.zone,dest.toUid,dest.slot);
}
function dragEnd78(e){
 if(tab!=='team')return;
 const wasDragging=!!dragMove78;e.stopImmediatePropagation();clearHover78();dragMove78=null;dragClickUntil78=Date.now()+400;document.querySelectorAll?.('.drag-source78').forEach(n=>n.classList.remove('drag-source78'));if(wasDragging)render();
}
// Capturing phase preempts deprecated mutation listener (which did not check trade, busy or the exact slot).
document.addEventListener('dragstart',dragStart78,true);
document.addEventListener('dragover',dragOver78,true);
document.addEventListener('drop',dragDrop78,true);
document.addEventListener('dragend',dragEnd78,true);
document.addEventListener('dragleave',e=>{if(hoverMove78&&!hoverMove78.contains?.(e.relatedTarget))clearHover78();},true);
document.addEventListener('click',e=>{
 const nav=e.target?.closest?.('[data-tab]');
 if(nav&&nav.dataset.tab!=='team'&&tab==='team'){cancelMove78(false);return;}
 if(tab!=='team'||nav)return;
 const card=e.target?.closest?.('[data-mon]');if(!card)return;
 // Click on blank card area/name is another route into the dossier; native controls stay native.
 if(Date.now()<dragClickUntil78){e.preventDefault();e.stopImmediatePropagation();return;}
 if(e.target?.closest?.('button,input,select,a,label,[data-act]'))return;
 e.preventDefault();e.stopImmediatePropagation();
 if(selectedMove78&&selectedMove78.uid!==card.dataset.mon)requestMove78(selectedMove78.uid,card.dataset.origin,card.dataset.mon);
 else action({dataset:{act:'details',uid:card.dataset.mon}});
},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&tab==='team'&&(selectedMove78||pendingMove78)&&$('modal')?.classList?.contains('hidden')){e.preventDefault();cancelMove78();}},true);
const scheduleBase78=schedule;
schedule=function(){
 if(tab!=='team'){selectedMove78=null;pendingMove78=null;dragMove78=null;clearHover78();}
 if(pendingMove78&&!applyingMove78){
  if(tab!=='team')pendingMove78=null;
  else if(movementWindow78()){
   const q=pendingMove78;pendingMove78=null;applyingMove78=true;
   try{if(!executeMove78(q.uid,q.zone,q.toUid,q.slot))render();}finally{applyingMove78=false;}
  }
 }
 return scheduleBase78();
};
const swapConfirmBase78=swapConfirm63;
swapConfirm63=function(uid){
 if(!pendingSwap63)return false;
 const source=pendingSwap63;pendingSwap63=null;
 if(requestMove78(source,'team',uid)){closeModal();return true;}
 pendingSwap63=source;return false;
};
const actionBase78=action;
action=function(el){
 const a=el.dataset.act,uid=el.dataset.uid;
 if(a==='pickMove78'){
  const loc=location78(uid);
  if(!loc||!movable78(loc.p)||!(movementWindow78()||queueAllowed78()))return;
  pendingMove78=null;selectedMove78={uid};render();return;
 }
 if(a==='cancelMove78'){cancelMove78();return;}
 if(a==='applyMove78'){
  if(!selectedMove78)return;
  return requestMove78(selectedMove78.uid,el.dataset.zone,el.dataset.target||'',el.dataset.slot===undefined?-1:Number(el.dataset.slot));
 }
 // Preserve original action IDs, but use the same checked transfer path for keyboard buttons and fallback mode.
 if(a==='deposit')return requestMove78(uid,'box');
 if(a==='withdraw')return requestMove78(uid,'team');
 if(a==='active'&&!movementWindow78())return;
 const result=actionBase78(el);
 if(a==='details'||a==='genetics27'){
  const p=location78(uid)?.p,m=$('modal');
  if(p&&m?.innerHTML&&m.innerHTML.includes('stat-sheet73')&&!m.innerHTML.includes('dossier-controls78')){
   const held=p.held27&&HELD27[p.held27]?HELD27[p.held27].name:'Nenhum item equipado';
   const shortcuts='<section class="dossier-controls78"><div><small>EQUIPAMENTO ATUAL</small><b>'+esc(held)+'</b></div><button data-act="'+(a==='details'?'genetics27':'details')+'" data-uid="'+esc(uid)+'">'+(a==='details'?'Gerenciar equipamento':'Voltar à ficha')+'</button></section>';
   // Insert immediately before EXP, or before the equipment label in the genetics sheet.
   const marker=a==='details'?'<p>EXP ':'<label>Item equipado';
   if(m.innerHTML.includes(marker)){
    // Preserve all existing action buttons and focus when actual browser supports DOM insertion.
    const anchor=a==='details'?m.querySelector?.('.stat-sheet73'):m.querySelector?.('.genetics-extras73');
    if(anchor?.insertAdjacentHTML)anchor.insertAdjacentHTML('afterend',shortcuts);
    else m.innerHTML=m.innerHTML.replace(marker,shortcuts+marker);
    const title=m.querySelector?.('h1,h2');if(title){title.id='modalHeading54';m.setAttribute?.('aria-labelledby',title.id);}
   }
  }
 }
 return result;
};
if(state.team.length&&tab==='team')render();
