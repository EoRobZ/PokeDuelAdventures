'use strict';
// Pokémon Laços 0.13.0 — percurso automático, eventos, IV, CP e gestão da coleção.
// Este módulo é aditivo: mantém a chave/save v1 e os módulos de batalha/campanha existentes.

const makeBase13 = make;
const maxhpBase13 = maxhp;
const normalizeBase13 = normalize;
const blankBase13 = blank;
const scheduleBase13 = schedule;
const endBattleBase13 = endBattle;
const captureBase13 = capture;
const actionBase13 = action;
const arenaBase13 = arena;
const progressionBase13 = progression;
const progressRouteBase13 = progressRoute;
const gymReadyBase13 = gymReady;
const routeOpenBase13 = routeOpen;
const leagueReadyBase13 = leagueReady;
const routeGymButtonBase13 = routeGymButton;
const monCardBase13 = monCard;
const teamBase13 = team;
const bagBase13 = bag;
const centerPageBase13 = centerPage;
const rightPanelBase13 = rightPanel;
const settingsBase13 = settings;

const EXPEDITION_LENGTH_13 = 31; // Legacy saved routes remain 31 until concluded/reset.
function journeyLength86(d){
 const gym=[22,24,27,30,33,36,39,42],league=[44,47,50,53,56];
 return d.type==='gym'?(gym[d.index]||22):d.type==='league'?(league[d.index]||44):48;
}
const LEGENDARY_IDS_13 = new Set([144,145,146,150,151,...(window.PokemonLacosJohtoSandbox221===true?[243,244,245,249,250,251]:[])]);
let pendingSellUid13 = null;
let teamCpMin13 = '';
let teamCpMax13 = '';
let teamIvMin13 = '';

function rollIVs13(shiny=false){return randomIVs73(shiny)}
function ensureMonIV13(p){return ensureStats73(p)}
function ivTotal13(p){return ivTotal73(p)}
function ivPercent13(p){return ivPercent73(p)}
function cp13(p){return cpValue73(p)}
function ivRank13(p){const pct=ivPercent13(p);return pct>=85?'Excelente':pct>=65?'Ótimo':pct>=45?'Bom':pct>=25?'Regular':'Baixo'}

maxhp=function(p){return maxHp73(p)};
make=function(n,lv,shiny=false){const p=makeBase13(n,lv,shiny);p.ivs=rollIVs13(shiny);p.evs=evsFor73({});p.stats73=1;p.hp=maxhp(p);return p};
normalize=function(s){const out=normalizeBase13(s);for(const p of [...(out.team||[]),...(out.box||[]),...(out.battle?[out.battle.enemy]:[])])ensureMonIV13(p);ensureJourney13(out);return out};
blank=function(){const out=blankBase13();out.journey=freshJourney13(out);out.settings.chain=true;return out};

function stageDescriptor13(s=state){
  const badges=s?.campaign?.badges||0,league=s?.campaign?.league||0,c=regionCatalog188(s);
  if(!c)throw Error('Região indisponível para a jornada.');
  if(hoennLeague303(s))return hoennLeagueDescriptor303(s);
  // Closed Hoenn preview: keep every completed regional node valid on reload.
  if(c.id==='hoenn'&&hoennTerminal271(s)&&hoennStageProof276(s)){const ids=hoennStageRoutes276(s);const last=ids.at(-1),leader=hoennStageLeader276(s);return {region:c.id,key:'postgame:0',type:'postgame',index:0,label:leader+(['Roxanne','Flannery'].includes(leader)?' vencida':' vencido')+' · fim da prévia',routes:[last,...ids.filter(id=>id!==last)],goals:[0,0,0],leader:c.title};}
  if(badges<c.gyms.length){const g=c.gyms[badges];return {region:c.id,key:`gym:${badges}`,type:'gym',index:badges,label:g?`${g.leader} · Insígnia ${g.badge}`:'Próximo ginásio',routes:g?.routes||[c.initialRoute],goals:g?.goals||[3],leader:g?.leader||'Líder'}};
  if(league<c.league.length){const g=c.league[league];return {region:c.id,key:`league:${league}`,type:'league',index:league,label:`Liga · ${g?.leader||'Desafio'}`,routes:[c.leagueRoute],goals:[c.leagueGoal],leader:g?.leader||'Liga'}};
  return {region:c.id,key:'postgame:0',type:'postgame',index:0,label:'Desafios especiais',routes:[c.postgameRoute],goals:[c.postgameGoal],leader:c.title};
}
function allocate13(total,weights){
  const sum=weights.reduce((a,b)=>a+b,0)||weights.length;
  const raw=weights.map(w=>total*(w||1)/sum),out=raw.map(Math.floor);
  let remain=total-out.reduce((a,b)=>a+b,0);
  const order=raw.map((v,i)=>({i,f:v-Math.floor(v)})).sort((a,b)=>b.f-a.f);
  for(let i=0;i<remain;i++)out[order[i%order.length].i]++;
  return out;
}
// Alpha 1.0.5 — progress is durable: ordinary defeat repeats only the current step.
function journeySupport105(j,s){
  if(!j||!Array.isArray(j.nodes)||j.balance105===1)return j;
  const start=Math.min(j.total,Math.max(0,j.progress+(s?.battle?.journeyNode?1:0)));
  // A planned support point about every six nodes. Keep battle counts, all completed
  // nodes and an encounter already in progress untouched when migrating old saves.
  const used=new Set(),spacing=j.stageType==='league'?5:6;
  for(let target=spacing-1;target<j.total;target+=spacing){
    if(target<start)continue;
    const options=j.nodes.filter(n=>n.index>=start&&n.type==='event'&&!used.has(n.index)&&Math.abs(n.index-target)<=2)
      .sort((a,b)=>(a.event==='rest'?0:1)-(b.event==='rest'?0:1)||Math.abs(a.index-target)-Math.abs(b.index-target));
    if(options.length){options[0].event='rest';used.add(options[0].index);}
  }
  j.balance105=1;return j;
}
function retryDepth105(j=state.journey){const r=j?.retry105;return r&&r.index===j.progress&&Number.isInteger(r.count)?Math.min(100,Math.max(0,r.count)):0;}
function retryOffset105(j=state.journey){return Math.min(4,2*Math.floor(retryDepth105(j)/2));}
function journeyRange105(r,d){
  if(d?.type==='league'&&r.id==='victory'){const i=Math.max(0,Math.min(4,d.index));return [79+3*i,84+3*i];}
  return r.level;
}
function fieldRest105(fraction=.42,revive=.25,full=false){
  let pv=0,revived=0,cured=0;
  for(const p of state.team){
    const max=maxhp(p),before=p.hp;
    if(before<=0){p.hp=full?max:Math.max(1,Math.ceil(max*revive));revived++;}
    else p.hp=full?max:Math.min(max,before+Math.ceil(max*fraction));
    pv+=p.hp-before;
    if(p.status){p.status=null;cured++;}
  }
  return {pv,revived,cured};
}
function fieldRestText105(r){return r.pv+' PV recuperados'+(r.revived?' · '+r.revived+' reanimados':'')+(r.cured?' · '+r.cured+' condições curadas':'')+'.';}
function retryJourney105(){
  const j=ensureJourney14(),count=retryDepth105(j)+1;
  j.retry105={index:j.progress,count:Math.min(100,count)};j.attempts=(j.attempts||0)+1;
  j.lastEvent='Derrota na etapa '+(j.progress+1)+'. A enfermeira recuperará a equipe; etapas anteriores preservadas.'+(count>=2?' A próxima patrulha ajustará sua dificuldade.':'');
  j.paused=false;state.settings.chain=true;return j;
}
function leaderRetry105(){
  const j=ensureJourney14(),d=stageDescriptor13();
  if(d.type!=='league')return resetJourney13('O líder venceu. O percurso do ginásio recomeça do início após a recuperação.');
  const checkpoint=Math.min(j.progress,Math.floor(j.total*.75));
  j.progress=checkpoint;j.nodes.forEach((n,i)=>n.done=i<checkpoint);
  j.attempts=(j.attempts||0)+1;j.streak=0;delete j.retry105;j.paused=false;state.settings.chain=true;
  // Preserve earned badge/Liga markers and route wins only for completed steps.
  for(const id of d.routes)state.routeWins[id]=Math.min(state.routeWins[id]||0,j.nodes.slice(0,checkpoint).filter(n=>n.routeId===id&&n.type==='battle').length);
  state.route=d.routes[0]||'victory';
  j.lastEvent='O líder venceu. A Liga retoma do posto de apoio da etapa '+(checkpoint+1)+' após a recuperação.';
  return j;
}
function buildJourneyNodes13(desc){
  const routeCount=desc.routes.length,total=journeyLength86(desc);
  const segmentSizes=allocate13(total,desc.goals);
  const nodes=[];
  desc.routes.forEach((routeId,segment)=>{
    const size=segmentSizes[segment]||0;
    const base=desc.goals[segment]||3;
    const battleCount=routeCount>1?base:Math.max(base,Math.round(size*(desc.type==='league'?.62:desc.type==='postgame'?.58:.55)));
    const slots=new Set();
    for(let i=0;i<Math.min(size,battleCount);i++)slots.add(Math.min(size-1,Math.floor((i+.5)*size/Math.min(size,battleCount))));
    const local=[];
    for(let i=0;i<size;i++){
      if(slots.has(i))local.push({type:'battle',event:Math.random()<.68?'wild':'trainer',routeId});
      else local.push({type:'event',event:choice(['coins','supply','rest','cache','mystery']),routeId});
    }
    // Evita blocos longos de eventos e mantém a leitura visual variada.
    for(let i=1;i<local.length-2;i++){
      if(local[i].type==='event'&&local[i+1].type==='event'&&local[i+2].type==='event'){
        const swap=local.findIndex((n,j)=>j>i+2&&n.type==='battle');
        if(swap>i+2)[local[i+2],local[swap]]=[local[swap],local[i+2]];
      }
    }
    nodes.push(...local);
  });
  while(nodes.length<total)nodes.push({type:'event',event:'mystery',routeId:desc.routes.at(-1)});
  if(!nodes.some(n=>n.event==='trainer')){const n=nodes.find(n=>n.type==='battle');if(n)n.event='trainer';}
  return nodes.slice(0,total).map((n,i)=>({...n,index:i,done:false}));
}
function freshJourney13(s=state){
  const d=stageDescriptor13(s);
  return journeySupport105({version:1,region:d.region,stageKey:d.key,stageType:d.type,stageIndex:d.index,label:d.label,progress:0,total:journeyLength86(d),nodes:buildJourneyNodes13(d),attempts:0,paused:false,lastEvent:'O percurso está pronto. A próxima etapa será iniciada automaticamente.',startedAt:Date.now()},s);
}
function ensureJourney13(s=state){
  const d=stageDescriptor13(s),j=s.journey;
  if(!j||j.version!==1||j.stageKey!==d.key||!Array.isArray(j.nodes)||j.nodes.length<1||j.nodes.length>(d.region==='hoenn'&&hoennFlannery283(s)?104:100)){s.journey=freshJourney13(s);return s.journey}
  j.region=d.region;j.total=j.nodes.length;j.progress=Math.max(0,Math.min(j.total,Math.floor(Number(j.progress)||0)));j.attempts=Math.max(0,Math.floor(Number(j.attempts)||0));j.paused=!!j.paused;j.label=d.label;
  j.nodes=j.nodes.map((n,i)=>({index:i,type:n?.type==='battle'?'battle':'event',event:typeof n?.event==='string'?n.event:'mystery',routeId:descRoute13(n?.routeId,d.routes),done:i<j.progress}));
  if(j.retry105?.index!==j.progress||!Number.isInteger(j.retry105?.count)||j.retry105.count<1)delete j.retry105;
  return journeySupport105(j,s);
}
function descRoute13(id,routes){return routes.includes(id)?id:routes[0]}
function currentNode13(){const j=ensureJourney13();return j.nodes[j.progress]||null}
function currentStage13(){return stageDescriptor13()}
function currentGymRoutes13(){const d=stageDescriptor13();return d.routes}
function resetJourney13(reason='A equipe foi derrotada. O percurso voltou ao início.'){
  const d=stageDescriptor13();
  for(const id of d.routes)state.routeWins[id]=0;
  const attempts=(state.journey?.attempts||0)+1;
  state.journey=freshJourney13(state);
  state.journey.attempts=attempts;
  state.journey.lastEvent=reason;
  state.route=d.routes[0]||'forest';
  state.settings.chain=true;
  return state.journey;
}
function routeForNode13(node){const routes=regionCatalog188(state).routes,r=routes.find(x=>x.id===node?.routeId);return r||routes[0]}
function randomPool13(r){const pool=weather()==='Chuva'?r.rain:isNight()?r.night:r.day;return pool?.length?pool:[...r.day,...r.night,...r.rain]}
function addBattleNode13(node){
  const r=routeForNode13(node),pool=randomPool13(r),isWild=node.event==='wild';
  const levels=journeyRange105(r,stageDescriptor13()),relief=retryOffset105();
  const speciesId=choice(pool),level=rand(Math.max(1,levels[0]-relief),Math.max(1,levels[1]-relief)),shiny=isWild&&Math.random()<1/128;
  const enemy=make(speciesId,level,shiny);
  state.route=r.id;
  state.battle={enemy,kind:'wild',turn:0,lastAllyMove:null,lastEnemyMove:null,paused:!!shiny,weather:weather(),stages:freshBattleStages12(),journeyNode:true,journeyIndex:state.journey.progress,journeyEvent:node.event,journeyTrainer:!isWild,autoSwitchCount:0};
  seen(enemy.n);
  if(shiny){ensureProfile();state.profile.metrics.shinySeen++;notify('Shiny encontrado! As regras de prioridade de captura estão ativas.');}
  addLog(isWild?`${shiny?'✧ SHINY! ':''}${DB[enemy.n].name} apareceu no percurso.`:`Um treinador desafiou você com ${DB[enemy.n].name}!`);
  state.journey.lastEvent=isWild?`${DB[enemy.n].name} apareceu. A equipe está lutando automaticamente.`:`Treinador encontrado: ${DB[enemy.n].name}. Batalha automática iniciada.`;
  save();render();schedule();
}
function eventNode13(node){
  const team=state.team.filter(p=>p.hp>0);let message='';
  if(node.event==='coins'){
    const reward=rand(60,180);state.money+=reward;message=`Você encontrou uma bolsa com ₽ ${fmt(reward)}.`;
  }else if(node.event==='supply'){
    if(Math.random()<.24){state.items.great+=1;message='Um viajante deixou 1 Great Ball para sua equipe.'}
    else{const n=rand(1,2);state.items.ball+=n;message=`Suprimentos encontrados: +${n} Poké Bola(s).`}
  }else if(node.event==='rest'){
    const support=fieldRest105(.45,.30);
    message='Posto de apoio: '+fieldRestText105(support);
  }else if(node.event==='cache'){
    const item=choice(['ball','ball','great','potion']);state.items[item]++;message=`Baú de suprimentos: ${ITEMS[item].name} +1.`;
  }else{
    const roll=rand(1,4);
    if(roll===1){const reward=rand(40,130);state.money+=reward;message=`Evento misterioso: você recebeu ₽ ${fmt(reward)}.`}
    else if(roll===2){state.items.ball++;message='Evento misterioso: uma Poké Bola extra foi encontrada.'}
    else if(roll===3){let healed=0;team.forEach(p=>{const before=p.hp;p.hp=Math.min(maxhp(p),p.hp+Math.round(maxhp(p)*.12));healed+=p.hp-before});message=`Evento misterioso: a equipe recuperou ${healed} PV.`}
    else{state.items.potion++;message='Evento misterioso: você encontrou uma Poção.'}
  }
  state.journey.progress++;
  state.journey.nodes[state.journey.progress-1].done=true;
  state.journey.lastEvent=message;
  addLog(message);
  save();render();schedule();
}
function startCampaignChallenge13(){
  const d=stageDescriptor13(),c=regionCatalog188(state);
  const ready=d.type==='gym'?c.gyms[d.index]&&gymReadyBase13(c.gyms[d.index]):d.type==='league'&&leagueReadyBase13();
  if(ready&&state.tactics39?.prep!==false&&state.team.some(p=>p.hp<maxhp(p)||p.status)){
    state.journey.lastEvent='Último posto de apoio: recuperação completa antes do líder.';
    visitCenter(true);return true;
  }
  if(d.type==='gym'){
    const g=c.gyms[d.index];
    if(g&&gymReadyBase13(g)){
      state.settings.chain=false;
      campaignAction('campaignGym',{dataset:{id:String(d.index)}});
      return true;
    }
  }else if(d.type==='league'){
    if(leagueReadyBase13()){
      state.settings.chain=false;
      campaignAction('campaignLeague',{dataset:{id:String(d.index)}});
      return true;
    }
  }else{
    state.settings.chain=false;
    state.journey.lastEvent='A campanha principal foi concluída. O percurso especial está disponível para exploração futura.';
    save();render();
    return true;
  }
  // A trilha só termina quando os requisitos reais do desafio também foram atingidos.
  state.journey.progress=Math.max(0,state.journey.total-1);
  state.journey.lastEvent='Última etapa concluída. Preparando o desafio do líder.';
  save();render();
  return false;
}
function processJourneyNode13(){
  if(!state.team.length||!canRunJourney66()||tab==='team'||state.battle||busy||centerVisit)return;
  const j=ensureJourney13();
  if(j.paused||!state.settings.chain)return;
  const living=state.team.filter(p=>p.hp>0);
  if(!living.length){visitCenter(true);return;}
  const node=currentNode13();
  if(!node){startCampaignChallenge13();return;}
  state.route=node.routeId;
  if(node.type==='battle')addBattleNode13(node);else eventNode13(node);
}

function journeyIcon13(node){
  if(node.type==='battle')return node.event==='trainer'?'⚔':'🌿';
  return ({coins:'◈',supply:'◉',rest:'✚',cache:'▣',mystery:'✦'})[node.event]||'✦';
}
function journeyTrack13(){
  const j=ensureJourney13(),nodes=j.nodes;
  return `<div class="journey-track-shell"><div class="journey-track-head"><div><span class="eyebrow">PERCURSO ATÉ O PRÓXIMO DESAFIO</span><b>${esc(j.label)}</b></div><strong>${j.progress}/${j.total}</strong></div><div class="journey-track-scroll"><div class="journey-track-line">${nodes.map((n,i)=>`<div class="journey-node ${i<j.progress?'done':''} ${i===j.progress?'current':''} ${n.type==='battle'?'battle-node':'event-node'}" title="Etapa ${i+1} · ${n.type==='battle'?(({trainer:'Treinador',boss:'Chefe intermediário',rare:'Encontro raro',legend:'Evento lendário'}[n.event]||'Pokémon selvagem')):({coins:'Recompensa',supply:'Suprimentos',rest:'Descanso',cache:'Baú',mystery:'Evento aleatório',treasure:'Tesouro'}[n.event]||'Evento')}"><span>${journeyIcon13(n)}</span></div>`).join('')}<div class="journey-finish ${j.progress>=j.total?'done':''}" title="Desafio do ginásio">🏆</div></div></div><div class="journey-track-foot"><span>${j.progress>=j.total?'Percurso concluído · desafio preparado':j.progress===0?'Início do percurso':`Etapa ${Math.min(j.total,j.progress+1)} de ${j.total}`}</span><span>${j.attempts?`Tentativas: ${j.attempts+1}`:'Primeira tentativa'}</span></div></div>`;
}

function expeditionArena13(){
  let html=arenaBase13();
  if(!state.battle){
    const node=currentNode13();
    const label=!node?'Desafio do ginásio':node.type==='battle'?(node.event==='trainer'?'Treinador à frente':'Pokémon selvagem à frente'):({coins:'Recompensa no caminho',supply:'Suprimentos encontrados',rest:'Ponto de descanso',cache:'Baú encontrado',mystery:'Evento surpresa'}[node.event]||'Próximo evento');
    html=html.replace(/<div class="stage-ready">[\s\S]*?<\/div>/,`<div class="stage-ready journey-ready"><span class="eyebrow">${node?`ETAPA ${node.index+1} / ${state.journey.total}`:'PERCURSO'}</span><h2>${label}</h2><p>${esc(state.journey?.lastEvent||'A equipe está se preparando para o próximo evento.')}</p><span class="auto-stamp">AVANÇO AUTOMÁTICO</span></div>`);
  }else{
    const b=state.battle;
    if(b.journeyTrainer){html=html.replace('ADVERSÁRIO SELVAGEM','TREINADOR ADVERSÁRIO').replace(`${route().name}</span>`,`Treinador · ${route().name}</span>`)}
    let hudCount=0;html=html.replace(/(<div><small>[^<]*<\/small><b>[^<]*<\/b>)/g,match=>{hudCount++;const mon=hudCount===1?b.enemy:current();return `${match}<small class="hud-cp">CP ${cp13(mon)} · IV ${mon===b.enemy&&b.kind==='wild'&&!b.journeyTrainer&&typeof scannerUnlocked119==='function'&&!scannerUnlocked119()?'não escaneado':ivPercent13(mon)+'%'}</small>`});
  }
  return html;
}
arena=expeditionArena13;

adventure=function(){
  const b=state.battle,j=ensureJourney13(),d=stageDescriptor13(),node=currentNode13();
  const battleStatus=b?(b.paused?(b.enemy.shiny?'Shiny encontrado · aguardando sua decisão':'Combate pausado'):'Combate automático em andamento'):(j.paused?'Percurso pausado':`Próximo evento em instantes · ${j.progress}/${j.total}`);
  const captureControls=b&&b.kind==='wild'&&!b.journeyTrainer?`<button data-act="capture" data-item="ball" ${busy||!state.items.ball?'disabled':''}>Poké Bola · ${state.items.ball}</button><button data-act="capture" data-item="great" ${busy||!state.items.great?'disabled':''}>Great Ball · ${state.items.great}</button>`:'';
  const pauseLabel=j.paused?'▶ Retomar percurso':'Ⅱ Pausar percurso';
  const battleCopy=b?(b.enemy.shiny?'Um Pokémon shiny apareceu. Você pode tentar capturá-lo ou retomar o combate automático.':b.journeyTrainer?'O adversário é um treinador: captura indisponível. A equipe escolhe golpes e substituições automaticamente.':'Encontro selvagem: combate automático. A captura é opcional e permanece sob seu controle.'):'O percurso avança sozinho por etapas adaptadas ao desafio. Batalhas, capturas e eventos acontecem automaticamente; se toda a equipe desmaiar, a enfermeira recupera o time e a etapa atual será repetida.';
  return title('Jornada automática','Prepare a equipe e acompanhe o percurso. Não é necessário iniciar batalhas manualmente.','PERCURSO')+
    `<div class="journey-panel card">${journeyTrack13()}<div class="journey-summary-row"><div><small>DESAFIO FINAL</small><b>${esc(d.label)}</b></div><div><small>ETAPA ATUAL</small><b>${Math.min(j.progress+1,j.total)} / ${j.total}</b></div><div><small>MOEDAS</small><b>₽ ${fmt(state.money)}</b></div></div></div>`+
    `<div class="card stage-card">${arena()}<div class="battle-toolbar"><div class="switches"><span class="auto-indicator"><i>●</i> 100% AUTOMÁTICO · SEM PP</span>${b&&b.kind==='wild'&&!b.journeyTrainer?`<label class="assist-toggle"><input type="checkbox" data-setting="autoCapture" ${state.settings.autoCapture?'checked':''}> Captura assistida</label>`:''}<button class="mini" data-act="${j.paused?'startExpedition':'pauseExpedition'}">${pauseLabel}</button></div><div class="speed"><small>Velocidade</small>${[1,2,3].map(n=>`<button class="mini ${state.speed===n?'selected':''}" data-act="speed" data-n="${n}">${n}×</button>`).join('')}</div></div><div class="auto-status"><div class="auto-status-copy"><b>${battleStatus}</b><small>${esc(battleCopy)}</small></div><div class="battle-actions">${captureControls}${b?`<button class="mini" data-act="toggleBattlePause">${b.paused?'▶ Retomar combate':'Ⅱ Pausar combate'}</button>`:''}<button class="mini" data-tab="bag">Mercado</button></div></div></div>`+
    `<div class="journey-quick-actions"><button data-tab="team">Coleção / PC</button><button data-tab="bag">Mercado e suprimentos</button><button data-act="center" ${b||busy?'disabled':''}>Visitar enfermeira</button></div>`+
    `<div class="card compact"><div class="cardhead"><h2>Registro do percurso</h2><span class="small muted">${log.length} acontecimentos recentes</span></div><div class="log" id="battlelog">${log.length?log.map(l=>`<div>${esc(l)}</div>`).join(''):'<div>O percurso começará assim que seu primeiro Pokémon for escolhido.</div>'}</div></div>`;
};

function ivSummary13(p){return `CP ${cp13(p)} · IV ${ivPercent13(p)}%`}
monCard=function(p,inTeam){
  const protectedMon=p.shiny||LEGENDARY_IDS_13.has(p.n)||state.favorites.includes(p.uid)||state.training?.uid===p.uid||nurseryHas(p.uid);
  const sellValue=Math.max(25,Math.round(cp13(p)*.22+ivPercent13(p)*3.2+p.lv*7));
  return `<div class="mon-card ${p.uid===state.active?'leader':''} ${p.shiny?'shiny-mon':''}" draggable="${!state.battle&&state.training?.uid!==p.uid&&!nurseryHas(p.uid)}" data-mon="${p.uid}" data-origin="${inTeam?'team':'box'}"><div class="row between">${type(p)}<button class="star mini" data-act="favorite" data-uid="${p.uid}" title="Favoritar">${state.favorites.includes(p.uid)?'★':'☆'}</button></div><button class="mon-portrait" data-act="details" data-uid="${p.uid}">${spr(p,inTeam?1.35:.95)}</button><b>${DB[p.n].name}${p.shiny?' ✧':''}</b><small>Nv. ${p.lv} ${p.uid===state.active?'· Líder':''} ${statusBadge(p)}</small><div class="mon-quality"><b>CP ${cp13(p)}</b><span>IV ${ivPercent13(p)}% · ${ivRank13(p)}</span></div>${hp(p)}${xp(p)}<div class="mon-actions">${inTeam?`<button data-act="active" data-uid="${p.uid}" ${state.battle||state.active===p.uid||!p.hp?'disabled':''}>Líder</button><button data-act="deposit" data-uid="${p.uid}" ${state.battle||state.team.length<=1?'disabled':''}>PC</button>`:`<button data-act="withdraw" data-uid="${p.uid}" ${state.battle||state.team.length>=6||(state.training?.uid===p.uid||nurseryHas(p.uid))?'disabled':''}>${state.training?.uid===p.uid?'Treinando':nurseryHas(p.uid)?'Na creche':'Equipe +'}</button><button class="sell-mon" data-act="sellMon13" data-uid="${p.uid}" ${protectedMon?'disabled title="Shiny, lendário, favorito ou ocupado fica protegido."':''}>${protectedMon?'Protegido':`Vender · ₽ ${fmt(sellValue)}`}</button>`}</div></div>`;
};
team=function(){
  let pool=state.box.filter(p=>{
    const cp=cp13(p),iv=ivPercent13(p),name=DB[p.n].name.toLowerCase();
    return name.includes(teamQuery.toLowerCase())&&(teamFilter==='all'||teamFilter==='shiny'&&p.shiny||teamFilter==='favorite'&&state.favorites.includes(p.uid)||teamFilter==='highiv'&&iv>=80||teamFilter==='lowiv'&&iv<40||Object.hasOwn(types,teamFilter)&&DB[p.n].code.includes(teamFilter))&&(!teamCpMin13||cp>=Number(teamCpMin13))&&(!teamCpMax13||cp<=Number(teamCpMax13))&&(!teamIvMin13||iv>=Number(teamIvMin13));
  });
  if(teamSort==='level')pool.sort((a,b)=>b.lv-a.lv);else if(teamSort==='name')pool.sort((a,b)=>DB[a.n].name.localeCompare(DB[b.n].name));else if(teamSort==='cp')pool.sort((a,b)=>cp13(b)-cp13(a));else if(teamSort==='lowcp')pool.sort((a,b)=>cp13(a)-cp13(b));else if(teamSort==='iv')pool.sort((a,b)=>ivPercent13(b)-ivPercent13(a));else pool.reverse();
  const avg=state.team.length?Math.round(state.team.reduce((s,p)=>s+p.lv,0)/state.team.length):0;
  return title('Coleção Pokémon','Compare CP e IV, organize a equipe e venda exemplares comuns que não deseja manter.','COLEÇÃO')+
    `<div class="card team-panel"><div class="cardhead"><h2>Equipe ativa</h2><span class="pill">${state.team.length}/6 · Nv. médio ${avg}</span></div><div class="team-grid" data-drop="team">${state.team.map(p=>monCard(p,true)).join('')}${Array.from({length:6-state.team.length},()=>'<div class="empty-slot">+<small>Espaço livre</small></div>').join('')}</div></div>`+
    `<div class="card"><div class="cardhead"><h2>PC · Reserva</h2><span class="pill">${state.box.length} Pokémon</span></div><div class="filterbar collection-filters"><input type="text" id="teamSearch" placeholder="Pesquisar Pokémon" value="${esc(teamQuery)}"><select id="teamFilter"><option value="all">Todos</option><option value="favorite" ${teamFilter==='favorite'?'selected':''}>Favoritos</option><option value="shiny" ${teamFilter==='shiny'?'selected':''}>Shinies</option><option value="highiv" ${teamFilter==='highiv'?'selected':''}>IV ≥ 80%</option><option value="lowiv" ${teamFilter==='lowiv'?'selected':''}>IV abaixo de 40%</option>${Object.entries(types).map(([k,v])=>`<option value="${k}" ${teamFilter===k?'selected':''}>${v}</option>`).join('')}</select><select id="teamSort"><option value="recent">Recentes</option><option value="cp" ${teamSort==='cp'?'selected':''}>Maior CP</option><option value="lowcp" ${teamSort==='lowcp'?'selected':''}>Menor CP</option><option value="iv" ${teamSort==='iv'?'selected':''}>Melhor IV</option><option value="level" ${teamSort==='level'?'selected':''}>Nível</option><option value="name" ${teamSort==='name'?'selected':''}>Nome</option></select><label>CP mínimo<input type="number" min="0" id="teamCpMin13" value="${esc(teamCpMin13)}" placeholder="0"></label><label>CP máximo<input type="number" min="0" id="teamCpMax13" value="${esc(teamCpMax13)}" placeholder="Sem limite"></label><label>IV mínimo %<input type="number" min="0" max="100" id="teamIvMin13" value="${esc(teamIvMin13)}" placeholder="0"></label></div><div class="collection-summary"><span>${pool.length} resultado(s)</span><span>CP e IV são individuais; shinies recebem uma distribuição de IV superior.</span></div><div class="pc-grid" data-drop="box">${pool.map(p=>monCard(p,false)).join('')||'<div class="empty-slot">Nenhum Pokémon corresponde aos filtros.</div>'}</div></div>`;
};

function sellable13(p){return !!p&&state.box.some(x=>x.uid===p.uid)&&!p.shiny&&!LEGENDARY_IDS_13.has(p.n)&&!state.favorites.includes(p.uid)&&state.training?.uid!==p.uid&&!nurseryHas(p.uid)}
function sellPrice13(p){return Math.max(25,Math.round(cp13(p)*.22+ivPercent13(p)*3.2+p.lv*7))}
function sellPokemon13(uid){const p=state.box.find(x=>x.uid===uid);if(!sellable13(p)){notify('Este Pokémon está protegido ou não está na reserva.');return false}const value=sellPrice13(p);state.box=state.box.filter(x=>x.uid!==uid);state.money+=value;addLog(`${DB[p.n].name} foi vendido por ₽ ${fmt(value)}.`);notify(`${DB[p.n].name} vendido por ₽ ${fmt(value)}.`);pendingSellUid13=null;closeModal();save();render();return true}

bag=function(){
  const quick=`<div class="card market-quick"><div class="cardhead"><h2>Mercado de Pokébolas</h2><b class="gold">₽ ${fmt(state.money)}</b></div><p class="muted small">Reabasteça antes de continuar o percurso. Pacotes maiores economizam tempo, não alteram a chance de captura.</p><div class="market-quick-grid"><div class="itemcard"><b>Poké Bola</b><small>${state.items.ball} disponíveis · ₽ ${ITEMS.ball.cost} cada</small><div class="controls"><button data-act="buy" data-item="ball" data-count="1" ${state.money<ITEMS.ball.cost?'disabled':''}>+1</button><button data-act="buy" data-item="ball" data-count="5" ${state.money<ITEMS.ball.cost*5?'disabled':''}>+5</button><button data-act="buy" data-item="ball" data-count="10" ${state.money<ITEMS.ball.cost*10?'disabled':''}>+10</button></div></div><div class="itemcard"><b>Great Ball</b><small>${state.items.great} disponíveis · ₽ ${ITEMS.great.cost} cada</small><div class="controls"><button data-act="buy" data-item="great" data-count="1" ${state.money<ITEMS.great.cost?'disabled':''}>+1</button><button data-act="buy" data-item="great" data-count="5" ${state.money<ITEMS.great.cost*5?'disabled':''}>+5</button><button data-act="buy" data-item="great" data-count="10" ${state.money<ITEMS.great.cost*10?'disabled':''}>+10</button></div></div></div></div>`;
  const base=bagBase13();
  const marker='<div class="card"><div class="cardhead"><h2>Seu inventário';
  return base.includes(marker)?base.replace(marker,quick+marker):base+quick;
};

const damageBase13=damage;
damage=function(a,e,t,power,move=null){
  const result=damageBase13(a,e,t,power,move);
  if(result?.d>0){const atkFactor=1+(((a?.ivs?.atk??15)-15)*.004);const defFactor=1+(((e?.ivs?.def??15)-15)*.004);result.d=Math.max(1,Math.round(result.d*atkFactor/Math.max(.8,defFactor)));}
  return result;
};

capture=function(item){
  const b=state.battle;
  if(!b||b.kind!=='wild')return captureBase13(item);
  if(b.journeyTrainer){notify('Capturas não estão disponíveis em batalhas contra treinadores.');return;}
  const enemy=copy(b.enemy),isJourney=!!b.journeyNode,before=new Set([...state.team,...state.box].map(p=>p.uid));
  captureBase13(item);
  if(!state.battle){
    const captured=[...state.team,...state.box].find(p=>!before.has(p.uid));
    if(captured){
      const ratio=enemy.hp/Math.max(1,maxhp(enemy));captured.ivs=copy(enemy.ivs||rollIVs13(enemy.shiny));captured.hp=Math.max(1,Math.round(maxhp(captured)*ratio));
      if(isJourney){state.routeWins[state.route]=(state.routeWins[state.route]||0)+1;state.journey.progress=Math.min(state.journey.total,state.journey.progress+1);state.journey.nodes[state.journey.progress-1].done=true;state.journey.lastEvent=`${DB[captured.n].name} capturado · CP ${cp13(captured)} · IV ${ivPercent13(captured)}%.`;addLog(`A captura também concluiu esta etapa do percurso. ${state.journey.lastEvent}`);}
      else addLog(`IVs do encontro preservados: CP ${cp13(captured)} · IV ${ivPercent13(captured)}%.`);
      save();render();schedule();
    }
  }
};

endBattle=function(win){
  const b=state.battle;
  if(!b)return;
  if(b.journeyNode){
    if(win){
      state.journey.progress=Math.min(state.journey.total,state.journey.progress+1);
      state.journey.nodes[state.journey.progress-1].done=true;
      state.journey.lastEvent=b.journeyTrainer?'Treinador derrotado. A equipe avançou para a próxima etapa.':'Batalha vencida. A equipe avançou para a próxima etapa.';
      if(b.journeyTrainer){
        endBattleBase13(true);state.money+=120;addLog('Recompensa de treinador: +₽ 120.');
        const full=(b.routeTrainer86?.team?.length||0)>=5;
        const recovered=fieldRest105(.40,.25,full);
        state.journey.lastEvent='Treinador derrotado · cuidado da equipe: '+fieldRestText105(recovered);
        addLog(state.journey.lastEvent);save();render();schedule();return;
      }
      endBattleBase13(true);return;
    }
    retryJourney105();
    endBattleBase13(false);
    return;
  }
  if(hoennLeague303(state)&&b.kind==='league'){
    // The League receipt transaction owns the stage switch. Preserve completed
    // native preparation on loss and do not run the generic stage reset twice.
    endBattleBase13(win);return;
  }
  if(campaignBattle(b)){
    const oldBadges=state.campaign.badges,oldLeague=state.campaign.league;
    if(!win)leaderRetry105();
    endBattleBase13(win);
    if(win&&(state.campaign.badges!==oldBadges||state.campaign.league!==oldLeague)){
      state.journey=freshJourney13(state);state.journey.paused=tab==='team';state.settings.chain=!state.journey.paused;if(tab==='center')tab='adventure';state.route=stageDescriptor13().routes[0]||'victory';addLog(state.journey.paused?'A equipe está em edição segura.':'Novo percurso automático preparado.');save();render();schedule();
    }else if(!win){
      state.settings.chain=true;state.journey.paused=false;
      if(centerVisit){centerVisit.resume=true;tab='center';schedule();}
      else{visitCenter(true);}
    }
    return;
  }
  endBattleBase13(win);
};

schedule=function(){
  clearTimeout(timer);
  if(!state?.team?.length||busy)return;
  if(tab==='center'){scheduleBase13();return;}
  if(state.battle?.journeyTrainer){const b=state.battle;if(b.paused||tab!=='adventure')return;timer=setTimeout(()=>{if(state.battle!==b||b.paused||tab!=='adventure')return;const active=current(),enemy=b.enemy;if(!active||active.hp<=0){if(!autoSwitchFainted(enemy)){endBattle(false);return}}const tactical=tacticalSwitch11(current(),enemy);if(tactical){state.active=tactical.uid;b.autoSwitchCount=(b.autoSwitchCount||0)+1;ensureProfile();state.profile.metrics.autoSwitches++;addLog(`${DB[tactical.n].name} entrou automaticamente para enfrentar o treinador.`);counter();return}const best=chooseAutoMove(current(),enemy);attack(best.id)},850/state.speed);return;}
  if(state.battle){scheduleBase13();return;}
  if(tab!=='adventure')return;
  const j=ensureJourney13();
  if(j.paused||!state.settings.chain)return;
  if(!state.team.some(p=>p.hp>0)){visitCenter(true);return;}
  if(j.progress>=j.total){timer=setTimeout(()=>{if(tab==='adventure'&&!state.battle&&!j.paused)startCampaignChallenge13()},650/state.speed);return;}
  timer=setTimeout(()=>{if(tab==='adventure'&&!state.battle&&!busy&&state.settings.chain&&!j.paused)processJourneyNode13()},900/state.speed);
};

routeOpen=function(r){return !!r&&(stageDescriptor13().routes.includes(r.id)||routeOpenBase13(r))};
gymReady=function(g){return !!g&&gymReadyBase13(g)&&state.journey?.stageType==='gym'&&state.journey?.progress>=state.journey?.total};
leagueReady=function(){return leagueReadyBase13()&&state.journey?.stageType==='league'&&state.journey?.progress>=state.journey?.total};
routeGymButton=function(){return `<span class="pill auto-gym-ready">Desafio automático ao concluir o percurso</span>`};
progressRoute=function(r,goal){
  if(!r)return '';
  const count=state.routeWins[r.id]||0,open=routeOpen(r),j=state.journey;
  const current=j?.nodes?.[j.progress]?.routeId===r.id;
  return `<div class="campaign-route"><div><b>${r.num}</b><small>${r.desc}</small><div class="progress"><i style="width:${Math.min(100,count/goal*100)}%"></i></div><small>${Math.min(goal,count)}/${goal} batalhas · ${count>=goal?'requisito cumprido':current?'no percurso atual':open?'aguardando percurso':'bloqueado'}</small></div><span class="pill">${current?'Automático':count>=goal?'✓':'◇'}</span></div>`;
};
progression=function(){
  return progressionBase13()
    .replace(/<button class="primary" data-act="campaignGym"[^>]*>[\s\S]*?<\/button>/g,'<span class="pill auto-gym-ready">O líder será enfrentado automaticamente ao concluir todas as etapas.</span>')
    .replace(/<button class="mini" data-act="campaignLeague"[^>]*>[\s\S]*?<\/button>/g,'<span class="pill auto-gym-ready">Desafio automático</span>')
    .replace(/<button data-act="goChallenge"[^>]*>[\s\S]*?<\/button>/g,'<span class="pill auto-gym-ready">Desafios extras serão integrados ao percurso em uma etapa futura.</span>')
    .replace(/Uma batalha especial para testar sua equipe, independente das insígnias\./g,'A progressão acontece pelo percurso automático; não é necessário iniciar batalhas manualmente.');
};

settings=function(){return settingsBase13().replace('Gameplay Híbrido 0.12.0 · combate 100% automático, iniciativa por prioridade e Velocidade, clima fixo por batalha, golpes táticos, críticos e trocas automáticas.','Gameplay Híbrido 0.13.0 · percurso automático com duração adaptada, eventos aleatórios, combate 100% automático, IV individual, CP e coleção filtrável.');};

centerPage=function(){
  return centerPageBase13().replace('A equipe recuperada!','Equipe recuperada!').replace('Voltar às etapas','Retornar ao percurso').replace('Você escolhe quando iniciar a próxima batalha.','O percurso será retomado automaticamente na etapa guardada.');
};
rightPanel=function(){return rightPanelBase13().replace('Selecione o Pokémon líder antes da próxima batalha.','O percurso e as batalhas avançam automaticamente. Você pode pausar para organizar a coleção ou comprar suprimentos.');};

function buyCount13(item,count){
  const v=ITEMS[item];if(!v||!['ball','great'].includes(item)||count!==10||state.money<v.cost*count)return false;
  state.money-=v.cost*count;state.items[item]+=count;notify(`Comprou ${count} × ${v.name}.`);commit();return true;
}
action=function(el){
  const a=el.dataset.act,uid=el.dataset.uid,item=el.dataset.item,count=Number(el.dataset.count);
  if(a==='starter'){
    state.journey=state.journey||freshJourney13(state);state.journey.paused=false;state.settings.chain=true;
    actionBase13(el);return;
  }
  if(a==='pauseExpedition'){
    state.journey.paused=true;state.settings.chain=false;if(state.battle)state.battle.paused=true;commit();return;
  }
  if(a==='startExpedition'){
    state.journey.paused=false;state.settings.chain=true;if(state.battle)state.battle.paused=false;commit();return;
  }
  if(a==='toggleBattlePause'){
    if(state.battle){state.battle.paused=!state.battle.paused;state.journey.paused=!!state.battle.paused;state.settings.chain=!state.journey.paused;commit();}return;
  }
  if(a==='returnRoute'){
    if(centerVisit?.phase==='healed'){centerVisit=null;tab='adventure';state.journey.paused=false;state.settings.chain=true;commit();}return;
  }
  if(a==='encounter'||a==='challenge'||a==='goChallenge'||a==='route'||a==='goRoute')return;
  if(a==='sellMon13'){
    const p=state.box.find(x=>x.uid===uid);if(!sellable13(p)){notify('Este Pokémon está protegido contra venda.');return;}
    pendingSellUid13=uid;const value=sellPrice13(p);
    showModal(`<div class="eyebrow">CONFIRMAR VENDA</div><h2>Vender ${esc(DB[p.n].name)}?</h2><div class="row">${spr(p,1.5)}<div><b>CP ${cp13(p)} · IV ${ivPercent13(p)}%</b><p class="muted small">Nv. ${p.lv} · ${ivRank13(p)}</p><strong class="gold">Você receberá ₽ ${fmt(value)}</strong></div></div><p class="muted small">A venda é permanente. Pokémon shiny, lendários, favoritos e Pokémon ocupados ficam protegidos nesta versão.</p><div class="controls"><button data-act="cancel">Cancelar</button><button class="danger" data-act="confirmSell13">Confirmar venda</button></div>`);return;
  }
  if(a==='confirmSell13'){sellPokemon13(pendingSellUid13);return;}
  if(a==='buy'&&count===10){if(!buyCount13(item,count))notify('Compra indisponível ou saldo insuficiente.');return;}
  if(a==='details'){actionBase13(el);const p=[...state.team,...state.box].find(x=>x.uid===uid);if(p&&$('modal'))$('modal').innerHTML=$('modal').innerHTML.replace('<p>EXP ',`<div class="evolution-panel iv-detail-panel"><b>Potencial individual</b><div class="iv-detail-grid"><span>CP <strong>${cp13(p)}</strong></span><span>IV total <strong>${ivPercent13(p)}%</strong></span><span>Ataque <strong>${p.ivs.atk}/31</strong></span><span>Defesa <strong>${p.ivs.def}/31</strong></span><span>PV <strong>${p.ivs.hp}/31</strong></span><span>Qualidade <strong>${ivRank13(p)}</strong></span></div>${p.shiny?'<small class="gold">✧ Shiny · distribuição de IV superior</small>':''}</div><p>EXP `);return;}
  actionBase13(el);
};

// Reassume automaticamente ao voltar à tela de percurso; navegar para PC/mercado pausa apenas a progressão entre nós.
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-tab]');
  if(el?.dataset.tab==='adventure'&&state?.team?.length&&!state.journey?.paused){state.settings.chain=true;setTimeout(()=>schedule(),0);}
});
document.addEventListener('change',e=>{
  if(e.target.id==='teamCpMin13'){teamCpMin13=e.target.value;render();}
  else if(e.target.id==='teamCpMax13'){teamCpMax13=e.target.value;render();}
  else if(e.target.id==='teamIvMin13'){teamIvMin13=e.target.value;render();}
});
document.addEventListener('input',e=>{
  if(['teamCpMin13','teamCpMax13','teamIvMin13'].includes(e.target.id)){
    const id=e.target.id,value=e.target.value;
    if(id==='teamCpMin13')teamCpMin13=value;else if(id==='teamCpMax13')teamCpMax13=value;else teamIvMin13=value;
  }
});

// Migração não destrutiva do save 0.12.0: IVs individuais e percurso 31 etapas.
for(const p of [...(state?.team||[]),...(state?.box||[]),...(state?.battle?[state.battle.enemy]:[])])ensureMonIV13(p);
ensureJourney13(state);
if(state?.team?.length){state.settings.autoBattle=true;state.settings.chain=!state.journey.paused;if(state.battle&&state.battle.journeyNode){state.route=state.battle.enemy?state.route:state.route;}save();render();schedule();}
