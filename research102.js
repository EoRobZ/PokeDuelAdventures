'use strict';
// Independent local research ledger. Observed evidence only; no fake encounters or external telemetry.
const RESEARCH_RANKS102=[
 [5,'Aprendiz dos Ecos',500,1],[15,'Explorador de Campo',1000,1],[30,'Pesquisador do Vale',1800,2],
 [60,'Naturalista dos Ecos',3000,3],[100,'Mestre do Arquivo',5000,4],[151,'Guardião da Pokédex',8000,5]
];
const RESEARCH_CTX102=['day','night','rain'];
const researchInt102=(v,max=1000000)=>Math.max(0,Math.min(max,Math.floor(Number(v)||0)));
function researchRow102(n,s=state){const d=s.research102;if(!d.rows[n])d.rows[n]={encounters:0,captures:0,maxTurns:0,bestIV:0,contexts:[]};return d.rows[n];}
function researchOwned102(s=state){
 for(const p of [...(s.team||[]),...(s.box||[])])if(DB[p?.n]){
  const r=researchRow102(p.n,s);r.bestIV=Math.max(r.bestIV,researchInt102(ivPercent13(p),100));
 }
}
function researchNormalize102(s){
 let d=s.research102;const isNew=!d||d.version!==1||!d.rows||typeof d.rows!=='object'||Array.isArray(d.rows);
 if(isNew)d=s.research102={version:1,started:Date.now(),rows:{},claimed:[]};
 if(!Number.isFinite(d.started))d.started=Date.now();
 const rows={};
 for(const [key,r] of Object.entries(d.rows)){
  const n=Number(key);if(!Number.isInteger(n)||!DB[n]||!r||typeof r!=='object')continue;
  rows[n]={encounters:Math.max(researchInt102(r.encounters),researchInt102(r.captures)),captures:researchInt102(r.captures),maxTurns:researchInt102(r.maxTurns,1000),bestIV:researchInt102(r.bestIV,100),contexts:[...new Set((Array.isArray(r.contexts)?r.contexts:[]).filter(x=>RESEARCH_CTX102.includes(x)))]};
 }
 d.rows=rows;d.claimed=[...new Set((Array.isArray(d.claimed)?d.claimed:[]).filter(n=>RESEARCH_RANKS102.some(r=>r[0]===n)))];
 // Backfill only evidence that already exists in the bounded capture history. Do not infer missing records.
 if(isNew)for(const x of Array.isArray(s.captureHistory24)?s.captureHistory24:[]){
  if(!DB[x?.n])continue;const r=researchRow102(x.n,s);r.captures++;r.encounters++;r.bestIV=Math.max(r.bestIV,researchInt102(x.iv,100));
 }
 researchOwned102(s);return s;
}
const researchBlank102=blank;blank=function(){return researchNormalize102(researchBlank102());};
const researchNorm102=normalize;normalize=function(s){return researchNormalize102(researchNorm102(s));};
researchNormalize102(state);
let researchLastScan102=0,researchScanObject102=null;
const researchSave102=save;save=function(...args){
 if(state?.team?.length){
  if(state!==researchScanObject102||!state.research102?.rows){researchNormalize102(state);researchScanObject102=state;researchLastScan102=Date.now();}
  else if(Date.now()-researchLastScan102>=3000){researchOwned102(state);researchLastScan102=Date.now();}
 }
 return researchSave102(...args);
};
function fieldBattle102(b=state.battle){return b?.kind==='wild'&&!b.journeyTrainer&&DB[b.enemy?.n];}
function observeResearch102(b=state.battle){
 if(!fieldBattle102(b)||!state.research102?.rows)return false;
 const e=b.enemy,r=researchRow102(e.n),mark=b.research102;
 if(!mark||mark.uid!==e.uid){
  // One marker per actual encounter. Save/reload must not count the same battle twice.
  b.research102={uid:e.uid};r.encounters=Math.min(1000000,r.encounters+1);
  const context=b.weather==='Chuva'?'rain':isNight()?'night':'day';
  if(!r.contexts.includes(context))r.contexts.push(context);
 }
 r.maxTurns=Math.max(r.maxTurns,researchInt102(b.turn,1000));return true;
}
const researchSchedule102=schedule;
schedule=function(){
 // At the first scheduling boundary the battle actually exists, rather than guessing from render/seen().
 const b=state.battle,old=b?.research102?.uid;const observed=observeResearch102(b);
 if(observed&&old!==b.research102?.uid)save();
 return researchSchedule102();
};
const researchEnd102=endBattle;endBattle=function(win){observeResearch102();return researchEnd102(win);};
const researchCapture102=recordCapture24;
recordCapture24=function(p,e,item,chance){
 const b=state.battle,valid=fieldBattle102(b)&&b.enemy.uid===e.uid;
 if(valid)observeResearch102(b);
 const out=researchCapture102(p,e,item,chance);
 if(valid&&[...state.team,...state.box].some(q=>q.uid===p.uid)){
  const r=researchRow102(p.n);r.captures=Math.min(1000000,r.captures+1);r.encounters=Math.max(r.encounters,r.captures);r.bestIV=Math.max(r.bestIV,researchInt102(ivPercent13(p),100));
 }
 return out;
};
const researchFlee102=finishFlee84;finishFlee84=function(b,...args){if(b===state.battle)observeResearch102(b);return researchFlee102(b,...args);};
function researchTasks102(n,s=state){
 const r=s.research102?.rows?.[n]||{},rare=LEGENDARY_IDS_13.has(n)||n===149;
 const t=[
  ['Avistamento','Registre um avistamento',s.seen.includes(n)?1:0,1,1,'dex'],
  ['Registro','Registre a espécie na Pokédex',s.caught.includes(n)?1:0,1,2,'ball'],
  ['Observação','Observe encontros selvagens',r.encounters||0,rare?1:3,1,'wild'],
  ['Comportamento','Observe turnos em um confronto selvagem',r.maxTurns||0,rare?1:3,1,'duel'],
  ['Amostras','Capture exemplares em campo',r.captures||0,rare?1:2,1,'ball'],
  ['Genética','Melhor potencial de um exemplar',r.bestIV||0,75,1,'training'],
  ['Ambiente','Observe em condições distintas de campo',r.contexts?.length||0,rare?1:2,1,'cloud']
 ];
 return t.map(([label,desc,v,goal,points,icon])=>({label,desc,v:Math.min(goal,v),goal,points,done:v>=goal,icon}));
}
function researchScore102(n,s=state){const tasks=researchTasks102(n,s),points=tasks.reduce((sum,t)=>sum+(t.done?t.points:0),0);return {tasks,points,complete:points>=6};}
function researchCompleted102(s=state){return regionSpeciesIds181('kanto').filter(n=>researchScore102(n,s).complete).length;}
function claimResearch102(goal){
 const rank=RESEARCH_RANKS102.find(x=>x[0]===Number(goal)),d=state.research102;if(!rank||!d||d.claimed.includes(rank[0])||researchCompleted102()<rank[0])return false;
 d.claimed.push(rank[0]);state.money+=rank[2];state.items.ultra=(state.items.ultra||0)+rank[3];addLog('Pesquisa de campo · '+rank[1]+' reconhecido.');save();render();notify(rank[1]+' · recompensa recebida!');return true;
}
function claimAllResearch102(){
 const d=state.research102,count=researchCompleted102(),ranks=RESEARCH_RANKS102.filter(r=>count>=r[0]&&!d.claimed.includes(r[0]));
 if(!ranks.length)return false;
 let money=0,balls=0;for(const r of ranks){d.claimed.push(r[0]);money+=r[2];balls+=r[3];}
 state.money+=money;state.items.ultra=(state.items.ultra||0)+balls;addLog('Pesquisa · '+ranks.length+' reconhecimento(s) recebido(s).');save();render();notify(ranks.length+' recompensas de pesquisa recebidas!');return true;
}
let researchOpen102=false,researchFilter102='all',researchQuery102='',researchPage102=0;
function researchRankPanel102(count){
 return '<div class="research-ranks102">'+RESEARCH_RANKS102.map(([goal,label,money,balls])=>{const claim=state.research102.claimed.includes(goal);return '<article class="'+(claim?'claimed':count>=goal?'ready':'')+'"><span>'+icon65(claim?'check':'trophy',32)+'</span><div><b>'+label+'</b><small>'+Math.min(count,goal)+'/'+goal+' pesquisas · ₽ '+fmt(money)+' · '+balls+' Ultra</small></div><button class="mini '+(count>=goal&&!claim?'primary':'')+'" data-act="researchClaim102" data-id="'+goal+'" '+(claim||count<goal?'disabled':'')+'>'+(claim?'Recebido':count>=goal?'Resgatar':'Pendente')+'</button></article>';}).join('')+'</div>';
}
function researchCard102(n){
 const d=DB[n],s=researchScore102(n),known=state.seen.includes(n)||state.caught.includes(n);
 return '<button class="research-card102 '+(s.complete?'complete102':known?'seen102':'locked102')+'" data-act="researchDetails102" data-id="'+n+'" '+(!known?'disabled':'')+'><span class="research-number102">#'+String(n).padStart(3,'0')+'</span><span class="research-sprite102">'+(known?spr({n,shiny:false},1.15):icon65('lock',34))+'</span><b>'+esc(known?d.name:'Não descoberto')+'</b><small>'+s.points+'/11 pontos · '+(s.complete?'Concluída':known?'Em estudo':'Desconhecido')+'</small><span class="research-meter102"><i style="width:'+Math.min(100,Math.round(s.points/6*100))+'%"></i></span></button>';
}
function researchPanel102(){
 if(Date.now()-researchLastScan102>=3000){researchOwned102();researchLastScan102=Date.now();}const done=researchCompleted102();
 const ids=regionSpeciesIds181('kanto').filter(n=>{
  const known=state.seen.includes(n)||state.caught.includes(n),s=researchScore102(n);
  const search=researchQuery102.trim().toLowerCase();
  return (!search||String(n).includes(search)||known&&DB[n].name.toLowerCase().includes(search))&&(researchFilter102==='all'||researchFilter102==='complete'&&s.complete||researchFilter102==='ongoing'&&known&&!s.complete||researchFilter102==='unknown'&&!known);
 });
 const pageCount=Math.max(1,Math.ceil(ids.length/24));researchPage102=Math.min(researchPage102,pageCount-1);
 return '<section class="research-panel102"><header class="research-hero102"><div><span class="eyebrow">ARQUIVO DO PROFESSOR · POKÉDEX</span><h1>Pesquisa de Campo</h1><p>Conheça cada espécie além da captura. Registre encontros, comportamento, condições de campo e potencial genético. Complete uma pesquisa com 6 dos 8 pontos possíveis.</p><button class="mini" data-act="researchToggle102">Voltar à Pokédex</button></div><div class="research-count102"><b>'+done+'/151</b><small>PESQUISAS CONCLUÍDAS</small></div></header><div class="research-toolbar102"><label>Buscar<input id="researchQuery102" value="'+esc(researchQuery102)+'" placeholder="Nome ou número"></label><nav>'+[['all','Todas'],['ongoing','Em estudo'],['complete','Concluídas'],['unknown','Não descobertas']].map(([k,label])=>'<button class="mini '+(researchFilter102===k?'primary':'')+'" data-act="researchFilter102" data-id="'+k+'" aria-pressed="'+(researchFilter102===k)+'">'+label+'</button>').join('')+'</nav></div><p class="muted small">Registros anteriores são aproveitados quando comprovados pela Pokédex, coleção e histórico. Observações de campo são contadas a partir desta atualização.</p><div class="research-grid102">'+(ids.length?ids.slice(researchPage102*24,(researchPage102+1)*24).map(researchCard102).join(''):'<p>Nenhum resultado para esta seleção.</p>')+'</div><div class="research-pagination102"><button class="mini" data-act="researchPage102" data-n="-1" '+(!researchPage102?'disabled':'')+'>Anterior</button><span>Página '+(researchPage102+1)+' de '+pageCount+'</span><button class="mini" data-act="researchPage102" data-n="1" '+(researchPage102>=pageCount-1?'disabled':'')+'>Próxima</button></div><div class="research-reward-head102"><h2>Reconhecimento da Guilda</h2><button class="mini primary" data-act="researchClaimAll102" '+(RESEARCH_RANKS102.some(r=>done>=r[0]&&!state.research102.claimed.includes(r[0]))?'':'disabled')+'>Resgatar tudo</button></div>'+researchRankPanel102(done)+'</section>';
}
function researchDetails102(n){
 const d=DB[n];if(!d||!inRegion181(n,'kanto')||(!state.seen.includes(n)&&!state.caught.includes(n)))return false;
 const result=researchScore102(n),routes=ROUTES.filter(r=>[...r.day,...r.night,...r.rain].includes(n)&&routeOpen(r));
 showModal('<section class="research-modal102"><header><div>'+spr({n,shiny:false},2)+'</div><div><span class="eyebrow">PESQUISA · #'+String(n).padStart(3,'0')+'</span><h2>'+esc(d.name)+'</h2>'+type({n})+'<b>'+result.points+'/11 pontos · '+(result.complete?'Pesquisa concluída':'Meta: 6 pontos')+'</b></div></header><div class="research-tasks102">'+result.tasks.map(t=>'<article class="'+(t.done?'done':'')+'">'+icon65(t.done?'check':t.icon,26)+'<div><b>'+esc(t.label)+'</b><small>'+esc(t.desc)+'</small></div><span>'+t.v+'/'+t.goal+'</span><strong>+'+t.points+' pt</strong></article>').join('')+'</div><p class="muted small">'+(routes.length?'Áreas desbloqueadas com registros comuns: '+routes.map(r=>esc(routeTitle85(r.id))).join(' · '):'Não consta nas listas comuns das rotas desbloqueadas. Procure evoluções, ovos, eventos ou regiões futuras.')+'</p><button class="primary" data-act="cancel">Voltar à pesquisa</button></section>');return true;
}
const researchDex102=dex;dex=function(){return researchOpen102?researchPanel102():'<section class="research-entry102"><div>'+icon65('dex',44)+'<div><span class="eyebrow">NOVA ATIVIDADE · ARQUIVO DO PROFESSOR</span><h2>Pesquisa de Campo</h2><p>'+researchCompleted102()+'/151 pesquisas completas · Descubra mais sobre cada espécie.</p></div></div><button class="primary" data-act="researchToggle102">Abrir pesquisas</button></section>'+researchDex102();};
const researchAction102=action;action=function(el){
 const a=el?.dataset?.act;
 if(a==='researchToggle102'){researchOpen102=!researchOpen102;render();return;}
 if(a==='researchFilter102'){if(['all','ongoing','complete','unknown'].includes(el.dataset.id)){researchFilter102=el.dataset.id;researchPage102=0;render();}return;}
 if(a==='researchPage102'){const dir=Number(el.dataset.n);if(dir===1||dir===-1){researchPage102=Math.max(0,researchPage102+dir);render();}return;}
 if(a==='researchDetails102')return researchDetails102(Number(el.dataset.id));
 if(a==='researchClaim102')return claimResearch102(el.dataset.id);
 if(a==='researchClaimAll102')return claimAllResearch102();
 return researchAction102(el);
};
document.addEventListener('change',e=>{if(e.target?.id==='researchQuery102'){researchQuery102=e.target.value.slice(0,60);researchPage102=0;render();}});
window.PokemonLacosResearch102={score:n=>researchScore102(Number(n)),completed:researchCompleted102};
