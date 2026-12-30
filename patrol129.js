'use strict';
// Vale dos Ecos · Patrulhas. The PC retains ownership; reserves are by UID.
const PATROL_TRAILS129=Object.freeze({
 materials:Object.freeze({id:'materials',name:'Trilha dos recursos',tag:'COLETA DE CAMPO',badge:1,ms:6*60000,cost:450,art:'ecos64_bosque.webp',description:'Busque amostras para as pesquisas do Laboratório dos Laços.',reward:'1 liga metálica + 1 resina; após 3 insígnias, chance base de 15% de um núcleo cristalino (aumenta com especialização e afinidade).'}),
 dome:Object.freeze({id:'dome',name:'Escavação da Cúpula',tag:'RASTRO FÓSSIL',badge:3,ms:18*60000,cost:1800,art:'ecos106_caverna.webp',description:'Investigue estratos sedimentares e depósitos minerais. Uma escavação pode revelar um Fóssil Domo.',chance:.24,reward:'Fóssil Domo · usado na restauração de Kabuto.'}),
 amber:Object.freeze({id:'amber',name:'Expedição ao Âmbar',tag:'RASTRO FÓSSIL',badge:5,ms:30*60000,cost:4200,art:'ecos64_cristais.webp',description:'Explore fendas antigas em busca de resina fossilizada preservada.',chance:.18,reward:'Âmbar Antigo · usado na restauração de Aerodactyl.'})
});
const PATROL_LIMIT129=9999,PATROL_PITY129=4,PATROL_HISTORY129=12;
// Progress is earned on a confirmed receipt, not on a roll or a launch.
const PATROL_RANKS139=Object.freeze([{at:0,name:'Aprendiz'},{at:5,name:'Batedor'},{at:15,name:'Veterano'},{at:35,name:'Especialista'}]);
const PATROL_AFFINITY139=Object.freeze({materials:'GV',dome:'TR',amber:'BR'});
function patrolRank139(key,s=state){const count=patrolInt129(s.patrol129?.mastery?.[key]);let rank=0;while(rank+1<PATROL_RANKS139.length&&count>=PATROL_RANKS139[rank+1].at)rank++;return {count,rank,name:PATROL_RANKS139[rank].name,next:PATROL_RANKS139[rank+1]?.at??null};}
function patrolAffinity139(key,p){return !!p&&p.lv>=20&&[...(DB[p.n]?.code||'')].some(c=>(PATROL_AFFINITY139[key]||'').includes(c));}
function patrolChance139(key,p,s=state){const t=patrolTrail129(key);if(!t)return 0;const {rank}=patrolRank139(key,s),affinity=patrolAffinity139(key,p)?5:0;
 if(key==='materials')return (s.campaign?.badges||0)>=3?(15+rank*5+affinity)/100:0;
 return (s.patrol129?.misses?.[key]||0)>=PATROL_PITY129-1?1:(Math.round(t.chance*100)+rank*3+affinity)/100;
}
function patrolChanceText139(key,p,s=state){const chance=patrolChance139(key,p,s);return key==='materials'?(chance?Math.round(chance*100)+'% de chance de núcleo cristalino':'Núcleo cristalino liberado na 3ª insígnia'):chance===1?'Fóssil garantido nesta busca':Math.round(chance*100)+'% de chance de fóssil';}
function patrolRankMarkup139(t,s=state){const r=patrolRank139(t.id,s),from=PATROL_RANKS139[r.rank].at,pct=r.next===null?100:100*(r.count-from)/(r.next-from),bonus=r.rank*(t.id==='materials'?5:3);return '<div class="patrol139-rank"><div><b>'+r.name+'</b><small>'+r.count+' concluídas</small></div><div class="progress" role="progressbar" aria-label="Progresso de especialização" aria-valuenow="'+Math.round(pct)+'" aria-valuemin="0" aria-valuemax="100"><i style="width:'+pct+'%"></i></div><small>'+(r.next===null?'Especialização máxima':(r.next-r.count)+' até '+PATROL_RANKS139[r.rank+1].name)+' · bônus atual +'+bonus+' p.p.</small><small>Afinidade Nv. 20+: '+[...PATROL_AFFINITY139[t.id]].map(c=>types[c]).join(' / ')+' (+5 p.p.)</small></div>';}
function patrolRecommendations139(key,s=state){return patrolPool129(s).filter(p=>patrolAffinity139(key,p)).sort((a,b)=>b.lv-a.lv||ivPercent13(b)-ivPercent13(a)||DB[a.n].name.localeCompare(DB[b.n].name,'pt-BR')).slice(0,3);}
function patrolAdvice139(t,p){const picks=patrolRecommendations139(t.id);return '<div class="patrol139-advice"><b>Bruno recomenda</b><small>Tipos de afinidade, a partir do Nv. 20, aumentam em 5 pontos percentuais a chance do achado raro. Não é obrigatório; qualquer Pokémon elegível pode viajar.</small>'+(p?'<strong>'+esc(patrolChanceText139(t.id,p))+(patrolAffinity139(t.id,p)?' · Afinidade ativa':'')+'</strong>':'')+(picks.length?'<div class="patrol139-picks">'+picks.map(q=>'<button type="button" data-act="patrolSuggest139" data-id="'+esc(q.uid)+'" aria-pressed="'+(p?.uid===q.uid)+'">'+spr(q,.8)+'<span>'+esc(monName88(q))+'<small>Nv. '+q.lv+' · IV '+ivPercent13(q)+'%</small></span></button>').join('')+'</div>':'<small>Nenhum especialista livre no PC neste momento.</small>')+'</div>';}

function patrolTrail129(key){return typeof key==='string'&&Object.hasOwn(PATROL_TRAILS129,key)?PATROL_TRAILS129[key]:null;}
function patrolInt129(v,cap=PATROL_LIMIT129){return Number.isSafeInteger(v)?Math.max(0,Math.min(cap,v)):0;}
function patrolSlots129(s=state){return (s.campaign?.league||0)>=5?3:(s.campaign?.badges||0)>=4?2:(s.campaign?.badges||0)>=1?1:0;}
function freshPatrol129(){return {schema:1,nextId:1,stock:{dome:0,amber:0},misses:{dome:0,amber:0},mastery:{materials:0,dome:0,amber:0},jobs:[],history:[]};}
function patrolJobValid129(j,s){
 const t=patrolTrail129(j?.trail);
 if(!t||!Number.isSafeInteger(j.id)||j.id<1||j.id>=Number.MAX_SAFE_INTEGER||typeof j.uid!=='string'||!s.box?.some(p=>p.uid===j.uid)||s.team?.some(p=>p.uid===j.uid)||!Number.isInteger(j.n)||!DB[j.n]||
 !Number.isSafeInteger(j.start)||!Number.isSafeInteger(j.end)||j.start<0||j.end-j.start!==t.ms||j.cost!==t.cost)return false;
 if(t.id==='materials')return j.result?.alloy===1&&j.result?.resin===1&&[0,1].includes(j.result?.core);
 return typeof j.result?.found==='boolean'&&typeof j.guaranteed==='boolean'&&(!j.guaranteed||j.result.found);
}
function normalizePatrol129(s){
 const raw=s.patrol129&&typeof s.patrol129==='object'?s.patrol129:{},d=freshPatrol129();
 for(const k of ['dome','amber']){d.stock[k]=patrolInt129(raw.stock?.[k]);d.misses[k]=patrolInt129(raw.misses?.[k],PATROL_PITY129-1);}
 const ids=new Set(),uids=new Set(),trails=new Set();
 for(const j of Array.isArray(raw.jobs)?raw.jobs:[]){
  if(d.jobs.length===3||!patrolJobValid129(j,s)||ids.has(j.id)||uids.has(j.uid)||(j.trail!=='materials'&&trails.has(j.trail)))continue;
  ids.add(j.id);uids.add(j.uid);trails.add(j.trail);
  d.jobs.push({id:j.id,uid:j.uid,n:j.n,trail:j.trail,start:j.start,end:j.end,cost:j.cost,guaranteed:!!j.guaranteed,result:j.trail==='materials'?{alloy:1,resin:1,core:j.result.core}:{found:j.result.found}});
 }
 for(const h of Array.isArray(raw.history)?raw.history.slice(-PATROL_HISTORY129):[]){
  if(!patrolTrail129(h?.trail)||!DB[h.n]||!Number.isSafeInteger(h.id)||h.id<1||h.id>=Number.MAX_SAFE_INTEGER||ids.has(h.id)||!Number.isSafeInteger(h.at)||h.at<0||typeof h.found!=='boolean')continue;
  ids.add(h.id);d.history.push({id:h.id,trail:h.trail,n:h.n,at:h.at,found:h.found});
 }
 for(const k of Object.keys(PATROL_TRAILS129))d.mastery[k]=Math.max(patrolInt129(raw.mastery?.[k]),d.history.filter(h=>h.trail===k).length);
 d.nextId=Math.max(1,Number.isSafeInteger(raw.nextId)&&raw.nextId>0?raw.nextId:1,...[...ids].map(n=>n+1));
 s.patrol129=d;return s;
}
function patrolState129(s=state){
 const d=s.patrol129;
 if(!d||d.schema!==1||!d.stock||typeof d.stock!=='object'||Array.isArray(d.stock)||!d.misses||typeof d.misses!=='object'||Array.isArray(d.misses)||!d.mastery||typeof d.mastery!=='object'||Array.isArray(d.mastery)||!Array.isArray(d.jobs)||!Array.isArray(d.history)||!Number.isSafeInteger(d.nextId))return normalizePatrol129(s).patrol129;
 // Keep object identity for lab transactions. Imported stock/misses can't be negative/nonintegral.
 for(const k of Object.keys(PATROL_TRAILS129))d.mastery[k]=patrolInt129(d.mastery[k]);
 for(const k of ['dome','amber']){d.stock[k]=patrolInt129(d.stock[k]);d.misses[k]=patrolInt129(d.misses[k],PATROL_PITY129-1);}
 return d;
}
function patrolStock129(s=state){return patrolState129(s).stock;}
function patrolBusy129(uid,s=state){return !!uid&&Array.isArray(s?.patrol129?.jobs)&&s.patrol129.jobs.some(j=>j.uid===uid);}
const patrolNormalizeBase129=normalize,patrolBlankBase129=blank;
normalize=function(s){return normalizePatrol129(patrolNormalizeBase129(s));};
blank=function(){return normalizePatrol129(patrolBlankBase129());};
normalizePatrol129(state);
function patrolEligible129(p,s=state){
 if(!p||!DB[p.n]||!s.box?.some(q=>q.uid===p.uid)||s.team?.some(q=>q.uid===p.uid)||patrolBusy129(p.uid,s))return false;
 if(s.training?.uid===p.uid||s.nursery?.pairs?.some(q=>q.parents.includes(p.uid))||s.progress37?.trade?.includes(p.uid))return false;
 // Safe-only picker: no favorites, Shiny, equipment, locked Pokémon or saved lineups.
 if(p.shiny||p.held27||s.favorites?.includes(p.uid)||s.locked24?.includes(p.uid)||s.tactics39?.presets?.some(group=>group.includes(p.uid)))return false;
 const story=s.story97;if(story?.mode==='cinematic'&&story.starterUid===p.uid&&!story.returned)return false;
 return true;
}
function patrolPool129(s=state){return (s.box||[]).filter(p=>patrolEligible129(p,s)).sort((a,b)=>DB[a.n].name.localeCompare(DB[b.n].name,'pt-BR')||b.lv-a.lv||ivPercent13(b)-ivPercent13(a));}
function patrolReasons129(key,uid='',s=state){
 const t=patrolTrail129(key),d=patrolState129(s),reasons=[];
 if(!t)return ['Trilha desconhecida'];
 if((s.campaign?.badges||0)<t.badge)reasons.push(t.badge+' insígnia(s)');
 if(d.jobs.length>=patrolSlots129(s))reasons.push('Todos os espaços estão ocupados');
 if(t.id!=='materials'&&d.jobs.some(j=>j.trail===t.id))reasons.push('Já há uma busca nesta trilha');
 if(t.id!=='materials'&&d.stock[t.id]>=PATROL_LIMIT129)reasons.push('Estoque fóssil cheio');
 if(s.money<t.cost)reasons.push('Saldo insuficiente');
 if(uid&&!patrolEligible129(s.box.find(p=>p.uid===uid),s))reasons.push('Pokémon indisponível ou protegido');
 if(!uid&&!patrolPool129(s).length)reasons.push('Nenhum Pokémon livre do PC');
 if(d.nextId>=Number.MAX_SAFE_INTEGER)reasons.push('Limite de registros atingido');
 if(SAVE99.blocked)reasons.push('Save protegido');
 return reasons;
}
function patrolTransaction129(mutate,verify){
 if(busy||SAVE99.blocked||!valid(state)){notify('Aguarde o fim do turno para confirmar a patrulha.');return false;}
 observeLedger103();
 const raw=readRaw99(KEY),before={money:state.money,patrol:copy(patrolState129()),stock:copy(state.lab117?.stock||{}),ledger:copy(state.ledger103)};
 try{
  mutate();
  const expected=state.money;ledgerWith103('Projetos do Vale',()=>save());
  const after=parseSave99(readRaw99(KEY));
  if(!after||after.money!==expected||!verify(after))throw Error('Falha de confirmação');
  return true;
 }catch(_){
  state.money=before.money;state.patrol129=before.patrol;if(state.lab117)state.lab117.stock=before.stock;state.ledger103=before.ledger;
  if(raw&&parseSave99(raw)&&raw!==readRaw99(KEY))preserve99(KEY,raw);
  notify('Não foi possível confirmar o save. Recursos e patrulha foram preservados.');return false;
 }
}
function patrolLaunch129(key,uid){
 const t=patrolTrail129(key),d=patrolState129(),p=state.box.find(x=>x.uid===uid);
 if(!t||!uid||patrolReasons129(key,uid).length||!p)return false;
 const now=Date.now(),id=d.nextId,guaranteed=t.id!=='materials'&&d.misses[t.id]>=PATROL_PITY129-1;
 // Roll once at launch. Crystal specimens require three badges. The pity counter
 // advances only when a resolved unsuccessful fossil trip is actually claimed.
 const result=t.id==='materials'?{alloy:1,resin:1,core:state.campaign.badges>=3&&Math.random()<patrolChance139(key,p)?1:0}:{found:guaranteed||Math.random()<patrolChance139(key,p)};
 const job={id,uid,n:p.n,trail:key,start:now,end:now+t.ms,cost:t.cost,guaranteed,result};
 if(!patrolTransaction129(()=>{state.money-=t.cost;d.nextId++;d.jobs.push(job);},s=>s.patrol129?.nextId===id+1&&s.patrol129.jobs.some(j=>JSON.stringify(j)===JSON.stringify(job))))return false;
 notify('Patrulha enviada! A campanha segue automaticamente.');render();return true;
}
function patrolClaim129(id){
 const d=patrolState129(),j=d.jobs.find(x=>x.id===id),t=patrolTrail129(j?.trail);
 if(!j||!t||Date.now()<j.end)return false;
 const materials=state.lab117?.stock;
 if(j.trail==='materials'&&(!materials||Object.entries(j.result).some(([k,v])=>!Number.isSafeInteger(materials[k])||materials[k]+v>PATROL_LIMIT129))){notify('Libere espaço para os materiais no laboratório antes de receber a patrulha.');return false;}
 if(j.trail!=='materials'&&j.result.found&&d.stock[j.trail]>=PATROL_LIMIT129){notify('Libere espaço no estoque de fósseis.');return false;}
 const expected=j.trail==='materials'?Object.fromEntries(Object.entries(j.result).map(([k,v])=>[k,materials[k]+v])):d.stock[j.trail]+(j.result.found?1:0);
 const miss=j.trail==='materials'?null:j.result.found?0:Math.min(PATROL_PITY129-1,d.misses[j.trail]+1),at=Date.now(),rankBefore=patrolRank139(j.trail),mastery=Math.min(PATROL_LIMIT129,rankBefore.count+1);
 if(!patrolTransaction129(()=>{
  if(j.trail==='materials')for(const [k,v] of Object.entries(j.result))materials[k]+=v;
  else{d.stock[j.trail]=expected;d.misses[j.trail]=miss;}
  d.mastery[j.trail]=mastery;d.jobs=d.jobs.filter(x=>x.id!==id);d.history.push({id,trail:j.trail,n:j.n,at,found:j.trail==='materials'||j.result.found});d.history=d.history.slice(-PATROL_HISTORY129);
 },s=>!s.patrol129.jobs.some(x=>x.id===id)&&s.patrol129.history.some(h=>h.id===id)&&s.patrol129.mastery?.[j.trail]===mastery&&
 (j.trail==='materials'?Object.entries(expected).every(([k,v])=>s.lab117?.stock?.[k]===v):s.patrol129.stock[j.trail]===expected&&s.patrol129.misses[j.trail]===miss)))return false;
 notify((j.trail==='materials'?'Patrulha concluída. Materiais enviados ao laboratório.':j.result.found?'Descoberta histórica! Fóssil enviado ao laboratório.':'Busca concluída sem fóssil. O rastro avançou para a próxima tentativa.')+(patrolRank139(j.trail).rank>rankBefore.rank?' Novo grau: '+patrolRank139(j.trail).name+'!':''));render();return true;
}
let patrolSelectedTrail129='materials',patrolSelectedUid129='',patrolPending129=null;
function patrolDuration129(ms){const s=Math.max(0,Math.ceil(ms/1000)),h=Math.floor(s/3600),m=Math.floor(s%3600/60);return (h?h+'h ':'')+(m?m+'min ':'')+(s%60||(!h&&!m)?s%60+'s':'');}
function patrolPreview129(key,uid){
 const t=patrolTrail129(key),p=state.box.find(x=>x.uid===uid);
 if(!p||!t||patrolReasons129(key,uid).length){notify('Confira a trilha, o saldo e a disponibilidade do Pokémon.');return false;}
 patrolPending129={owner:state,key,uid,cost:t.cost};
 showModal('<section class="patrol129-confirm"><img src="assets/scenery/'+t.art+'" alt=""><span class="eyebrow">PATRULHA · CONFIRMAÇÃO</span><h2>'+esc(t.name)+'</h2><div class="patrol129-confirm-mon">'+spr(p,1.1)+'<div><b>'+esc(monName88(p))+'</b><small>Nv. '+p.lv+' · IV '+ivPercent13(p)+'%</small></div></div><p>Custo da viagem: ₽ '+fmt(t.cost)+' · '+patrolDuration129(t.ms)+'. '+esc(patrolChanceText139(key,p))+' · '+esc(patrolRank139(key).name)+'. O resultado é sorteado apenas no envio.</p><p>O Pokémon continua na sua coleção, reservado à missão até recebê-lo. Não altera sua equipe ativa.</p><div class="controls"><button data-act="patrolCancel129">Voltar</button><button class="primary" data-act="patrolConfirm129">Confirmar envio</button></div></section>');return true;
}
function patrolJobMarkup129(j){
 const t=PATROL_TRAILS129[j.trail],p=state.box.find(x=>x.uid===j.uid),ready=Date.now()>=j.end,pct=Math.max(0,Math.min(100,(Date.now()-j.start)/(j.end-j.start)*100));
 return '<article class="patrol129-job '+(ready?'ready':'')+'"><img src="assets/scenery/'+t.art+'" alt=""><div><span class="eyebrow">'+(ready?'PRONTO PARA RECEBER':'EM CAMPO')+'</span><h3>'+t.name+'</h3><div class="patrol129-resident">'+(p?spr(p,.9):'')+'<b>'+esc(p?monName88(p):DB[j.n].name)+'</b></div><div class="progress"><i data-patrol-progress129="'+j.start+'" data-patrol-end129="'+j.end+'" style="width:'+pct+'%"></i></div><small data-patrol-clock129="'+j.end+'">'+(ready?'Expedição concluída':patrolDuration129(j.end-Date.now()))+'</small><button class="primary" data-act="patrolClaim129" data-id="'+j.id+'" data-patrol-claim129="'+j.end+'" '+(ready?'':'disabled')+'>Receber patrulha</button></div></article>';
}
function patrolTrailMarkup129(t,d){
 const locked=(state.campaign?.badges||0)<t.badge,miss=t.id==='materials'?0:d.misses[t.id],guaranteed=miss>=PATROL_PITY129-1;
 const reasons=patrolReasons129(t.id),selected=patrolSelectedTrail129===t.id;
 return '<article class="patrol129-trail '+(selected?'selected':'')+' '+(locked?'locked':'')+'"><img src="assets/scenery/'+t.art+'" alt=""><div><span class="eyebrow">'+t.tag+'</span><h3>'+t.name+'</h3><p>'+t.description+'</p><small>'+t.reward+'</small>'+(t.id==='materials'?'<small class="patrol139-current">'+esc(patrolChanceText139(t.id,null))+' · sem afinidade</small>':'')+patrolRankMarkup139(t)+(t.chance?'<div class="patrol129-pity"><b>'+(guaranteed?'Próxima busca garantida':Math.round(patrolChance139(t.id,null)*100)+'% sem afinidade')+'</b><div class="patrol129-pips">'+Array.from({length:PATROL_PITY129},(_,i)=>'<span class="'+(i<miss?'filled':'')+'">'+(i===PATROL_PITY129-1?'✓':i+1)+'</span>').join('')+'</div><small>'+miss+' de '+(PATROL_PITY129-1)+' buscas sem fóssil. Garantia na '+PATROL_PITY129+'ª.</small></div>':'')+'<div class="patrol129-cost"><span>₽ '+fmt(t.cost)+'</span><span>'+patrolDuration129(t.ms)+'</span></div><button data-act="patrolTrail129" data-id="'+t.id+'" aria-pressed="'+selected+'" '+(locked?'disabled':'')+'>'+(locked?'Requer '+t.badge+' insígnias':selected?'Trilha selecionada':'Selecionar trilha')+'</button>'+(reasons.length&&!locked?'<small>'+esc(reasons.join(' · '))+'</small>':'')+'</div></article>';
}
function patrolPage129(){
 const d=patrolState129(),slots=patrolSlots129(),pool=patrolPool129(),t=PATROL_TRAILS129[patrolSelectedTrail129]||PATROL_TRAILS129.materials,p=pool.find(x=>x.uid===patrolSelectedUid129),reasons=patrolReasons129(t.id,p?.uid||'');
 return title('Patrulha do Vale','Envie companheiros do PC em expedições independentes.','EXPLORAÇÃO')+'<div class="patrol129"><section class="patrol129-hero npc135-guide npc135-bruno"><img class="npc135-portrait" src="assets/ui/npc135/bruno.webp" alt="Bruno, patrulheiro e arqueólogo" decoding="async"><div class="npc135-copy"><span class="npc135-kicker">CENTRAL DE EXPLORAÇÃO · VALE DOS ECOS</span><h2>Bruno · Patrulheiro arqueólogo</h2><div class="npc135-speech"><b>Bruno</b><p>“Olá, '+esc(state.profile?.name||'treinador')+'! Há segredos enterrados por todo o Vale. Preciso da sua ajuda: envie Pokémon livres do PC em patrulhas e escavações para descobrir materiais, fósseis e relíquias.”</p><small>Sua equipe principal continua a jornada. Os fósseis encontrados podem ser estudados por Pertile no laboratório.</small></div><div class="patrol129-stats"><div><b>'+d.jobs.length+'/'+slots+'</b><small>Patrulhas em campo</small></div><div><img src="assets/ui/fossil129/dome.webp" alt=""><b>'+d.stock.dome+'</b><small>Fóssil Domo</small></div><div><img src="assets/ui/fossil129/amber.webp" alt=""><b>'+d.stock.amber+'</b><small>Âmbar Antigo</small></div></div></div></section><section class="patrol129-section"><header><h2>Em campo</h2><small>1ª insígnia: 1 vaga · 4ª: 2 vagas · Liga: 3 vagas</small></header>'+(d.jobs.length?'<div class="patrol129-jobs">'+d.jobs.map(patrolJobMarkup129).join('')+'</div>':'<div class="patrol129-empty">'+icon65('search',42)+'<div><b>'+(slots?'Nenhuma patrulha em andamento':'Primeiro, conquiste uma insígnia')+'</b><small>'+(slots?'Escolha um destino para iniciar uma expedição.':'As patrulhas serão liberadas ao vencer Brock.')+'</small></div></div>')+'</section><section class="patrol129-section"><header><h2>Escolha um destino</h2><small>O investimento cobre a viagem, não a compra de Pokémon.</small></header><div class="patrol129-trails">'+Object.values(PATROL_TRAILS129).map(t=>patrolTrailMarkup129(t,d)).join('')+'</div></section><section class="patrol129-section"><header><h2>Companheiro da patrulha</h2><small>'+pool.length+' elegíveis</small></header><p>Somente Pokémon livres do PC. Favoritos, Shinies, equipamento, bloqueados, equipes salvas e companheiros de outras atividades não são sugeridos ou enviados.</p><div class="patrol129-pick"><label for="patrolMon129">Selecione manualmente</label><select id="patrolMon129"><option value="">Escolha um Pokémon…</option>'+pool.map(x=>'<option value="'+esc(x.uid)+'" '+(p?.uid===x.uid?'selected':'')+'>'+esc(monName88(x))+' · Nv. '+x.lv+' · IV '+ivPercent13(x)+'%</option>').join('')+'</select>'+(p?'<div class="patrol129-resident">'+spr(p,1.2)+'<b>'+esc(monName88(p))+'</b></div>':'')+patrolAdvice139(t,p)+'<button class="primary" data-act="patrolPreview129" '+(!p||reasons.length?'disabled':'')+'>Revisar envio · '+t.name+'</button>'+(reasons.length?'<small>'+esc(reasons.join(' · '))+'</small>':'')+'</div></section><section class="patrol129-section"><header><h2>Achados e relatório</h2><button data-tab="lab">Abrir laboratório</button></header><p>Bruno registra os achados de cada patrulha. Leve os fósseis a Pertile no laboratório para pesquisar e restaurar os espécimes. Kabuto e Aerodactyl exigem os respectivos fósseis.</p>'+(d.history.length?'<div class="patrol129-history">'+d.history.slice().reverse().map(h=>'<div><b>'+esc(PATROL_TRAILS129[h.trail].name)+'</b><small>'+esc(DB[h.n].name)+'</small><span class="'+(h.found?'found':'')+'">'+(h.trail==='materials'?'Materiais coletados':h.found?'Fóssil encontrado':'Sem achado · rastro avançou')+'</span></div>').join('')+'</div>':'<small>Nenhuma expedição registrada. Seus achados aparecerão aqui.</small>')+'</section></div>';
}
const patrolActionBase129=action;
action=function(el){
 const a=el?.dataset?.act;
 if(a==='patrolSupply139'){const t=patrolTrail129(el.dataset.id);if(!t)return false;patrolSelectedTrail129=t.id;patrolSelectedUid129='';return navigate77('patrols');}
 if(a==='patrolSuggest139'){const p=patrolRecommendations139(patrolSelectedTrail129).find(x=>x.uid===el.dataset.id);if(p){patrolSelectedUid129=p.uid;render();}return;}
 if(a==='patrolTrail129'){const t=patrolTrail129(el.dataset.id);if(t&&(state.campaign?.badges||0)>=t.badge){patrolSelectedTrail129=t.id;render();}return;}
 if(a==='patrolPreview129')return patrolPreview129(patrolSelectedTrail129,patrolSelectedUid129);
 if(a==='patrolCancel129'){patrolPending129=null;closeModal();return;}
 if(a==='patrolConfirm129'){
  const p=patrolPending129;patrolPending129=null;if(!p||p.owner!==state||p.cost!==patrolTrail129(p.key)?.cost)return false;
  const out=patrolLaunch129(p.key,p.uid);if(out){patrolSelectedUid129='';closeModal();render();}else{if(busy)patrolPending129=p;else notify('A patrulha mudou; revise antes de enviar.');}return out;
 }
 if(a==='patrolClaim129')return patrolClaim129(Number(el.dataset.id));
 return patrolActionBase129(el);
};
document.addEventListener('change',e=>{if(e.target?.id==='patrolMon129'){patrolSelectedUid129=e.target.value;e.target.blur?.();if(tab==='patrols')render();}});
if(typeof selectorKind127==='function'){
 const patrolKindBase129=selectorKind127,patrolRefreshBase129=refreshSelectors127;
 selectorKind127=function(el){return el?.id==='patrolMon129'?['patrol','Patrulha']:patrolKindBase129(el);};
 refreshSelectors127=function(){patrolRefreshBase129();const select=$('patrolMon129');if(select?.options)try{enhanceSelector127(select)}catch(_){}};
}
setInterval(()=>{if(tab!=='patrols')return;const now=Date.now();for(const el of document.querySelectorAll('[data-patrol-clock129]'))el.textContent=now>=+el.dataset.patrolClock129?'Expedição concluída':patrolDuration129(+el.dataset.patrolClock129-now);for(const el of document.querySelectorAll('[data-patrol-claim129]'))el.disabled=now<+el.dataset.patrolClaim129;for(const el of document.querySelectorAll('[data-patrol-progress129]'))el.style.width=Math.max(0,Math.min(100,100*(now-Number(el.dataset.patrolProgress129))/Math.max(1,Number(el.dataset.patrolEnd129)-Number(el.dataset.patrolProgress129))))+'%';},1000);
