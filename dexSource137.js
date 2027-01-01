'use strict';
// The collection roadmap is derived from actual encounter tables and evolution rules.
(function(){
 const labels={route:'Selvagem',rare:'Encontro raro',exp:'Expedição',story:'Crônica',initial:'Inicial',legend:'Investigação',fossil:'Restauração',evolution:'Evolução',nursery:'Creche',record:'Registrado'};
 function catalogue(s=state){
  const map=Object.fromEntries(regionSpeciesIds181('kanto').map(n=>[n,[]]));
  const add=(n,kind,text,from=0)=>{if(!map[n]||map[n].some(x=>x.kind===kind&&x.text===text))return;map[n].push({kind,text,from});};
  const field=(n,kind,text)=>{
   const a=typeof storyArea143==='function'?storyArea143(n):null;
   const locked=a&&!storyWildUnlocked143(n,s);
   add(n,kind,text+(locked?' · após receber '+DB[a.n].name+' em '+a.name:''),locked?a.n:0);
  };
  const initial=initialChoice136(s);
  if(initial)add(initial,'initial','Companheiro inicial desta jornada');
  for(const r of ROUTES){
   for(const n of new Set([...r.day,...r.night,...r.rain])){
    if(isPatrolFossil129(n)||LEGENDARY_IDS_13.has(n)||n===149)continue;
    const time=[r.day.includes(n)?'dia':'',r.night.includes(n)?'noite':'',r.rain.includes(n)?'chuva':''].filter(Boolean).join(', ');
    field(n,'route',routeTitle85(r.id)+' · '+time+' · Nv. '+r.level.join('–'));
   }
   for(const n of (typeof storyPotentialRare143==='function'?storyPotentialRare143(r):rarePool85(r)))field(n,'rare',routeTitle85(r.id)+' · etapa rara');
  }
  for(const a of EXPEDITIONS106)for(const n of filterFossils129(expSpecies106(a))){
   const conditions=[a.day.includes(n)?'dia':'',a.night.includes(n)?'noite':'',a.rain.includes(n)?'chuva':''].filter(Boolean).join(', ');
   field(n,'exp',a.name+' · '+a.badges+' insígnia'+(a.badges===1?'':'s')+' · '+conditions);
  }
  for(const a of COMPANION_EXP136)if(companionEligible136(a,s)){add(a.n,'story',a.name+' · '+a.badges+' insígnia'+(a.badges===1?'':'s')+' · recompensa única');field(a.n,'exp','Revisita a '+a.name+' · encontro selvagem');}
  for(const q of EVENT_QUESTS85)add(q.n,'legend',q.title+' · '+q.badge+' insígnia'+(q.badge===1?'':'s')+(q.league?' · Liga concluída':'')+' · Segredos do Vale');
  add(140,'fossil','Escavação da Cúpula · Fóssil Domo · 3 insígnias · Laboratório');
  add(142,'fossil','Expedição ao Âmbar · Âmbar Antigo · 5 insígnias · Laboratório');
  for(const [from,[level,to]] of Object.entries(EVOS))add(to,'evolution',DB[from].name+' · Nv. '+level,Number(from));
  for(const [from,raw] of Object.entries(STONE_EVOS_10))for(const e of [].concat(raw))add(e.to,'evolution',DB[from].name+' · '+ITEMS[e.item].name,Number(from));
  for(const [from,to] of Object.entries(LINK27))add(to,'evolution',DB[from].name+' · Cabo de ligação',Number(from));
  for(const n of regionSpeciesIds181('kanto')){
   if(n===132||NURSERY_BANNED.has(n)||isPatrolFossil129(n))continue;
   const root=baseSpecies(n);if(root!==n&&!isPatrolFossil129(root))add(root,'nursery',DB[n].name+' + Ditto (creche)',n);
  }
  for(const n of regionIds181(s.caught))if(map[n]&&!map[n].length)add(n,'record','Registro histórico desta jornada');
  return map;
 }
 function coverage(s=state){
  const map=catalogue(s),reached=new Set(regionIds181(s.caught));
  for(const [n,paths] of Object.entries(map))if(paths.some(x=>!x.from&&x.kind!=='record'))reached.add(Number(n));
  let old=-1;while(reached.size!==old){
   old=reached.size;
   for(const [n,paths] of Object.entries(map))if(paths.some(x=>x.from&&reached.has(x.from)&&(x.kind!=='nursery'||reached.has(132))))reached.add(Number(n));
  }
  return {total:reached.size,missing:regionSpeciesIds181('kanto').filter(n=>!reached.has(n)),map};
 }
 let guideOpen=false,query='',filter='missing',page=0;
 function resultHtml(){
  const cov=coverage(),lines=regionSpeciesIds181('kanto').filter(n=>(filter!=='missing'||!state.caught.includes(n))&&(!query||DB[n].name.toLowerCase().includes(query.toLowerCase())||String(n).includes(query)));
  const pages=Math.max(1,Math.ceil(lines.length/15));page=Math.min(page,pages-1);
  const rows=lines.slice(page*15,page*15+15).map(n=>{
   const sources=cov.map[n], main=sources.filter(x=>x.kind!=='rare'&&x.kind!=='nursery'),other=sources.filter(x=>!main.includes(x)),list=[...main,...other];
   return '<article class="dex137-row"><div class="dex137-mon">'+spr({n,shiny:false},.9)+'<div><small>#'+String(n).padStart(3,'0')+'</small><b>'+esc(DB[n].name)+'</b></div><span class="dex137-status '+(state.caught.includes(n)?'registered':'')+'">'+(state.caught.includes(n)?'Registrado':state.seen.includes(n)?'Visto':'A descobrir')+'</span></div><div class="dex137-paths">'+(list.length?list.slice(0,5).map(x=>'<div><b>'+labels[x.kind]+'</b><span>'+esc(x.text)+'</span></div>').join(''):'<small>Sem caminho confirmado.</small>')+(list.length>5?'<details><summary>Outras '+(list.length-5)+' possibilidades</summary>'+list.slice(5).map(x=>'<div><b>'+labels[x.kind]+'</b><span>'+esc(x.text)+'</span></div>').join('')+'</details>':'')+'</div></article>';
  }).join('');
  return '<div class="dex137-list">'+(rows||'<p class="muted">Nenhuma espécie correspondente.</p>')+'</div><div class="dex137-pager"><button data-act="dex137Prev" '+(!page?'disabled':'')+'>‹ Anterior</button><span>'+ (page+1)+' / '+pages+' · '+lines.length+' espécies</span><button data-act="dex137Next" '+(page+1>=pages?'disabled':'')+'>Próxima ›</button></div>';
 }
 function panel(){
  const cov=coverage();
  return '<section class="dex137"><header><span class="eyebrow">PROFESSOR CARVALHO · PLANO DE COLEÇÃO</span><h1>Guia de obtenção</h1><p>Confira como conquistar cada espécie. Este guia revela nomes e possíveis caminhos, inclusive Pokémon ainda não avistados. As raridades e as condições da jornada continuam valendo.</p><div class="dex137-summary"><span><b>'+cov.total+'/151</b> caminhos alcançáveis em teoria</span><span><b>'+kantoDexCount181(state)+'/151</b> registrados</span></div></header><div class="dex137-controls"><input id="dex137Query" value="'+esc(query)+'" placeholder="Buscar Pokémon ou número" aria-label="Buscar espécie"><button data-act="dex137Filter" data-id="missing" '+(filter==='missing'?'class="selected"':'')+'>Faltam</button><button data-act="dex137Filter" data-id="all" '+(filter==='all'?'class="selected"':'')+'>Todos</button><button data-act="dex137Close">Voltar à Pokédex</button></div><div id="dex137Results">'+resultHtml()+'</div></section>';
 }
 const priorDex=dex;dex=function(){return guideOpen?panel():'<section class="card dex137-entry"><div><span class="eyebrow">RUMO A 151/151</span><h3>Descubra como completar a coleção</h3><p>Veja caminhos de captura, evolução, expedições e histórias. Contém revelações.</p></div><button data-act="dex137Open" class="primary">Guia de obtenção ›</button></section>'+priorDex();};
 const priorAction=action;action=function(el){
  const d=el?.dataset||{};
  switch(d.act){
   case 'dex137Open':guideOpen=true;page=0;render();return true;
   case 'dex137Close':guideOpen=false;render();return true;
   case 'dex137Filter':if(!['missing','all'].includes(d.id))return false;filter=d.id;page=0;render();return true;
   case 'dex137Prev':page=Math.max(0,page-1);if($('dex137Results'))$('dex137Results').innerHTML=resultHtml();return true;
   case 'dex137Next':page++;if($('dex137Results'))$('dex137Results').innerHTML=resultHtml();return true;
   default:return priorAction(el);
  }
 };
 document.addEventListener('input',e=>{if(e.target?.id==='dex137Query'&&guideOpen){query=String(e.target.value||'').slice(0,64);page=0;const el=$('dex137Results');if(el)el.innerHTML=resultHtml();}});
 const priorRender=render;render=function(...args){
  const el=document.activeElement,focus=guideOpen&&tab==='dex'&&el?.id==='dex137Query',start=focus?el.selectionStart:null,end=focus?el.selectionEnd:null;
  const out=priorRender(...args);if(focus){const input=$('dex137Query');if(input&&input!==el){input.focus();try{input.setSelectionRange(start,end)}catch(_){}}}return out;
 };
 window.PokemonLacosDexSource137={catalogue,coverage};
})();
