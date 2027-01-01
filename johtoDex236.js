'use strict';
// Regional collection UI in the isolated two-region rehearsal. Preserve all
// Kanto features and future region locks; one open region at a time.
(function(){
 if(window.PokemonLacosJohtoSandbox221!==true)return;
 const hasJohto=()=>sandboxRegion221(state)||sandboxKanto221(state);
 let selected=null,owner=null,page=0,lastMode='';
 function init(){
  if(owner!==state.profile?.id){owner=state.profile?.id;selected=regionId188(state)==='johto'?'johto':'kanto';page=0;}
  if(lastMode!==dexTab24){lastMode=dexTab24;page=0;}
 }
 function count(id){return regionDexStats181(state,id,dexTab24==='shiny');}
 function regionRow(id,label,cls){
  const c=count(id),open=selected===id;
  return '<button type="button" class="region155 '+cls+'" data-act="regionDex236" data-id="'+id+'" aria-expanded="'+open+'" aria-controls="region-'+id+'236"><span><b>'+label+'</b><small> '+(dexTab24==='shiny'?'Shiny':'Normal')+'</small></span><span class="region-progress155"><i style="width:'+c.percent+'%"></i></span><strong>'+c.count+'/'+c.total+'</strong><span aria-hidden="true">'+(open?'▾':'▸')+'</span></button>';
 }
 function catalog(){
  const c=count('johto'),shiny=dexTab24==='shiny',query=dexFilter.trim().toLowerCase(),registered=c.caught,viewed=c.seen;
  const rows=regionSpeciesIds181('johto').map(n=>DB[n]).sort((a,b)=>a.num-b.num).filter(d=>(!query||d.name.toLowerCase().includes(query)||String(d.num).includes(query))&&(dexStatus24==='all'||dexStatus24==='seen'&&viewed.includes(d.num)||dexStatus24==='caught'&&registered.includes(d.num)||dexStatus24==='missing'&&!registered.includes(d.num)||dexStatus24==='unknown'&&!viewed.includes(d.num)));
  const pages=Math.max(1,Math.ceil(rows.length/48));page=Math.max(0,Math.min(pages-1,page));
  const pending=state.dexNew.filter(x=>inRegion181(Number(x.split(':')[1]),'johto'));
  return '<section class="card dex-overview24"><div class="row between"><small>'+c.seenCount+' avistados · '+c.count+' registrados</small>'+(pending.length?'<button class="mini" data-act="dexAckJohto236">'+pending.length+' novos · marcar lidos</button>':'')+'</div><div class="dexgrid">'+rows.slice(page*48,page*48+48).map(d=>{
   const found=viewed.includes(d.num),own=registered.includes(d.num),isNew=pending.includes((shiny?'shiny':'species')+':'+d.num);
   return '<div class="dexcard '+(found?'':'unseen')+' '+(shiny?'shiny-dex-card16':'')+'" '+(found?'style="--species56:'+colors[d.code[0]]+'"':'')+'><small>#'+String(d.num).padStart(3,'0')+(isNew?' · NOVO':'')+'</small>'+spr({n:d.num,shiny},.95)+'<b>'+(found?esc(d.name):'???')+'</b>'+(found?'<span class="dex-type56">'+type({n:d.num})+'</span>':'')+'<small>'+(own?'✓ Registrado':found?'Visto':'Não visto')+'</small>'+(typeof dexCaptureBadge153==='function'?dexCaptureBadge153(d.num,shiny):'')+'<button data-act="dexSourceJohto236" data-n="'+d.num+'" class="mini">Como obter</button></div>';
  }).join('')+'</div>'+(rows.length?'':'<p class="muted">Nenhum resultado.</p>')+'<div class="controls pagination24"><button data-act="dexPageJohto236" data-n="-1" '+(page===0?'disabled':'')+'>Anterior</button><small>'+(page+1)+' / '+pages+' · '+rows.length+' resultados</small><button data-act="dexPageJohto236" data-n="1" '+(page+1>=pages?'disabled':'')+'>Próxima</button></div></section>';
 }
 const oldRegions=regionDex155;
 regionDex155=function(h){
  if(!hasJohto())return oldRegions(h);init();
  const a=take155(h,[['controls','dex-controls154','div']]);const others=REGIONS181.slice(2);
  return '<section class="dex-regions155" aria-label="Regiões da Pokédex">'+a.controls+regionRow('kanto','Kanto','kanto155')+'<div id="region-kanto236" class="ui-content154" '+(selected==='kanto'?'':'hidden')+'>'+ (selected==='kanto'?a.html:'')+'</div>'+regionRow('johto','Johto','color0')+'<div id="region-johto236" class="ui-content154" '+(selected==='johto'?'':'hidden')+'>'+(selected==='johto'?catalog():'')+'</div><div class="region-future155">'+others.map((r,i)=>'<div class="region155 future155 color'+(i+1)+'" aria-label="'+esc(r.name)+' — região futura"><span><b>'+esc(r.name)+'</b></span><span>'+icon65('lock',17)+' <small>Região futura</small></span></div>').join('')+'</div></section>';
 };
 const oldHeader=compactDexHeader154;
 compactDexHeader154=function(){
  if(!hasJohto())return oldHeader();init();
  const ka=count('kanto'),jo=count('johto'),shiny=dexTab24==='shiny',c=ka.count+jo.count,seen=ka.seenCount+jo.seenCount,total=ka.total+jo.total,pct=Math.round(c/total*1000)/10;
  return '<section class="dex-hero50 dex-compact154 '+(shiny?'dex-hero-shiny50':'')+'"><div class="dex154-head"><div>'+icon65(shiny?'shiny':'dex',35)+'<div><h1>Pokédex '+(shiny?'Shiny':'')+'</h1><small>Kanto + Johto · '+seen+' avistados</small></div></div><div class="dex154-total"><strong>'+c+'<small>/'+total+'</small></strong><small>'+pct.toLocaleString('pt-BR')+'% concluído</small></div></div><div class="dex-progress50" role="progressbar" aria-valuemin="0" aria-valuemax="'+total+'" aria-valuenow="'+c+'"><i style="width:'+pct+'%"></i></div></section>';
 };
 function source(n){
  const row=johtoRow199(n);if(!hasJohto()||!row)return false;
  const q=row.source,r=JOHTO_CATALOG194.routes.find(x=>x.id===(q.habitat||q.wildAfterQuest)),parent=DB[q.fromId]?.name,legend=JOHTO_ROWS199.find(x=>x.id===n)?.source.method==='legend-investigation';
  const badges=q.badges||0,where=r?' · '+r.title:'';
  const rules=legend?'Liga concluída, investigar rastros, superar a travessia e raid de seis Pokémon. Uma tentativa por rastro; repetível.':q.method==='egg'?'Creche após duas insígnias. Pais compatíveis: '+(q.parents||[]).map(n=>DB[n]?.name||n).join(', ')+(n===175?'. O primeiro ovo misterioso está disponível na creche.':'.'):q.method==='companion-expedition'?'Missão especial do inicial, se não foi escolhido; depois, encontros repetíveis em '+(r?.title||'seu habitat')+'.':q.method==='level'?'Evolua '+parent+' ao nível '+q.minLevel+'.':['bond','bond-time'].includes(q.method)?'Evolua '+parent+' com laço suficiente'+(q.time?' no horário '+(q.time==='night'?'noturno':'diurno'):'')+'.':q.method==='equal-stats'?'Tyrogue no nível 20, Ataque e Defesa iguais.':q.items?.length?'Evolução de '+parent+' · '+q.items.map(k=>JOHTO_ITEMS206[k]?.name||k).join(' + ')+'. Oficina regional e recursos.':q.method==='rare'?'Expedição de habitat'+where+'. Encontro raro; pode repetir até encontrar.':q.method==='wild'?'Revisitar habitat'+where+(q.time&&q.time!=='any'?' · '+({day:'dia',night:'noite',morning:'manhã'}[q.time]):'')+'.':(q.sourceText||q.description||'Ação especial no habitat')+where+'.';
  const archive=sandboxRegion221(state)?state.campaign:state.sandbox221.johto?.campaign;
  showModal('<section class="card"><div class="cardhead"><div><small>#'+n+' · GUIA DE JOHTO</small><h2>'+esc(row.name)+'</h2></div>'+spr({n,shiny:dexTab24==='shiny'},1.3)+'</div><p>'+esc(rules)+'</p><small>'+(badges?'Requer '+badges+' insígnia(s). ':'')+(archive?.badges<badges?'Ainda bloqueado nesta jornada.':'')+' A variante Shiny depende de sorte, separadamente.</small><div class="controls"><button data-act="cancel">Voltar à Pokédex</button></div></section>');return true;
 }
 const oldAction=action;action=function(el){const d=el?.dataset||{};if(!hasJohto())return oldAction(el);
  if(d.act==='regionDex236'&&['kanto','johto'].includes(d.id)){init();selected=selected===d.id?null:d.id;page=0;render();return true;}
  if(d.act==='dexPageJohto236'){page+=Number(d.n)||0;render();return true;}
  if(d.act==='dexSourceJohto236')return source(Number(d.n));
  if(d.act==='dexAckJohto236'){state.dexNew=state.dexNew.filter(x=>!inRegion181(Number(x.split(':')[1]),'johto'));commit();return true;}
  return oldAction(el);
 };
 document.addEventListener('input',e=>{if(e.target?.id==='dexSearch')page=0;},true);
 window.PokemonLacosDex236=Object.freeze({source,selected:()=>selected,count:id=>count(id)});
})();
