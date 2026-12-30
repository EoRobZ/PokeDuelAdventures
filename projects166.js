'use strict';
// Construction queue, kept separate from Pertile's existing scientific queue.
(function(){
 const all=[...PROJECTS104,...CAMPUS166],map=new Map(all.map(p=>[p.id,p]));
 const duration=ms=>patrolDuration129(ms);
 const isLegacy=id=>PROJECT_MAP104.has(id);
 function benefits(id,tier){const p=CAMPUS_MAP166.get(id);return p?(tier?'−'+campusDiscount166(id,tier)+'% '+p.benefit:'Sem bônus nesta área'):projectBenefits104(id,tier);}
 function quote(id,s=state){const p=map.get(id),tier=campusTier166(id,s)+1,st=id==='lab'?p?.steps[tier-1]&&{...p.steps[tier-1],mins:[10,25,60][tier-1]}:campusStep166(id,tier);if(!p||!st)return null;
  const requirements=[];if((s.campaign?.badges||0)<st.badges)requirements.push(st.badges+' insígnias');if(st.league&&(s.campaign?.league||0)<st.league)requirements.push('Conclua a Liga Pokémon');
  return {p,tier,st,requirements,affordable:s.money>=st.cost,active:id==='lab'?s.lab117?.job?.id==='tier'+tier:campusJob166(s)?.id===id};
 }
 let pending=null;
 function snapshot(){return {money:state.money,projects:copy(state.projects104),campus:copy(campusState166()),ledger:copy(state.ledger103),style:state.style96?copy(state.style96):null};}
 function transaction(fn,verify){
  if(busy||SAVE99.blocked||!valid(state)){notify('Aguarde o término do turno atual. Nenhuma moeda foi gasta.');return false;}
  observeLedger103();const previous=readRaw99(KEY),before=snapshot();
  try{fn();const balance=state.money;ledgerWith103('Projetos do Vale',()=>save());const after=parseSave99(readRaw99(KEY));if(!after||after.money!==balance||!verify(after))throw Error('checkpoint');return true;}
  catch(_){state.money=before.money;state.projects104=before.projects;state.campus166=before.campus;state.ledger103=before.ledger;state.style96=before.style;if(previous&&parseSave99(previous)&&readRaw99(KEY)!==previous)preserve99(KEY,previous);notify('Não foi possível salvar. Seu investimento foi preservado.');render();return false;}
 }
 function preview(id){
  const q=quote(id);if(!q||id==='lab'||q.requirements.length||!q.affordable||campusJob166()||SAVE99.blocked){notify('Confira os requisitos, saldo e a fila de construções.');return false;}
  const {p,tier,st}=q;pending={owner:state,id,tier,cost:st.cost,mins:st.mins};
  showModal('<div class="project-confirm104"><div class="project-confirm-art104" style="--project-art:url(assets/scenery/'+p.art+');--project-accent:'+p.color+'"><div>'+icon65(p.icon,44)+'<span class="eyebrow">CONSTRUÇÃO · NÍVEL '+tier+'/'+p.steps.length+'</span><h2>'+esc(st.name)+'</h2><p>'+esc(p.title)+'</p></div></div><p><b>Ao concluir:</b> '+esc(benefits(id,tier))+'</p><div class="campus-confirm166"><div><small>Custo único</small><b>₽ '+fmt(st.cost)+'</b></div><div><small>Tempo real</small><b>'+duration(st.mins*60000)+'</b></div><div><small>Saldo depois</small><b>₽ '+fmt(state.money-st.cost)+'</b></div></div>'+(state.money-st.cost<careReserve93()?'<p class="project-warning104">O saldo ficará abaixo da meta automática. O investimento continua sendo uma compra manual.</p>':'')+'<p>Obras continuam com o jogo fechado. Receba a construção quando terminar. Os benefícios valem para novas ações; nenhuma sessão paga é alterada.</p><div class="controls"><button data-act="campusCancel166">Cancelar</button><button class="primary" data-act="campusBuild166" data-id="'+id+'" data-n="'+tier+'">Iniciar obra · ₽ '+fmt(st.cost)+'</button></div></div>');return true;
 }
 function build(id,tier){
  const q=quote(id);if(!q||!pending||pending.owner!==state||pending.id!==id||pending.tier!==tier||q.tier!==tier||pending.cost!==q.st.cost||pending.mins!==q.st.mins||q.requirements.length||!q.affordable||campusJob166()||SAVE99.blocked)return false;
  const start=Date.now(),job={id,tier,start,end:start+q.st.mins*60000,cost:q.st.cost};
  if(!transaction(()=>{state.money-=job.cost;campusState166().job=job;},s=>JSON.stringify(s.campus166?.job)===JSON.stringify(job)&&campusTier166(id,s)===tier-1))return false;
  pending=null;closeModal();notify('Obra iniciada: '+q.st.name+'. Sua aventura continua.');render();return true;
 }
 function claim(){
  const d=campusState166(),j=d.job,st=campusStep166(j?.id,j?.tier);
  if(!j||!st||Date.now()<j.end||campusTier166(j.id)!==j.tier-1)return false;
  const at=Date.now(),receipt={id:j.id,tier:j.tier,cost:j.cost,at},legacy=isLegacy(j.id);
  if(!transaction(()=>{if(legacy){state.projects104.levels[j.id]=j.tier;state.projects104.receipts.push(receipt);styleInventory96(state);}else{d.levels[j.id]=j.tier;d.receipts.push(receipt);}d.job=null;},s=>!s.campus166?.job&&campusTier166(j.id,s)===j.tier&&(legacy?s.projects104.receipts:s.campus166.receipts).some(r=>r.id===j.id&&r.tier===j.tier)))return false;
  notify('Construção concluída: '+st.name+'! '+benefits(j.id,j.tier)+'.');render();return true;
 }
 const oldPreview=projectPreview104,oldBuy=projectBuy104;
 projectPreview104=id=>id==='lab'?oldPreview(id):preview(id);
 projectBuy104=(id,tier)=>id==='lab'?oldBuy(id,tier):build(id,tier);
 const oldAction=action;action=function(el){const a=el?.dataset?.act;
  if(a==='campusBuild166')return build(el.dataset.id,Number(el.dataset.n));
  if(a==='campusClaim166')return claim();
  if(a==='campusCancel166'||a==='projectCancel104'&&pending){pending=null;closeModal();return true;}
  return oldAction(el);
 };
 function count(s=state){return projectCount104(s)+CAMPUS166.reduce((n,p)=>n+campusLevel166(p.id,s),0);}
 function invested(s=state){return projectInvested104(s)+CAMPUS166.reduce((n,p)=>n+p.steps.slice(0,campusLevel166(p.id,s)).reduce((x,z)=>x+z.cost,0),0)+(campusJob166(s)?.cost||0)+(/^tier[123]$/.test(s.lab117?.job?.id||'')?s.lab117.job.cost:0);}
 const total=all.reduce((n,p)=>n+p.steps.length,0);
 const totalCost=all.reduce((n,p)=>n+p.steps.reduce((x,z)=>x+z.cost,0),0);
 function jobHTML(){const j=campusJob166(),p=map.get(j?.id),st=campusStep166(j?.id,j?.tier);if(!j||!p||!st)return '<div class="campus-queue166 empty166">'+icon65('hourglass',28)+'<div><b>Fila de obras disponível</b><small>Uma obra por vez; o laboratório tem sua própria fila de pesquisas.</small></div></div>';
  const left=Math.max(0,j.end-Date.now()),pct=Math.max(0,Math.min(100,100*(Date.now()-j.start)/(j.end-j.start)));return '<section class="campus-queue166 '+(!left?'ready166':'')+'"><img src="assets/scenery/'+p.art+'" alt=""><div><span class="eyebrow">OBRA EM ANDAMENTO · NÍVEL '+j.tier+'</span><b>'+esc(st.name)+'</b><small>'+esc(p.title)+' · <span id="campusRemaining166">'+(left?duration(left):'Pronta para receber')+'</span></small><div class="progress" role="progressbar" aria-label="Progresso da construção"><i id="campusBar166" style="width:'+pct+'%"></i></div></div><button class="primary" id="campusClaim166" data-act="campusClaim166" '+(left?'disabled':'')+'>'+(left?'Construindo…':'Receber obra')+'</button></section>';
 }
 function card(p){
  const lv=campusTier166(p.id),max=p.steps.length,q=quote(p.id),isLab=p.id==='lab',j=campusJob166(),labJob=state.lab117?.job;
  const own= q?.active,occupied=isLab?!!labJob:!!j;
  const unavailable=q&&(q.requirements.length||!q.affordable||occupied||SAVE99.blocked);
  const plan=p.steps.map((step,i)=>'<li class="'+(i<lv?'done104':i===lv?'next104':'later104')+'"><span>'+icon65(i<lv?'check':i===lv?'progression':'lock',20)+'</span><div><b>'+esc(step.name)+'</b><small>'+esc(benefits(p.id,i+1))+'</small></div><span class="project-step-cost104">'+(i<lv?'Construído':'₽ '+fmt(step.cost))+'<small>'+duration((isLab?[10,25,60][i]:campusStep166(p.id,i+1).mins)*60000)+'</small></span></li>').join('');
  return '<article class="project-card104 campus-card166" style="--project-accent:'+p.color+'"><header class="project-card-art104" style="--project-art:url(assets/scenery/'+p.art+')"><div class="project-art-top104"><span>'+icon65(p.icon,40)+'</span><span class="project-badge104">'+(lv===max?'CONCLUÍDO':'NÍVEL '+lv+'/'+max)+'</span></div><div><span class="eyebrow">'+esc(p.tag)+'</span><h2>'+esc(p.title)+'</h2></div></header><div class="project-card-body104"><div class="project-track104" style="grid-template-columns:repeat('+max+',1fr)" aria-label="'+lv+' de '+max+' níveis">'+p.steps.map((_,i)=>'<span class="'+(i<lv?'filled104':'')+'"></span>').join('')+'</div><div class="campus-current166"><span>BENEFÍCIO ATUAL</span><strong>'+esc(benefits(p.id,lv))+'</strong></div>'+(q?'<div class="campus-next166"><small>'+(!own?'PRÓXIMA MELHORIA':'EM CONSTRUÇÃO')+'</small><b>'+esc(q.st.name)+'</b><p>'+esc(benefits(p.id,q.tier))+'</p><span>₽ '+fmt(q.st.cost)+' · '+duration(q.st.mins*60000)+'</span></div>':'<div class="campus-next166"><b>Todos os níveis construídos</b></div>')+'<details class="campus-details166"><summary>Ver todos os '+max+' níveis</summary><ol class="project-steps104">'+plan+'</ol></details><div class="project-card-foot104">'+(q?(isLab&&labJob?'<button class="primary project-invest104" data-tab="lab">Abrir fila do laboratório ›</button>':'<button class="primary project-invest104" data-act="projectPreview104" data-id="'+p.id+'" '+(unavailable?'disabled':'')+'>'+(own?'Em construção':occupied?'Fila de obras ocupada':q.requirements.length?esc(q.requirements.join(' · ')):!q.affordable?'Saldo insuficiente':'Construir · ₽ '+fmt(q.st.cost))+'</button>'):'')+'<button class="mini" data-tab="'+(isLab?'lab':p.tab)+'">Abrir atividade ›</button></div></div></article>';
 }
 projectsPage104=function(){
  const c=count(),paid=invested(),hist=[...state.projects104.receipts,...campusState166().receipts].sort((a,b)=>b.at-a.at);
  return title('Projetos do Vale','Construa o futuro da sua jornada.','ATIVIDADES')+'<section class="campus166"><header class="campus-hero166"><div><span class="eyebrow">CAMPUS DA GUILDA</span><h2>Um Vale em evolução</h2><p>Cada obra aprimora uma atividade. Escolha uma área, invista e receba a construção ao terminar.</p><b>'+c+' / '+total+' melhorias concluídas</b><div class="progress" role="progressbar" aria-label="Melhorias concluídas"><i style="width:'+100*c/total+'%"></i></div></div></header>'+jobHTML()+'<div class="campus-summary166"><span>Investido <b>₽ '+fmt(paid)+'</b></span><span>Restante <b>₽ '+fmt(Math.max(0,totalCost-paid))+'</b></span><span>'+all.length+' áreas · '+total+' melhorias</span></div><div class="campus-grid166">'+all.map(card).join('')+'</div><section class="project-legacy104"><div class="project-legacy-art104"><img src="assets/ui/projects104/crest.svg" alt=""></div><div><span class="eyebrow">LEGADO ORIGINAL · '+projectCount104()+'/9</span><h2>Patrono do Vale</h2><p>O cenário <b>Campus dos Patronos</b> continua sendo conquistado pelas nove instalações originais.</p></div>'+(projectCount104()===9?'<button class="primary" data-tab="style">Equipar cenário ›</button>':'<span class="project-badge104">EM PROGRESSO</span>')+'</section><details class="project-receipts104"><summary>Histórico de construções · '+hist.length+'</summary>'+hist.map(r=>'<div><span><b>'+esc(map.get(r.id)?.steps[r.tier-1]?.name||'Projeto concluído')+'</b><small>Nível '+r.tier+' · '+new Date(r.at).toLocaleString('pt-BR')+'</small></span><strong>−₽ '+fmt(r.cost)+'</strong></div>').join('')+'</details><p class="project-note104">Bônus substituem o nível anterior e respeitam limites: patrulhas −15%, EXP −20%, fabricação de equipamentos/TMs −15%. Sem alterar IV extra, dano, Shinies, chances de fóssil, Master Ball, prêmios ou dinheiro passivo. Projetos já pagos mantêm valores e prazos.</p></section>';
 };
 function tick(){if(tab!=='projects')return;const j=campusJob166(),n=document.getElementById('campusRemaining166'),b=document.getElementById('campusClaim166'),bar=document.getElementById('campusBar166');if(!j||!n||!b||!bar)return;const left=Math.max(0,j.end-Date.now()),pct=Math.max(0,Math.min(100,100*(Date.now()-j.start)/(j.end-j.start)));n.textContent=left?duration(left):'Pronta para receber';b.disabled=!!left;b.textContent=left?'Construindo…':'Receber obra';bar.style.width=pct+'%';}
 setInterval(tick,500);
 window.PokemonLacosCampus166={quote,preview,build,claim,count,invested,total,level:campusTier166,job:campusJob166,benefits};
})();
