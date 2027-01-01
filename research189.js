'use strict';
// DEV: real ordinary field research, optional at a completed qualification
// route. A slot is earned by actual productive activity, never by wall time,
// reload, a button spam, offline time or changing the selected habitat.
const RESEARCH_STEP189=90000;
function researchNormalize189(s){
 const x=s.research189||{},clean=v=>Number.isSafeInteger(v)&&v>=0?Math.min(v,1e12):0,stages={};
 for(const key of QUALIFICATION_KEYS184){const y=x.stages?.[key];if(y)stages[key]={next:clean(y.next),spawned:clean(y.spawned),wins:clean(y.wins),losses:clean(y.losses),captures:clean(y.captures)};}
 const validRoute=regionCatalog188(s)?.routes.some(r=>r.id===x.route);
 s.research189={version:1,mode:x.mode==='hunt'?'hunt':'practice',route:validRoute?x.route:null,stages};return s;
}
const researchBlank189=blank,researchNorm189=normalize;
blank=function(){return researchNormalize189(researchBlank189());};
normalize=function(s){return researchNormalize189(researchNorm189(s));};
researchNormalize189(state);
function researchData189(s=state){return s.research189||researchNormalize189(s).research189;}
function researchStage189(s=state){const d=researchData189(s),key=s.journey.stageKey;return d.stages[key]||(d.stages[key]={next:0,spawned:0,wins:0,losses:0,captures:0});}
function researchActive189(s=state){return Math.max(0,Math.floor(s.trainer183?.stages?.[s.journey?.stageKey]?.active||0));}
function researchRouteOpen189(r,s=state){
 return !!r&&r.id!=='hidden'&&(stageDescriptor13(s).routes.includes(r.id)||(r.badge!==undefined?(s.campaign.badges>=r.badge&&s.campaign.league>=(r.league||0)):s.stats.wins>=r.unlock));
}
function researchSpecies189(n,s=state){return !!DB[n]&&regionContentEnabled181(n,s)&&!LEGENDARY_IDS_13.has(n)&&n!==149&&!isPatrolFossil129(n)&&storyWildUnlocked143(n,s);}
function researchPool189(r,s=state){
 // Never borrow another habitat's fallback or use rare/event tables.
 if(sandboxRegion221(s))return window.PokemonLacosJohtoSandboxApi221.pool(r,s).filter(n=>researchSpecies189(n,s));
 const native=new Set([...(r.day||[]),...(r.night||[]),...(r.rain||[])]);
 return [...new Set(normalPool85(r).filter(n=>native.has(n)&&researchSpecies189(n,s)))];
}
function researchSelected189(s=state){const d=researchData189(s),cat=regionCatalog188(s);if(!cat)return null;const r=cat.routes.find(r=>r.id===d.route);return researchRouteOpen189(r,s)?r:cat.routes.find(r=>r.id===stageDescriptor13(s).routes[0]&&researchRouteOpen189(r,s))||null;}
function researchReady189(s=state){return qualificationPending184(s)&&researchData189(s).mode==='hunt'&&researchActive189(s)>=researchStage189(s).next&&!!researchSelected189(s);}
function verifiedHunt189(b,s=state){
 const x=b?.prep184,cat=regionCatalog188(s),r=cat?.routes.find(r=>r.id===x?.route),rec=s.research189?.stages?.[x?.stage];
 if(!(x?.mode==='hunt'&&qualificationEnabled184(s)&&s.journey.progress>=s.journey.total&&x.stage===s.journey.stageKey&&x.route===s.route&&researchRouteOpen189(r,s)&&b.kind==='wild'&&b.journeyTrainer===false&&!b.journeyNode&&!b.events85&&!b.investigation91&&!b.storyFinal97&&!b.raid124Token&&!b.rematch103&&!b.tower100&&researchSpecies189(b.enemy?.n,s)&&Number.isInteger(x.speed)&&x.speed>=1&&x.speed<=3&&Number.isSafeInteger(x.ordinal)&&x.ordinal>=1&&rec?.spawned===x.ordinal))return false;
 // Check base species and its level-dependent, legitimate natural form.
 const pool=sandboxRegion221(s)?johtoHabitat214(r.id,{rehearsal:true,region:'johto',badges:s.campaign.badges,league:s.campaign.league,hour:b.johtoSource221?.hour,initialId:s.sandbox221.initialId,completedQuests:JOHTO_COMPANION223.filter(a=>s.companion136?.claimed?.[a.id]?.n===a.n).map(a=>a.id)},b.weather,'wild',s)?.species||[]:[...(r.day||[]),...(r.night||[]),...(r.rain||[])];
 return pool.includes(x.base)&&researchSpecies189(x.base,s)&&(sandboxRegion221(s)?x.base:naturalStage86(x.base,x.naturalLevel))===b.enemy.n&&Number.isInteger(x.naturalLevel)&&x.naturalLevel>=1&&x.naturalLevel<=100;
}
const researchPracticeBase189=verifiedPractice184;verifiedPractice184=function(b,s=state){return researchPracticeBase189(b,s)||verifiedHunt189(b,s);};
const researchRecordBase189=recordPractice184;
recordPractice184=function(b,s=state,win=true){if(verifiedHunt189(b,s)){const d=researchStage189(s),k=win?'wins':'losses';d[k]++;return true;}return researchRecordBase189(b,s,win);};
const researchCaptureBase189=recordCapture24;
recordCapture24=function(...a){if(verifiedHunt189(state.battle))researchStage189().captures++;return researchCaptureBase189(...a);};
function researchEncounter189(){
 if(!researchReady189()||state.battle||busy||centerVisit||SAVE99.blocked||!state.settings.chain||state.journey.paused)return false;
 const lead=state.team.find(p=>p.uid===state.active&&p.hp>0)||state.team.find(p=>p.hp>0);
 if(!lead){visitCenter(true);return true;}
 const r=researchSelected189(),pool=researchPool189(r),cap=levelCap();
 if(!pool.length)return false;
 const base=choice(pool),lo=Math.max(1,Math.min(cap,r.level[0])),hi=Math.max(lo,Math.min(cap,r.level[1])),lv=rand(lo,hi),n=sandboxRegion221(state)?base:naturalStage86(base,lv);
 if(!researchSpecies189(n))return false;
 const before=copy(state),beforeLog=log.slice(),raw=readRaw99(KEY),now=Date.now(),shiny=Math.random()<shinyChance85(n,r.id,state,now),e=make(n,minWildLevel85(n,lv,hi),shiny),rec=researchStage189();
 rec.spawned++;rec.next=researchActive189()+RESEARCH_STEP189;
 state.active=lead.uid;state.route=r.id;
 state.battle={enemy:e,kind:'wild',region188:regionId188(state),...(sandboxRegion221(state)?{johtoSource221:{method:'wild',route:r.id,hour:new Date(Date.now()+state.clockOffset).getHours()}}:{}),turn:0,lastAllyMove:null,lastEnemyMove:null,paused:false,weather:weather(),stages:freshBattleStages12(),journeyNode:false,journeyTrainer:false,autoSwitchCount:0,prep184:{mode:'hunt',stage:state.journey.stageKey,route:r.id,speed:state.speed,base,naturalLevel:lv,ordinal:rec.spawned}};
 seen(n);if(shiny){ensureProfile();state.profile.metrics.shinySeen++;state.battle.encounter85={started:now,kind:'shiny',label:'Pokémon Shiny'};}
 state.journey.lastEvent='Pesquisa de campo · '+DB[n].name+(shiny?' Shiny':'');
 addLog(state.journey.lastEvent+' · encontro selvagem, captura permitida.');save();
 const persisted=parseSave99(readRaw99(KEY));
 if(!persisted||persisted.battle?.enemy?.uid!==e.uid||persisted.research189?.stages?.[state.journey.stageKey]?.next!==rec.next||persisted.research189?.stages?.[state.journey.stageKey]?.spawned!==rec.spawned){
  // No reroll from storage failure, no unsaved encounter or debit.
  state=before;log=beforeLog;if(raw&&readRaw99(KEY)!==raw&&parseSave99(raw))preserve99(KEY,raw);
  state.journey.paused=true;state.settings.chain=false;notify('Pesquisa não salva. A jornada foi pausada para preservar seu progresso.');render();return true;
 }
 if(shiny)notify(state.journey.lastEvent);render();schedule();return true;
}
const researchStartBase189=startCampaignChallenge13;
startCampaignChallenge13=function(...a){if(researchReady189()&&researchEncounter189())return true;return researchStartBase189(...a);};
const researchActionBase189=action;
action=function(el){const a=el?.dataset?.act;
 if(a==='researchMode189'||a==='researchRoute189'){
  if(!qualificationEnabled184()||SAVE99.blocked||busy){notify('Aguarde o fim do turno para programar a preparação.');return false;}
  const d=researchData189(),old=copy(d);
  if(a==='researchMode189'){if(!['practice','hunt'].includes(el.dataset.id))return false;d.mode=el.dataset.id;}
  else {const r=regionCatalog188(state).routes.find(r=>r.id===el.dataset.id);if(!researchRouteOpen189(r))return false;d.route=r.id;d.mode='hunt';}
  save();const raw=parseSave99(readRaw99(KEY));if(!raw||raw.research189?.mode!==d.mode||raw.research189?.route!==d.route){state.research189=old;notify('Preferência não salva.');return false;}
  notify('Preparação programada para o próximo encontro.');render();return true;
 }
 return researchActionBase189(el);
};
const researchProgress189=progression;
function publicResearchPanel335(h){if(!qualificationPending184())return h;const d=researchData189(),r=researchSelected189(),s=researchStage189(),remaining=Math.max(0,s.next-researchActive189());return '<section class="card trainer183-panel"><div class="eyebrow">PESQUISA DE CAMPO</div><h2>Escolha como preparar a equipe</h2><p>Escolha treino automático ou pesquisa: um encontro selvagem comum a cada 90 segundos de atividade real. Captura com suas próprias bolas e ganhos reduzidos.</p><div class="row between"><button class="'+(d.mode==='practice'?'primary':'mini')+'" data-act="researchMode189" data-id="practice">Treinar</button><button class="'+(d.mode==='hunt'?'primary':'mini')+'" data-act="researchMode189" data-id="hunt">Pesquisar habitat</button><small>'+ (remaining?Math.ceil(remaining/1000)+'s de atividade até novo encontro':'Encontro disponível ao concluir a travessia')+'</small></div>'+(d.mode==='hunt'?'<div class="row" style="flex-wrap:wrap;gap:5px">'+regionCatalog188(state).routes.filter(x=>researchRouteOpen189(x)).map(x=>'<button class="'+(r?.id===x.id?'primary':'mini')+'" data-act="researchRoute189" data-id="'+esc(x.id)+'">'+esc(routeTitle85(x.id))+'</button>').join('')+'</div>':'')+'<small>'+s.spawned+' encontros · '+s.captures+' capturas neste trecho</small></section>'+h;};

progression=function(...a){const h=researchProgress189(...a);if(publicKanto335(state))return publicResearchPanel335(h);if(!qualificationEnabled184())return h;const d=researchData189(),r=researchSelected189(),s=researchStage189(),remaining=Math.max(0,s.next-researchActive189());return '<section class="card trainer183-panel"><div class="eyebrow">PESQUISA DE CAMPO · PRÉVIA</div><h2>Escolha como preparar a equipe</h2><p>O treino mantém a equipe ativa. A pesquisa libera um encontro selvagem comum a cada 90 segundos de atividade real, não de relógio parado. Você pode capturá-lo com suas próprias bolas; não há chefes, fósseis ou atalhos de história. Os ganhos de combate são reduzidos durante a qualificação.</p><div class="row between"><button class="'+(d.mode==='practice'?'primary':'mini')+'" data-act="researchMode189" data-id="practice">Treinar</button><button class="'+(d.mode==='hunt'?'primary':'mini')+'" data-act="researchMode189" data-id="hunt">Pesquisar habitat</button><small>'+ (remaining?Math.ceil(remaining/1000)+'s de atividade até novo encontro':'Encontro disponível ao concluir a travessia')+'</small></div><div class="row" style="flex-wrap:wrap;gap:5px">'+regionCatalog188(state).routes.filter(x=>researchRouteOpen189(x)).map(x=>'<button class="'+(r?.id===x.id?'primary':'mini')+'" data-act="researchRoute189" data-id="'+esc(x.id)+'">'+esc(routeTitle85(x.id))+'</button>').join('')+'</div><small>'+s.spawned+' encontros · '+s.captures+' capturas neste trecho</small></section>'+h;};
window.PokemonLacosResearch189=Object.freeze({inspect:()=>({mode:researchData189().mode,route:researchSelected189()?.id,ready:researchReady189(),active:researchActive189(),stage:copy(researchStage189())})});
