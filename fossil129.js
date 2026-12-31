'use strict';
// Genética — fossil material from PC patrols, permanent timed installations, one local queue.
// Neither the market nor this module creates fossil stock; restoration consumes exactly one.
(function(){
 const MIN=60000;
 const machines=[
  {id:'scanner',name:'Avaliador paleogenético',art:'scanner',color:'#76dbd3',desc:'Analisa a matriz fossilizada e identifica regiões de DNA preservado.',steps:[
   {cost:2500,mins:5,badges:1,text:'Mapeamento molecular · acesso à reconstrução'},
   {cost:9500,mins:15,badges:3,text:'Resolução aprimorada · IV mínimo 3'},
   {cost:24000,mins:35,badges:5,text:'Sequenciamento fino · IV mínimo 6'}]},
  {id:'reconstructor',name:'Reconstrutor de amostras',art:'reconstructor',color:'#e7cb83',desc:'Recompõe o material de Fóssil Domo em uma matriz biológica viável.',steps:[
   {cost:15000,mins:25,badges:3,text:'Restauração Domo · Kabuto',requires:{scanner:1}},
   {cost:38000,mins:45,badges:4,text:'Síntese avançada · 15% menos tempo Domo',requires:{scanner:1}},
   {cost:85000,mins:75,badges:6,text:'Síntese de alta eficiência · 30% menos tempo Domo',requires:{scanner:2}}]},
  {id:'incubator',name:'Incubadora de ressurreição',art:'incubator',color:'#ac9cff',desc:'Estabiliza o DNA do Âmbar Antigo, restaurando um companheiro pré-histórico.',steps:[
   {cost:42000,mins:50,badges:5,text:'Restauração Âmbar · Aerodactyl',requires:{scanner:1,reconstructor:1}},
   {cost:90000,mins:90,badges:6,text:'Termorregulação · 15% menos tempo Âmbar',requires:{scanner:2,reconstructor:1}},
   {cost:180000,mins:150,badges:8,text:'Ambiente ideal · 30% menos tempo Âmbar',requires:{scanner:2,reconstructor:2}}]}
 ];
 const fossils={
  dome:{name:'Fóssil Domo',n:140,machine:'reconstructor',badge:3,mins:45,color:'#dec492'},
  amber:{name:'Âmbar Antigo',n:142,machine:'incubator',badge:5,mins:90,color:'#efac66'}
 };
 const keys=machines.map(m=>m.id);
 const mBy=id=>machines.find(m=>m.id===id);
 const art=(id)=>'assets/ui/fossil129/'+id+'.webp';
 const level=(s,id)=>s.fossil129?.levels?.[id]||0;
 const int=(v,max)=>Number.isSafeInteger(v)?Math.max(0,Math.min(max,v)):0;
 const duration=ms=>{const n=Math.max(0,Math.ceil(ms/1000)),h=Math.floor(n/3600),m=Math.floor(n%3600/60),sec=n%60;return [h?h+'h':'',m?m+'min':'',sec||!h&&!m?sec+'s':''].filter(Boolean).join(' ');};
 const stepOf=(id,rank)=>mBy(id)?.steps[rank-1];
 function restorationMs(s,id){const f=fossils[id];return f?Math.round(f.mins*MIN*(1-.15*Math.max(0,level(s,f.machine)-1))):0;}
 function normalizeFossil(s){
  const r=s.fossil129||{},levels=Object.fromEntries(keys.map(k=>[k,int(r.levels?.[k],3)]));
  // A restored saved machine is permanent, but detached imported levels cannot bypass prerequisites.
  for(const id of keys)for(let i=1;i<=levels[id];i++)if(Object.entries(stepOf(id,i).requires||{}).some(([k,n])=>levels[k]<n)){levels[id]=i-1;break;}
  const d={schema:1,levels,restored:Object.fromEntries(Object.keys(fossils).map(k=>[k,int(r.restored?.[k],1e9)])),job:null};
  const j=r.job; if(j&&Number.isSafeInteger(j.start)&&j.start>=0&&Number.isSafeInteger(j.end)&&j.end>j.start){
   if(j.kind==='research'){
    const t=stepOf(j.id,j.rank);if(t&&levels[j.id]+1===j.rank&&j.cost===t.cost&&j.end-j.start===t.mins*MIN&&Object.entries(t.requires||{}).every(([k,n])=>levels[k]>=n))d.job={kind:'research',id:j.id,rank:j.rank,cost:t.cost,start:j.start,end:j.end};
   }else if(j.kind==='restore'){
    const f=fossils[j.id],p=j.mon,has=p&&[...s.team,...s.box].some(m=>m.uid===p.uid);
    const allowed=f&&[0,1,2].some(n=>j.end-j.start===Math.round(f.mins*MIN*(1-.15*n)));
    if(allowed&&levels[f.machine]>=1&&!has&&p?.n===f.n&&p.lv===5&&p.xp===0&&typeof p.shiny==='boolean'&&typeof p.uid==='string'&&/^[a-z0-9]{1,100}$/.test(p.uid)&&allIV73(p.ivs)&&allEV73(p.evs)&&Object.hasOwn(NATURES27,p.nature27)&&p.status===null&&p.fossilOrigin129===j.id&&p.hp===maxhp(p))d.job={kind:'restore',id:j.id,start:j.start,end:j.end,mon:copy(p)};
   }
  }
  s.fossil129=d;return s;
 }
 const oldBlank=blank,oldNormalize=normalize;blank=function(){return normalizeFossil(oldBlank())};normalize=function(s){return normalizeFossil(oldNormalize(s))};normalizeFossil(state);
 const lab=(s=state)=>s.fossil129||normalizeFossil(s).fossil129;
 const stock=(s=state)=>typeof patrolStock129==='function'?patrolStock129(s):{dome:0,amber:0};
 function canRun(){return !!state.team.length&&!SAVE99.blocked&&!lab().job;}
 function researchQuote(id){
  const rank=level(state,id)+1,t=stepOf(id,rank),notes=[];
  if(!t)return {id,rank,t:null,notes:['Nível máximo'],available:false};
  if((state.campaign?.badges||0)<t.badges)notes.push(t.badges+' insígnia(s)');
  for(const [k,v] of Object.entries(t.requires||{}))if(level(state,k)<v)notes.push(mBy(k).name+' Nv. '+v);
  if(state.money<t.cost)notes.push('Saldo insuficiente');if(lab().job)notes.push('Fila genética ocupada');
  return {id,rank,t,notes,available:canRun()&&!notes.length};
 }
 function restoreQuote(id){
  const f=fossils[id],notes=[];if(!f)return null;
  if((state.campaign?.badges||0)<f.badge)notes.push(f.badge+' insígnias');
  if(level(state,f.machine)<1)notes.push('Instale '+mBy(f.machine).name);
  if(stock()[id]<1)notes.push('Resgate o material na Patrulha do PC');
  if(state.box.length>=1000)notes.push('PC cheio · libere um espaço');
  if(lab().job)notes.push('Fila genética ocupada');
  if(typeof patrolStock129!=='function')notes.push('Patrulha indisponível');
  return {id,f,notes,time:restorationMs(state,id),available:canRun()&&!notes.length};
 }
 // All mutations, including consumption, are verified against the actual saved JSON.
 // Battle references are not replaced and a split combat turn is never interrupted.
 function stable191(){return !busy&&battleActionTimer12==null&&captureTimer15==null&&!SAVE99.blocked&&valid(state);}
 function transaction(mutate,verify){
  if(!stable191()){notify('Aguarde o fim da ação atual. Nenhum material foi utilizado.');return false;}
  observeLedger103();
  const old=readRaw99(KEY),before={money:state.money,lab:copy(lab()),stock:copy(stock()),box:state.box.slice(),seen:state.seen.slice(),caught:state.caught.slice(),shinySeen24:copy(state.shinySeen24||[]),shinyCaught:copy(state.shinyCaught||[]),dexNew:copy(state.dexNew||[]),profile:copy(state.profile),ledger:copy(state.ledger103),style:state.style96?copy(state.style96):null};
  try{
   mutate();const money=state.money;
   ledgerWith103('Projetos do Vale',()=>save());
   const after=parseSave99(readRaw99(KEY));
   if(!after||after.money!==money||!verify(after))throw Error('Falha de conferência');
   return true;
  }catch(_){
   state.money=before.money;state.fossil129=before.lab;Object.assign(stock(),before.stock);
   state.box=before.box;state.seen=before.seen;state.caught=before.caught;state.shinySeen24=before.shinySeen24;state.shinyCaught=before.shinyCaught;state.dexNew=before.dexNew;state.profile=before.profile;state.ledger103=before.ledger;state.style96=before.style;
   if(old&&parseSave99(old)&&readRaw99(KEY)!==old)preserve99(KEY,old);
   notify('Não foi possível confirmar o save. O material e o investimento foram preservados.');return false;
  }
 }
 let pending=null,queued191=null,retry191=null;
 const LIMIT191=60000;
 function clearQueued191(){if(retry191!==null){clearTimeout(retry191);retry191=null;}const q=queued191;queued191=null;return q;}
 function currentQueued191(){if(queued191&&queued191.owner!==state)clearQueued191();return queued191;}
 function waitingTurn191(){return busy||battleActionTimer12!=null||captureTimer15!=null;}
 function arm191(){if(retry191!==null||!currentQueued191())return;retry191=setTimeout(()=>{retry191=null;flush191();if(currentQueued191())arm191();},350);}
 function queue191(q){if(currentQueued191()){notify('Já existe uma solicitação genética aguardando.');return false;}queued191={...q,owner:state,at:Date.now()};pending=null;notify('Pedido registrado. Será confirmado ao terminar o turno, sem antecipar material ou moedas.');if(q.op==='start')closeModal();if(currentQueued191()){if(tab==='lab')render();arm191();}return true;}
 function quoteValid191(p,kind,id,q){const research=kind==='research';return !!(q?.available&&p&&p.owner===state&&p.kind===kind&&p.id===id&&p.rank===(q.rank||0)&&p.cost===(research?q.t.cost:0)&&p.time===(research?q.t.mins*MIN:q.time));}
 function flush191(){const q=currentQueued191();if(!q)return false;if(SAVE99.blocked||Date.now()-q.at>=LIMIT191){clearQueued191();notify('Solicitação genética expirada ou save protegido. Nada foi consumido.');if(tab==='lab')render();return false;}if(!stable191())return false;clearQueued191();let ok=false;if(q.op==='start')ok=commitStart191(q.quote,q.kind,q.id,true);else if(JSON.stringify(lab().job)===q.job)ok=commitClaim191();else notify('O trabalho genético mudou. Resgate cancelado; o resultado está preservado.');if(!ok&&tab==='lab')render();return ok;}
 function queueMarkup191(){const q=currentQueued191();if(!q)return '';const label=q.op==='claim'?'Resgate genético':q.kind==='research'?'Pesquisa genética':'Inserção de fóssil';return '<aside class="fossil191-pending" role="status"><div><b>'+label+' aguardando</b><small>Após o turno atual. Nenhuma moeda ou material foi consumido por esta solicitação.</small></div><button class="mini" data-act="fossilQueueCancel191">Cancelar</button></aside>';}
 function preview(kind,id){
  if(currentQueued191()){notify('Aguarde ou cancele a solicitação genética anterior.');return false;}
  const q=kind==='research'?researchQuote(id):kind==='restore'?restoreQuote(id):null;if(!q?.available){notify('Confira os requisitos, o material e a fila genética.');return false;}
  const research=kind==='research',cost=research?q.t.cost:0,time=research?q.t.mins*MIN:q.time;
  pending={owner:state,kind,id,rank:q.rank||0,cost,time};
  const name=research?mBy(id).name+' · Nv. '+q.rank:'Restaurar '+DB[q.f.n].name;
  showModal('<section class="fossil-confirm129"><header><img src="'+art(research?id:q.f.machine)+'" alt="" onerror="this.onerror=null;this.src=\'assets/ui/icons65/training.webp\'"><div><span class="eyebrow">LABORATÓRIO · GENÉTICA</span><h2>'+esc(name)+'</h2><p>'+esc(research?q.t.text:'Uma amostra será consumida para iniciar a restauração. O recém-nascido irá para o PC após o prazo.')+'</p></div></header><div class="fossil-confirm-data129"><article><small>'+ (research?'Investimento':'Material consumido')+'</small><b>'+(research?'₽ '+fmt(cost):'1 × '+esc(q.f.name))+'</b></article><article><small>Duração real</small><b>'+duration(time)+'</b></article><article><small>Saldo após confirmar</small><b>₽ '+fmt(state.money-cost)+'</b></article></div>'+(research&&state.money-cost<careReserve93()?'<p class="lab-warning117">Atenção: o saldo ficará abaixo da reserva automática.</p>':'')+'<p class="muted">'+(research?'Instalação definitiva, sem retirar o Pokémon atual.':'Sem custo em moedas. Genes e chance Shiny são sorteados uma única vez ao inserir o material. O resultado só será revelado no resgate.')+' O relógio da jornada e a velocidade de batalhas não interferem no prazo. A campanha continua.</p><div class="controls"><button data-act="fossilCancel129">Cancelar</button><button class="primary" data-act="fossilStart129" data-id="'+id+'" data-kind="'+kind+'">Confirmar '+(research?'pesquisa':'inserção')+'</button></div></section>');
  return true;
 }
 function start(kind,id){
  if(currentQueued191()){notify('Aguarde ou cancele a solicitação genética anterior.');return false;}
  const p=pending,q=kind==='research'?researchQuote(id):kind==='restore'?restoreQuote(id):null;
  if(!quoteValid191(p,kind,id,q)){pending=null;notify('A pesquisa mudou. Abra novamente para confirmar.');return false;}
  if(waitingTurn191()&&!SAVE99.blocked)return queue191({op:'start',quote:p,kind,id});
  return commitStart191(p,kind,id,false);
 }
 function commitStart191(p,kind,id,fromQueue){
  const q=kind==='research'?researchQuote(id):kind==='restore'?restoreQuote(id):null,research=kind==='research';
  if(!quoteValid191(p,kind,id,q)){pending=null;notify('A pesquisa mudou. Abra novamente para confirmar; nada foi consumido.');return false;}
  // The gene/variant roll is generated only at the safe commit, never for a
  // rejected, duplicate, expired or queued button click.
  if(!stable191()){notify('Aguarde o fim da ação atual. Nenhum material foi utilizado.');return false;}
  const now=Date.now(),end=now+p.time;let mon=null;
  if(!research){
   const shiny=Math.random()<1/1024;mon=make(q.f.n,5,shiny);
   const floor=[0,0,3,6][level(state,'scanner')];for(const k of STAT_KEYS73)mon.ivs[k]=Math.max(floor,mon.ivs[k]);
   mon.hp=maxhp(mon);mon.fossilOrigin129=id;
  }
  const before=research?null:stock()[id];const expected=research?{kind,id,rank:q.rank,cost:q.t.cost,start:now,end}:{kind,id,start:now,end,mon};
  if(!transaction(()=>{
    if(research)state.money-=q.t.cost;else stock()[id]--;
    lab().job=expected;
  },s=>JSON.stringify(s.fossil129?.job)===JSON.stringify(expected)&&(research||stock(s)[id]===before-1)))return false;
  pending=null;if(!fromQueue)closeModal();notify(research?'Pesquisa genética iniciada.':'Material inserido. A restauração começou!');render();return true;
 }
 function claim(){
  if(currentQueued191()){notify('Aguarde ou cancele a solicitação genética anterior.');return false;}
  const j=lab().job;if(!j||Date.now()<j.end)return false;
  if(waitingTurn191()&&!SAVE99.blocked)return queue191({op:'claim',job:JSON.stringify(j)});
  return commitClaim191();
 }
 function commitClaim191(){
  const j=lab().job;if(!j||Date.now()<j.end||!stable191())return false;
  const isResearch=j.kind==='research',mon=isResearch?null:j.mon;
  if(!isResearch&&(state.box.length>=1000||[...state.box,...state.team].some(p=>p.uid===mon.uid))){notify('Libere um espaço no PC. O resultado está preservado.');return false;}
  if(!transaction(()=>{
   if(isResearch)lab().levels[j.id]=j.rank;
   else{
    const born=copy(mon);stampOrigin108(born,'fossil',state);state.box.push(born);const isNew=!state.caught.includes(mon.n);caught(mon.n);
    if(isNew)pushDexNotice16('species',mon.n);
    if(mon.shiny)registerOwnedShiny24(mon);
    lab().restored[j.id]++;
   }
   lab().job=null;
  },s=>!s.fossil129?.job&&(isResearch?s.fossil129.levels[j.id]===j.rank:s.box.filter(p=>p.uid===mon.uid&&p.n===mon.n&&JSON.stringify(p.ivs)===JSON.stringify(mon.ivs)&&p.shiny===mon.shiny).length===1)))return false;
  if(isResearch)notify(mBy(j.id).name+' Nv. '+j.rank+' instalado!');
  else {addLog('Restauração genética: '+DB[mon.n].name+(mon.shiny?' Shiny!':'')+' nasceu e foi enviado ao PC.');notify(DB[mon.n].name+(mon.shiny?' Shiny':'')+' nasceu! Confira o PC.');}
  render();return true;
 }
 function machineCard(m){
  const n=level(state,m.id),q=researchQuote(m.id);
  return '<article class="fossil-machine129" style="--fossil-tone:'+m.color+'"><div class="fossil-machine-art129"><img src="'+art(m.art)+'" alt="" onerror="this.onerror=null;this.src=\'assets/ui/icons65/training.webp\'"><span class="fossil-rank129">NÍVEL '+n+' / 3</span></div><div class="fossil-machine-copy129"><span class="eyebrow">'+(n?'INSTALADO':'POR CONSTRUIR')+'</span><h3>'+esc(m.name)+'</h3><p>'+esc(m.desc)+'</p><ol>'+m.steps.map((t,i)=>'<li class="'+(n>i?'done':n===i?'next':'')+'"><span>'+ (n>i?'✓':(i+1))+'</span><div><b>'+esc(t.text)+'</b><small>₽ '+fmt(t.cost)+' · '+duration(t.mins*MIN)+' · '+t.badges+' insígnia(s)</small></div></li>').join('')+'</ol>'+(q.t?'<button class="'+(q.available?'primary':'')+'" data-act="fossilPreview129" data-kind="research" data-id="'+m.id+'" '+(q.available?'':'disabled')+'>'+(n?'Pesquisar Nv. '+(n+1):'Instalar')+'</button><small>'+esc(q.notes.join(' · ')||'Disponível')+'</small>':'<span class="pill">NÍVEL MÁXIMO</span>')+'</div></article>';
 }
 function restoreCard(id){
  const q=restoreQuote(id),f=q.f;
  return '<article class="fossil-sample129" style="--fossil-tone:'+f.color+'"><header><img src="'+art(id)+'" alt="" onerror="this.onerror=null;this.src=\'assets/ui/icons65/egg.webp\'"><div><span class="eyebrow">MATERIAL DA PATRULHA</span><h3>'+esc(f.name)+'</h3><small>'+stock()[id]+' em estoque · '+lab().restored[id]+' restaurado(s)</small></div></header><div class="fossil-sample-body129"><div class="fossil-species129">'+spr({n:f.n,shiny:false},1.3)+'<div><b>'+esc(DB[f.n].name)+'</b><small>Nível 5 · destino PC</small></div></div><small>Prazo: <b>'+duration(q.time)+'</b> · Custo: 1 material, sem moedas</small><button class="'+(q.available?'primary':'')+'" data-act="fossilPreview129" data-kind="restore" data-id="'+id+'" '+(q.available?'':'disabled')+'>Inserir fóssil</button><small>'+esc(q.notes.join(' · ')||'Pronto para restaurar')+'</small></div></article>';
 }
 function jobMarkup(){
  const j=lab().job;if(!j)return '<div class="fossil-job129"><span class="fossil-indicator129"></span><div><b>Fila genética disponível</b><small>Uma pesquisa ou restauração por vez. A fila geral do laboratório continua independente.</small></div></div>';
  const research=j.kind==='research',id=research?j.id:fossils[j.id].machine,ready=Date.now()>=j.end,pct=Math.max(0,Math.min(100,100*(Date.now()-j.start)/(j.end-j.start))),full=!research&&state.box.length>=1000;
  return '<div class="fossil-job129 '+(ready?'ready':'running')+'"><img src="'+art(id)+'" alt="" onerror="this.onerror=null;this.src=\'assets/ui/icons65/training.webp\'"><div><span class="eyebrow">'+(ready?'CONCLUÍDO':'EM ANDAMENTO')+'</span><b>'+esc(research?mBy(j.id).name+' Nv. '+j.rank:(ready?'Restauração concluída: ':'Fóssil em restauração: ')+fossils[j.id].name)+'</b><div class="progress"><i id="fossilBar129" style="width:'+pct+'%"></i></div><small id="fossilClock129">'+(ready?(full?'PC cheio · resultado protegido':'Pronto para resgatar'):duration(j.end-Date.now())+' restantes')+'</small></div><button class="primary" data-act="fossilClaim129" '+(ready&&!full?'':'disabled')+'>'+(research?'Instalar':'Resgatar Pokémon')+'</button></div>';
 }
 function panel(){
  return '<section class="fossil129"><header class="fossil-hero129"><div><span class="eyebrow">SETOR GENÉTICO · PALEONTOLOGIA</span><h2>O Laboratório da Vida Antiga</h2><p>Traga os fósseis encontrados pela Patrulha do PC. Pesquise as instalações, insira o material e aguarde um novo companheiro nascer. Kabuto e Aerodactyl têm origem aqui.</p></div><div class="fossil-icons129"><img src="'+art('dome')+'" alt="Fóssil Domo" onerror="this.onerror=null;this.src=\'assets/ui/icons65/egg.webp\'"><img src="'+art('amber')+'" alt="Âmbar Antigo" onerror="this.onerror=null;this.src=\'assets/ui/icons65/egg.webp\'"></div></header>'+queueMarkup191()+jobMarkup()+'<h3>01 · Instalações e pesquisa</h3><div class="fossil-machine-grid129">'+machines.map(machineCard).join('')+'</div><h3>02 · Restauração de fósseis</h3><div class="fossil-sample-grid129">'+Object.keys(fossils).map(restoreCard).join('')+'</div><p class="fossil-note129">Explore a Patrulha na equipe/PC para conseguir materiais. <button class="mini" data-tab="patrols">Abrir Patrulhas ›</button> Não há compra de Pokémon nem de fósseis. A chance Shiny é 1 em 1.024 por restauração, com IVs e natureza pré-definidos ao inserir o material, sem novos sorteios no resgate. O prazo conta em tempo real mesmo com o jogo fechado.</p></section>';
 }
 window.fossilPanel129=panel;
 const oldAction=action;
 action=function(el){const a=el?.dataset?.act,id=el?.dataset?.id,kind=el?.dataset?.kind;
  if(a==='fossilQueueCancel191'){if(currentQueued191()){clearQueued191();notify('Pedido genético cancelado. Nada foi consumido.');if(tab==='lab')render();}return true;}if(a==='fossilPreview129')return preview(kind,id);if(a==='fossilStart129')return start(kind,id);if(a==='fossilClaim129')return claim();if(a==='fossilCancel129'){pending=null;closeModal();return true;}if(a==='cancel')pending=null;return oldAction(el);
 };
 const oldSchedule191=schedule;schedule=function(...args){flush191();return oldSchedule191(...args);};
 const oldCard=monCard;monCard=function(p,...args){const h=oldCard(p,...args);return p?.fossilOrigin129&&fossils[p.fossilOrigin129]?h.replace('<div class="mon-actions">','<small class="fossil-origin129">Origem · Restauração genética</small><div class="mon-actions">'):h;};
 let shown=null;
 setInterval(()=>{try{if(tab!=='lab'||document.hidden)return;const j=lab().job;if(!j)return;const clock=$('fossilClock129'),bar=$('fossilBar129'),left=j.end-Date.now();if(clock)clock.textContent=left<=0?'Concluído · resgate disponível':duration(left)+' restantes';if(bar)bar.style.width=Math.max(0,Math.min(100,100*(Date.now()-j.start)/(j.end-j.start)))+'%';if(left<=0&&shown!==j){shown=j;render();}}catch(_){}},1000);
 window.PokemonLacosFossil129={researchQuote,restoreQuote,preview,start,claim,panel,job:()=>lab().job,levels:()=>copy(lab().levels)};
})();
