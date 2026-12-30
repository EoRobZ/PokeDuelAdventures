'use strict';
// Search and rank only the legal options already offered by each activity.
// UI-only: selection never changes ownership, progress, training or raid roster.
const selectorPrefs127=new Map();
function normSelector127(v){return String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();}
function selectorEntries127(mons,s=state){
 const favorite=new Set(s.favorites||[]);
 return mons.filter(p=>p&&DB[p.n]&&typeof p.uid==='string').map(p=>({
  p,uid:p.uid,n:p.n,name:DB[p.n].name,nick:typeof monName88==='function'?monName88(p):DB[p.n].name,
  iv:ivPercent13(p),total:ivTotal73(p),lv:p.lv,shiny:!!p.shiny,bond:Number(p.bond)||0,favorite:favorite.has(p.uid)
 }));
}
const selectorName127=(a,b)=>a.name.localeCompare(b.name,'pt-BR')||a.nick.localeCompare(b.nick,'pt-BR')||b.lv-a.lv||b.total-a.total||a.uid.localeCompare(b.uid);
function sortSelector127(entries,prefs={}){
 const q=normSelector127(prefs.query),tag=prefs.tag||'all',min=Math.max(0,Math.min(100,Number(prefs.min)||0)),sort=prefs.sort||'shiny';
 const compare=sort==='name'?selectorName127:sort==='iv'?(a,b)=>b.total-a.total||b.lv-a.lv||selectorName127(a,b):sort==='level'?(a,b)=>b.lv-a.lv||b.total-a.total||selectorName127(a,b):sort==='bond'?(a,b)=>b.bond-a.bond||b.total-a.total||selectorName127(a,b):(a,b)=>Number(b.shiny)-Number(a.shiny)||b.total-a.total||b.lv-a.lv||selectorName127(a,b);
 return entries.filter(e=>(!q||normSelector127(e.name+' '+e.nick+' '+e.n).includes(q))&&(tag!=='shiny'||e.shiny)&&(tag!=='normal'||!e.shiny)&&(tag!=='favorite'||e.favorite)&&e.iv>=min).sort(compare);
}
function recommendSelector127(entries,kind){
 if(!entries.length)return null;
 let candidates=entries.slice(),reason='';
 if(kind==='training'){
  // Train a premium individual with room to improve; never propose a max-IV mon.
  if(typeof trainMode162!=='undefined'&&trainMode162==='level'){candidates=candidates.filter(e=>e.lv<levelCap()).sort((a,b)=>b.total-a.total||Number(b.shiny)-Number(a.shiny)||a.lv-b.lv||selectorName127(a,b));reason='Bom potencial, com espaço para avançar de nível.';}else{candidates=candidates.filter(e=>e.total<186).sort((a,b)=>b.total-a.total||Number(b.shiny)-Number(a.shiny)||b.lv-a.lv||selectorName127(a,b));reason='Alto potencial genético, com IV ainda para evoluir.';}
 }else if(kind==='patrol'){
  candidates.sort((a,b)=>a.lv-b.lv||a.total-b.total||selectorName127(a,b));
  reason='Reserva de menor nível: você mantém os mais fortes livres. Os achados dependem da trilha, não do nível.';
 }else if(kind==='portrait'){
  candidates.sort((a,b)=>b.bond-a.bond||Number(b.favorite)-Number(a.favorite)||Number(b.shiny)-Number(a.shiny)||selectorName127(a,b));
  reason='Maior vínculo entre os resultados; a escolha é sua.';
 }else if(kind==='nursery'){
  candidates.sort((a,b)=>b.total-a.total||Number(b.shiny)-Number(a.shiny)||selectorName127(a,b));
  reason='Alto IV entre os candidatos compatíveis. Para o par, confira a sugestão da creche.';
 }else{
  candidates.sort((a,b)=>b.total-a.total||b.lv-a.lv||selectorName127(a,b));
  reason='Bom ponto de partida para comparar atributos na pesquisa.';
 }
 return candidates[0]?{entry:candidates[0],reason}:null;
}
function selectorKind127(el){
 if(el.id==='trainMon37')return ['training','Treinamento'];
 if(el.id==='labMon105')return ['lab','Laboratório'];
 if(el.dataset?.profileField==='favorite')return ['portrait','Retrato'];
 if(/^creche103Select\d+$|^nurserySelect\d+$/.test(el.id))return ['nursery','Creche'];
 return null;
}
function selectorPrefsFor127(key){
 if(!selectorPrefs127.has(key))selectorPrefs127.set(key,{query:'',sort:'shiny',tag:'all',min:0});
 return selectorPrefs127.get(key);
}
function enhanceSelector127(select){
 if(!select?.options||!select.parentNode||select.dataset.selector127==='1'||typeof select.insertAdjacentElement!=='function')return;
 const kind=selectorKind127(select);if(!kind)return;
 const key=select.id||'portrait-favorite',prefs=selectorPrefsFor127(key),options=Array.from(select.options).map(o=>o.cloneNode(true));
 const eligible=new Map(options.filter(o=>o.value&&!o.disabled).map(o=>[o.value,o]));
 const pool=selectorEntries127(allMons()).filter(e=>eligible.has(e.uid));
 const labels=new Map(),counts=new Map();for(const e of pool){const raw=eligible.get(e.uid).textContent;const label=(e.nick!==e.name&&!raw.includes(e.nick)?e.nick+' ('+e.name+') · ':'')+raw+(!/\bIV\b/.test(raw)?' · IV '+e.iv+'%':'');labels.set(e.uid,label);counts.set(label,(counts.get(label)||0)+1);}
 if(!pool.length)return;
 select.dataset.selector127='1';select.classList.add('selector-list127');
 const panel=document.createElement('section');panel.className='selector127';panel.dataset.selectorKey=key;
 panel.setAttribute('aria-label','Filtros de Pokémon · '+kind[1]);
 panel.innerHTML='<header><span>SELEÇÃO INTELIGENTE</span><button type="button" class="mini selector-clear127">Limpar filtros</button></header><div class="selector-tools127"><label class="selector-search127">Buscar Pokémon<input type="search" autocomplete="off" placeholder="Nome ou apelido…" aria-label="Buscar Pokémon por nome ou apelido"></label><label>Ordenar<select aria-label="Ordenar Pokémon"><option value="shiny">Shiny primeiro</option><option value="iv">Maior IV</option><option value="level">Maior nível</option><option value="name">A–Z</option><option value="bond">Mais laços</option></select></label><label>Exibir<select aria-label="Filtrar raridade"><option value="all">Todos</option><option value="shiny">Só Shiny</option><option value="normal">Só comuns</option><option value="favorite">Favoritos</option></select></label><label>IV mínimo<select aria-label="IV mínimo"><option value="0">Qualquer</option><option value="50">50%</option><option value="60">60%</option><option value="70">70%</option><option value="80">80%</option><option value="90">90%</option></select></label></div><div class="selector-meta127" aria-live="polite"></div><div class="selector-reco127" hidden><div><small>SUGESTÃO PARA ESTA ATIVIDADE</small><b></b><span></span></div><button type="button" class="mini">Selecionar</button></div>';
 const label=select.closest('label');(label||select).insertAdjacentElement('beforebegin',panel);
 const search=panel.querySelector('input'),controls=panel.querySelectorAll('.selector-tools127 select'),[sort,tag,min]=controls;
 const meta=panel.querySelector('.selector-meta127'),rec=panel.querySelector('.selector-reco127'),recName=rec.querySelector('b'),recReason=rec.querySelector('span'),recButton=rec.querySelector('button');
 const reset=panel.querySelector('.selector-clear127');
 search.value=prefs.query;sort.value=prefs.sort;tag.value=prefs.tag;min.value=String(prefs.min);
 search.dataset.selectorControl='query';sort.dataset.selectorControl='sort';tag.dataset.selectorControl='tag';min.dataset.selectorControl='min';
 function rebuild(){
  const current=select.value,list=sortSelector127(pool,prefs),shown=new Set(list.map(e=>e.uid)),out=[];
  // Empty placeholder / disabled original choices remain, and active choice is never silently replaced.
  for(const o of options.filter(o=>!o.value||o.disabled))out.push(o.cloneNode(true));
  if(current&&eligible.has(current)&&!shown.has(current)){const chosen=eligible.get(current).cloneNode(true);chosen.textContent+=' · seleção atual (fora do filtro)';out.push(chosen);}
  for(const e of list){
   const o=eligible.get(e.uid).cloneNode(true);
   // Keep the original label (gender/locked etc.), add IV if absent.
   const label=labels.get(e.uid);o.textContent=label+(counts.get(label)>1?' · ID '+e.uid.slice(-6):'');
   out.push(o);
  }
  select.replaceChildren(...out);
  if(out.some(o=>o.value===current))select.value=current;else select.selectedIndex=-1;
  select.size=Math.max(2,Math.min(5,out.length));
  meta.textContent=list.length+' de '+pool.length+' Pokémon'+(current&&!shown.has(current)&&eligible.has(current)?' · atual fora do filtro':'')+(!list.length?' · nenhum resultado':'');
  const result=recommendSelector127(list,kind[0]);rec.hidden=!result;
  if(result){
   const e=result.entry;recName.textContent=(e.shiny?'✧ ':'')+e.nick+' · Nv. '+e.lv+' · IV '+e.iv+'%';recReason.textContent=result.reason;
   recButton.disabled=current===e.uid;recButton.textContent=current===e.uid?'Selecionado':'Selecionar';
   recButton.onclick=()=>{if(!Array.from(select.options).some(o=>o.value===e.uid&&!o.disabled))return;select.value=e.uid;select.dispatchEvent(new Event('change',{bubbles:true}));if(select.isConnected)rebuild();};
  }
 }
 search.addEventListener('input',()=>{prefs.query=search.value;rebuild()});
 sort.addEventListener('change',()=>{prefs.sort=sort.value;rebuild()});
 tag.addEventListener('change',()=>{prefs.tag=tag.value;rebuild()});
 min.addEventListener('change',()=>{prefs.min=Number(min.value);rebuild()});
 reset.addEventListener('click',()=>{Object.assign(prefs,{query:'',sort:'shiny',tag:'all',min:0});search.value='';sort.value='shiny';tag.value='all';min.value='0';rebuild();search.focus()});
 select.addEventListener('change',()=>{if(select.isConnected)rebuild()});
 rebuild();
}
function refreshSelectors127(){
 if(!document.querySelectorAll)return;
 for(const select of document.querySelectorAll('select#trainMon37,select#labMon105,select[data-profile-field="favorite"],select[id^="creche103Select"],select[id^="nurserySelect"]')){
  try{enhanceSelector127(select)}catch(e){console.warn('Seletor compatível mantido:',e);}
 }
}
function selectorFocus127(){
 const el=document.activeElement,panel=el?.closest?.('[data-selector-key]');
 return panel&&el.dataset?.selectorControl?{key:panel.dataset.selectorKey,field:el.dataset.selectorControl,start:el.selectionStart,end:el.selectionEnd,el}:null;
}
function restoreSelectorFocus127(focus){
 if(!focus||focus.el.isConnected)return;
 const panel=[...document.querySelectorAll('[data-selector-key]')].find(p=>p.dataset.selectorKey===focus.key);
 const input=panel?.querySelector('[data-selector-control="'+focus.field+'"]');
 if(input){input.focus({preventScroll:true});if(focus.field==='query')input.setSelectionRange(focus.start??0,focus.end??0)}
}
const renderSelectorsBase127=render;
render=function(...args){let focus;try{focus=selectorFocus127()}catch(_){}const out=renderSelectorsBase127(...args);try{refreshSelectors127();restoreSelectorFocus127(focus)}catch(_){}return out;};
const modalSelectorsBase127=showModal;
showModal=function(...args){const out=modalSelectorsBase127(...args);try{refreshSelectors127()}catch(_){}return out;};
// Raid advisory: current guardian and actual equipped damage-capable moves.
// Never silently changes the active six or uses simulation resources.
function guardianCandidate127(p,id){
 const foe=DB[id];if(!foe||!DB[p.n])return null;
 const copy=JSON.parse(JSON.stringify(p));
 const moves=getMoves(copy).filter(m=>m.category!=='status'&&movePower74(m)>0&&!['explosion','self-destruct'].includes(m.id)).map(m=>({m,effect:typeMultiplier74(m.t,foe.code),power:movePower74(m)}));
 if(!moves.length)return null;
 moves.sort((a,b)=>b.effect*b.power-a.effect*a.power);
 const best=moves[0],incoming=Math.max(...[...foe.code].map(t=>typeMultiplier74(t,DB[p.n].code))),score=(p.lv/100)*(best.power*best.effect)*(incoming>1?.65:incoming<1?1.25:1);
 return {p,best,incoming,score};
}
let guardianCache127=null;
function guardianAdvisor127(){
 const members=state.team.filter(p=>DB[p.n]),reserve=state.box.filter(p=>typeof movable78==='function'?movable78(p):true);
 const signature=JSON.stringify([raidChoice122,...[members,reserve].map(group=>group.map(p=>[p.uid,p.n,p.lv,p.shiny,p.nickname88,p.ivs,p.moves79?.equipped]))]);
 if(guardianCache127?.signature===signature)return guardianCache127.html;
 const ranked=reserve.map(p=>guardianCandidate127(p,raidChoice122)).filter(v=>v&&v.best.effect>=2).sort((a,b)=>b.score-a.score).slice(0,3);
 const teamScores=members.map(p=>guardianCandidate127(p,raidChoice122)).filter(Boolean),coverage=teamScores.filter(x=>x.best.effect>=2).length;
 const html='<section class="card guardian-advisor127"><div class="cardhead"><h3>Assistente de formação</h3><span class="pill">'+coverage+'/'+members.length+' com golpe super efetivo</span></div><p class="muted small">Sugestões contra '+esc(DB[raidChoice122].name)+' baseadas nos níveis, golpes equipados e afinidades de tipo. O resultado depende também da resistência e das fases da raid.</p>'+(ranked.length?'<div class="guardian-candidates127">'+ranked.map(x=>'<article>'+spr(x.p,.85)+'<div><b>'+esc(monName88(x.p))+(x.p.shiny?' ✧':'')+'</b><small>Nv. '+x.p.lv+' · IV '+ivPercent13(x.p)+'% · '+esc(x.best.m.name)+' ×'+x.best.effect+'</small><small>'+(x.incoming>1?'Vulnerável ao tipo do guardião':x.incoming<1?'Resistente aos tipos do guardião':'Sem fraqueza direta aos tipos do guardião')+'</small></div></article>').join('')+'</div>':'<p class="muted small">Nenhum candidato livre no PC com golpe super efetivo equipado nesta comparação.</p>')+'<button class="mini" data-tab="team">Abrir Equipe / PC</button></section>';
 guardianCache127={signature,html};return html;
}
const raidSelectorPanelBase127=raidPanel122;
raidPanel122=function(...args){const out=raidSelectorPanelBase127(...args);if(raid122)return out;try{return out+guardianAdvisor127()}catch(_){return out}};
window.PokemonLacosSelector127={entries:selectorEntries127,sort:sortSelector127,recommend:recommendSelector127,guardian:guardianCandidate127};
try{refreshSelectors127()}catch(_){}
