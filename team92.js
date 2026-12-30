'use strict';
// Collection filters never reorder, remove, or replace the actual owned Pokémon arrays.
const pcFilter92={lvMin:'',lvMax:'',ivMax:'',species:'',copies:'all'};
const PC_SORTS92={recent:'Recentes',level:'Maior nível',lowlevel:'Menor nível',iv:'Maior IV',lowiv:'Menor IV',cp:'Maior CP',lowcp:'Menor CP',species:'Nº Pokédex',duplicates:'Mais repetidos',rarity:'Raridade',name:'Nome',shinyfirst:'Shiny primeiro'};
function pcContext92(){
 const counts=new Map(),species=new Set();
 for(const p of [...state.team,...state.box])if(DB[p.n])counts.set(p.n,(counts.get(p.n)||0)+1);
 for(const p of state.box)if(DB[p.n])species.add(p.n);
 if(pcFilter92.species&&DB[Number(pcFilter92.species)])species.add(Number(pcFilter92.species));
 return {counts,species:[...species].sort((a,b)=>a-b),key:JSON.stringify(pcFilter92),metrics:new Map()};
}
function pcMetric92(p,ctx){
 let m=ctx.metrics.get(p.uid);if(!m){m={lv:p.lv,iv:ivPercent13(p),cp:cp13(p),count:ctx.counts.get(p.n)||0,rarity:RARITY_META_14[rarityKey14(p)]?.rank||0};ctx.metrics.set(p.uid,m);}return m;
}
function pcMatch92(p,ctx,safe=false){
 const o=pcFilter92,m=pcMetric92(p,ctx);
 if(o.lvMin!==''&&m.lv<Number(o.lvMin)||o.lvMax!==''&&m.lv>Number(o.lvMax)||o.ivMax!==''&&m.iv>Number(o.ivMax)||o.species!==''&&p.n!==Number(o.species))return false;
 if(o.copies==='duplicates'&&m.count<2||o.copies==='unique'&&m.count!==1)return false;
 if(safe&&((teamCpMin13!==''&&m.cp<Number(teamCpMin13))||(teamCpMax13!==''&&m.cp>Number(teamCpMax13))||(teamIvMin13!==''&&m.iv<Number(teamIvMin13))))return false;
 return true;
}
function pcSort92(pool,sort,ctx){
 if(!Object.hasOwn(PC_SORTS92,sort))return false;
 if(sort==='recent'){pool.reverse();return true;}
 const originalIndex=new Map(pool.map((p,i)=>[p.uid,i]));
 pool.sort((a,b)=>{
  const x=pcMetric92(a,ctx),y=pcMetric92(b,ctx);
  let key=0;
  switch(sort){case 'level':key=y.lv-x.lv;break;case 'lowlevel':key=x.lv-y.lv;break;case 'iv':key=y.iv-x.iv;break;case 'lowiv':key=x.iv-y.iv;break;case 'cp':key=y.cp-x.cp;break;case 'lowcp':key=x.cp-y.cp;break;case 'species':key=a.n-b.n;break;case 'duplicates':key=y.count-x.count;break;case 'rarity':key=y.rarity-x.rarity;break;case 'name':key=monName88(a).localeCompare(monName88(b),'pt-BR');break;case 'shinyfirst':key=Number(b.shiny)-Number(a.shiny);break;}
  // Group identical species together when sorting by duplicate count.
  return key||(sort==='duplicates'?a.n-b.n:0)||y.iv-x.iv||y.cp-x.cp||y.lv-x.lv||a.n-b.n||originalIndex.get(b.uid)-originalIndex.get(a.uid);
 });return true;
}
function pcNumeric92(key,label,v,min,max){
 return '<label>'+label+'<input type="number" id="pc92-'+key+'" min="'+min+'" max="'+max+'" step="1" placeholder="Sem limite" value="'+esc(v)+'"></label>';
}
function pcControls92(ctx,result,safe=false){
 const filter=pcFilter92,quick=['level','iv','cp','duplicates','species'];
 const opts=ctx.species.map(n=>'<option value="'+n+'" '+(String(n)===filter.species?'selected':'')+'>#'+String(n).padStart(3,'0')+' · '+esc(DB[n].name)+' ('+(ctx.counts.get(n)||0)+')</option>').join('');
 const duplicateCount=state.box.filter(p=>(ctx.counts.get(p.n)||0)>1).length;
 const sortInput=safe?'<label>Ordenar<select id="pc92-sort">'+Object.entries(PC_SORTS92).map(([id,label])=>'<option value="'+id+'" '+(teamSort===id?'selected':'')+'>'+label+'</option>').join('')+'</select></label>':'';
 return '<section class="pc-tools92" aria-label="Ordenação e filtros do PC"><div class="pc-tools-head92"><div><b>Encontrar companheiros</b><small>'+result+' resultado(s) · '+duplicateCount+' repetidos no PC</small></div><button data-act="pcReset92" class="mini">Limpar filtros</button></div><div class="pc-quick92">'+quick.map(id=>{const opposite={level:'lowlevel',iv:'lowiv',cp:'lowcp'}[id],ascending=!!opposite&&teamSort===opposite;return '<button data-act="pcSort92" data-id="'+id+'" aria-pressed="'+String(teamSort===id||ascending)+'">'+({level:'Nível',iv:'IV',cp:'CP',duplicates:'Repetidos',species:'Espécie'})[id]+(opposite?(ascending?' ↑':' ↓'):'')+'</button>';}).join('')+'</div><div class="pc-ranges92">'+sortInput+'<label>Exemplares<select id="pc92-copies"><option value="all" '+(filter.copies==='all'?'selected':'')+'>Todos</option><option value="duplicates" '+(filter.copies==='duplicates'?'selected':'')+'>Espécies repetidas</option><option value="unique" '+(filter.copies==='unique'?'selected':'')+'>Exemplar único</option></select></label><label>Espécie exata<select id="pc92-species"><option value="">Todas as espécies</option>'+opts+'</select></label>'+pcNumeric92('lvMin','Nível mínimo',filter.lvMin,1,100)+pcNumeric92('lvMax','Nível máximo',filter.lvMax,1,100)+pcNumeric92('ivMax','IV máximo %',filter.ivMax,0,100)+(safe?pcNumeric92('cpMin','CP mínimo',teamCpMin13,0,999999)+pcNumeric92('cpMax','CP máximo',teamCpMax13,0,999999)+pcNumeric92('ivMin','IV mínimo %',teamIvMin13,0,100):'')+'</div><small class="pc-help92">Exemplar repetido significa duas ou mais criaturas da mesma espécie na equipe e/ou no PC. Ordenar nunca altera a composição da equipe.</small></section>';
}
function pcChanged92(){
 pcPage46=0;teamSafePage63=0;render();
}
function pcReset92(){
 Object.assign(pcFilter92,{lvMin:'',lvMax:'',ivMax:'',species:'',copies:'all'});
 teamQuery='';teamSafeQuery63='';teamFilter='all';teamSort='recent';teamCpMin13='';teamCpMax13='';teamIvMin13='';pcChanged92();
}
function boundedFilter92(v,lo,hi){
 const str=String(v??'').trim();if(!str)return '';
 const n=Number(str);return Number.isFinite(n)?String(Math.min(hi,Math.max(lo,Math.floor(n)))):'';
}
function setPcFilter92(key,value){
 if(key==='copies'){if(!['all','duplicates','unique'].includes(value))return false;pcFilter92.copies=value;}
 else if(key==='species'){if(value!==''&&!DB[Number(value)])return false;pcFilter92.species=value===''?'':String(Number(value));}
 else if(key==='sort'){if(!Object.hasOwn(PC_SORTS92,value))return false;teamSort=value;}
 else if(key==='lvMin'||key==='lvMax')pcFilter92[key]=boundedFilter92(value,1,100);
 else if(key==='ivMax')pcFilter92[key]=boundedFilter92(value,0,100);
 else if(key==='cpMin')teamCpMin13=boundedFilter92(value,0,999999);
 else if(key==='cpMax')teamCpMax13=boundedFilter92(value,0,999999);
 else if(key==='ivMin')teamIvMin13=boundedFilter92(value,0,100);
 else return false;
 pcChanged92();return true;
}
document.addEventListener('change',e=>{
 const el=e.target;if(tab==='team'&&el?.id?.startsWith('pc92-'))setPcFilter92(el.id.slice(5),el.value);
});
const pcActionBase92=action;action=function(el){
 const a=el.dataset.act;
 if(a==='pcSort92'){
  const id=el.dataset.id;if(!Object.hasOwn(PC_SORTS92,id))return;
  const opposite={level:'lowlevel',iv:'lowiv',cp:'lowcp'};
  teamSort=teamSort===id&&opposite[id]?opposite[id]:id;pcChanged92();return;
 }
 if(a==='pcReset92')return pcReset92();
 return pcActionBase92(el);
};
const pcCardBase92=monCard;
monCard=function(p,inTeam){
 const h=pcCardBase92(p,inTeam);
 if(inTeam)return h;
 const sameSpecies=[...state.team,...state.box].filter(q=>q.n===p.n);
 if(sameSpecies.length<2)return h;
 // This is a count of copies, not a stack. Shiny and normal specimens remain individual UIDs.
 const shiny=!!p.shiny,count=sameSpecies.filter(q=>!!q.shiny===shiny).length,other=sameSpecies.length-count;
 const copiesLabel=(amount,isShiny)=>amount+' '+(amount===1?'exemplar':'exemplares')+' '+(isShiny?'shiny':amount===1?'normal':'normais');
 const label=copiesLabel(count,shiny)+' de '+DB[p.n].name+(other?' · '+copiesLabel(other,!shiny)+' à parte':'')+' na coleção; cada exemplar possui ficha individual';
 return h.replace(/(<button class="mon-portrait"[^>]*>)/,(marker)=>marker+'<span class="copy-count92'+(shiny?' shiny-copy92':'')+'" aria-label="'+esc(label)+'" title="'+esc(label)+'">×'+count+(shiny?' ✧':'')+'</span>');
};
