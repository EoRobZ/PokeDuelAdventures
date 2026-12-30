'use strict';
// Projetos do Vale — permanent optional investments, three independent branches.
// Benefits use one tariff/duration source; no passive money, RNG change, battle mutation,
// offline grind, real-money purchases, or retroactive change of existing jobs.
const PROJECTS104=Object.freeze([
 {id:'lab',title:'Laboratório dos Laços',tag:'APERFEIÇOAMENTO',icon:'training',art:'ecos64_laboratorio.webp',color:'#79c6ee',tab:'training',steps:[
  {name:'Instrumentos de precisão',cost:25000,badges:1},
  {name:'Estação de análise avançada',cost:75000,badges:3},
  {name:'Centro de excelência genética',cost:200000,badges:6}]},
 {id:'nursery',title:'Estufa do Recanto',tag:'CRIAÇÃO E CUIDADO',icon:'daycare',art:'ecos103_creche.webp',color:'#8bdaae',tab:'daycare',steps:[
  {name:'Ambiente climatizado',cost:18000,badges:1},
  {name:'Incubação termorregulada',cost:60000,badges:3},
  {name:'Jardim de recuperação avançada',cost:160000,badges:6}]},
 {id:'workshop',title:'Oficina de Expedições',tag:'SUPRIMENTOS',icon:'supply',art:'ecos66_mercado.webp',color:'#e9bc78',tab:'bag',steps:[
  {name:'Bancada de suprimentos',cost:35000,badges:2},
  {name:'Rede de fornecedores',cost:100000,badges:4},
  {name:'Entreposto regional',cost:250000,badges:7}]}
]);
const PROJECT_MAP104=new Map(PROJECTS104.map(p=>[p.id,p]));
const PROJECT_LAB_COST104=[0,10,15,25],PROJECT_TIME104=[0,10,20,30],PROJECT_SUPPLY104=[0,5,10,15];
const PROJECT_SUPPLY_IDS104=['ball','great','ultra','potion','superPotion','hyperPotion',...Object.keys(STATUS_MEDICINES_10)];
function projectLevel104(id,s=state){
 const n=s?.projects104?.levels?.[id];return PROJECT_MAP104.has(id)&&Number.isInteger(n)&&n>=0&&n<=3?n:0;
}
function projectPercent104(arr,tier){return Number.isInteger(tier)&&tier>=0&&tier<=3?arr[tier]:0;}
function projectReduce104(base,pct){return Math.ceil(base*(100-pct)/100);}
function projectIVPrice104(base,tier=projectLevel104('lab')){return projectReduce104(base,projectPercent104(PROJECT_LAB_COST104,tier));}
function projectIVTime104(base,tier=projectLevel104('lab')){return Math.ceil(projectReduce104(base,projectPercent104(PROJECT_TIME104,tier))/1000)*1000;}
function projectNurseryTime104(base,tier=projectLevel104('nursery')){return Math.ceil(projectReduce104(base,projectPercent104(PROJECT_TIME104,tier))/1000)*1000;}
function projectSupplyPrice104(id,base,s=state){return base>0&&PROJECT_SUPPLY_IDS104.includes(id)?projectReduce104(base,projectPercent104(PROJECT_SUPPLY104,projectLevel104('workshop',s))):base;}
function projectNormalize104(s){
 const levels=Object.fromEntries(PROJECTS104.map(p=>[p.id,projectLevel104(p.id,s)]));
 const raw=s.projects104?.receipts,seen=new Set(),receipts=[];
 if(Array.isArray(raw))for(const r of raw){
  const p=PROJECT_MAP104.get(r?.id),tier=r?.tier,step=p?.steps[tier-1],key=r?.id+':'+tier;
  if(!step||!Number.isInteger(tier)||tier<1||tier>levels[p.id]||r.cost!==step.cost||!Number.isFinite(r.at)||seen.has(key))continue;
  seen.add(key);receipts.push({id:p.id,tier,cost:step.cost,at:r.at});
 }
 s.projects104={schema:1,levels,receipts:receipts.slice(-9)};return s;
}
const projectBlank104=blank;blank=function(){return projectNormalize104(projectBlank104());};
const projectNorm104=normalize;normalize=function(s){return projectNormalize104(projectNorm104(s));};
projectNormalize104(state);
function projectInvested104(s=state){return PROJECTS104.reduce((v,p)=>v+p.steps.slice(0,projectLevel104(p.id,s)).reduce((n,x)=>n+x.cost,0),0);}
function projectTotal104(){return PROJECTS104.reduce((v,p)=>v+p.steps.reduce((n,x)=>n+x.cost,0),0);}
function projectCount104(s=state){return PROJECTS104.reduce((v,p)=>v+projectLevel104(p.id,s),0);}
function projectBenefits104(id,tier){
 if(id==='lab')return tier?'-'+PROJECT_LAB_COST104[tier]+'% custo · -'+PROJECT_TIME104[tier]+'% tempo de treino IV':'Sem bônus de treinamento';
 if(id==='nursery')return tier?'-'+PROJECT_TIME104[tier]+'% tempo de reprodução e incubação':'Tempo original de criação';
 return tier?'-'+PROJECT_SUPPLY104[tier]+'% Pokébolas, poções e medicamentos':'Tarifa normal do mercado';
}
function projectExample104(id,tier){
 if(id==='lab'){
  const iv=25,b=ivPrice81(iv,0),time=ivDuration81(iv,0);
  return 'IV 25 → 26: ₽ '+fmt(projectIVPrice104(b,tier))+' · '+durationTraining81(projectIVTime104(time,tier)/1000)+(tier?' (base ₽ '+fmt(b)+' · '+durationTraining81(time/1000)+')':'');
 }
 if(id==='nursery')return 'Novo ciclo: '+projectNurseryTime104(NURSERY_BREED_MS,tier)/1000+' s de reprodução + '+projectNurseryTime104(NURSERY_HATCH_MS,tier)/1000+' s de incubação.';
 const tariff=ECONOMY_TIERS103[ECONOMY_TIERS103.indexOf(economyTier103())],
  base=ECONOMY_BASE103.ball, price=tariff.supplies===1?base:Math.round(base*tariff.supplies/10)*10;
 return '10 Poké Bolas: ₽ '+fmt(10*projectReduce104(price,PROJECT_SUPPLY104[tier]))+' (tarifa da sua faixa: ₽ '+fmt(price*10)+').';
}
function projectQuote104(id,s=state){
 const p=PROJECT_MAP104.get(id);if(!p)return null;
 const level=projectLevel104(id,s),step=p.steps[level];if(!step)return null;
 return {id,tier:level+1,level,step,eligible:(s.campaign?.badges||0)>=step.badges,affordable:s.money>=step.cost};
}
let projectPending104=null;
function projectPreview104(id){
 const q=projectQuote104(id);if(!q||!q.eligible||!q.affordable||SAVE99.blocked){notify('Projeto indisponível: confira insígnias e saldo.');return false;}
 const p=PROJECT_MAP104.get(id),remaining=state.money-q.step.cost,reserve=careReserve93();
 projectPending104={object:state,id,tier:q.tier,cost:q.step.cost};
 showModal('<div class="project-confirm104"><div class="project-confirm-art104" style="--project-art:url(assets/scenery/'+p.art+');--project-accent:'+p.color+'"><div>'+icon65(p.icon,44)+'<span class="eyebrow">INVESTIMENTO PERMANENTE · ETAPA '+q.tier+'/3</span><h2>'+esc(q.step.name)+'</h2><p>'+esc(p.title)+'</p></div></div><p>'+esc(projectBenefits104(id,q.tier))+'</p><p class="muted small">'+esc(projectExample104(id,q.tier))+'</p><div class="project-quote104"><div><small>Valor único</small><b>₽ '+fmt(q.step.cost)+'</b></div><div><small>Saldo após pagar</small><b>₽ '+fmt(remaining)+'</b></div></div>'+(remaining<reserve?'<p class="project-warning104">Atenção: o saldo ficará abaixo da reserva de compras e cuidados automáticos (₽ '+fmt(reserve)+'). Sua jornada pode precisar de reposição manual posteriormente.</p>':'')+'<p class="muted">Compra voluntária e definitiva, com moedas do jogo. O benefício entra em vigor para novas ações. Sessões já iniciadas mantêm o valor e o cronômetro originais.</p><div class="controls"><button data-act="projectCancel104">Cancelar</button><button class="primary" data-act="projectPurchase104" data-id="'+id+'" data-n="'+q.tier+'">Confirmar investimento</button></div></div>');return true;
}
function projectBuy104(id,tier){
 const q=projectQuote104(id),pending=projectPending104;
 if(!q||!pending||pending.object!==state||pending.id!==id||pending.tier!==tier||q.tier!==tier||pending.cost!==q.step.cost||!q.eligible||!q.affordable||SAVE99.blocked){projectPending104=null;closeModal();notify('O saldo ou projeto mudou. Confira antes de confirmar.');return false;}
 if(busy||!valid(state)){notify('Aguarde o fim deste turno para concluir o investimento.');return false;}
 // Checkpoint preparation: isolate prior movements, then deduct and persist the project and ledger together.
 observeLedger103();
 const before={money:state.money,projects:copy(state.projects104),ledger:copy(state.ledger103),style:state.style96?copy(state.style96):null};
 const previous=readRaw99(KEY);
 projectPending104=null;state.money-=q.step.cost;state.projects104.levels[id]=tier;
 state.projects104.receipts.push({id,tier,cost:q.step.cost,at:Date.now()});
 styleInventory96(state);
 ledgerWith103('Projetos do Vale',()=>save());
 const after=parseSave99(readRaw99(KEY));
 if(!after||projectLevel104(id,after)!==tier||after.money!==state.money){
  state.money=before.money;state.projects104=before.projects;state.ledger103=before.ledger;state.style96=before.style;
  // If a write partially changed local storage but failed verification, retain the previous valid bytes.
  if(previous&&parseSave99(previous)&&readRaw99(KEY)!==previous)preserve99(KEY,previous);
  notify('Não foi possível gravar o investimento. O débito foi desfeito.');closeModal();render();return false;
 }
 closeModal();notify(projectCount104()===9?'Campus concluído! Cenário exclusivo liberado na Loja de Estilo.':'Projeto concluído: '+q.step.name+'!');render();return true;
}
function projectCard104(p){
 const level=projectLevel104(p.id),q=projectQuote104(p.id),full=!q,locked=q&&!q.eligible;
 const steps=p.steps.map((s,i)=>'<li class="'+(i<level?'done104':i===level?'next104':'later104')+'"><span class="project-step-icon104">'+icon65(i<level?'check':i===level?'progression':'lock',25)+'</span><div><b>'+esc(s.name)+'</b><small>'+esc(projectBenefits104(p.id,i+1))+'</small></div><span class="project-step-cost104">'+(i<level?'Construído':'₽ '+fmt(s.cost))+'<small>'+s.badges+' '+(s.badges===1?'insígnia':'insígnias')+'</small></span></li>').join('');
 return '<article class="project-card104" style="--project-accent:'+p.color+'"><header class="project-card-art104" style="--project-art:url(assets/scenery/'+p.art+')"><div class="project-art-top104"><span>'+icon65(p.icon,41)+'</span><span class="project-badge104">'+(full?'CONCLUÍDO':'NÍVEL '+level+'/3')+'</span></div><div><span class="eyebrow">'+p.tag+'</span><h2>'+esc(p.title)+'</h2></div></header><div class="project-card-body104"><div class="project-track104" aria-label="'+level+' de 3">'+[1,2,3].map(i=>'<span class="'+(i<=level?'filled104':'')+'"></span>').join('')+'</div><div class="project-benefit104"><span>BENEFÍCIO ATUAL</span><strong>'+esc(projectBenefits104(p.id,level))+'</strong><small>'+esc(projectExample104(p.id,level))+'</small></div><ol class="project-steps104">'+steps+'</ol><div class="project-card-foot104">'+(full?'<div class="project-complete104">'+icon65('check',23)+' Todos os aperfeiçoamentos concluídos</div>':'<button class="primary project-invest104" data-act="projectPreview104" data-id="'+p.id+'" '+(locked||!q.affordable?'disabled':'')+'>'+(locked?'Requer '+q.step.badges+' insígnias':!q.affordable?'Saldo insuficiente · ₽ '+fmt(q.step.cost):'Investir · ₽ '+fmt(q.step.cost))+'</button>')+'<button class="mini" data-tab="'+p.tab+'">Abrir atividade ›</button></div></div></article>';
}
function projectLink104(id){
 const p=PROJECT_MAP104.get(id),level=projectLevel104(id);
 return '<aside class="project-link104" style="--project-accent:'+p.color+'"><span>'+icon65(p.icon,31)+'</span><div><b>'+esc(p.title)+' · nível '+level+'/3</b><small>'+esc(projectBenefits104(id,level))+'. '+(level?'Válido para novas ações.':'Invista para desbloquear melhorias permanentes.')+'</small></div><button class="mini" data-tab="projects">Ver projetos ›</button></aside>';
}
function projectsPage104(){
 const count=projectCount104(),invested=projectInvested104(),total=projectTotal104(),left=total-invested,receipts=state.projects104.receipts;
 return title('Projetos do Vale','Transforme suas conquistas em um legado duradouro.','ATIVIDADES')+'<div class="projects104"><header class="projects-hero104"><div class="projects-hero-copy104"><span class="eyebrow">VALE DOS ECOS · CAMPUS DA GUILDA</span><h2>Construa o futuro<br>da sua jornada.</h2><p>Melhore os espaços que sustentam suas expedições. Cada investimento é opcional, permanente e produz um benefício real, sem interromper a aventura.</p><div class="projects-hero-progress104"><span>'+icon65('progression',29)+'</span><div><b>'+count+' / 9 melhorias</b><div class="progress"><i style="width:'+(100*count/9)+'%"></i></div></div></div></div></header><div class="projects-stats104"><article><span>'+icon65('coins',35)+'</span><div><small>Saldo disponível</small><b>₽ '+fmt(state.money)+'</b></div></article><article><span><img src="assets/ui/projects104/crest.svg" width="40" height="40" alt=""></span><div><small>Investimento no Vale</small><b>₽ '+fmt(invested)+'</b></div></article><article><span>'+icon65('treasure',35)+'</span><div><small>Valor para concluir tudo</small><b>₽ '+fmt(left)+'</b></div></article></div><section class="project-section104"><div><span class="eyebrow">TRÊS ÁREAS DE DESENVOLVIMENTO</span><h2>Escolha onde investir</h2></div><small>Benefícios não se somam entre níveis de uma mesma área: o novo substitui o anterior.</small></section><div class="projects-grid104">'+PROJECTS104.map(projectCard104).join('')+'</div><section class="project-legacy104"><div class="project-legacy-art104"><img src="assets/ui/projects104/crest.svg" alt="Brasão do Vale"></div><div><span class="eyebrow">LEGADO · '+count+'/9</span><h2>Patrono do Vale</h2><p>Conclua todos os projetos para liberar o cenário de retrato exclusivo <b>Campus dos Patronos</b>. A recompensa não modifica seus atributos de batalha.</p><div class="progress"><i style="width:'+(100*count/9)+'%"></i></div></div>'+(count===9?'<button class="primary" data-tab="style">Equipar cenário ›</button>':'<span class="project-badge104">'+icon65('lock',24)+' EM CONSTRUÇÃO</span>')+'</section><details class="project-receipts104"><summary>Histórico de investimentos · '+receipts.length+'</summary>'+(receipts.length?receipts.slice().reverse().map(r=>'<div><span><b>'+esc(PROJECT_MAP104.get(r.id).steps[r.tier-1].name)+'</b><small>'+new Date(r.at).toLocaleString('pt-BR')+'</small></span><strong>−₽ '+fmt(r.cost)+'</strong></div>').join(''):'<p class="muted">Nenhum investimento realizado ainda. Seus recursos permanecem intactos.</p>')+'</details><p class="project-note104">Não há rendimento passivo de dinheiro. A oficina não reduz o preço de pedras, amuletos ou itens exclusivos. Mudanças de tempo são aplicadas somente a novos ciclos/treinos; taxas Shiny, IVs, dano e campanha permanecem iguais.</p></div>';
}
const projectActionBefore104=action;action=function(el){
 const a=el?.dataset?.act;
 if(a==='projectPreview104')return projectPreview104(el.dataset.id);
 if(a==='projectPurchase104')return projectBuy104(el.dataset.id,Number(el.dataset.n));
 if(a==='projectCancel104'){projectPending104=null;closeModal();return;}
 return projectActionBefore104(el);
};
const projectTrainBefore104=training;training=function(){return projectLink104('lab')+projectTrainBefore104();};
const projectNurseryBefore104=daycarePage;daycarePage=function(){return projectLink104('nursery')+projectNurseryBefore104();};
const projectEconomyBefore104=economyPanel103;economyPanel103=function(){return projectEconomyBefore104()+projectLink104('workshop');};
const projectAdventureBefore104=adventure;adventure=function(){return projectAdventureBefore104()+'<aside class="project-link104 project-adventure104" style="--project-accent:#e8c27b"><img src="assets/ui/projects104/crest.svg" width="36" height="36" alt=""><div><b>Projetos do Vale · '+(window.PokemonLacosCampus166?.count?.()??projectCount104())+'/'+(window.PokemonLacosCampus166?.total??9)+' melhorias</b><small>Invista em aperfeiçoamento, criação, suprimentos e outras áreas.</small></div><button class="mini" data-tab="projects">Abrir campus ›</button></aside>';};
window.PokemonLacosProjects104={snapshot:()=>copy(state.projects104),level:projectLevel104,quote:projectQuote104,invested:projectInvested104,total:projectTotal104};

// Campus expansion: legacy investments are kept, and all new construction is timed.
// The original three tiers/legacy cosmetics remain the canonical source for IV,
// nursery and market. Expansion levels are separate and never stack on IV.
const CAMPUS166=Object.freeze([
 {id:'patrol',title:'Base dos Patrulheiros',tag:'EXPLORAÇÃO',icon:'adventure',art:'ecos64_bosque.webp',color:'#83d0a4',tab:'patrols',benefit:'tempo de novas patrulhas',rate:3,steps:[
  {name:'Abrigo de campo',cost:15000,mins:8,badges:1},{name:'Mapas e postos de apoio',cost:38000,mins:20,badges:3},{name:'Rede de rádio',cost:85000,mins:45,badges:5},{name:'Estações de revezamento',cost:175000,mins:90,badges:7},{name:'Comando regional',cost:330000,mins:180,badges:8,league:5}]},
 {id:'academy',title:'Academia do Recanto',tag:'TREINAMENTO',icon:'training',art:'ecos66_treino.webp',color:'#e3b982',tab:'training',benefit:'tempo de treino de nível',rate:4,steps:[
  {name:'Pista de exercícios',cost:12000,mins:6,badges:1},{name:'Circuito de agilidade',cost:32000,mins:18,badges:2},{name:'Pavilhão de prática',cost:72000,mins:40,badges:4},{name:'Sala de simulação',cost:150000,mins:80,badges:6},{name:'Academia de elite',cost:290000,mins:160,badges:8,league:5}]},
 {id:'fabrication',title:'Ateliê de Engenharia',tag:'FABRICAÇÃO',icon:'supply',art:'../ui/lab117/room.webp',color:'#aebcf4',tab:'lab',benefit:'tempo de fabricação de equipamentos e TMs',rate:3,steps:[
  {name:'Mesa de montagem',cost:18000,mins:10,badges:2},{name:'Ferramentas calibradas',cost:45000,mins:25,badges:3},{name:'Oficina de matrizes',cost:100000,mins:55,badges:5},{name:'Linha de acabamento',cost:200000,mins:110,badges:7},{name:'Ateliê de precisão',cost:380000,mins:210,badges:8,league:5}]}
].map(p=>Object.freeze({...p,steps:Object.freeze(p.steps.map(Object.freeze))})));
const CAMPUS_MAP166=new Map(CAMPUS166.map(p=>[p.id,p]));
const CAMPUS_TIMES166={nursery:[12,30,75],workshop:[15,40,90]};
function campusLevel166(id,s=state){const p=CAMPUS_MAP166.get(id),k=s?.campus166?.levels?.[id];return p&&Number.isInteger(k)&&k>=0&&k<=p.steps.length?k:0;}
function campusTier166(id,s=state){return CAMPUS_MAP166.has(id)?campusLevel166(id,s):projectLevel104(id,s);}
function campusStep166(id,tier){const p=CAMPUS_MAP166.get(id)||(['nursery','workshop'].includes(id)?PROJECT_MAP104.get(id):null),step=p?.steps[tier-1];return step?{...step,mins:step.mins??CAMPUS_TIMES166[id][tier-1]}:null;}
function campusDiscount166(id,tier=campusLevel166(id)){const p=CAMPUS_MAP166.get(id);return p&&Number.isInteger(tier)&&tier>=0&&tier<=p.steps.length?tier*p.rate:0;}
function campusDuration166(id,base,tier=campusLevel166(id)){return Math.ceil(projectReduce104(base,campusDiscount166(id,tier))/1000)*1000;}
function campusSnapshotTier166(id,tier,s=state){return Number.isInteger(tier)&&tier>=0&&tier<=campusLevel166(id,s);}
function campusJob166(s=state){return s.campus166?.job||null;}
function normalizeCampus166(s){
 const raw=s.campus166||{},levels=Object.fromEntries(CAMPUS166.map(p=>[p.id,campusLevel166(p.id,s)])),j=raw.job,st=campusStep166(j?.id,j?.tier);
 const job=st&&Number.isInteger(j.tier)&&j.tier===campusTier166(j.id,s)+1&&Number.isSafeInteger(j.start)&&j.start>=0&&Number.isSafeInteger(j.end)&&j.end-j.start===st.mins*60000&&j.cost===st.cost?{id:j.id,tier:j.tier,start:j.start,end:j.end,cost:j.cost}:null;
 const seen=new Set(),receipts=[];
 for(const r of Array.isArray(raw.receipts)?raw.receipts:[]){const p=CAMPUS_MAP166.get(r?.id),step=p?.steps[r.tier-1],key=r?.id+':'+r?.tier;if(!step||!Number.isInteger(r.tier)||r.tier<1||r.tier>levels[r.id]||r.cost!==step.cost||!Number.isSafeInteger(r.at)||r.at<0||seen.has(key))continue;seen.add(key);receipts.push({id:r.id,tier:r.tier,cost:r.cost,at:r.at});}
 s.campus166={schema:1,levels,job,receipts};return s;
}
const campusBlank166=blank,campusNorm166=normalize;
blank=function(){return normalizeCampus166(campusBlank166());};
normalize=function(s){return normalizeCampus166(campusNorm166(s));};
normalizeCampus166(state);
function campusState166(s=state){return s.campus166?.schema===1?s.campus166:normalizeCampus166(s).campus166;}
