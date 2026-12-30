'use strict';
// Vale dos Ecos · Patrulhas. The PC retains ownership; reserves are by UID.
const PATROL_TRAILS129=Object.freeze({
 materials:Object.freeze({id:'materials',name:'Trilha dos recursos',tag:'COLETA DE CAMPO',badge:1,ms:6*60000,cost:450,art:'ecos64_bosque.webp',description:'Busque amostras para as pesquisas do Laboratório dos Laços.',reward:'1 liga metálica + 1 resina; após 3 insígnias, chance base de 15% de um núcleo cristalino (aumenta com especialização e afinidade).'}),
 dome:Object.freeze({id:'dome',name:'Escavação da Cúpula',tag:'RASTRO FÓSSIL',badge:3,ms:18*60000,cost:1800,art:'ecos106_caverna.webp',description:'Investigue estratos sedimentares e depósitos minerais. Uma escavação pode revelar um Fóssil Domo.',chance:.24,reward:'Fóssil Domo · usado na restauração de Kabuto.'}),
 amber:Object.freeze({id:'amber',name:'Expedição ao Âmbar',tag:'RASTRO FÓSSIL',badge:5,ms:30*60000,cost:4200,art:'ecos64_cristais.webp',description:'Explore fendas antigas em busca de resina fossilizada preservada.',chance:.18,reward:'Âmbar Antigo · restauração de Aerodactyl.'}),
 forest:Object.freeze({id:'forest',name:'Bosque das Resinas',tag:'COLETA VEGETAL',badge:2,ms:12*60000,cost:900,art:'ecos64_bosque_noite.webp',description:'Localize árvores antigas e colete resina para a oficina.',yield:{alloy:0,resin:2,core:0},extra:'resin',chance:.25,reward:'2 resinas do Vale + chance de 1 extra'}),
 mine:Object.freeze({id:'mine',name:'Minas da Serra',tag:'COLETA MINERAL',badge:3,ms:15*60000,cost:1400,art:'ecos64_deserto.webp',description:'Vasculhe veios de minério para fabricar equipamentos.',yield:{alloy:2,resin:0,core:0},extra:'alloy',chance:.25,reward:'2 ligas metálicas + chance de 1 extra'}),
 crystal:Object.freeze({id:'crystal',name:'Gruta dos Cristais',tag:'COLETA RARA',badge:5,ms:25*60000,cost:3000,art:'ecos64_cristais.webp',description:'Explore cristais energizados usados nas pesquisas de Pertile.',yield:{alloy:0,resin:0,core:1},extra:'core',chance:.15,reward:'1 núcleo cristalino + chance de 1 extra'})

});
const PATROL_LIMIT129=9999,PATROL_PITY129=4,PATROL_HISTORY129=12;
// Progress is earned on a confirmed receipt, not on a roll or a launch.
const PATROL_RANKS139=Object.freeze([{at:0,name:'Aprendiz'},{at:5,name:'Batedor'},{at:15,name:'Veterano'},{at:35,name:'Especialista'}]);
const PATROL_AFFINITY139=Object.freeze({materials:'GV',dome:'TR',amber:'BR',forest:'GB',mine:'TRM',crystal:'SER'});
function patrolRank139(key,s=state){const count=patrolInt129(s.patrol129?.mastery?.[key]);let rank=0;while(rank+1<PATROL_RANKS139.length&&count>=PATROL_RANKS139[rank+1].at)rank++;return {count,rank,name:PATROL_RANKS139[rank].name,next:PATROL_RANKS139[rank+1]?.at??null};}
function patrolAffinity139(key,p){return !!p&&p.lv>=20&&[...(DB[p.n]?.code||'')].some(c=>(PATROL_AFFINITY139[key]||'').includes(c));}
function patrolChance139(key,p,s=state){const t=patrolTrail129(key);if(!t)return 0;const {rank}=patrolRank139(key,s),affinity=Math.min(3,(Array.isArray(p)?p:[p]).filter(q=>patrolAffinity139(key,q)).length)*5;
 if(key==='materials')return (s.campaign?.badges||0)>=3?(15+rank*5+affinity)/100:0;
 if(t.yield)return (Math.round(t.chance*100)+rank*5+affinity)/100;
 return (s.patrol129?.misses?.[key]||0)>=PATROL_PITY129-1?1:(Math.round(t.chance*100)+rank*3+affinity)/100;
}
function patrolChanceText139(key,p,s=state){const chance=patrolChance139(key,p,s);const t=patrolTrail129(key);if(t?.yield)return Math.round(chance*100)+'% de chance de '+({alloy:'liga metálica',resin:'resina',core:'núcleo cristalino'}[t.extra])+' extra';return key==='materials'?(chance?Math.round(chance*100)+'% de chance de núcleo cristalino':'Núcleo cristalino liberado na 3ª insígnia'):chance===1?'Fóssil garantido nesta busca':Math.round(chance*100)+'% de chance de fóssil';}
function patrolRankMarkup139(t,s=state){const r=patrolRank139(t.id,s),from=PATROL_RANKS139[r.rank].at,pct=r.next===null?100:100*(r.count-from)/(r.next-from),bonus=r.rank*(patrolIsMaterial157(t.id)?5:3);return '<div class="patrol139-rank"><div><b>'+r.name+'</b><small>'+r.count+' concluídas</small></div><div class="progress" role="progressbar" aria-label="Progresso de especialização" aria-valuenow="'+Math.round(pct)+'" aria-valuemin="0" aria-valuemax="100"><i style="width:'+pct+'%"></i></div><small>'+(r.next===null?'Especialização máxima':(r.next-r.count)+' até '+PATROL_RANKS139[r.rank+1].name)+' · bônus atual +'+bonus+' p.p.</small><small>Afinidade Nv. 20+: '+[...PATROL_AFFINITY139[t.id]].map(c=>types[c]).join(' / ')+' (+5 p.p.)</small></div>';}
function patrolUniqueSpecies160(list,limit=3){const seen=new Set(),out=[];for(const p of list){if(!p||seen.has(p.n))continue;seen.add(p.n);out.push(p);if(out.length>=limit)break;}return out;}
function patrolRecommendations139(key,s=state){return patrolUniqueSpecies160(patrolPool129(s).filter(p=>patrolAffinity139(key,p)).sort((a,b)=>b.lv-a.lv||ivPercent13(b)-ivPercent13(a)||DB[a.n].name.localeCompare(DB[b.n].name,'pt-BR')));}
function patrolAdvice139(t,p){const picks=patrolRecommendations139(t.id);return '<div class="patrol139-advice"><b>Bruno recomenda</b><small>Tipos de afinidade, a partir do Nv. 20, aumentam em 5 pontos percentuais a chance do achado raro. Não é obrigatório; qualquer Pokémon elegível pode viajar.</small>'+(p?'<strong>'+esc(patrolChanceText139(t.id,p))+(patrolAffinity139(t.id,p)?' · Afinidade ativa':'')+'</strong>':'')+(picks.length?'<div class="patrol139-picks">'+picks.map(q=>'<button type="button" data-act="patrolSuggest139" data-id="'+esc(q.uid)+'" aria-pressed="'+(p?.uid===q.uid)+'">'+spr(q,.8)+'<span>'+esc(monName88(q))+'<small>Nv. '+q.lv+' · IV '+ivPercent13(q)+'%</small></span></button>').join('')+'</div>':'<small>Nenhum especialista livre no PC neste momento.</small>')+'</div>';}

function patrolTrail129(key){return typeof key==='string'&&Object.hasOwn(PATROL_TRAILS129,key)?PATROL_TRAILS129[key]:null;}
function patrolIsMaterial157(key){return key==='materials'||!!patrolTrail129(key)?.yield;}
function patrolUIDs157(j){return Array.isArray(j?.uids)?j.uids:[j?.uid];}
function patrolMaterialResult157(t,r){if(!r||Object.keys(r).length!==3)return false;const base=t.yield||{alloy:1,resin:1,core:0},extra=t.extra||'core';return Object.keys(base).every(k=>Number.isSafeInteger(r[k])&&(k===extra?[base[k],base[k]+1].includes(r[k]):r[k]===base[k]));}
function patrolInt129(v,cap=PATROL_LIMIT129){return Number.isSafeInteger(v)?Math.max(0,Math.min(cap,v)):0;}
function patrolSlots129(s=state){return (s.campaign?.league||0)>=5?3:(s.campaign?.badges||0)>=4?2:(s.campaign?.badges||0)>=1?1:0;}
function freshPatrol129(){return {schema:1,nextId:1,stock:{dome:0,amber:0},misses:{dome:0,amber:0},mastery:{materials:0,dome:0,amber:0,forest:0,mine:0,crystal:0},jobs:[],history:[]};}
function patrolTime166(t,tier=campusLevel166("patrol")){return campusDuration166("patrol",t.ms,tier);}
function patrolJobValid129(j,s){
 const t=patrolTrail129(j?.trail);
 if(!t||!Number.isSafeInteger(j.id)||j.id<1||j.id>=Number.MAX_SAFE_INTEGER||typeof j.uid!=='string'||!s.box?.some(p=>p.uid===j.uid)||s.team?.some(p=>p.uid===j.uid)||!Number.isInteger(j.n)||!DB[j.n]||
 !Number.isSafeInteger(j.start)||!Number.isSafeInteger(j.end)||j.start<0||!campusSnapshotTier166("patrol",j.campus166Tier??0,s)||j.end-j.start!==patrolTime166(t,j.campus166Tier??0)||j.cost!==t.cost)return false;
 const members=patrolUIDs157(j);
 if(members.length<1||members.length>3||members[0]!==j.uid||new Set(members).size!==members.length||members.some(uid=>typeof uid!=='string'||!s.box?.some(p=>p.uid===uid)||s.team?.some(p=>p.uid===uid)))return false;
 if(patrolIsMaterial157(t.id))return patrolMaterialResult157(t,j.result);
 return typeof j.result?.found==='boolean'&&typeof j.guaranteed==='boolean'&&(!j.guaranteed||j.result.found);
}
function normalizePatrol129(s){
 const raw=s.patrol129&&typeof s.patrol129==='object'?s.patrol129:{},d=freshPatrol129();
 for(const k of ['dome','amber']){d.stock[k]=patrolInt129(raw.stock?.[k]);d.misses[k]=patrolInt129(raw.misses?.[k],PATROL_PITY129-1);}
 const ids=new Set(),uids=new Set(),trails=new Set();
 for(const j of Array.isArray(raw.jobs)?raw.jobs:[]){
  if(d.jobs.length===3||!patrolJobValid129(j,s)||ids.has(j.id)||patrolUIDs157(j).some(uid=>uids.has(uid))||(!patrolIsMaterial157(j.trail)&&trails.has(j.trail)))continue;
  ids.add(j.id);patrolUIDs157(j).forEach(uid=>uids.add(uid));trails.add(j.trail);
  d.jobs.push({id:j.id,uid:j.uid,n:j.n,trail:j.trail,start:j.start,end:j.end,cost:j.cost,...(j.campus166Tier?{campus166Tier:j.campus166Tier}:{}),guaranteed:!!j.guaranteed,result:patrolIsMaterial157(j.trail)?{alloy:j.result.alloy,resin:j.result.resin,core:j.result.core}:{found:j.result.found},...(Array.isArray(j.uids)?{uids:j.uids.slice()}: {})});
 }
 for(const h of Array.isArray(raw.history)?raw.history.slice(-PATROL_HISTORY129):[]){
  if(!patrolTrail129(h?.trail)||!DB[h.n]||!Number.isSafeInteger(h.id)||h.id<1||h.id>=Number.MAX_SAFE_INTEGER||ids.has(h.id)||!Number.isSafeInteger(h.at)||h.at<0||typeof h.found!=='boolean')continue;
  ids.add(h.id);d.history.push({id:h.id,trail:h.trail,n:h.n,at:h.at,found:h.found,...(patrolIsMaterial157(h.trail)&&patrolMaterialResult157(patrolTrail129(h.trail),h.result)?{result:{alloy:h.result.alloy,resin:h.result.resin,core:h.result.core}}:{})});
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
function patrolBusy129(uid,s=state){return !!uid&&Array.isArray(s?.patrol129?.jobs)&&s.patrol129.jobs.some(j=>patrolUIDs157(j).includes(uid));}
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
 if(!patrolIsMaterial157(t.id)&&d.jobs.some(j=>j.trail===t.id))reasons.push('Já há uma busca nesta trilha');
 if(!patrolIsMaterial157(t.id)&&d.stock[t.id]>=PATROL_LIMIT129)reasons.push('Estoque fóssil cheio');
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
function patrolLaunch129(key,uid){return patrolLaunchTeam157(key,[uid],false);}
function patrolLaunchTeam157(key,uids,group=true){
 const t=patrolTrail129(key),d=patrolState129();
 if(!t||!Array.isArray(uids)||uids.length===0||uids.length>3||new Set(uids).size!==uids.length||uids.some(uid=>!uid||patrolReasons129(key,uid).length))return false;
 const members=uids.map(uid=>state.box.find(x=>x.uid===uid));if(new Set(members.map(p=>p.n)).size!==members.length)return false;const p=members[0],now=Date.now(),id=d.nextId,material=patrolIsMaterial157(key),guaranteed=!material&&d.misses[key]>=PATROL_PITY129-1;
 const chance=patrolChance139(key,members);
 let result;
 if(material){result={...(t.yield||{alloy:1,resin:1,core:0})};if(chance>0&&Math.random()<chance)result[t.extra||'core']++;}
 else result={found:guaranteed||Math.random()<chance};
 const tier=campusLevel166("patrol"),job={id,uid:p.uid,n:p.n,trail:key,start:now,end:now+patrolTime166(t,tier),cost:t.cost,...(tier?{campus166Tier:tier}:{}),guaranteed,result,...(group?{uids:uids.slice()}: {})};
 if(!patrolTransaction129(()=>{state.money-=t.cost;d.nextId++;d.jobs.push(job);},s=>s.patrol129?.nextId===id+1&&s.patrol129.jobs.some(j=>JSON.stringify(j)===JSON.stringify(job))))return false;
 notify('Patrulha enviada! A campanha segue automaticamente.');render();return true;
}
function patrolClaim129(id){
 const d=patrolState129(),j=d.jobs.find(x=>x.id===id),t=patrolTrail129(j?.trail);
 if(!j||!t||Date.now()<j.end)return false;
 const materials=state.lab117?.stock;
 if(patrolIsMaterial157(j.trail)&&(!materials||Object.entries(j.result).some(([k,v])=>!Number.isSafeInteger(materials[k])||materials[k]+v>PATROL_LIMIT129))){notify('Libere espaço para os materiais no laboratório antes de receber a patrulha.');return false;}
 if(!patrolIsMaterial157(j.trail)&&j.result.found&&d.stock[j.trail]>=PATROL_LIMIT129){notify('Libere espaço no estoque de fósseis.');return false;}
 const expected=patrolIsMaterial157(j.trail)?Object.fromEntries(Object.entries(j.result).map(([k,v])=>[k,materials[k]+v])):d.stock[j.trail]+(j.result.found?1:0);
 const miss=patrolIsMaterial157(j.trail)?null:j.result.found?0:Math.min(PATROL_PITY129-1,d.misses[j.trail]+1),at=Date.now(),rankBefore=patrolRank139(j.trail),mastery=Math.min(PATROL_LIMIT129,rankBefore.count+1);
 if(!patrolTransaction129(()=>{
  if(patrolIsMaterial157(j.trail))for(const [k,v] of Object.entries(j.result))materials[k]+=v;
  else{d.stock[j.trail]=expected;d.misses[j.trail]=miss;}
  d.mastery[j.trail]=mastery;d.jobs=d.jobs.filter(x=>x.id!==id);d.history.push({id,trail:j.trail,n:j.n,at,found:patrolIsMaterial157(j.trail)||j.result.found,...(patrolIsMaterial157(j.trail)?{result:copy(j.result)}:{})});d.history=d.history.slice(-PATROL_HISTORY129);
 },s=>!s.patrol129.jobs.some(x=>x.id===id)&&s.patrol129.history.some(h=>h.id===id)&&s.patrol129.mastery?.[j.trail]===mastery&&
 (patrolIsMaterial157(j.trail)?Object.entries(expected).every(([k,v])=>s.lab117?.stock?.[k]===v):s.patrol129.stock[j.trail]===expected&&s.patrol129.misses[j.trail]===miss)))return false;
 notify((patrolIsMaterial157(j.trail)?'Patrulha concluída: '+patrolReceipt157(j.result)+' enviado(s) ao laboratório.':j.result.found?'Descoberta histórica! Fóssil enviado ao laboratório.':'Busca concluída sem fóssil. O rastro avançou para a próxima tentativa.')+(patrolRank139(j.trail).rank>rankBefore.rank?' Novo grau: '+patrolRank139(j.trail).name+'!':''));render();return true;
}
let patrolSelectedTrail129='materials',patrolSelectedUid129='',patrolPending129=null;
function patrolDuration129(ms){const s=Math.max(0,Math.ceil(ms/1000)),h=Math.floor(s/3600),m=Math.floor(s%3600/60);return (h?h+'h ':'')+(m?m+'min ':'')+(s%60||(!h&&!m)?s%60+'s':'');}
function patrolPreview129(key,uid){
 const t=patrolTrail129(key),p=state.box.find(x=>x.uid===uid);
 if(!p||!t||patrolReasons129(key,uid).length){notify('Confira a trilha, o saldo e a disponibilidade do Pokémon.');return false;}
 patrolPending129={owner:state,key,uid,cost:t.cost};
 showModal('<section class="patrol129-confirm"><img src="assets/scenery/'+t.art+'" alt=""><span class="eyebrow">PATRULHA · CONFIRMAÇÃO</span><h2>'+esc(t.name)+'</h2><div class="patrol129-confirm-mon">'+spr(p,1.1)+'<div><b>'+esc(monName88(p))+'</b><small>Nv. '+p.lv+' · IV '+ivPercent13(p)+'%</small></div></div><p>Custo da viagem: ₽ '+fmt(t.cost)+' · '+patrolDuration129(patrolTime166(t))+'. '+esc(patrolChanceText139(key,p))+' · '+esc(patrolRank139(key).name)+'. O resultado é sorteado apenas no envio.</p><p>O Pokémon continua na sua coleção, reservado à missão até recebê-lo. Não altera sua equipe ativa.</p><div class="controls"><button data-act="patrolCancel129">Voltar</button><button class="primary" data-act="patrolConfirm129">Confirmar envio</button></div></section>');return true;
}
function patrolJobMarkup129(j){
 const t=PATROL_TRAILS129[j.trail],p=state.box.find(x=>x.uid===j.uid),ready=Date.now()>=j.end,pct=Math.max(0,Math.min(100,(Date.now()-j.start)/(j.end-j.start)*100));
 return '<article class="patrol129-job '+(ready?'ready':'')+'"><img src="assets/scenery/'+t.art+'" alt=""><div><span class="eyebrow">'+(ready?'PRONTO PARA RECEBER':'EM CAMPO')+'</span><h3>'+t.name+'</h3><div class="patrol129-resident">'+patrolUIDs157(j).map(uid=>state.box.find(x=>x.uid===uid)).filter(Boolean).map(q=>'<span class="patrol157-member">'+spr(q,.7)+'<small>'+esc(monName88(q))+'</small></span>').join('')+'</div><div class="progress"><i data-patrol-progress129="'+j.start+'" data-patrol-end129="'+j.end+'" style="width:'+pct+'%"></i></div><small data-patrol-clock129="'+j.end+'">'+(ready?'Expedição concluída':patrolDuration129(j.end-Date.now()))+'</small><button class="primary" data-act="patrolClaim129" data-id="'+j.id+'" data-patrol-claim129="'+j.end+'" '+(ready?'':'disabled')+'>Receber patrulha</button></div></article>';
}
// A recommended team is a draft only; nothing is reserved or spent until dispatch.
let patrolCustom157=null,patrolManual157=false,patrolOwner157=null;
function patrolRecommendTeam157(key,s=state){
 return patrolUniqueSpecies160(patrolPool129(s).sort((a,b)=>Number(patrolAffinity139(key,b))-Number(patrolAffinity139(key,a))||Number([...(DB[b.n]?.code||'')].some(c=>PATROL_AFFINITY139[key].includes(c)))-Number([...(DB[a.n]?.code||'')].some(c=>PATROL_AFFINITY139[key].includes(c)))||b.lv-a.lv||ivPercent13(b)-ivPercent13(a)||String(a.uid).localeCompare(String(b.uid))));
}
function patrolDraft157(key,pool=patrolPool129()){
 if(patrolOwner157!==state){patrolOwner157=state;patrolCustom157=null;patrolManual157=false;patrolSelectedUid129='';}
 if(patrolCustom157!==null)return patrolUniqueSpecies160(patrolCustom157.map(uid=>pool.find(p=>p.uid===uid)).filter(Boolean));
 if(patrolSelectedUid129){const p=pool.find(q=>q.uid===patrolSelectedUid129);if(p)return [p];}
 return patrolRecommendTeam157(key);
}
function patrolReceipt157(result){return Object.entries(result||{}).filter(([k,v])=>v>0&&['alloy','resin','core'].includes(k)).map(([k,v])=>v+' '+({alloy:'liga(s)',resin:'resina(s)',core:'núcleo(s)'}[k])).join(' · ');}
function patrolReward157(t){
 if(t.id==='materials')return '1 liga + 1 resina · chance de núcleo a partir da 3ª insígnia';
 return t.reward;
}
function patrolTrailMarkup129(t,d){
 const locked=(state.campaign?.badges||0)<t.badge,selected=patrolSelectedTrail129===t.id,active=d.jobs.filter(j=>j.trail===t.id).length;
 return '<button type="button" class="patrol157-dest '+(selected?'selected':'')+' '+(locked?'locked':'')+'" data-act="patrolTrail129" data-id="'+t.id+'" aria-pressed="'+selected+'" '+(locked?'disabled':'')+'><img src="assets/scenery/'+t.art+'" alt="" loading="lazy"><span><b>'+esc(t.name)+'</b><small>'+esc(patrolReward157(t))+'</small><small>'+(locked?'🔒 '+t.badge+' insígnias':patrolDuration129(patrolTime166(t))+' · ₽ '+fmt(t.cost)+(active?' · '+active+' em campo':''))+'</small></span><i aria-hidden="true">'+(selected?'✓':'›')+'</i></button>';
}
function patrolMember157(p,key){const specialist=patrolAffinity139(key,p);return '<article class="patrol157-member-card '+(specialist?'specialist':'')+'">'+spr(p,.95)+'<div><b>'+esc(monName88(p))+'</b><small>Nv. '+p.lv+' · '+[...DB[p.n].code].map(c=>types[c]).join(' / ')+'</small><span>'+(specialist?(key==='materials'&&state.campaign.badges<3?'★ Afinidade a partir da 3ª insígnia':'★ Afinidade +5 p.p.'):'Apoio')+'</span></div></article>';}
function patrolPlan157(t,d,pool){
 const picks=patrolDraft157(t.id,pool),reasons=patrolReasons129(t.id),specialists=picks.filter(p=>patrolAffinity139(t.id,p)).length,rank=patrolRank139(t.id),chance=patrolChance139(t.id,picks),fossil=!patrolIsMaterial157(t.id),encoded=esc(JSON.stringify(picks.map(p=>p.uid)));
 const options=(i)=>'<select id="'+(i===0?'patrolMon129':'patrolMember157-'+i)+'" data-patrol-index157="'+i+'" aria-label="Companheiro '+(i+1)+'"><option value="">Vaga livre</option>'+pool.filter(p=>!picks.some((q,j)=>j!==i&&q.n===p.n)).map(p=>'<option value="'+esc(p.uid)+'" '+(picks[i]?.uid===p.uid?'selected':'')+'>'+esc(monName88(p))+' · Nv. '+p.lv+(patrolAffinity139(t.id,p)?' ★':'')+'</option>').join('')+'</select>';
 return '<section class="patrol157-plan" id="patrolPlan157"><div class="patrol157-scene" style="background-image:linear-gradient(0deg,#101d30f5,#10253622),url(assets/scenery/'+t.art+')"><span class="eyebrow">'+esc(t.tag)+'</span><h2>'+esc(t.name)+'</h2><p>'+esc(t.description)+'</p></div><div class="patrol157-plan-body"><button class="patrol157-back" data-act="patrolBack157">↑ Trocar destino</button><div class="patrol157-reward"><b>O que buscar</b><span>'+esc(patrolReward157(t))+'</span></div><header><h3>Bruno recomenda</h3><small>'+picks.length+'/3 espécies diferentes</small></header><small>Tipos favoráveis: '+[...PATROL_AFFINITY139[t.id]].map(c=>types[c]).join(' · ')+' (Nv. 20+)</small><div class="patrol157-team">'+(picks.length?picks.map(p=>patrolMember157(p,t.id)).join(''):'<p>Nenhum companheiro livre no PC. Capture mais Pokémon para formar uma patrulha.</p>')+'</div><div class="patrol157-outcome"><strong>'+esc(patrolChanceText139(t.id,picks))+'</strong><small>'+(specialists?specialists+' especialista(s) · '+(t.id==='materials'&&state.campaign.badges<3?'bônus liberado na 3ª insígnia':'+'+specialists*5+' p.p. de afinidade'):'Sem especialista nesta equipe; companheiros de apoio podem partir normalmente.')+(fossil?' · '+(d.misses[t.id]||0)+'/3 buscas sem fóssil; 4ª garantida':'')+'</small></div><button class="primary patrol157-go" data-act="patrolSend157" data-id="'+t.id+'" data-uids="'+encoded+'" '+(!picks.length||reasons.length?'disabled':'')+'>Enviar patrulha · ₽ '+fmt(t.cost)+' <span>'+patrolDuration129(patrolTime166(t))+'</span></button>'+(reasons.length?'<small class="patrol157-block">'+esc(reasons.join(' · '))+'</small>':'')+'<div class="patrol157-links"><button data-act="patrolManual157" aria-expanded="'+patrolManual157+'">'+(patrolManual157?'Fechar ajustes':'Ajustar equipe')+'</button><button data-act="patrolAuto157">Recomendar equipe</button></div><div class="patrol129-pick patrol157-manual" '+(patrolManual157?'':'hidden')+'><small>Até 3 espécies diferentes, entre os Pokémon livres do PC. Favoritos, Shinies, equipados e protegidos ficam fora da seleção.</small>'+[0,1,2].map(options).join('')+'</div><details class="patrol157-detail"><summary>'+esc(rank.name)+' · '+rank.count+' patrulhas · ver especialização</summary>'+patrolRankMarkup139(t)+'</details></div></section>';
}
function patrolPage129(){
 const d=patrolState129(),slots=patrolSlots129(),pool=patrolPool129(),t=patrolTrail129(patrolSelectedTrail129)||PATROL_TRAILS129.materials,stock=state.lab117?.stock||{};
 const jobs=d.jobs.slice().sort((a,b)=>a.end-b.end);
 return title('Patrulha do Vale','Destinos, companheiros e descobertas de Bruno.','EXPLORAÇÃO')+'<div class="patrol129 patrol157"><section class="patrol157-intro"><img src="assets/ui/npc135/bruno.webp" alt="Bruno"><div><span class="eyebrow">Bruno · Patrulheiro arqueólogo</span><p>“'+esc(state.profile?.name||'Treinador')+', escolha um destino. Eu encontro os melhores companheiros livres no PC para a tarefa!”</p><small>Sua equipe de batalha continua a jornada. Materiais e fósseis vão para Pertile no laboratório.</small></div><span class="patrol157-slots"><b>'+d.jobs.length+'/'+slots+'</b><small>em campo</small></span></section>'+(jobs.length?'<section class="patrol129-section patrol157-active" id="patrolActive157"><header><h2>Em campo</h2><small>Receba os achados ao retornar</small></header><div class="patrol129-jobs">'+jobs.map(patrolJobMarkup129).join('')+'</div></section>':!slots?'<div class="patrol129-empty"><b>Primeiro, conquiste uma insígnia.</b></div>':'')+'<div class="patrol157-work"><section class="patrol157-destinations" id="patrolDest157"><header><h2>1. Escolha um destino</h2><small>'+Object.values(PATROL_TRAILS129).filter(q=>q.badge<=(state.campaign?.badges||0)).length+' disponíveis</small></header>'+Object.values(PATROL_TRAILS129).sort((a,b)=>a.badge-b.badge).map(q=>patrolTrailMarkup129(q,d)).join('')+'</section><div class="patrol157-depart"><h2>2. Prepare e envie</h2>'+patrolPlan157(t,d,pool)+'</div></div><details class="patrol157-detail patrol157-history"><summary>Achados, estoque e histórico · '+d.history.length+' registros</summary><div class="patrol157-stock"><span>Liga metálica <b>'+(stock.alloy||0)+'</b></span><span>Resina <b>'+(stock.resin||0)+'</b></span><span>Núcleo <b>'+(stock.core||0)+'</b></span><span>Fóssil Domo <b>'+d.stock.dome+'</b></span><span>Âmbar Antigo <b>'+d.stock.amber+'</b></span></div><button data-tab="lab">Abrir laboratório</button><small>1ª insígnia: 1 patrulha simultânea · 4ª: 2 · Liga: 3. Cada grupo tem até 3 membros; nenhum ocupa sua equipe de combate.</small>'+(d.history.length?'<div class="patrol129-history">'+d.history.slice().reverse().map(h=>'<div><b>'+esc(PATROL_TRAILS129[h.trail].name)+'</b><small>'+esc(DB[h.n].name)+'</small><span class="'+(h.found?'found':'')+'">'+(patrolIsMaterial157(h.trail)?(patrolReceipt157(h.result)||'Materiais coletados'):h.found?'Fóssil encontrado':'Sem achado · rastro avançou')+'</span></div>').join('')+'</div>':'<small>Nenhum registro ainda.</small>')+'</details></div>';
}
const patrolActionBase129=action;
action=function(el){
 const a=el?.dataset?.act;
 if(a==='patrolSend157'){let uids;try{uids=JSON.parse(el.dataset.uids)}catch(_){return false;}if(el.dataset.id!==patrolSelectedTrail129||JSON.stringify(uids)!==JSON.stringify(patrolDraft157(el.dataset.id).map(q=>q.uid))){notify('Equipe alterada. Confira a recomendação atualizada.');render();return false;}if(!patrolLaunchTeam157(el.dataset.id,uids)){notify('Não foi possível enviar. Confira saldo, vagas e disponibilidade; tente após o turno.');return false;}patrolCustom157=null;patrolSelectedUid129='';render();if(typeof matchMedia==='function'&&matchMedia('(max-width: 850px)').matches)$('patrolActive157')?.scrollIntoView?.({block:'start',behavior:'auto'});return true;}
 if(a==='patrolBack157'){$('patrolDest157')?.scrollIntoView?.({block:'start',behavior:'auto'});return;}
 if(a==='patrolManual157'){patrolManual157=!patrolManual157;render();return;}
 if(a==='patrolAuto157'){patrolCustom157=null;patrolSelectedUid129='';render();return;}
 if(a==='patrolSupply139'){patrolCustom157=null;patrolManual157=false;const t=patrolTrail129(el.dataset.id);if(!t)return false;patrolSelectedTrail129=t.id;patrolSelectedUid129='';return navigate77('patrols');}
 if(a==='patrolSuggest139'){const p=patrolRecommendations139(patrolSelectedTrail129).find(x=>x.uid===el.dataset.id);if(p){patrolCustom157=null;patrolSelectedUid129=p.uid;render();}return;}
 if(a==='patrolTrail129'){const t=patrolTrail129(el.dataset.id);if(t&&(state.campaign?.badges||0)>=t.badge){patrolSelectedTrail129=t.id;patrolCustom157=null;patrolSelectedUid129='';patrolManual157=false;render();if(typeof matchMedia==='function'&&matchMedia('(max-width: 850px)').matches) $('patrolPlan157')?.scrollIntoView?.({block:'start',behavior:'auto'});}return;}
 if(a==='patrolPreview129')return patrolPreview129(patrolSelectedTrail129,patrolSelectedUid129);
 if(a==='patrolCancel129'){patrolPending129=null;closeModal();return;}
 if(a==='patrolConfirm129'){
  const p=patrolPending129;patrolPending129=null;if(!p||p.owner!==state||p.cost!==patrolTrail129(p.key)?.cost)return false;
  const out=patrolLaunch129(p.key,p.uid);if(out){patrolSelectedUid129='';closeModal();render();}else{if(busy)patrolPending129=p;else notify('A patrulha mudou; revise antes de enviar.');}return out;
 }
 if(a==='patrolClaim129')return patrolClaim129(Number(el.dataset.id));
 return patrolActionBase129(el);
};
document.addEventListener('change',e=>{const target=e.target,idx=target?.dataset?.patrolIndex157??(target?.id==='patrolMon129'?'0':null);if(idx===null||tab!=='patrols')return;const i=Number(idx);if(!Number.isInteger(i)||i<0||i>2)return;const old=patrolDraft157(patrolSelectedTrail129).map(p=>p.uid);if(target.value&&!patrolPool129().some(p=>p.uid===target.value))return;if(target.value){const chosen=patrolPool129().find(p=>p.uid===target.value);if(!chosen||old.some((uid,j)=>j!==i&&state.box.find(p=>p.uid===uid)?.n===chosen.n)){notify('Escolha uma espécie diferente para esta patrulha.');render();return;}}old[i]=target.value;patrolCustom157=old.filter(Boolean);patrolSelectedUid129=patrolCustom157[0]||'';target.blur?.();render();});
if(typeof selectorKind127==='function'){
 const patrolKindBase129=selectorKind127,patrolRefreshBase129=refreshSelectors127;
 selectorKind127=function(el){return el?.id==='patrolMon129'?['patrol','Patrulha']:patrolKindBase129(el);};
 refreshSelectors127=function(){patrolRefreshBase129();const select=$('patrolMon129');if(select?.options)try{enhanceSelector127(select)}catch(_){}};
}
setInterval(()=>{if(tab!=='patrols')return;const now=Date.now();for(const el of document.querySelectorAll('[data-patrol-clock129]'))el.textContent=now>=+el.dataset.patrolClock129?'Expedição concluída':patrolDuration129(+el.dataset.patrolClock129-now);for(const el of document.querySelectorAll('[data-patrol-claim129]'))el.disabled=now<+el.dataset.patrolClaim129;for(const el of document.querySelectorAll('[data-patrol-progress129]'))el.style.width=Math.max(0,Math.min(100,100*(now-Number(el.dataset.patrolProgress129))/Math.max(1,Number(el.dataset.patrolEnd129)-Number(el.dataset.patrolProgress129))))+'%';},1000);
