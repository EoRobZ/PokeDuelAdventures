'use strict';
// UX layer only: quick dismissal uses each existing modal's normal action.
(function(){
 const quick=(act,caption,label)=>'<div class="modal-quick114"><span>'+label+'</span><button class="mini" data-act="'+act+'" type="button" aria-label="'+caption+'">'+caption+' ✕</button></div>';
 const old=showModal;
 showModal=function(html){
  if(typeof html==='string'&&html.includes('class="portrait-editor editor88"')&&!html.includes('modal-quick114'))
   html=quick('profileClose','Concluir personalização','ATELIÊ DO VALE')+html;
  return old(html);
 };
 // The individual sheet is enhanced by several older action wrappers *after*
 // showModal. Insert the quick close only after that stack has finished.
 const jumps={summary:'.stat-sheet73>header',stats:'.stats-summary73',moves:'.power-detail79',history:'.mon-history108'};
 const oldAction=action;
 action=function(el){
  if(el?.dataset?.act==='sheetJump114'){const dest=jumps[el.dataset.id];if(dest)$('modal')?.querySelector?.(dest)?.scrollIntoView?.({block:'start'});return;}
  const out=oldAction(el);
  if(el?.dataset?.act==='details'){
   const m=$('modal'),h=m?.innerHTML;
   if(typeof h==='string'&&h.includes('class="stat-sheet73"')&&!h.includes('modal-quick114')){
    m.innerHTML=h.replace(/(<div class="card[^"]*">)/,'$1'+quick('cancel','Fechar ficha','FICHA DO COMPANHEIRO').replace('</div>','<nav class="sheet-links114" aria-label="Atalhos da ficha">'+[['summary','Resumo'],['stats','IV / EV'],['moves','Golpes'],['history','Histórico']].map(([id,label])=>'<button class="mini" data-act="sheetJump114" data-id="'+id+'">'+label+'</button>').join('')+'</nav></div>'));
    m.querySelector?.('.modal-quick114 button')?.focus?.({preventScroll:true});
   }
  }
  return out;
 };
})();
