'use strict';
// Sandbox regional workshop and explicit evolution. No free shop items.
(function(){
 if(window.PokemonLacosJohtoSandbox221!==true)return;
 const MAX=999;
 const safe=()=>sandboxRegion221(state)&&!state.battle&&!busy&&!centerVisit&&!SAVE99.blocked&&!state.field192?.job&&!state.idle177?.queued&&!expSelected106()&&!state.sandbox221.special224&&!state.sandbox221.field233;
 const count=n=>Number.isSafeInteger(n)&&n>=0&&n<=MAX?n:0;
 function inventory(s=state){return Object.fromEntries(Object.keys(JOHTO_ITEMS206).filter(k=>k!=='linkCable').map(k=>[k,count(s.sandbox221?.items225?.[k])]));}
 function context(p=null){return {rehearsal:true,region:'johto',badges:state.campaign.badges,league:state.campaign.league,hour:new Date(Date.now()+state.clockOffset).getHours(),items:{...inventory(),linkCable:state.items.linkCable||0},reserved:p?!!evolutionBlocked172(p):false,combat:!safe(),explicitChoice:true};}
 function checkpoint(mut,verify){
  const raw=readRaw99(KEY),before=copy(state),oldLog=log.slice();
  try{mut();save();const after=parseSave99(readRaw99(KEY));if(!after||!verify(after))throw Error('checkpoint');render();return true;}
  catch(_){state=before;log=oldLog;if(raw&&parseSave99(raw)&&readRaw99(KEY)!==raw)preserve99(KEY,raw);notify('Não foi possível salvar. Os materiais e o companheiro foram preservados.');return false;}
 }
 function craft(k){
  if(!safe()||k==='linkCable')return false;const recipe=johtoItemSource206(k,context());if(!recipe||!recipe.materials.length)return false;
  const request=Object.fromEntries([...new Set(recipe.materials)].map(x=>[x,recipe.materials.filter(y=>y===x).length])),stock=state.lab117?.stock,old=inventory();
  if(!stock||old[k]>=MAX||Object.entries(request).some(([m,n])=>!Number.isSafeInteger(stock[m])||stock[m]<n))return false;
  const expected=Object.fromEntries(Object.entries(request).map(([m,n])=>[m,stock[m]-n]));
  return checkpoint(()=>{state.sandbox221.items225={...old,[k]:old[k]+1};for(const [m,n] of Object.entries(expected))stock[m]=n;addLog('Oficina Johto: '+recipe.name+' fabricado.');},a=>inventory(a)[k]===old[k]+1&&Object.entries(expected).every(([m,n])=>a.lab117.stock[m]===n));
 }
 function evolve(uid,to){
  if(!safe()||!Number.isInteger(to))return false;
  const p=allMons().find(x=>x.uid===uid),quote=p&&johtoEvolution206(p,to,context(p));
  if(!quote?.ok||quote.method==='level')return false;
  const old=inventory(),expected={...old},link=state.items.linkCable||0;
  for(const [k,n] of Object.entries(quote.items))if(k!=='linkCable')expected[k]-=n;
  return checkpoint(()=>{
   state.sandbox221.items225=expected;
   if(quote.items.linkCable)state.items.linkCable-=quote.items.linkCable;
   // The actual Johto hatch fallback Tackle is synthetic at low Togepi
   // levels. Replace ONLY an unedited sole fallback on its explicit Togetic
   // evolution, once the factual new species has a supported damaging move.
   const fallback175=window.PokemonLacosJohtoEvolved349===true&&p.n===175&&to===176&&p.originRegion187==='johto'&&p.origin108?.verified===true&&p.origin108?.method==='hatch'&&p.moves79?.manualSlots264!==true&&p.moves79?.equipped?.includes('tackle')&&p.moves79.learned?.filter(isDamageMove79).join(',')==='tackle'&&!TM_IDS79.has('tackle')&&!johtoRow199(175).levelUp.some(x=>x.id==='tackle')&&!johtoRow199(176).levelUp.some(x=>x.id==='tackle');
   applyEvolution(p,to,quote.method==='item'?'pedra':quote.method);
   if(fallback175){
    const natural=learnedNatural79(p).find(id=>id!=='tackle'&&isDamageMove79(id));
    if(natural&&p.moves79?.learned.includes(natural)){
     p.moves79.learned=p.moves79.learned.filter(id=>id!=='tackle');
     p.moves79.equipped=moveIds79(p.moves79.equipped.map(id=>id==='tackle'?natural:id)).slice(0,4);
    }
   }
   if(window.PokemonLacosJohtoEvolved349===true&&typeof researchRow102==='function'){
    const r=researchRow102(p.n,state);r.bestIV=Math.max(r.bestIV,researchInt102(ivPercent13(p),100));
   }
  },a=>[...a.team,...a.box].filter(x=>x.uid===uid&&x.n===to).length===1&&Object.entries(expected).every(([k,n])=>inventory(a)[k]===n)&&(a.items.linkCable||0)===link-(quote.items.linkCable||0));
 }
 const old=progression;progression=function(...args){
  const out=old(...args);if(!sandboxRegion221(state))return out;
  const rows=Object.keys(JOHTO_ITEMS206).filter(k=>k!=='linkCable').map(k=>{
   const info=JOHTO_ITEMS206[k],ready=!!johtoItemSource206(k,context());
   return '<article><b>'+esc(info.name)+'</b><small> · '+inventory()[k]+' no estoque · '+esc(info.materials.join(' + '))+' · '+info.badge+' insígnias</small><button class="mini" data-act="johtoCraft225" data-id="'+esc(k)+'" '+(!safe()||!ready?'disabled':'')+'>Fabricar</button></article>';
  }).join('');
  const evol=allMons().flatMap(p=>johtoEvolutionRows206(p.n).filter(x=>x.method!=='level').map(x=>{
   const q=johtoEvolution206(p,x.id,context(p));return '<article><b>'+esc(DB[p.n].name)+' → '+esc(DB[x.id].name)+'</b><small> · '+esc(q.ok?'Disponível':q.reason)+'</small><button class="mini" data-act="johtoEvolve225" data-uid="'+esc(p.uid)+'" data-n="'+x.id+'" '+(!q.ok?'disabled':'')+'>Evoluir</button></article>';
  })).join('');
  return out+'<section class="card"><h2>Oficina regional e evoluções de Johto</h2><p>Receitas repetíveis com as amostras da Patrulha; sem compra direta.</p>'+rows+'<details><summary>Transformações dos companheiros</summary>'+evol+'</details></section>';
 };
 const prior=action;action=function(el){const d=el?.dataset||{};if(d.act==='johtoCraft225')return craft(d.id);if(d.act==='johtoEvolve225')return evolve(d.uid,Number(d.n));return prior(el);};
 window.PokemonLacosEvolution225=Object.freeze({inventory,craft,evolve});
})();
