'use strict';
// Caderno de campo: rare quests, persistent reports and bounded odds.
const EVENT_QUESTS85=[
 {n:144,route:'celeste',badge:1,seen:12,league:0,title:'A promessa do gelo',hint:'Cristais gelados junto à costa indicam um guardião.',rate:1/90},
 {n:145,route:'port',badge:2,seen:20,league:0,title:'O coração da tempestade',hint:'Pulsos elétricos percorrem as ruínas do porto.',rate:1/90},
 {n:146,route:'volcano',badge:6,seen:40,league:0,title:'As cinzas do amanhecer',hint:'Uma pluma incandescente surge entre as rochas.',rate:1/90},
 {n:149,route:'victory',badge:8,seen:50,league:0,title:'O último voo',hint:'O cartógrafo relata a passagem de um dragão ancestral.',rate:1/65},
 {n:150,route:'hidden',badge:8,seen:60,league:5,title:'O núcleo do silêncio',hint:'Pulsos psíquicos reverberam na ilha além dos ecos.',rate:1/150},
 {n:151,route:'hidden',badge:8,seen:80,league:5,title:'O primeiro elo',hint:'Um eco delicado e inexplicável surge na região.',rate:1/200}
];
const EVENT_QUEST_MAP85=new Map(EVENT_QUESTS85.map(q=>[q.n,q]));
const EVENT_NEWS_PERIOD85=45*60*1000, EVENT_NEWS_WINDOW85=18*60*1000, EVENT_COOLDOWN85=30*60*1000;
const EVENT_SHINY_BASE85=1/128,EVENT_SHINY_NEWS85=1/48,EVENT_LEGEND_SHINY85=1/1024;
function hash85(x){x=(x|0)^0x9e3779b9;x=Math.imul(x^(x>>>16),0x21f0aaad);x=Math.imul(x^(x>>>15),0x735a2d97);return (x^(x>>>15))>>>0;}
const clampInt85=(n,min,max)=>Math.max(min,Math.min(max,Math.floor(Number(n)||0)));
function initEvents85(s,now=Date.now()){
 const e=s.events85;if(e?.version===1)return e;
 return s.events85={version:1,seed:Math.floor(Math.random()*4294967296)>>>0,epoch:now,active:0,records:{},news:null};
}
function normalizeEvents85(s){
 const e=initEvents85(s),now=Date.now();
 e.seed=clampInt85(e.seed,0,4294967295);e.epoch=clampInt85(e.epoch,0,now)||now;
 if(!EVENT_QUEST_MAP85.has(e.active))e.active=0;
 const raw=e.records&&typeof e.records==='object'?e.records:{};e.records={};
 for(const q of EVENT_QUESTS85){const r=raw[q.n];if(!r)continue;e.records[q.n]={attempts:clampInt85(r.attempts,0,1e8),coolUntil:clampInt85(r.coolUntil,0,now+EVENT_COOLDOWN85),found:clampInt85(r.found,0,1e8),shinyFound:clampInt85(r.shinyFound,0,1e8)};}
 if(!e.news||!Number.isInteger(e.news.period)||e.news.period<0||!ROUTES.some(r=>r.id===e.news.route)||!DB[e.news.n]||LEGENDARY_IDS_13.has(e.news.n))e.news=null;
 return s;
}
const blankBase85=blank;blank=function(){const s=blankBase85();initEvents85(s);return s;};
const normalizeBase85=normalize;normalize=function(s){return normalizeEvents85(normalizeBase85(s));};
normalizeEvents85(state);
function record85(n,s=state){const e=initEvents85(s);return e.records[n]||(e.records[n]={attempts:0,coolUntil:0,found:0,shinyFound:0});}
function eligible85(q,s=state){return !!q&&s.campaign.badges>=q.badge&&s.campaign.league>=q.league&&new Set(s.seen).size>=q.seen;}
function phaseRoutes85(s=state){return stageDescriptor13(s).routes.filter(id=>ROUTES.some(r=>r.id===id));}
function questRoute85(q,s=state){
 const ids=phaseRoutes85(s);return ids.includes(q.route)?q.route:(ids.at(-1)||q.route);
}
function questLocation85(q,s=state){return s.campaign?.badges===8&&s.campaign?.league===5?'Circuito do Campeão · todos os habitats':routeTitle85(questRoute85(q,s));}
function routeTitle85(id){const r=ROUTES.find(r=>r.id===id),key=typeof worldKey42==='function'?worldKey42({routeId:id,index:0},id):null;return (r?.name||id)+(key&&WORLD_ART42[key]?' · '+WORLD_ART42[key][1]:'');}
function newsBoot345(){return window.PokemonLacosUnified345===true&&window.PokemonLacosNewsBoot339===true;}
function persistedNews345(a){
 try{const n=JSON.parse(readRaw99(KEY)||'null')?.events85?.news;return !!n&&n.period===a.period&&n.route===a.route&&n.n===a.n;}catch(_){return false;}
}
function newsReport85(s=state,now=Date.now()){
 const e=initEvents85(s,now);const period=Math.max(0,Math.floor((now-e.epoch)/EVENT_NEWS_PERIOD85)),starts=e.epoch+period*EVENT_NEWS_PERIOD85;
 if(e.news?.period!==period||typeof storyWildUnlocked143==='function'&&!storyWildUnlocked143(e.news?.n,s)){
  const accessible=ROUTES.filter(r=>r.badge!==undefined?(s.campaign?.badges||0)>=r.badge&&(s.campaign?.league||0)>=(r.league||0):(s.stats?.wins||0)>=(r.unlock||0)).map(r=>r.id);const ids=accessible.length?accessible:phaseRoutes85(s),rng=hash85(e.seed+period),id=ids[rng%Math.max(1,ids.length)]||'forest';
  const r=ROUTES.find(r=>r.id===id)||ROUTES[0],pool=typeof storyNewsPool143==='function'?storyNewsPool143(r,s):[...new Set([...r.day,...r.night,...r.rain])].filter(n=>DB[n]&&!LEGENDARY_IDS_13.has(n)&&n!==149);
  const next={period,route:id,n:pool[hash85(rng+1)%pool.length]||16};
  // The early boot renderer can read a provisional bulletin, but must not
  // persist a new bulletin drawn before companion/story availability is loaded.
  if(newsBoot345()&&typeof storyNewsPool143!=='function'){
   return {...next,starts,ends:starts+EVENT_NEWS_WINDOW85,nextAt:starts+EVENT_NEWS_PERIOD85,active:false,pendingBoot:true};
  }
  const old=e.news;
  e.news=next;
  if(s===state&&s.team?.length){
   save();
   // Native save is void and may refuse a transition or exhausted storage.
   // A deterministic preview is allowed, but a failed write must not become
   // a committed report in RAM or serve as an accepted new investigation.
   if(newsBoot345()&&!persistedNews345(next)){
    e.news=old;
    return {...next,starts,ends:starts+EVENT_NEWS_WINDOW85,nextAt:starts+EVENT_NEWS_PERIOD85,active:now<starts+EVENT_NEWS_WINDOW85,pendingStorage:true};
   }
  }
 }
 return {...e.news,starts,ends:starts+EVENT_NEWS_WINDOW85,nextAt:starts+EVENT_NEWS_PERIOD85,active:now<starts+EVENT_NEWS_WINDOW85};
}
function activeReport85(n,routeId,s=state,now=Date.now()){const a=newsReport85(s,now);return a.active&&a.route===routeId&&a.n===n;}
function shinyChance85(n,routeId,s=state,now=Date.now()){return LEGENDARY_IDS_13.has(n)?EVENT_LEGEND_SHINY85:activeReport85(n,routeId,s,now)?EVENT_SHINY_NEWS85:EVENT_SHINY_BASE85;}
function questChance85(q,node,s=state,now=Date.now()){
 if(!q)return 0;const e=initEvents85(s,now),r=record85(q.n,s);
 if(!q||!eligible85(q,s)||e.active!==q.n||r.coolUntil>now||!['wild','rare'].includes(node.event)||!(s.campaign?.badges===8&&s.campaign?.league===5?phaseRoutes85(s).includes(node.routeId):node.routeId===questRoute85(q,s)))return 0;
 return q.rate; // never guaranteed, even on a rare slot
}
function questActivate85(n,s=state){
 const q=EVENT_QUEST_MAP85.get(n),e=initEvents85(s);if(!eligible85(q,s))return false;e.active=e.active===n?0:n;return true;
}
function clearLegacyLegend85(j,s){
 if(!j||!Array.isArray(j.nodes))return j;
 for(const n of j.nodes){if(n.event==='legend'&&n.index>=j.progress+(s.battle?.journeyNode?1:0))n.event='wild';}
 return j;
}
const decorateBase85=decorateJourney27;decorateJourney27=function(j,s){return clearLegacyLegend85(decorateBase85(j,s),s);};
const freshBase85=freshJourney13;freshJourney13=function(s=state){return clearLegacyLegend85(freshBase85(s),{...s,battle:null});};
const ensureBase85=ensureJourney13;ensureJourney13=function(s=state){return clearLegacyLegend85(ensureBase85(s),s);};
// Match the visible route list to the actual natural evolution constraints. Prior captured or active Pokémon are untouched.
function harmonizeWildPools85(){
 if(typeof naturalStage86!=='function')return;
 for(const r of ROUTES){for(const key of ['day','night','rain'])if(Array.isArray(r[key]))r[key]=[...new Set(r[key].map(n=>naturalStage86(n,r.level[1])))];}
}
harmonizeWildPools85();
function minWildLevel85(n,lv,maxLv){
 if(typeof naturalStage86!=='function')return lv;
 for(let i=lv;i<=maxLv;i++)if(naturalStage86(n,i)===n)return i;
 return lv;
}
function normalPool85(r){let pool=randomPool13(r).filter(n=>DB[n]&&!LEGENDARY_IDS_13.has(n)&&n!==149);if(!pool.length)pool=[16];return pool;}
function rarePool85(r){return (({forest:[25,35,37,39,133],lake:[131,147,132,54],cave:[95,104,138,140],volcano:[126,58,77],victory:[147,148,143]})[r.id]||[83,115,123,127,133,137,147]).filter(n=>DB[n]&&!LEGENDARY_IDS_13.has(n)&&n!==149);}
const addBattleBase85=addBattleNode13;
addBattleNode13=function(node){
 if(!['wild','rare','legend'].includes(node?.event))return addBattleBase85(node);
 if(node.event==='legend')node.event='wild';
 const r=routeForNode13(node),e=initEvents85(state),q=EVENT_QUEST_MAP85.get(e.active),now=Date.now(),chance=questChance85(q,node,state,now),epic=chance>0&&Math.random()<chance;
 const d=stageDescriptor13(),rookie=typeof beginnerRange107==='function'&&beginnerRange107(r,d),relief=retryOffset105();
 // Ordinary first-chapter wild encounters honor the same curve and retry relief as trainers.
 const ramp=rookie||(typeof chapterRange107==='function'&&chapterRange107(r,d));
 const levels=ramp?[Math.max(1,ramp[0]-relief),Math.max(1,ramp[1]-relief)]:r.level;
 const pool=node.event==='rare'?rarePool85(r):normalPool85(r);
 const eligible=rookie&&node.event==='wild'?beginnerPool107(r,pool):pool;
 if(chance>0&&typeof guardianSearch171==='function')guardianSearch171(q,node,epic);
 const rawN=epic?q.n:choice(eligible);
 const level=epic?Math.min(levelCap(),r.level[1]+4):node.event==='rare'?Math.min(levelCap(),levels[1]):rand(levels[0],levels[1]);
 const n=epic||typeof naturalStage86!=='function'?rawN:naturalStage86(rawN,ramp?level:r.level[1]);
 const encounterLevel=ramp||epic||node.event==='rare'?level:minWildLevel85(n,level,r.level[1]);
 const shiny=Math.random()<shinyChance85(n,r.id,state,now),enemy=make(n,encounterLevel,shiny);
 const legend=epic&&LEGENDARY_IDS_13.has(n),dragon=epic&&n===149;
 state.route=r.id;
 state.battle={enemy,kind:'wild',turn:0,lastAllyMove:null,lastEnemyMove:null,paused:false,weather:weather(),stages:freshBattleStages12(),journeyNode:true,journeyIndex:state.journey.progress,journeyEvent:legend?'legend':dragon?'rare':node.event,journeyTrainer:false,autoSwitchCount:0};
 if(epic){
  const rec=record85(n);rec.attempts++;rec.found++;if(shiny)rec.shinyFound++;
  rec.coolUntil=now+EVENT_COOLDOWN85;
  state.battle.events85={kind:legend?'legend':'dragon',id:n,routeId:r.id};
 }
 seen(n);
 if(shiny){ensureProfile();state.profile.metrics.shinySeen++;}
 if(legend)state.depth27.legendSeen++;else if(dragon||node.event==='rare')state.depth27.rareSeen++;
 const label=legend?(shiny?'Lendário Shiny':'Lendário'):dragon?(shiny?'Dragão Shiny':'Encontro da missão'):shiny?'Pokémon Shiny':node.event==='rare'?'Encontro raro':'Encontro selvagem';
 state.journey.lastEvent=label+': '+DB[n].name+'!';
 addLog(state.journey.lastEvent);
 if(epic||shiny){notify(state.journey.lastEvent);state.battle.encounter85={started:now,kind:legend?'legend':dragon?'dragon':'shiny',label};}
 save();render();schedule();
};
function time85(ms){let min=Math.max(0,Math.ceil(ms/60000));return min>=60?Math.floor(min/60)+'h '+min%60+'min':min+' min';}
function newsPanel85(){
 const a=newsReport85(),now=Date.now(),name=DB[a.n]?.name||'Pokémon';
 return '<section class="card news85 '+(a.active?'news-live85':'')+'"><div class="news-emblem85">'+(a.active?spr({n:a.n,shiny:true},1.2):icon65('dex',42))+'</div><div><span class="eyebrow">REDE DE PESQUISA · POKÉDEX</span><h2>'+ (a.active?'Avistamento de '+esc(name):'Aguardando novos relatórios')+'</h2><p>'+(a.active?'Relatos de uma variante Shiny na '+esc(routeTitle85(a.route))+'. Chance por encontro com '+esc(name)+': <b>1 em 48</b> (normal: 1 em 128). Restam '+time85(a.ends-now)+'.':'Próximo relatório em '+time85(a.nextAt-now)+'.')+'</p><small>Avistamentos não garantem encontros nem capturas. A rota registrada permanece até o fim do boletim.</small></div><span class="news-status85">'+(a.active?'● ATIVO':'MONITORANDO')+'</span></section>';
}
function legendPanel85(){
 const e=initEvents85(state),now=Date.now();
 return '<section class="card events-board85"><div class="events-head85"><span class="eyebrow">GUILDA DO VALE · INVESTIGAÇÕES ESPECIAIS</span><h2>Segredos do Vale</h2><p>Ative uma missão de investigação por vez. O Pokémon só pode aparecer nos encontros selvagens da etapa indicada, por uma chance pequena e sem garantia. A jornada continua automaticamente. No pós-Liga, a investigação permanece ativa em todos os habitats do Circuito do Campeão (encontros selvagens e raros).</p></div><div class="events-grid85">'+EVENT_QUESTS85.map(q=>{
  const r=record85(q.n),open=eligible85(q),active=e.active===q.n,cool=r.coolUntil>now,owned=state.caught.includes(q.n),name=DB[q.n].name;
  return '<article class="event-tile85 '+(active?'event-selected85':'')+(open?'':' event-locked85')+'"><div class="event-top85"><span class="event-mon85">'+(open||owned?spr({n:q.n,shiny:false},1.25):'<span class="event-silhouette85">'+spr({n:q.n,shiny:false},1.25)+'</span>')+'</span><div><span class="eyebrow">'+(q.n===149?'DRAGÃO ANCESTRAL':'ENCONTRO LENDÁRIO')+'</span><h3>'+esc(q.title)+'</h3><b>'+esc(name)+'</b></div><span class="event-chip85">'+(active?'EM BUSCA':owned?'REGISTRADO':open?'DISPONÍVEL':'BLOQUEADO')+'</span></div><p>'+esc(q.hint)+'</p><small>'+q.badge+' insígnia(s) · '+q.seen+' espécies vistas'+(q.league?' · Liga concluída':'')+'</small>'+(open?'<div class="event-details85"><span>'+esc(questLocation85(q))+'</span><span>1 em '+Math.round(1/q.rate)+'</span><span>'+r.found+' encontro(s)</span></div><small class="event-cool85">'+(cool?'Novo rastreio em '+time85(r.coolUntil-now):'Rastreio disponível')+'</small>':'')+'<button type="button" class="'+(active?'primary':'')+'" data-act="eventsQuest85" data-id="'+q.n+'" '+(!open?'disabled':'')+'>'+ (active?'Encerrar investigação':open?'Iniciar investigação':'Requisitos pendentes')+'</button></article>';
 }).join('')+'</div><small class="muted">Após cada encontro especial, a mesma investigação entra em descanso de 30 min, capturado ou não. Shiny lendário: 1 em 1024 encontros lendários. Poké Bolas comuns continuam possíveis conforme suas regras de captura.</small></section>';
}
// Investigations have their own tab in the mission guild (quests80).
const dexBase85=dex;dex=function(){return newsPanel85()+dexBase85();};
const actionBase85=action;action=function(el){if(el?.dataset?.act==='openEvents85'){questPage80='events';if(typeof navigate77==='function')return navigate77('quests');tab='quests';render();schedule();return;}if(el?.dataset?.act==='eventsQuest85'){if(questActivate85(Number(el.dataset.id))){save();render();}return;}return actionBase85(el);};
const adventureBase85=adventure;adventure=function(){const h=adventureBase85(),e=initEvents85(state),q=EVENT_QUEST_MAP85.get(e.active),a=newsReport85();
 let p='';
 if(q){const r=record85(q.n),now=Date.now();const tracker='<div class="event-tracker85"><span>'+icon65('quests',26)+'</span><div><b>'+esc(q.title)+'</b><small>'+esc(questLocation85(q))+' · '+(r.coolUntil>now?'Rastreio em '+time85(r.coolUntil-now):'Investigação ativa')+'</small></div><button data-act="openEvents85">Investigações</button></div>';p+=typeof notice142==='function'?notice142(tracker,'Investigação'):tracker;}
 if(a.active&&a.route===route().id)p+='<div class="event-tracker85 report85"><span>'+icon65('shiny',24)+'</span><div><b>Avistamento Shiny: '+esc(DB[a.n].name)+'</b><small>Boletim ativo nesta etapa · '+time85(a.ends-Date.now())+'</small></div><button data-tab="dex">Pokédex</button></div>';
 return p+h;
};
const arenaBase85=arena;arena=function(){const h=arenaBase85(),b=state.battle,e=b?.encounter85;if(!e||!b.enemy||e.kind!=='dragon'||b.enemy.shiny||Date.now()-e.started>2600)return h;
 const label=esc(e.label),name=esc(DB[b.enemy.n].name),rare=b.enemy.shiny?'shiny':e.kind;
 const marker='<div class="encounter-beacon85 encounter-'+rare+'85" aria-label="'+label+': '+name+'"><span class="beacon-ring85"></span><span class="beacon-copy85"><small>ENCONTRO EXTRAORDINÁRIO</small><b>'+label+' · '+name+'</b></span></div>';
 return h.replace(/(<div class="arena [^"]*"[^>]*>)/,'$1'+marker);
};
let announced85=null;
const renderBase85=render;render=function(){const r=renderBase85(),b=state.battle;
 // Add entrance animation once per encounter, not every battle render.
 if(tab==='adventure'&&b?.encounter85&&b!==announced85){announced85=b;const arenaEl=document.querySelector('.arena');if(arenaEl){arenaEl.classList.add('event-intro85');}}
 return r;
};
if(state.team.length){ensureJourney13();newsReport85();save();render();}
