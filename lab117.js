'use strict';
// Laboratório dos Ecos: instalações permanentes, trabalhos com relógio real, recompensas únicas.
// O mesmo nível lab de Projetos do Vale é a fonte de verdade dos benefícios genéticos.
// The prototype is available to old saves automatically; new journeys earn it.
function scannerUnlocked119(s=state){return s?.lab117?.schema===2?!!s.lab117.done?.includes('dexScan119'):true;}
(function(){
 const minute=60000;
 const machine119=[
  {id:'ballBench',name:'Bancada de engenharia',max:10,base:1200,mins:2,badge:0,upgrade:'Organização',benefit:n=>n===1?'Bancada e pesquisa inicial': '−'+(n-1)+'% custo de lotes de captura'},
  {id:'ballEval',name:'Câmara de avaliação',max:8,base:3200,mins:6,badge:1,upgrade:'Instrumentação',benefit:n=>n===1?'Leitura operacional de captura':'−'+((n-1)*3)+'% duração dos lotes'},
  {id:'ballData',name:'Computador de análise',max:12,base:8000,mins:12,badge:2,upgrade:'Precisão de captura',benefit:n=>'+'+(n*.5).toLocaleString('pt-BR')+'% chance relativa · Poké Bola'},
  {id:'ballForge',name:'Linha de montagem',max:10,base:18000,mins:20,badge:3,upgrade:'Capacidade de produção',benefit:n=>(9+n)+' unidades por lote'},
  {id:'ballCal',name:'Reator de calibração',max:12,base:45000,mins:60,badge:6,upgrade:'Calibração fina',benefit:n=>'+'+(n*.5).toLocaleString('pt-BR')+'% chance relativa · três bolas'}
 ];
 const levelId119=(id,n)=>n===1?id:id+'L'+n;
 function level119(id,s=state){const m=machine119.find(x=>x.id===id),done=s?.lab117?.done||[];let n=0;if(m)while(n<m.max&&done.includes(levelId119(id,n+1)))n++;return n;}
 const upgrades119=machine119.flatMap(m=>Array.from({length:m.max-1},(_,i)=>{const n=i+2;return {id:levelId119(m.id,n),kind:'machineLevel',name:m.upgrade+' · Nv. '+n,desc:m.name+': '+m.benefit(n)+'. Instala uma melhoria permanente.',cost:Math.round(m.base*(1.4**(n-1))*1.2/100)*100,mins:Math.max(3,Math.round(m.mins*(1.22**(n-1)))),badges:Math.min(8,Math.max(m.badge,Math.ceil((n-1)/2))),...(n>=11?{league:5}:{}),requires:[levelId119(m.id,n-1)],art:m.id,machine:m.id,rank:n};}));
 function campusCraft166(t){return t?.repeat&&['craft','tmCraft'].includes(t.kind);}
 function effective119(t,s=state,tariffTier=campusLevel166('fabrication',s)){
  if(campusCraft166(t))return {...t,mins:campusDuration166('fabrication',Math.round(t.mins*minute),tariffTier)/minute};
  if(!t||t.kind!=='ballBatch')return t;
  const discount=Math.max(0,level119('ballBench',s)-1)/100;
  const faster=Math.max(0,level119('ballEval',s)-1)*.03;
  const qty=10+Math.max(0,level119('ballForge',s)-1);
  return {...t,cost:Math.round(t.cost*(1-discount)),mins:Math.max(1/60,Math.round(t.mins*(1-faster)*60)/60),qty,desc:'Produz '+qty+' '+ITEMS[t.item].name+' para a mochila. Repita quando desejar.'};
 }
 const types117=[
  {id:'dexScan119',kind:'dexTech',name:'Protótipo · scanner genético',desc:'Instala a lente experimental de Carvalho na Pokédex. Detecta o IV de Pokémon selvagens antes da captura e habilita as regras automáticas por IV.',cost:150,mins:1,badges:0,art:'scanner119'},
  ...upgrades119,
  {id:'ballBench',kind:'ballUpgrade',name:'Montar bancada inicial',desc:'Primeira bancada de trabalho. Abre o setor de tecnologia de captura.',cost:1200,mins:2,badges:0,art:'ballBench'},
  {id:'ballEval',kind:'ballUpgrade',name:'Tecnologia de avaliação',desc:'Instala a câmara de avaliação com uma Poké Bola de teste; permite medir a captura por espécie e PV.',cost:3200,mins:6,badges:1,requires:['ballBench'],art:'ballEval'},
  {id:'ballData',kind:'ballUpgrade',name:'Análise de desempenho',desc:'Instala a central de dados. A Poké Bola comum recebe +0,5% de chance relativa contra espécies não lendárias.',cost:8000,mins:12,badges:2,requires:['ballEval'],art:'ballData'},
  {id:'ballForge',kind:'ballUpgrade',name:'Fabricação automatizada',desc:'Instala braço de montagem e esteira. Desbloqueia produção repetível de Poké Bolas, Great Balls e, mais tarde, Ultra Balls.',cost:18000,mins:20,badges:3,requires:['ballData'],art:'ballForge'},
  {id:'ballCal',kind:'ballUpgrade',name:'Calibração avançada',desc:'Instala o reator de testes. Inicia calibração de +0,5% nas três bolas comuns, sem mudar as chances lendárias.',cost:45000,mins:60,badges:6,requires:['ballForge'],art:'ballCal'},
  {id:'makeBall',kind:'ballBatch',name:'Lote de Poké Bolas',desc:'Produz 10 Poké Bolas para a mochila. Repita quando desejar.',cost:1200,mins:6,badges:3,requires:['ballForge'],art:'ballForge',item:'ball',qty:10,repeat:true},
  {id:'makeGreat',kind:'ballBatch',name:'Lote de Great Balls',desc:'Produz 10 Great Balls para a mochila. Repita quando desejar.',cost:3000,mins:10,badges:4,requires:['ballForge'],art:'ballForge',item:'great',qty:10,repeat:true},
  {id:'makeUltra',kind:'ballBatch',name:'Lote de Ultra Balls',desc:'Produz 10 Ultra Balls para a mochila. Repita quando desejar.',cost:9000,mins:18,badges:6,requires:['ballCal'],art:'ballCal',item:'ultra',qty:10,repeat:true},
  {id:'bench',kind:'install',name:'Bancada de pesquisa',desc:'Abre a análise de materiais e a primeira receita de equipamento.',cost:1200,mins:2,badges:0,bench:false,art:'bench'},
  ...PROJECT_MAP104.get('lab').steps.map((s,i)=>({id:'tier'+(i+1),kind:'install',name:s.name,desc:projectBenefits104('lab',i+1),cost:s.cost,mins:[10,25,60][i],badges:s.badges,tier:i+1,art:['scope','resonance','genetics'][i]})),
  {id:'materials',kind:'research',name:'Compostos do Vale',desc:'Analise amostras da região. Produz 2 ligas e 1 resina para a oficina.',cost:800,mins:4,badges:0,bench:true,art:'bench',reward:{alloy:2,resin:1}},
  {id:'circuits',kind:'research',name:'Circuitos de ressonância',desc:'Caracterize cristais condutores. Produz 2 núcleos e 2 ligas para fabricação.',cost:3500,mins:15,badges:3,level:1,requires:['materials'],art:'scope',reward:{alloy:2,core:2}},
  {id:'guard',kind:'craft',name:'Amuleto de proteção',desc:'Fabrica uma unidade do equipamento já utilizável na equipe (−8% de dano recebido).',cost:1300,mins:6,badges:1,bench:true,requires:['materials'],uses:{alloy:1,resin:1},item:'guardCharm',repeat:true,qty:1,art:'bench'},
  {id:'power',kind:'craft',name:'Amuleto de força',desc:'Fabrica uma unidade do amuleto de força (+8% de dano físico).',cost:3800,mins:10,badges:3,level:1,requires:['circuits'],uses:{alloy:1,core:1},item:'powerCharm',repeat:true,qty:1,art:'scope'},
  {id:'speed',kind:'craft',name:'Amuleto de agilidade',desc:'Fabrica uma unidade do amuleto de agilidade (+10% de velocidade).',cost:3800,mins:10,badges:3,level:1,requires:['circuits'],uses:{alloy:1,core:1},item:'speedCharm',repeat:true,qty:1,art:'scope'},
  {id:'gearResearch156',kind:'research',name:'Engenharia de acessórios',desc:'Desenvolve projetos de seis equipamentos táticos permanentes. Abre a fabricação de acessórios de batalha.',cost:30000,mins:30,badges:3,level:1,requires:['circuits'],art:'scope'},
  {id:'affinityResearch156',kind:'research',name:'Ressonância elemental',desc:'Estabiliza cristais para as 18 afinidades do Vale. Abre a linha de talismãs elementais.',cost:50000,mins:45,badges:4,level:2,requires:['gearResearch156'],art:'resonance'},
  ...(typeof recipesGear156==='function'?recipesGear156():[]),
  {id:'tmBasic158',kind:'research',name:'Engenharia de TMs · Básica',desc:'Desenvolve gravação de golpes de entrada e cobertura simples.',cost:6500,mins:15,badges:1,bench:true,requires:['materials'],art:'bench'},
  {id:'tmTactical158',kind:'research',name:'Engenharia de TMs · Tática',desc:'Estabiliza golpes elementais e de cobertura para treinadores experientes.',cost:28000,mins:40,badges:3,level:1,requires:['tmBasic158','circuits'],art:'scope'},
  {id:'tmMaster158',kind:'research',name:'Engenharia de TMs · Avançada',desc:'Pesquisa matrizes de alta energia para técnicas avançadas; a Liga ainda é necessária para Hiper-raio.',cost:70000,mins:90,badges:6,level:2,requires:['tmTactical158'],art:'resonance'},
  ...tmLabRecipes158(),
  {id:'blueA',kind:'blueprint',name:'Fragmento I · Contenção',desc:'Analise amostras de campo e investigue cápsulas de alta estabilidade. A descoberta revela a primeira parte do projeto.',cost:9000,mins:25,badges:3,level:1,requires:['circuits'],patrolProof:{materials:3},art:'scope'},
  {id:'blueB',kind:'blueprint',name:'Fragmento II · Energia',desc:'Recupere os relatórios da Usina dos Ecos e investigue o estabilizador energético.',cost:20000,mins:45,badges:4,level:2,requires:['blueA'],survey:['usina'],art:'resonance'},
  {id:'blueC',kind:'blueprint',name:'Fragmento III · Sincronia',desc:'Cruze os relatórios da Caverna Âmbar e do Arquipélago das Brumas após concluir a Liga.',cost:50000,mins:90,badges:8,league:5,level:3,requires:['blueB'],survey:['caverna','arquipelago'],art:'genetics'},
  {id:'blueD',kind:'blueprint',name:'Fragmento IV · Circuito de precisão',desc:'Estude minérios trazidos de Minas da Serra para recuperar o circuito original de precisão.',cost:30000,mins:45,badges:8,league:5,level:3,requires:['blueC'],patrolProof:{mine:10},uses:{alloy:4,core:2},art:'scope'},
  {id:'blueE',kind:'blueprint',name:'Fragmento V · Núcleo de captura',desc:'Estabilize núcleos cristalinos de patrulhas na Gruta dos Cristais. O módulo só será revelado ao concluir a análise.',cost:45000,mins:60,badges:8,league:5,level:3,requires:['blueD'],patrolProof:{crystal:15},uses:{core:5,resin:2},art:'resonance'},
  {id:'blueF',kind:'blueprint',name:'Fragmento VI · Interface energética',desc:'Compare os registros arqueológicos da Cúpula e do Âmbar para reconstruir a interface energética.',cost:65000,mins:75,badges:8,league:5,level:3,requires:['blueE'],patrolProof:{dome:5,amber:5},uses:{alloy:3,core:3},art:'resonance'},
  {id:'blueG',kind:'blueprint',name:'Fragmento VII · Selagem absoluta',desc:'Compare o levantamento do Safari da Aurora com os dados das demais expedições para desenvolver a selagem absoluta.',cost:85000,mins:90,badges:8,league:5,level:3,requires:['blueF'],survey:['safari'],uses:{alloy:3,resin:4,core:2},art:'genetics'},
  {id:'blueH',kind:'blueprint',name:'Fragmento VIII · Validação final',desc:'Valide a tecnologia com uma grande variedade de espécies registradas antes de recuperar a peça final.',cost:110000,mins:120,badges:8,league:5,level:3,requires:['blueG'],dexProof:100,uses:{alloy:4,resin:4,core:4},art:'genetics'},
  {id:'master',kind:'prototype',name:'Projeto Master Ball',desc:'Projeto completo com oito fragmentos, centro genético e fabricação única de uma Master Ball.',cost:150000,mins:120,badges:8,league:5,level:3,requires:['blueA','blueB','blueC','blueD','blueE','blueF','blueG','blueH'],item:'master',uses:{alloy:3,resin:3,core:4},art:'genetics'}
 ];
 const blueprintIds=types117.filter(t=>t.kind==='blueprint').map(t=>t.id);
 const blueprintArt=id=>'assets/ui/lab117/'+id+(['blueA','blueB','blueC'].includes(id)?'.webp':'.svg');
 const catalog=new Map(types117.map(x=>[x.id,Object.freeze(x)]));
 const materials={alloy:'Liga metálica',resin:'Resina do Vale',core:'Núcleo cristalino'};
 function int(x,max=1e6){return Number.isFinite(x)?Math.max(0,Math.min(max,Math.floor(x))):0;}
 function normalizeLab(s){
  const raw=s.lab117||{},bench=raw.bench===true||projectLevel104('lab',s)>0;
  let done=[...new Set((Array.isArray(raw.done)?raw.done:[]).filter(id=>catalog.has(id)&&catalog.get(id).kind!=='install'&&(!catalog.get(id).repeat||catalog.get(id).kind==='craft')))];
  // Preserve unlocked knowledge and prior capture strength for old saves.
  if(raw.schema!==2){
   if((s.team||[]).length&&!done.includes('dexScan119'))done.push('dexScan119');
   if(raw.schema===1&&done.includes('ballData'))for(let n=2;n<=6;n++)done.push(levelId119('ballData',n));
   if(raw.schema===1&&done.includes('ballCal'))for(let n=2;n<=12;n++)done.push(levelId119('ballCal',n));
  }
  done=[...new Set(done)];
  // Enforce contiguous upgrades; never retain a detached imported rank.
  for(const m of machine119){let gap=false;for(let n=1;n<=m.max;n++){const id=levelId119(m.id,n);if(gap)done=done.filter(x=>x!==id);else if(!done.includes(id))gap=true;}}
  const stock=Object.fromEntries(Object.keys(materials).map(k=>[k,int(raw.stock?.[k],9999)]));
  const r=raw.job,t=effective119(catalog.get(r?.id),{...s,lab117:{...raw,done}},r?.campus166Tier??0),claimed=t&&((t.id==='bench'&&bench)||(t.tier&&projectLevel104('lab',s)>=t.tier)||(!t.repeat&&done.includes(t.id)));
  const promised=t?.id==='ballData'?6:t?.id==='ballCal'?12:0, legacyRank=promised&&(raw.schema===1||r?.legacyRank===promised)?promised:0;
  const job=!claimed&&t&&campusSnapshotTier166('fabrication',r?.campus166Tier??0,s)&&(!r?.campus166Tier||campusCraft166(t))&&r.cost===t.cost&&Number.isSafeInteger(r.start)&&Number.isSafeInteger(r.end)&&r.start>=0&&r.end-r.start===Math.round(t.mins*minute)?{id:t.id,cost:t.cost,start:r.start,end:r.end,...(r.campus166Tier?{campus166Tier:r.campus166Tier}:{}),...(legacyRank?{legacyRank}:{})}:null;
  s.lab117={schema:2,bench,done,stock,job};
  return s;
 }
 const oldNormalize=normalize,oldBlank=blank;
 normalize=function(s){return normalizeLab(oldNormalize(s))};blank=function(){return normalizeLab(oldBlank())};normalizeLab(state);
 const lab=()=>state.lab117||normalizeLab(state).lab117;
 const completed=(t,s=state)=>t.repeat?false:t.id==='bench'?s.lab117?.bench||projectLevel104('lab',s)>0:t.tier?projectLevel104('lab',s)>=t.tier:s.lab117?.done?.includes(t.id);
 const surveyed=(id,s=state)=>s.expedition106?.records?.[id]?.surveyClaimed===true;
 const art=t=>'assets/ui/'+(t.art==='scanner119'?'lab119':t.art.startsWith('ball')?'lab118':'lab117')+'/'+t.art+'.webp';
 const taskArt=t=>t.tmId?'assets/ui/skills159/'+t.tmId+'.webp':t.item?'assets/ui/icons65/'+t.item+'.webp':t.kind==='blueprint'?blueprintArt(t.id):art(t);
 function requirements(t,s=state){
  if(!t)return ['Projeto desconhecido'];
  const l=s.lab117||{bench:false,done:[],stock:{}},notes=[];
  if(t.bench&&!l.bench&&!projectLevel104('lab',s))notes.push('Construa a bancada');
  if(t.tier&&projectLevel104('lab',s)!==t.tier-1)notes.push('Conclua a instalação anterior');
  if(t.tmId&&(s.moves79?.tm?.[t.tmId]||0)>=999)notes.push('Estoque de TMs cheio');
  if(t.item&&t.qty&&((Number(s.items[t.item])||0)+t.qty>Number.MAX_SAFE_INTEGER))notes.push('Estoque máximo');
  if(t.level&&projectLevel104('lab',s)<t.level)notes.push('Laboratório nível '+t.level);
  if((s.campaign?.badges||0)<t.badges)notes.push(t.badges+' insígnia(s)');
  if(t.league&&(s.campaign?.league||0)<t.league)notes.push('Conclua a Liga Pokémon');
  for(const id of t.requires||[])if(!l.done.includes(id))notes.push(catalog.get(id).name);
  for(const id of t.survey||[])if(!surveyed(id,s))notes.push('Resgate levantamento: '+(expArea106(id)?.name||id));
  for(const [key,n] of Object.entries(t.patrolProof||{})){const count=Math.max(0,Number(s.patrol129?.mastery?.[key])||0);if(count<n)notes.push((patrolTrail129(key)?.name||key)+': '+count+'/'+n+' patrulhas concluídas');}
  if(t.dexProof&&new Set(s.caught||[]).size<t.dexProof)notes.push('Pokédex: '+new Set(s.caught||[]).size+'/'+t.dexProof+' espécies registradas');
  for(const [key,qty] of Object.entries(t.uses||{}))if((l.stock[key]||0)<qty)notes.push(qty+' × '+materials[key]);
  if(s.money<t.cost)notes.push('Saldo insuficiente');
  return notes;
 }
 function quote(id){const t=effective119(catalog.get(id)),l=lab();if(!t)return null;const reasons=requirements(t);return {t,reasons,completed:!!completed(t),active:l.job?.id===id,available:!completed(t)&&!l.job&&!reasons.length&&!SAVE99.blocked};}
 let pending=null;
 function duration(ms){const sec=Math.max(0,Math.ceil(ms/1000)),h=Math.floor(sec/3600),m=Math.floor(sec%3600/60),s=sec%60;return (h?h+'h ':'')+(m?m+'min ':'')+(s||!h&&!m?s+'s':'');}
 function preview(id){
  const q=quote(id);if(!q?.available){notify('Confira os requisitos, a fila e o saldo do laboratório.');return false;}
  const t=q.t;
  pending={owner:state,id,cost:t.cost};
  const reserved=Math.max(0,careReserve93()),research=t.kind==='blueprint';
  showModal('<section class="lab-confirm117"><img src="'+(t.kind==='craft'||t.kind==='tmCraft'||research?taskArt(t):art(t))+'" alt=""><div><span class="eyebrow">LABORATÓRIO · '+esc(t.kind==='install'||t.kind==='ballUpgrade'?'INSTALAÇÃO':research?'INVESTIGAÇÃO DE BLUEPRINT':'PROJETO')+'</span><h2>'+esc(research?t.name.replace('Fragmento','Pesquisa'):t.name)+'</h2><p>'+esc(t.desc)+'</p>'+(research?'<p class="master-discover-text161"><b>Descoberta ao concluir:</b> '+esc(t.name)+'. O aporte financia a investigação, não compra um fragmento.</p>':'')+'</div><div class="lab-confirm-cost117"><article><small>'+(research?'Custeio da pesquisa':'Custo único')+'</small><b>₽ '+fmt(t.cost)+'</b></article><article><small>Duração real</small><b>'+duration(t.mins*minute)+'</b></article><article><small>Saldo depois</small><b>₽ '+fmt(state.money-t.cost)+'</b></article></div>'+((research||t.kind==='prototype')&&Object.keys(t.uses||{}).length?'<p>Materiais utilizados: '+Object.entries(t.uses).map(([key,n])=>n+' × '+esc(materials[key])).join(' · ')+'</p>':'')+(state.money-t.cost<reserved?'<p class="lab-warning117">Atenção: este investimento deixará seu saldo abaixo da reserva automática (₽ '+fmt(reserved)+').</p>':'')+'<p>O projeto avança mesmo com a página fechada. Ao terminar, resgate a instalação ou o resultado. A campanha não para. Cada trabalho tem um único resgate. Lotes de fabricação podem ser iniciados novamente.</p><div class="controls"><button data-act="labCancel117">Cancelar</button><button class="primary" data-act="labStart117" data-id="'+id+'">'+(research?'Financiar pesquisa':'Confirmar')+' · ₽ '+fmt(t.cost)+'</button></div></section>');
  return true;
 }
 function transaction(category,mutate,verify){
  if(busy||SAVE99.blocked||!valid(state)){notify('Aguarde o fim da ação atual. Seu progresso permanece protegido.');return false;}
  observeLedger103();const old=readRaw99(KEY),before={money:state.money,lab:copy(lab()),projects:copy(state.projects104),items:copy(state.items),ledger:copy(state.ledger103),style:state.style96?copy(state.style96):null,moves:copy(ensureMoveStateQuick79(state))};
  try{
   mutate();const expectedMoney=state.money;
   ledgerWith103(category,()=>save());
   const after=parseSave99(readRaw99(KEY));
   if(!after||after.money!==expectedMoney||!verify(after))throw Error('Falha de confirmação');
   return true;
  }catch(_){
   state.money=before.money;state.lab117=before.lab;state.projects104=before.projects;state.items=before.items;state.ledger103=before.ledger;state.style96=before.style;state.moves79=before.moves;
   if(old&&parseSave99(old)&&readRaw99(KEY)!==old)preserve99(KEY,old);
   notify('Não foi possível salvar. O investimento e o resultado foram preservados.');return false;
  }
 }
 function start(id){
  const q=quote(id),p=pending;
  if(!q?.available||!p||p.owner!==state||p.id!==id||p.cost!==q.t.cost){pending=null;notify('O projeto mudou. Abra novamente para confirmar.');return false;}
  if(busy){notify('Aguarde o fim da ação atual e tente confirmar novamente.');return false;}
  const t=q.t,now=Date.now(),end=now+Math.round(t.mins*minute);
  if(!transaction('Projetos do Vale',()=>{
    const l=lab();state.money-=t.cost;
    for(const [key,qty] of Object.entries(t.uses||{}))l.stock[key]-=qty;
    const tier=campusCraft166(t)?campusLevel166('fabrication'):0;l.job={id:t.id,cost:t.cost,start:now,end,...(tier?{campus166Tier:tier}:{})};
  },s=>s.lab117?.job?.id===id&&s.lab117.job.end===end))return false;
  pending=null;closeModal();notify('Iniciado: '+t.name+'. A campanha continua.');render();return true;
 }
 function masterDiscovery161(t,replay=false){
  if(!t||!completed(t)||!['blueprint','prototype'].includes(t.kind))return false;
  const isFragment=t.kind==='blueprint',count=blueprintIds.filter(id=>lab().done.includes(id)).length;
  const index=blueprintIds.indexOf(t.id)+1;
  showModal('<section class="master-reveal161" role="dialog" aria-label="'+(isFragment?'Fragmento do Projeto Master Ball recuperado':'Master Ball fabricada')+'"><div class="master-radiance161" aria-hidden="true"></div><div class="master-reveal-kicker161">PROJETO MASTER BALL · '+(replay?'DIÁRIO DE DESCOBERTA':'DESCOBERTA EXTRAORDINÁRIA')+'</div><div class="master-reveal-emblem161"><img src="'+taskArt(t)+'" alt="'+esc(t.name)+'"></div><h2>'+(isFragment?'Fragmento recuperado!':'Master Ball fabricada!')+'</h2><h3>'+esc(t.name)+'</h3><div class="master-steps161" aria-label="'+count+' de oito fragmentos">'+blueprintIds.map((id,i)=>'<span class="'+(lab().done.includes(id)?'found161':'')+(i+1===index?' current161':'')+'">'+(i+1)+'</span>').join('')+'</div><div class="master-pertile161"><img src="assets/ui/npc135/pertile.webp" alt="Pertile"><div><b>Pertile</b><p>'+(isFragment?(count===8?'Incrível! As oito partes estão reunidas. Podemos preparar a fabricação final.':'Conseguimos! Mais uma peça recuperada graças aos dados das suas investigações. O projeto agora tem '+count+' de oito fragmentos.'):'Sua pesquisa de tantas etapas finalmente deu frutos. A cápsula está pronta; esta é a única unidade deste projeto.')+'</p></div></div><button class="primary" data-act="labCloseDiscovery161">Continuar jornada</button></section>');
  return true;
 }
 function claim(){
  const l=lab(),job=l.job,t=effective119(catalog.get(job?.id),state,job?.campus166Tier??0);
  if(!job||!t||Date.now()<job.end||completed(t))return false;
  if(t.item&&((Number(state.items[t.item])||0)+(t.qty||1)>Number.MAX_SAFE_INTEGER)){notify('Estoque cheio. Libere espaço antes de receber o resultado.');return false;}
  if(t.tmId&&(state.moves79?.tm?.[t.tmId]||0)>=999){notify('Estoque de TMs cheio.');return false;}
  const oldCount=t.item?(Number(state.items[t.item])||0):null,oldTM=t.tmId?(state.moves79?.tm?.[t.tmId]||0):null;
  const doneAt=Date.now();
  if(!transaction('Projetos do Vale',()=>{
   if(t.kind==='install'){l.bench=true;if(t.tier){state.projects104.levels.lab=t.tier;state.projects104.receipts.push({id:'lab',tier:t.tier,cost:t.cost,at:doneAt});styleInventory96(state);}}
   else{
    if((!t.repeat||t.kind==='craft')&&!l.done.includes(t.id))l.done.push(t.id);
    if(job.legacyRank&&['ballData','ballCal'].includes(t.id))for(let rank=2;rank<=job.legacyRank;rank++)l.done.push(levelId119(t.id,rank));
    for(const [k,n] of Object.entries(t.reward||{}))l.stock[k]+=n;
    if(t.item)state.items[t.item]=(Number(state.items[t.item])||0)+(t.qty||1);
    if(t.tmId)ensureMoveStateQuick79(state).tm[t.tmId]=oldTM+1;
   }
   l.job=null;
  },s=>!s.lab117?.job&&(t.repeat||completed(t,s))&&(!t.item||s.items[t.item]===oldCount+(t.qty||1))&&(!t.tmId||s.moves79?.tm?.[t.tmId]===oldTM+1)))return false;
  notify((t.kind==='install'||t.kind==='ballUpgrade')?'Instalado: '+t.name+'!':t.item==='master'?'Projeto concluído: Master Ball fabricada!':t.kind==='blueprint'?'Fragmento do Projeto Master Ball recuperado!':t.kind==='craft'?'Equipamento fabricado: '+t.name+'!':t.kind==='tmCraft'?'TM fabricada: '+MOVE_DB_12[t.tmId].name+'!':'Pesquisa concluída: '+t.name+'!');render();if(t.kind==='blueprint'||t.kind==='prototype')masterDiscovery161(t);return true;
 }
 // Existing lab upgrade purchase entry points feed the same timed queue. Other campus branches are untouched.
 const previousPreview=projectPreview104,previousBuy=projectBuy104;
 projectPreview104=function(id){return id==='lab'?preview('tier'+(projectLevel104('lab')+1)):previousPreview(id)};
 projectBuy104=function(id,tier){return id==='lab'?start('tier'+tier):previousBuy(id,tier)};
 const previousLink=projectLink104;
 projectLink104=function(id){const h=previousLink(id);return id==='lab'?h.replace('data-tab="projects">Ver projetos','data-tab="lab">Abrir laboratório'):h};
 const previousCard=projectCard104;
 projectCard104=function(p){const h=previousCard(p);if(p.id!=='lab')return h;let next=h.replace('data-tab="training">Abrir atividade','data-tab="lab">Abrir laboratório').replace(/Investir · ₽/g,'Instalar · ₽');if(lab().job)next=next.replace(/<button class="primary project-invest104"[^>]*>[\s\S]*?<\/button>/,'<button class="primary project-invest104" data-tab="lab">Fila em andamento ›</button>');return next;};
 // An investment already paid in a previous version stays installed, including its discounts.
 function jobMarkup(){
  const j=lab().job;if(!j)return '<div class="lab-job117 empty"><span class="lab-led117"></span><div><b>Fila disponível</b><small>Escolha uma instalação ou pesquisa. Uma tarefa por vez.</small></div></div>';
  const t=catalog.get(j.id),ready=Date.now()>=j.end,pct=Math.max(0,Math.min(100,100*(Date.now()-j.start)/(j.end-j.start)));
  return '<div class="lab-job117 '+(ready?'ready117':'running117')+'"><img src="'+(t.kind==='blueprint'||t.kind==='prototype'?taskArt(t):art(t))+'" alt=""><div><span class="eyebrow">'+(ready?'PRONTO PARA RESGATAR':'EM ANDAMENTO')+'</span><b>'+esc(t.name)+'</b><div class="progress" aria-label="Progresso da tarefa"><i id="labBar117" style="width:'+pct+'%"></i></div><small id="labClock117">'+(ready?'Concluído':duration(j.end-Date.now())+' restantes')+'</small></div><button class="primary" data-act="labClaim117" '+(ready?'':'disabled')+'>'+((t.kind==='install'||t.kind==='ballUpgrade')?'Instalar':'Resgatar')+'</button></div>';
 }
 function taskCard(t){
  t=effective119(t);const q=quote(t.id),research=t.kind==='blueprint',status=q.completed?(research?'Descoberto':'Concluído'):q.active?'Em andamento':q.available?'Disponível':'Bloqueado';
  const proof=(research||t.kind==='prototype')?'<div class="master-proof161">'+Object.entries(t.patrolProof||{}).map(([key,n])=>'<span>'+esc(patrolTrail129(key)?.name||key)+' · '+Math.min(n,Number(state.patrol129?.mastery?.[key])||0)+'/'+n+' <button class="mini" data-act="patrolSupply139" data-id="'+key+'">Ir</button></span>').join('')+(t.survey||[]).map(key=>'<span>'+esc(expArea106(key)?.name||key)+' · '+(surveyed(key)?'Relatório obtido':'Relatório necessário')+' <button class="mini" data-tab="expeditions">Ver</button></span>').join('')+(t.dexProof?'<span>Pokédex · '+Math.min(t.dexProof,new Set(state.caught||[]).size)+'/'+t.dexProof+' espécies <button class="mini" data-tab="dex">Ver</button></span>':'')+Object.entries(t.uses||{}).map(([key,n])=>'<span><img src="assets/ui/lab117/'+key+'.webp" alt="">'+esc(materials[key])+' · '+(lab().stock[key]||0)+'/'+n+'</span>').join('')+'</div>':'';
 const req=q.reasons,recipe=(t.kind==='craft'||t.kind==='tmCraft')?'<div class="lab139-recipe"><small>RECEITA REPETÍVEL · 1 UNIDADE</small>'+Object.entries(t.uses||{}).map(([k,n])=>'<span class="'+(lab().stock[k]>=n?'ready':'missing')+'"><img src="assets/ui/lab117/'+k+'.webp" alt="">'+esc(materials[k])+' <b>'+lab().stock[k]+' / '+n+'</b></span>').join('')+'<small>'+ (t.tmId?'Estoque: '+(state.moves79?.tm?.[t.tmId]||0):ITEMS[t.item]?.craftOnly?'Exclusivo da oficina':'Loja: ₽ '+fmt(economyPrice103(t.item)))+' · Fabricação: ₽ '+fmt(t.cost)+'</small></div>':'',requirementsText=q.completed?((t.kind==='install'||t.kind==='ballUpgrade')?'Instalado · benefício ativo':'Resultado resgatado') : q.active?'Consulte o tempo restante na fila':req.length?req.join(' · '):lab().job?'A fila está ocupada':'Prazo com o laboratório em funcionamento';
  return '<article '+(t.item&&GEAR156[t.item]?'data-gear-item156="'+t.item+'" ':'')+'class="lab-task117 '+(q.completed?'done117':q.active?'active117':'')+(t.item&&t.item===labFocusGear156?' gear-focus156':'')+'"><img class="lab-task-art117" src="'+taskArt(t)+'" alt=""><div class="lab-task-copy117"><span class="eyebrow">'+status.toUpperCase()+'</span><h3>'+esc(research?t.name.replace('Fragmento','Pesquisa'):t.name)+'</h3><p>'+esc(t.desc)+'</p>'+(research?'<span class="master-discover-text161">Descoberta: '+esc(t.name)+'</span>':'')+recipe+(q.completed?'':proof)+'<small>'+esc(requirementsText)+'</small><div class="lab-task-foot117"><b>'+(research?'Pesquisa: ':'')+'₽ '+fmt(t.cost)+'</b><span>'+duration(t.mins*minute)+'</span></div>'+(q.completed&&(research||t.kind==='prototype')?'<button class="mini" data-act="labViewFragment161" data-id="'+t.id+'">Rever descoberta</button>':'<button class="mini '+(q.available?'primary':'')+'" data-act="labPreview117" data-id="'+t.id+'" '+(!q.available?'disabled':'')+'>'+(q.completed?'Concluído':q.active?'Em andamento':q.available?(t.kind==='ballBatch'?'Fabricar lote':t.kind==='craft'?'Fabricar equipamento':t.kind==='tmCraft'?'Fabricar TM':research?'Iniciar pesquisa':t.kind==='prototype'?'Fabricar Master Ball':'Iniciar projeto'):'Indisponível')+'</button>')+'</div></article>';
 }
 function room(){
  const l=lab(),tier=projectLevel104('lab'),installed=[l.bench,tier>=1,tier>=2,tier>=3],slots=['bench','scope','resonance','genetics'],names=['Bancada','Precisão','Ressonância','Genética'];
  return '<div class="lab-room117" aria-label="Laboratório, '+installed.filter(Boolean).length+' de quatro estações instaladas"><div class="lab-room-top117"><div><span class="eyebrow">CAMPUS DA GUILDA · ALA DE PESQUISAS</span><h2>Construa seu laboratório</h2></div><span class="lab-tier117">'+installed.filter(Boolean).length+'/4 estações</span></div>'+slots.map((a,i)=>'<button type="button" class="lab-station117 slot'+i+' '+(installed[i]?'installed117':'empty117')+(catalog.get(l.job?.id)?.art===a?' busy117':'')+'" data-act="labStation117" data-id="'+a+'" data-station117="'+a+'" aria-label="'+names[i]+(installed[i]?' instalada':' por instalar')+'">'+(installed[i]?'<img src="assets/ui/lab117/'+a+'.webp" alt="'+names[i]+' instalada">':'<span class="lab-slot-outline117"></span><span class="lab-slot-lock117">'+icon65('lock',20)+'</span>')+'<b>'+names[i]+'</b></button>').join('')+'</div>';
 }
 let section='ball',machineFocus119=null,tmFocus158='basic';
 function pertileGuide135(){
  const instructions={
   ball:'Vamos desenvolver tecnologias de captura! Instale as máquinas, aprimore seus níveis e fabrique lotes de Pokébolas.',
   dextech:'O Professor Carvalho trouxe uma oportunidade: com meu scanner, sua Pokédex pode identificar o potencial genético de Pokémon selvagens antes da captura.',
   build:'Comece com uma bancada e invista nas estações de pesquisa. Cada instalação abre novas possibilidades.',
   tm:'Vamos gravar técnicas em discos! Aprimore as três linhas de pesquisa e fabrique TMs com os materiais de Bruno.',
   research:'Escolha uma pesquisa e acompanhe seu desenvolvimento em tempo real. Novas descobertas aprimoram o laboratório.',
   equipment:'Materiais coletados em sua jornada podem se transformar em equipamentos e suprimentos. Consulte os ingredientes de cada receita.',
   blueprints:'Nenhuma peça está à venda. Traga dados das patrulhas e expedições, financie pesquisas e recuperaremos oito fragmentos, um por um. A fabricação final será nossa maior conquista.',
   sim:'Bruno encontrou vestígios de vida antiga. Traga os fósseis das patrulhas e vamos desenvolver a tecnologia para restaurá-los.'
  };
  return '<section class="npc135-guide npc135-pertile" aria-label="Orientações de Pertile"><img class="npc135-portrait" src="assets/ui/npc135/pertile.webp" alt="Pertile, cientista inventor" decoding="async"><div class="npc135-copy"><span class="npc135-kicker">LABORATÓRIO DOS LAÇOS · CIÊNCIA E INVENÇÃO</span><h2>Pertile · Cientista inventor</h2><div class="npc135-speech"><b>Pertile</b><p>“Olá, '+esc(state.profile?.name||'treinador')+'! '+esc(instructions[section]||instructions.build)+'”</p><small>Para cada mistério existe uma descoberta esperando por nós.</small></div></div></section>';
 }

 function supply139(){
  if(typeof patrolState129!=='function'||!['research','equipment','sim','tm'].includes(section))return '';
  const d=patrolState129(),stock=lab().stock,gen=section==='sim',keys=gen?['dome','amber']:['materials','forest','mine','crystal'];
  return '<section class="lab139-supply" aria-label="Rede de coleta de Bruno"><div class="lab139-supply-intro"><img src="assets/ui/npc135/bruno.webp" alt="Bruno"><div><span class="eyebrow">CONEXÃO · BRUNO E PERTILE</span><h3>'+(gen?'Da escavação à restauração':'Abastecimento da oficina')+'</h3><p>'+(gen?'Envie Pokémon do PC para buscar fósseis. Receba o achado e desenvolva a genética para restaurá-lo.':'Materiais das patrulhas chegam ao estoque do laboratório somente depois de receber a missão. A campanha continua em paralelo.')+'</p></div></div><div class="lab139-supply-list">'+keys.map(key=>{
   const t=patrolTrail129(key),locked=(state.campaign?.badges||0)<t.badge,active=d.jobs.filter(j=>j.trail===key),ready=active.filter(j=>j.end<=Date.now()).length;
   return '<article><div><b>'+esc(t.name)+'</b><small>'+(gen?(key==='dome'?'Fóssil Domo: ':'Âmbar Antigo: ')+d.stock[key]+' em estoque':key==='materials'?'Liga '+stock.alloy+' · Resina '+stock.resin+' · Núcleo '+stock.core:key==='forest'?'Resina '+stock.resin:key==='mine'?'Liga '+stock.alloy:'Núcleo '+stock.core)+'</small><small>'+(ready?ready+' pronto(s) para receber':active.length?active.length+' em campo':locked?'Requer '+t.badge+' insígnia(s)':'₽ '+fmt(t.cost)+' · '+patrolDuration129(t.ms))+'</small></div><button type="button" data-act="patrolSupply139" data-id="'+key+'">'+(ready?'Receber em Patrulhas':active.length?'Acompanhar patrulha':'Ver destino')+'</button></article>';
  }).join('')+'</div></section>';
 }
 // Interface compacta: estados visuais locais, nunca serializados no save.
 const labOpen154=new Set();
 function labDisclosure154(id,label,content){
  const open=labOpen154.has(id);
  return '<section class="lab-disclose154"><button type="button" class="lab-disclosure154" data-act="labToggle154" data-id="'+id+'" aria-expanded="'+open+'" aria-controls="labPanel154-'+id+'"><span>'+esc(label)+'</span><span aria-hidden="true">'+(open?'−':'+')+'</span></button><div id="labPanel154-'+id+'" class="ui-content154" '+(open?'':'hidden')+'>'+content+'</div></section>';
 }
 function geneticsStatus154(){
  const j=window.PokemonLacosFossil129?.job();
  if(!j||section==='sim')return '';
  return '<div class="ui-smallcall154"><span>'+icon65('training',22)+' <b>Genética:</b> '+(j.end<=Date.now()?'pronta para resgatar':'trabalho em andamento')+'</span><button class="mini" data-act="labSection117" data-id="sim">Ver genética</button></div>';
 }
 function materialPanel154(){
  if(!['equipment','research','tm'].includes(section))return '';
  const notes={alloy:'Estrutura de amuletos, couraças, lentes e talismãs.',resin:'Revestimento e ligação de peças, usado para proteção e talismãs.',core:'Fonte de energia de acessórios táticos e talismãs elementais.'};
  return labDisclosure154('materials','Materiais da oficina · para que servem?', '<div class="lab-resource117 material-grid154">'+Object.entries(materials).map(([k,n])=>'<article><img src="assets/ui/lab117/'+k+'.webp" alt=""><div><small>'+esc(n)+'</small><b>'+lab().stock[k]+'</b><p>'+esc(notes[k])+'</p></div></article>').join('')+'</div><p class="muted small">Obtenha materiais nas pesquisas de Pertile ou em patrulhas de coleta de Bruno. Só são consumidos ao iniciar uma receita.</p><button data-act="patrolSupply139" data-id="materials">Buscar materiais com Bruno</button>');
 }
 function supplyPanel154(){
  const contents=supply139(); return contents?labDisclosure154('supply-'+section,section==='sim'?'Onde buscar fósseis · Patrulhas':'Coleta de materiais · Patrulhas',contents):'';
 }
 function tmLabPanel158(){
  const tiers=[['basic','Básica','tmBasic158'],['tactical','Tática','tmTactical158'],['master','Avançada','tmMaster158']];
  const current=tiers.find(x=>x[0]===tmFocus158)||tiers[0],research=catalog.get(current[2]),recipes=types117.filter(t=>t.kind==='tmCraft'&&t.tmTier===current[0]);
  return '<section class="tm158-lab"><header><img src="assets/ui/icons65/tm158.webp" alt=""><div><h2>Central de máquinas técnicas</h2><p>Pesquise uma linha e fabrique discos de uso único. Os golpes só são ensinados a Pokémon compatíveis, no nível adequado.</p></div><button data-act="labSection117" data-id="research">Voltar às pesquisas</button></header><div class="power-tabs79">'+tiers.map(([id,label,key])=>'<button data-act="tmTier158" data-id="'+id+'" class="'+(id===current[0]?'selected':'')+'">'+label+(completed(catalog.get(key))?' ✓':' 🔒')+'</button>').join('')+'</div><h3>Pesquisa da linha '+current[1]+'</h3>'+taskCard(research)+'<h3>Receitas disponíveis nesta linha</h3><div class="lab-grid117">'+recipes.map(taskCard).join('')+'</div><button data-tab="powers">Voltar a Poderes e TMs</button></section>';
 }
 function page(){
  const l=lab(),count=blueprintIds.filter(id=>l.done.includes(id)).length;
  const list=types117.filter(t=>section==='build'?t.kind==='install':section==='research'?t.kind==='research'&&!t.id.startsWith('tm'):section==='equipment'?t.kind==='craft'&&gearAllowed156(t.item,labGear156):t.kind==='blueprint'||t.kind==='prototype');
  const stage=section==='build'?'Instalações':section==='research'?'Linha de pesquisa':section==='equipment'?'Receitas de fabricação':'Projeto extraordinário';
  return title('Laboratório dos Laços','Escolha uma área e acompanhe suas pesquisas.','CIÊNCIA DO VALE')+'<section class="lab117 lab-compact154">'+sectorNav118()+jobMarkup()+geneticsStatus154()+pertileGuide135()+materialPanel154()+(section==='build'?room():'')+supplyPanel154()+(section==='ball'?ballPanel118():section==='dextech'?scannerPanel119():section==='tm'?tmLabPanel158():section==='sim'?(typeof window.fossilPanel129==='function'?window.fossilPanel129():'')+labDisclosure154('projection','Simulador de atributos · Projeção individual',simulator()): (section==='blueprints'?'<section class="lab-blueprint117"><div>'+icon65('master',55)+'</div><div><span class="eyebrow">PROTÓTIPO ÚNICO · '+count+'/8 FRAGMENTOS</span><h2>Projeto Master Ball</h2><p>Nenhum fragmento está à venda. Conhecimento de campo, levantamentos, materiais raros e pesquisas em tempo real revelam os oito módulos. A fabricação final só ocorre depois da Liga.</p><div class="lab-fragments117">'+blueprintIds.map((id,i)=>'<span class="'+(l.done.includes(id)?'on117':'')+'"><img src="'+blueprintArt(id)+'" alt="Fragmento '+(i+1)+(l.done.includes(id)?' adquirido':' bloqueado')+'"></span>').join('')+'</div>'+(l.done.includes('master')&&count<8?'<p>Protótipo fabricado na versão anterior. Sua Master Ball e o projeto concluído foram preservados.</p>':'')+'</div></section>':'')+(section==='research'?'<section class="tm158-lab-link"><img src="assets/ui/icons65/tm158.webp" alt=""><div><b>Central de TMs</b><small>Pesquisa e fabricação de máquinas técnicas.</small></div><button data-act="labSection117" data-id="tm">Abrir central</button></section>':'')+'<h2 class="lab-section-title117">'+stage+'</h2>'+(section==='equipment'?'<div class="gear-lab-nav156">'+gearPicker156('labGear156',labGear156)+'<button class="mini" data-act="labSection117" data-id="research">Pesquisas de equipamentos</button></div>':'')+'<div class="lab-grid117">'+list.map(taskCard).join('')+'</div>')+'<p class="lab-note117">Pesquisas em tempo real. A jornada continua enquanto você desenvolve o laboratório.</p></section>';
 }
 // Captação real: modulo o mesmo cálculo utilizado na arena, no lançamento e no radar.
 const originalChance118=captureChance24;
 function captureGain118(e,item,s=state){if(!e||!DB[e.n]||LEGENDARY_IDS_13.has(e.n)||!['ball','great','ultra'].includes(item))return 1;const c=level119('ballCal',s),d=level119('ballData',s);return 1+Math.max(c,item==='ball'?d:0)*.005;}
 captureChance24=function(e,item){const c=originalChance118(e,item),gain=captureGain118(e,item);return gain===1||c<=0?c:Math.min(.95,c*gain);};
 if(window.PokemonLacosCollection24)window.PokemonLacosCollection24.chance=captureChance24;
 const ballUpgrades=types117.filter(x=>x.kind==='ballUpgrade');
 const ballBatches=types117.filter(x=>x.kind==='ballBatch');
 function ballRoom118(){
   const l=lab(),count=ballUpgrades.filter(t=>completed(t)).length;
   return '<div class="ball-room118" aria-label="Central de Pokébolas: '+count+' de 5 componentes instalados"><header><div><span class="eyebrow">SETOR 01 · ENGENHARIA DE CAPTURA</span><h2>Central de Pokébolas</h2><p>Da bancada humilde à tecnologia de ponta.</p></div><strong>'+count+'/5</strong></header>'+ballUpgrades.map((t,i)=>'<button type="button" class="ball-prop118 slot'+i+' '+(completed(t)?'placed118':'unplaced118')+(level119(t.id)>=8?' machine-elite119':'')+(catalog.get(l.job?.id)?.art===t.art?' working118':'')+'" data-act="ballSelect118" data-id="'+t.id+'" aria-label="'+esc(t.name)+(completed(t)?' instalado':' por instalar')+'">'+(completed(t)?'<img src="'+art(t)+'" alt="">'+(level119(t.id)>=4?'<img class="machine-addon119" src="assets/ui/lab119/'+t.id+'Addon.webp" alt="Acessório instalado">':'')+'<span class="machine-rank119">Nv. '+level119(t.id)+'</span><span class="machine-light119" aria-hidden="true">'+Array.from({length:machine119.find(m=>m.id===t.id).max},(_,i)=>'<i class="'+(i<level119(t.id)?'on':'')+'"></i>').join('')+'</span>':'<span class="ball-pad118"></span><span class="ball-plus118">+</span>')+'<b>'+['Bancada','Avaliação','Análise','Montagem','Calibração'][i]+'</b></button>').join('')+'</div>';
 }
 function machineCard119(m){
  const n=level119(m.id),t=catalog.get(levelId119(m.id,n+1)),q=t&&quote(t.id),expanded=machineFocus119===m.id;
  return '<article class="machine-card119 '+(expanded?'expanded119':'')+'"><header><img src="'+art(catalog.get(m.id))+'" alt=""><div><h3>'+esc(m.name)+'</h3><small>Nível '+n+' / '+m.max+'</small><div class="rank-dots119">'+Array.from({length:m.max},(_,i)=>'<i class="'+(i<n?'on':'')+'"></i>').join('')+'</div><b>'+esc(n?m.benefit(n):'Ainda não instalada')+'</b></div></header><div class="machine-actions119"><button data-act="machineExpand119" data-id="'+m.id+'">'+(expanded?'Recolher níveis':'Ver árvore de níveis')+'</button>'+(t?'<button class="primary" data-act="labPreview117" data-id="'+t.id+'" '+(!q.available?'disabled':'')+'>'+ (n?'Aprimorar Nv. '+(n+1):'Instalar')+'</button>':'<span class="pill">DOMÍNIO MÁXIMO</span>')+'</div>'+(t?'<div class="machine-next119"><b>Próximo: ₽ '+fmt(t.cost)+' · '+duration(t.mins*minute)+'</b><small>'+esc(q.reasons.join(' · ')||(lab().job?'Fila ocupada':'Disponível para pesquisa'))+'</small></div>':'')+(expanded?'<div class="machine-tree119">'+Array.from({length:m.max},(_,i)=>{const x=catalog.get(levelId119(m.id,i+1));return '<div class="'+(i<n?'on':'')+'"><span>Nv. '+(i+1)+'</span><div><b>'+esc(m.benefit(i+1))+'</b><small>'+esc(x.name)+' · ₽ '+fmt(x.cost)+' · '+duration(x.mins*minute)+'</small></div>'+(i<n?'✓':i===n?'<button data-act="labPreview117" data-id="'+x.id+'" '+(!q?.available?'disabled':'')+'>Pesquisar</button>':'🔒')+'</div>';}).join('')+'</div>':'')+'</article>';
 }
 function ballPanel118(){
  const l=lab(),levels=machine119.reduce((a,m)=>a+level119(m.id),0),max=machine119.reduce((a,m)=>a+m.max,0);
  const common=Math.max(level119('ballData'),level119('ballCal'))*.5,other=level119('ballCal')*.5;
  const sample=state.battle?.kind==='wild'&&!state.battle.journeyTrainer&&state.battle.enemy?.hp>0?state.battle.enemy:null;
  return '<div class="lab-ball-overview154">'+ballRoom118()+'<div class="lab-ball-summary154"><div class="ball-benefit118"><img src="assets/ui/icons65/ball.webp" alt=""><div><b>Poké Bola +'+common.toLocaleString('pt-BR')+'% · Great/Ultra +'+other.toLocaleString('pt-BR')+'% relativos</b><small>Master Ball, lendários, limites de PV e fugas mantêm as regras anteriores.</small></div><span>'+levels+'/'+max+' níveis tecnológicos</span></div>'+labDisclosure154('batch','Fabricar Pokébolas · '+ballBatches.length+' receitas','<p class="muted">Bancada reduz custo; avaliação reduz prazo; montagem aumenta unidades. Valores já incluem as melhorias.</p><div class="lab-grid117">'+ballBatches.map(taskCard).join('')+'</div>')+'</div></div>'+(l.done.includes('ballEval')?'<section class="ball-analyze118"><h3>Leitura operacional</h3>'+(sample?'<b>'+esc(DB[sample.n].name)+'</b><div>'+['ball','great','ultra'].map(k=>'<span>'+icon65(k,30)+'<strong>'+capturePercent84(captureChance24(sample,k))+'</strong></span>').join('')+'</div>':'<p>O analisador será alimentado por um encontro selvagem em andamento.</p>')+'</section>':'')+'<h2 class="lab-section-title117">Engenharia de captura · '+max+' níveis</h2><div class="machine-grid119">'+machine119.map(machineCard119).join('')+'</div>';
 }
 function scannerPanel119(){
  const installed=scannerUnlocked119(),q=quote('dexScan119');
  return '<section class="scanner-card119"><div class="scanner-art119"><img src="assets/ui/lab119/scanner119.webp" alt="Pokédex com lente de análise genética"></div><div><span class="eyebrow">TECNOLOGIA DA POKÉDEX · MISSÃO DE CARVALHO</span><h2>O primeiro protótipo</h2><div class="scanner-dialog119"><img src="assets/story72/carvalho106.webp" alt="Professor Carvalho"><p><b>Professor Carvalho</b><br>“Os Pokémon do Vale são únicos, mesmo quando pertencem à mesma espécie. Pertile desenvolveu uma lente capaz de ler seu potencial genético antes da captura. Instale-a na sua Pokédex para identificar os IVs durante a jornada!”</p></div><p>'+ (installed?'Scanner instalado. IVs de selvagens e filtros por qualidade estão ativos.':'O protótipo é um investimento inicial de ₽ 150 e 1 minuto. Capturas de inéditos e Shinies continuam disponíveis enquanto pesquisa.')+'</p>'+(installed?'<span class="pill">✓ TECNOLOGIA ATIVA</span>':'<button class="primary" data-act="labPreview117" data-id="dexScan119" '+(!q.available?'disabled':'')+'>Pesquisar protótipo · ₽ 150</button>')+'</div></section>'+taskCard(q.t);
 }
 function sectorNav118(){
  const sect=[['ball','Pokébolas','ball'],['dextech','Pokédex','dex'],['build','Instalações','training'],['research','Pesquisas','dex'],['equipment','Oficina','powerCharm'],['sim','Genética','egg'],['blueprints','Master Ball','master']];
  return '<nav class="lab-nav154" aria-label="Áreas do laboratório">'+sect.map(([id,n,ic])=>'<button data-act="labSection117" data-id="'+id+'" aria-pressed="'+(section===id||section==='tm'&&id==='research')+'" class="'+(section===id||section==='tm'&&id==='research'?'selected':'')+'">'+icon65(ic,24)+'<span>'+n+'</span></button>').join('')+'</nav>';
 }
 const oldPage=labPage105;function simulator(){const h=oldPage(),i=h.indexOf('<section class="lab-work105"');return i>=0?'<div class="manual105 lab105">'+h.slice(i,h.lastIndexOf('</div>'))+'</div>':h;}labPage105=page;
 const oldAction=action;action=function(el){const a=el?.dataset?.act,id=el?.dataset?.id;
  if(a==='labToggle154'){if(labOpen154.has(id))labOpen154.delete(id);else labOpen154.add(id);render();return true;}
  if(a==='labStation117'){const i=['bench','scope','resonance','genetics'].indexOf(id);if(i<0)return false;const installed=i===0?lab().bench:projectLevel104('lab')>=i;if(installed){section=i<2?'research':i===3?'sim':'blueprints';render();return true;}section='build';render();const q=quote(i===0?'bench':'tier'+i);if(q?.available)return preview(q.t.id);notify('Confira os requisitos da instalação.');return false;}
  if(a==='machineExpand119'){machineFocus119=machineFocus119===id?null:id;render();return true;}
  if(a==='openScanner119'){section='dextech';navigate77('lab');return true;}
  if(a==='ballSelect118'){const t=catalog.get(id);if(t?.kind!=='ballUpgrade')return false;if(completed(t)){machineFocus119=id;section='ball';render();
 const next=catalog.get(levelId119(id,level119(id)+1)),recipes= id==='ballForge'?ballBatches:id==='ballCal'?ballBatches.filter(x=>x.id==='makeUltra'):[], b=state.battle, e=b?.kind==='wild'&&!b.journeyTrainer&&b.enemy?.hp>0?b.enemy:null;
 showModal('<section class="lab-confirm117"><img src="'+art(t)+'" alt=""><div><span class="eyebrow">INSTALAÇÃO ATIVA</span><h2>'+esc(t.name)+'</h2><p>'+esc(t.desc)+'</p></div>'+(id==='ballEval'&&e?'<p>Encontro atual: '+['ball','great','ultra'].map(k=>ITEMS[k].name+' '+capturePercent84(captureChance24(e,k))).join(' · ')+'</p>':'')+(recipes.length?'<div class="lab-grid117">'+recipes.map(taskCard).join('')+'</div>':'')+(next&&!completed(next)?'<div class="lab-grid117">'+taskCard(next)+'</div>':'')+'<div class="controls"><button data-act="labCancel117">Fechar</button></div></section>');return true;}return preview(id);}
  if(a==='labSection117'&&['expeditions','daycare','patrols'].includes(id)){navigate77(id);return true;}
  if(a==='labTM158'){const t=types117.find(q=>q.tmId===id);tmFocus158=t?.tmTier||'basic';section='tm';navigate77('lab');return true;}
  if(a==='tmTier158'&&Object.hasOwn(TM_LAB158,id)){tmFocus158=id;render();return true;}
  if(a==='labSection117'&&['ball','dextech','build','research','equipment','blueprints','sim','tm'].includes(id)){section=id;render();return true;}
  if(a==='labPreview117')return preview(id);
  if(a==='labStart117')return start(id);
  if(a==='labClaim117')return claim();
  if(a==='labViewFragment161')return masterDiscovery161(catalog.get(id),true);
  if(a==='labCloseDiscovery161'){closeModal();return true;}
  if(a==='labCancel117'||a==='projectCancel104'&&pending){pending=null;closeModal();return false;}
  if(a==='cancel')pending=null;
  return oldAction(el);
 };
 // Visual countdown only. No simulation timer, no automatic debit, no automatic claim.
 let shownReady=null;
 setInterval(()=>{try{if(tab!=='lab'||document.hidden)return;const j=lab().job;if(!j)return;const left=j.end-Date.now(),clock=$('labClock117'),bar=$('labBar117');if(clock)clock.textContent=left<=0?'Concluído':duration(left)+' restantes';if(bar)bar.style.width=Math.max(0,Math.min(100,100*(Date.now()-j.start)/(j.end-j.start)))+'%';if(left<=0&&shownReady!==j){shownReady=j;render();}}catch(_){}},1000);
 const oldAdventure119=adventure;
 function scannerNotice119(){return scannerUnlocked119()?'':'<section class="scanner-notice119"><img src="assets/ui/lab119/scanner119.webp" alt=""><div><b>Mensagem do Professor Carvalho</b><small>Uma lente experimental revela os IVs selvagens. Pesquise na Tecnologia Pokédex.</small></div><button data-act="openScanner119">Ver protótipo</button></section>';}
 adventure=function(){const h=oldAdventure119(),n=scannerNotice119();if(!n)return h;const end=h.indexOf('</div></div>');return end>=0?h.slice(0,end+12)+n+h.slice(end+12):n+h;};
 const oldRadar119=captureRadar84;
 captureRadar84=function(){const h=oldRadar119(),e=state.battle?.enemy;if(!h||!e)return h;
  const read=scannerUnlocked119()?'<section class="scanner-reading119"><img src="assets/ui/lab119/scanner119.webp" alt=""><div><b>Leitura genética · '+ivPercent13(e)+'% IV</b><div class="scanner-iv119">'+[['hp','PV'],['atk','ATQ'],['def','DEF'],['spa','ATQ ESP'],['spd','DEF ESP'],['spe','VEL']].map(([k,n])=>'<span><small>'+n+'</small><strong>'+Math.max(0,Math.min(31,Number(e.ivs?.[k])||0))+'/31</strong></span>').join('')+'</div></div></section>':'<p class="scanner-locked119">IV selvagem ainda não identificado. <button data-act="openScanner119">Pesquisar scanner</button></p>';
  const i=h.indexOf('<div class="capture-attempt84"');return i>=0?h.slice(0,i)+read+h.slice(i):h+read;
 };
 const oldCaptureRules119=captureRulesCard16;captureRulesCard16=function(){const h=oldCaptureRules119();if(scannerUnlocked119())return h;return scannerNotice119()+h.replace(/data-capture-rule="(minIV|greatBallMinIV|ultraBallMinIV|captureDuplicates)"/g,'disabled data-capture-rule="$1"');};
 const oldDex119=dex;dex=function(){const h=oldDex119();return scannerNotice119()+h;};
 window.PokemonLacosLab117={catalog:()=>types117.map(t=>({...t})),quote,preview,start,claim,room,ballRoom:ballRoom118,captureGain:captureGain118,machineLevel:level119,scannerUnlocked:scannerUnlocked119,job:()=>lab().job};
})();
