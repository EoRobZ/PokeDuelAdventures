'use strict';
const equipActionBase156=action;
action=function(el){
 const d=el?.dataset||{};
 if(d.act==='buy'&&GEAR156[d.item]){notify('Os equipamentos do Vale são exclusivos da oficina.');return false;}
 if(d.act==='gearWorkshop156'&&GEAR156[d.id]){
  labGear156=GEAR156[d.id].family;labFocusGear156=d.id;
  equipActionBase156({dataset:{act:'labSection117',id:'equipment'}});
  navigate77('lab');document.querySelector?.('[data-gear-item156="'+d.id+'"]')?.scrollIntoView?.({block:'nearest',behavior:'instant'});return true;
 }
 return equipActionBase156(el);
};
document.addEventListener('change',e=>{
 if(!['marketGear156','labGear156'].includes(e.target?.id)||!['basic','strategic','elemental','all'].includes(e.target.value))return;
 if(e.target.id==='marketGear156')marketGear156=e.target.value;else{labGear156=e.target.value;labFocusGear156='';}
 render();
});
const gearCard156=monCard;
monCard=function(p,...args){
 const h=gearCard156(p,...args);
 if(!p.held27||!HELD27[p.held27]||tab!=='team')return h;
 const name=esc(HELD27[p.held27].name);
 return h.replace(/(<button class="mon-portrait"[^>]*>)/,(_,tag)=>tag+'<span class="gear-equipped156" role="img" aria-label="Equipado: '+name+'" title="Equipado: '+name+'">'+icon65(p.held27,25)+'</span>');
};
if(state.team.length)render();
