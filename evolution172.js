'use strict';
// Item-driven evolution keeps the existing engine, costs, UIDs and restrictions.
// Make the method evident before opening the long individual dossier.
function itemEvolutionOptions172(p){
 if(!p)return [];
 const stones=STONE_EVOS_10[p.n];
 const rows=[].concat(stones||[]).map(e=>({item:e.item,to:e.to,act:'stoneEvolve'}));
 if(LINK27[p.n])rows.push({item:'linkCable',to:LINK27[p.n],act:'link27'});
 return rows;
}
function evolutionBlocked172(p){
 if(patrolMonBusy129(p.uid))return 'Este companheiro está em patrulha. Aguarde o retorno.';
 if(nurseryHas(p.uid))return 'Este companheiro está na creche. Retire-o antes de evoluir.';
 if(state.training?.uid===p.uid)return 'Este companheiro está treinando. Aguarde a conclusão.';
 if(recoveryEditBlocked90())return 'Aguarde a recuperação da equipe no Centro Pokémon.';
 if(state.battle||busy)return 'Conclua o confronto atual antes de evoluir.';
 return '';
}
function itemEvolutionHint172(p){
 const opts=itemEvolutionOptions172(p);if(!opts.length)return '';
 const ready=!evolutionBlocked172(p)&&opts.some(o=>state.items[o.item]>0);
 const label=opts.length===1?ITEMS[opts[0].item].name:'Pedras evolutivas';
 return '<button type="button" class="evo-hint172 '+(ready?'ready172':'')+'" data-act="evoOpen172" data-uid="'+esc(p.uid)+'" title="Evolução por item: '+esc(label)+'"><span>'+icon65(opts.length===1?opts[0].item:'xp',16)+(ready?'Evoluir':'Evolução')+'</span><small>'+esc(label)+'</small></button>';
}
function itemEvolutionPanel172(p){
 const opts=itemEvolutionOptions172(p);if(!opts.length)return '';
 const blocked=evolutionBlocked172(p),missing=opts.some(o=>!state.items[o.item]);
 return '<section class="evo-panel172" aria-label="Evolução por item"><header><div><span class="eyebrow">TRANSFORMAÇÃO · POR ITEM</span><h3>Evolução de '+esc(DB[p.n].name)+'</h3></div>'+icon65('xp',30)+'</header><p>Não evolui ao subir de nível. Pode evoluir com o item correto em qualquer nível, inclusive no nível 100.</p><div class="evo-options172">'+opts.map(o=>{
   const stock=state.items[o.item]||0,ready=stock>0&&!blocked;
   return '<article>'+icon65(o.item,38)+'<div><b>'+esc(ITEMS[o.item].name)+'</b><small>→ '+esc(DB[o.to].name)+' · '+stock+' na mochila</small></div><button type="button" class="'+(ready?'primary':'')+'" data-act="'+o.act+'" data-uid="'+esc(p.uid)+'" data-item="'+o.item+'" '+(ready?'':'disabled')+'>'+ (stock>0?'Evoluir':'Sem item')+'</button></article>';
 }).join('')+'</div>'+(blocked?'<p class="evo-blocked172" role="status">'+esc(blocked)+'</p>':'')+
 (state.battle&&!state.captureRules16?.awaitingStock&&blocked.startsWith('Conclua')?'<button type="button" data-act="evoFinish172">Concluir confronto e voltar à equipe</button>':'')+
 (missing?'<button type="button" class="evo-shop172" data-act="evoShop172">Ver itens de evolução na loja ›</button><small>Também podem aparecer como tesouros da jornada.'+(opts.some(o=>o.item!=='linkCable')?' As pedras podem ser resgatadas por fichas nos minigames.':'')+'</small>':'')+
 '<small>Usa uma unidade do item após a sua escolha. A evolução é permanente.</small></section>';
}
const evoCardBase172=monCard;
monCard=function(p,inTeam){
 const h=evoCardBase172(p,inTeam);
 if(tab!=='team')return h;
 const hint=itemEvolutionHint172(p);
 if(!hint)return h;
 // One independent row, never a new narrow action-bar column.
 return h.replace(/<div class="(?:gallery-meta59|mon-quality)">/,m=>hint+m);
};
const evoSafeBase172=safeMon63;
safeMon63=function(p,inTeam){
 const h=evoSafeBase172(p,inTeam),hint=itemEvolutionHint172(p);
 return hint?h.replace('<div class="safe-mon-controls63">','<div class="safe-mon-controls63">'+hint):h;
};
function openItemEvolution172(p){
 if(!p||!itemEvolutionOptions172(p).length)return false;
 showModal('<div class="evo-intro172">'+spr(p,1.2)+'<div><h2>'+esc(monName88(p))+(p.shiny?' ✧':'')+'</h2><small>Nv. '+p.lv+'</small></div></div>'+itemEvolutionPanel172(p)+'<button type="button" data-act="cancel">Fechar</button>');
 return true;
}
const evoActionBase172=action;
action=function(el){
 const d=el?.dataset||{};
 if(d.act==='evoOpen172')return openItemEvolution172(allMons().find(p=>p.uid===d.uid));
 if(d.act==='evoShop172'){
  closeModal();marketFilter46='evolution';return navigate77('bag');
 }
 if(d.act==='evoFinish172'){
  closeModal();return evoActionBase172({dataset:{act:'finishForTeam46'}});
 }
 // Do not weaken existing battle/patrol/training/creche guards. Also cover
 // recovery and stale modal snapshots consistently for either item method.
 if(d.act==='stoneEvolve'||d.act==='link27'){
  const p=allMons().find(m=>m.uid===d.uid);
  if(p&&evolutionBlocked172(p)){notify(evolutionBlocked172(p));return false;}
 }
 const out=evoActionBase172(el);
 if(d.act==='details'){
  const p=allMons().find(m=>m.uid===d.uid),m=$('modal');
  if(p&&m?.innerHTML&&itemEvolutionOptions172(p).length&&m.innerHTML.includes('stat-sheet73')){
   // Replace the buried original stone panel; keep medicine, history and
   // all other dossier controls untouched. The new panel appears first.
   const old=m.querySelector?.('[data-act="stoneEvolve"]')?.closest?.('.evolution-panel');
   const sheet=m.querySelector?.('.stat-sheet73');
   if(sheet?.insertAdjacentHTML){
    old?.remove();sheet.insertAdjacentHTML('beforebegin',itemEvolutionPanel172(p));
   }else{
    m.innerHTML=m.innerHTML.replace(/<div class="evolution-panel"><b>Evolução especial<\/b>[\s\S]*?<\/div><\/div>/,'').replace('<section class="stat-sheet73"',itemEvolutionPanel172(p)+'<section class="stat-sheet73"');
   }
  }
 }
 return out;
};
