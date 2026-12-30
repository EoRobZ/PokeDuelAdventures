'use strict';
// Pokémon Laços 0.14.0 — progressão fluida, painel não bloqueante, coleção por raridade e recompensas por sequência.
// Patch aditivo sobre 0.13.0. Mantém save schema v1 e todos os sistemas anteriores.

const arenaBase14 = arena;
const teamBase14 = team;
const monCardBase14 = monCard;
const endBattleBase14 = endBattle;
const freshJourneyBase14 = freshJourney13;
const sellableBase14 = sellable13;
const centerPageBase14 = centerPage;
const adventureBase14 = adventure;
const settingsBase14 = settings;

const RARITY_META_14 = {
  common:      {label:'Comum',       rank:1},
  uncommon:    {label:'Incomum',     rank:2},
  rare:        {label:'Raro',        rank:3},
  exceptional: {label:'Excepcional', rank:4},
  perfect:     {label:'Perfeito',    rank:5},
  legendary:   {label:'Lendário',    rank:6},
  shiny:       {label:'Shiny',       rank:7}
};
const STREAK_REWARDS_14 = {
  5:  {money:150, ball:1, great:0},
  10: {money:300, ball:0, great:1},
  15: {money:500, ball:0, great:2},
  20: {money:800, ball:0, great:2}
};

let scheduleToken14 = 0;

function rarityKey14(p){
  if(!p)return 'common';
  if(LEGENDARY_IDS_13.has(p.n))return p.shiny?'shiny':'legendary';
  if(p.shiny)return 'shiny';
  const iv=ivPercent13(p);
  if(iv>=90)return 'perfect';
  if(iv>=80)return 'exceptional';
  if(iv>=65)return 'rare';
  if(iv>=45)return 'uncommon';
  return 'common';
}
function rarityInfo14(p){return RARITY_META_14[rarityKey14(p)]||RARITY_META_14.common}

// Acrescenta campos ao objeto da jornada sem mudar a versão do save nem apagar progresso.
freshJourney13 = function(s=state){
  const previousBest=Math.max(0,Math.floor(Number(s?.journey?.bestStreak)||0));
  const j=freshJourneyBase14(s);
  j.streak=0;
  j.bestStreak=previousBest;
  j.rewardedStreaks=[];
  return j;
};
function ensureJourney14(s=state){
  const j=ensureJourney13(s);
  j.streak=Math.max(0,Math.floor(Number(j.streak)||0));
  j.bestStreak=Math.max(j.streak,Math.floor(Number(j.bestStreak)||0));
  j.rewardedStreaks=Array.isArray(j.rewardedStreaks)?j.rewardedStreaks.filter(n=>[5,10,15,20].includes(Number(n))).map(Number):[];
  return j;
}

// A tela de espera deixa de cobrir o cenário. O diário inferior já apresenta o último evento.
arena = function(){
  let html=arenaBase14();
  if(tab==='adventure'&&!state?.battle){
    html=html.replace(/<div class="stage-ready journey-ready">[\s\S]*?<\/div>/,'');
  }
  return html;
};

// Sequências de vitórias dão recompensas pequenas e previsíveis, sem alterar captura ou IV.
endBattle = function(win){
  const b=state?.battle;
  if(b?.journeyNode){
    const j=ensureJourney14();
    if(win){
      j.streak++;
      j.bestStreak=Math.max(j.bestStreak,j.streak);
      const reward=STREAK_REWARDS_14[j.streak];
      if(reward&&!j.rewardedStreaks.includes(j.streak)){
        j.rewardedStreaks.push(j.streak);
        state.money+=reward.money;
        state.items.ball=(state.items.ball||0)+reward.ball;
        state.items.great=(state.items.great||0)+reward.great;
        const items=[reward.ball?`+${reward.ball} Poké Bola(s)`:null,reward.great?`+${reward.great} Great Ball(s)`:null].filter(Boolean).join(' · ');
        addLog(`Sequência de ${j.streak} vitórias! Bônus de ₽ ${fmt(reward.money)}${items?' · '+items:''}.`);
        notify(`Sequência ${j.streak}! Recompensa recebida.`);
      }
    }else{
      j.streak=0;
    }
  }
  return endBattleBase14(win);
};

// Raridade alta fica protegida contra venda acidental. O usuário ainda pode vender Pokémon comuns/duplicados.
sellable13 = function(p){
  return sellableBase14(p) && ivPercent13(p)<85;
};
monCard = function(p,inTeam){
  let html=monCardBase14(p,inTeam);
  const info=rarityInfo14(p);
  html=html.replace('><div class="row between">',`><span class="rarity-chip rarity-${rarityKey14(p)}">${info.label}</span><div class="row between">`);
  if(!inTeam&&ivPercent13(p)>=85&&!p.shiny&&!LEGENDARY_IDS_13.has(p.n)){
    html=html.replace(/<button class="sell-mon" data-act="sellMon13"[^>]*>[\s\S]*?<\/button>/,'<button class="sell-mon" disabled title="Potencial alto protegido contra venda acidental.">Protegido · IV alto</button>');
  }
  return html;
};

let pcPage46=0,pcFilterKey46="";
team = function(){
  const context92=typeof pcContext92==="function"?pcContext92():null;
  let pool=state.box.filter(p=>{
    const cp=cp13(p),iv=ivPercent13(p),name=DB[p.n].name.toLowerCase();
    const filter=teamFilter;
    const rarityFilter=filter.startsWith('rarity-')?filter.slice(7):null;
    const matchesRarity=!rarityFilter||rarityKey14(p)===rarityFilter;
    const matchesStandard=filter==='all'||filter==='favorite'&&state.favorites.includes(p.uid)||filter==='shiny'&&p.shiny||filter==='highiv'&&iv>=80||filter==='lowiv'&&iv<40||Object.hasOwn(types,filter)&&DB[p.n].code.includes(filter)||!!rarityFilter;
    return (typeof matchesName88==="function"?matchesName88(p,teamQuery):name.includes(teamQuery.toLowerCase()))&&matchesStandard&&matchesRarity&&(!context92||pcMatch92(p,context92))&&(!teamCpMin13||cp>=Number(teamCpMin13))&&(!teamCpMax13||cp<=Number(teamCpMax13))&&(!teamIvMin13||iv>=Number(teamIvMin13));
  });
  const rarityRank=p=>RARITY_META_14[rarityKey14(p)].rank;
  if(context92&&typeof pcSort92==='function'&&pcSort92(pool,teamSort,context92)){}
  else if(teamSort==='level')pool.sort((a,b)=>b.lv-a.lv);
  else if(teamSort==='name')pool.sort((a,b)=>DB[a.n].name.localeCompare(DB[b.n].name));
  else if(teamSort==='cp')pool.sort((a,b)=>cp13(b)-cp13(a));
  else if(teamSort==='lowcp')pool.sort((a,b)=>cp13(a)-cp13(b));
  else if(teamSort==='iv')pool.sort((a,b)=>ivPercent13(b)-ivPercent13(a));
  else if(teamSort==='rarity')pool.sort((a,b)=>rarityRank(b)-rarityRank(a)||ivPercent13(b)-ivPercent13(a)||cp13(b)-cp13(a));
  else pool.reverse();
  const filterKey=JSON.stringify([teamQuery,teamFilter,teamSort,teamCpMin13,teamCpMax13,teamIvMin13,context92?.key||""]);
  if(filterKey!==pcFilterKey46){pcFilterKey46=filterKey;pcPage46=0;}
  const pageSize=18,pages=Math.max(1,Math.ceil(pool.length/pageSize));pcPage46=Math.max(0,Math.min(pages-1,pcPage46));
  const visiblePool=pool.slice(pcPage46*pageSize,(pcPage46+1)*pageSize);
  if(context92)context92.visible140=visiblePool.map(p=>p.uid);
  const pager=`<div class="pc-pager46"><button class="mini" data-act="pcPage46" data-n="-1" ${pcPage46===0?'disabled':''}>‹ Anterior</button><span>Página ${pcPage46+1} de ${pages} · ${pool.length} Pokémon</span><button class="mini" data-act="pcPage46" data-n="1" ${pcPage46+1>=pages?'disabled':''}>Próxima ›</button></div>`;
  const avg=state.team.length?Math.round(state.team.reduce((s,p)=>s+p.lv,0)/state.team.length):0;
  const rarityOptions=Object.entries(RARITY_META_14).map(([key,v])=>`<option value="rarity-${key}" ${teamFilter===`rarity-${key}`?'selected':''}>${v.label}</option>`).join('');
  return title('Coleção Pokémon','Compare CP, IV e raridade, organize a equipe e venda exemplares comuns que não deseja manter.','COLEÇÃO')+
    `<div class="card team-panel"><div class="cardhead"><h2>Equipe ativa</h2><span class="pill">${state.team.length}/6 · Nv. médio ${avg}</span></div><div class="team-grid" data-drop="team">${state.team.map(p=>monCard(p,true)).join('')}${Array.from({length:6-state.team.length},()=>'<div class="empty-slot">+<small>Espaço livre</small></div>').join('')}</div></div>`+
    `<div class="card"><div class="cardhead"><h2>PC · Reserva</h2><span class="pill">${state.box.length} Pokémon</span></div><div class="filterbar collection-filters"><input type="text" id="teamSearch" placeholder="Pesquisar Pokémon" value="${esc(teamQuery)}"><select id="teamFilter"><option value="all" ${teamFilter==='all'?'selected':''}>Todos</option><option value="favorite" ${teamFilter==='favorite'?'selected':''}>Favoritos</option><option value="shiny" ${teamFilter==='shiny'?'selected':''}>Shinies</option><option value="highiv" ${teamFilter==='highiv'?'selected':''}>IV ≥ 80%</option><option value="lowiv" ${teamFilter==='lowiv'?'selected':''}>IV abaixo de 40%</option>${rarityOptions}${Object.entries(types).map(([k,v])=>`<option value="${k}" ${teamFilter===k?'selected':''}>${v}</option>`).join('')}</select><select id="teamSort"><option value="recent" ${teamSort==='recent'?'selected':''}>Recentes</option><option value="rarity" ${teamSort==='rarity'?'selected':''}>Raridade</option><option value="shinyfirst" ${teamSort==='shinyfirst'?'selected':''}>Shiny primeiro</option><option value="cp" ${teamSort==='cp'?'selected':''}>Maior CP</option><option value="lowcp" ${teamSort==='lowcp'?'selected':''}>Menor CP</option><option value="iv" ${teamSort==='iv'?'selected':''}>Melhor IV</option><option value="level" ${teamSort==='level'?'selected':''}>Maior nível</option><option value="lowlevel" ${teamSort==='lowlevel'?'selected':''}>Menor nível</option><option value="lowiv" ${teamSort==='lowiv'?'selected':''}>Menor IV</option><option value="species" ${teamSort==='species'?'selected':''}>Espécie · nº Pokédex</option><option value="duplicates" ${teamSort==='duplicates'?'selected':''}>Espécies mais repetidas</option><option value="name" ${teamSort==='name'?'selected':''}>Nome</option></select><label>CP mínimo<input type="number" min="0" id="teamCpMin13" value="${esc(teamCpMin13)}" placeholder="0"></label><label>CP máximo<input type="number" min="0" id="teamCpMax13" value="${esc(teamCpMax13)}" placeholder="Sem limite"></label><label>IV mínimo %<input type="number" min="0" max="100" id="teamIvMin13" value="${esc(teamIvMin13)}" placeholder="0"></label></div>${context92?pcControls92(context92,pool.length):''}<div class="collection-summary"><span>${pool.length} resultado(s)</span><span>Shiny e lendários têm categoria própria; IV ≥ 85% fica protegido contra venda acidental.</span></div><div class="pc-grid" data-drop="box">${visiblePool.map(p=>monCard(p,false)).join('')||'<div class="empty-slot">Nenhum Pokémon corresponde aos filtros.</div>'}</div>${pager}</div>`;
};

adventure = function(){
  let html=adventureBase14();
  const j=ensureJourney14();
  html=html.replace(/(<div><small>MOEDAS<\/small><b>₽ [^<]*<\/b><\/div>)/,`$1<div><small>SEQUÊNCIA</small><b>${j.streak} · recorde ${j.bestStreak}</b></div>`);
  return html;
};

centerPage = function(){
  let html=centerPageBase14();
  if(centerVisit?.resume&&centerVisit.phase==='healed'){
    html=html.replace(/<button class="primary" data-act="returnRoute"[^>]*>[\s\S]*?<\/button>/,'<span class="auto-gym-ready">RETORNO AUTOMÁTICO AO PERCURSO</span>');
    html=html.replace('As batalhas contínuas serão retomadas após o atendimento.','A equipe está recuperada. O percurso será retomado automaticamente.');
  }
  return html;
};

settings = function(){
  return settingsBase14().replace(/Gameplay Híbrido 0\.13\.0[^<]*/,'Gameplay Híbrido 0.14.0 · progressão automática mais fluida, painel de etapa não bloqueante, raridades de coleção, proteção de IV alto e bônus por sequência de vitórias.');
};

// Agendador único: reduz esperas entre eventos/ações, invalida timers antigos e retoma após retorno à aba.
schedule = function(){
  if(!bootComplete77)return;
  clearTimeout(timer);
  timer=null;
  const token=++scheduleToken14;
  if(!state?.team?.length||busy)return;

  if(tab==='center'){
    if(centerVisit?.phase==='travel'){
      timer=setTimeout(()=>{if(token===scheduleToken14)timer=null;
        if(token!==scheduleToken14||tab!=='center'||!centerVisit)return;
        const cured=state.team.filter(p=>p.status).length;
        state.team.forEach(p=>{p.hp=maxhp(p);p.status=null;});
        if(!current()||current().hp<=0)state.active=state.team.find(p=>p.hp>0)?.uid||state.team[0]?.uid;
        ensureProfile();
        state.profile.metrics.heals++;
        state.profile.metrics.statusCured+=cured;
        centerVisit.phase='healed';
        addLog('Enfermeira: PV restaurados e condições de status curadas!');
        save();render();schedule();
      },Math.max(2800,Math.round(3600/state.speed)));
    }else if(centerVisit?.phase==='healed'&&centerVisit.resume){
      timer=setTimeout(()=>{if(token===scheduleToken14)timer=null;
        if(token!==scheduleToken14||tab!=='center'||!centerVisit?.resume)return;
        const back=centerVisit.returnTab66||'adventure';centerVisit=null;tab=back==='center'?'adventure':back;
        if(state.journey)state.journey.paused=tab==='team';
        state.settings.chain=tab!=='team';
        addLog('Equipe recuperada. Retomando o percurso automaticamente.');
        save();render();schedule();
      },Math.max(1400,Math.round(1800/state.speed)));
    }
    return;
  }

  if(!canRunJourney66())return;

  if(state.battle){
    const b=state.battle;
    if(b.paused)return;
    timer=setTimeout(()=>{if(token===scheduleToken14)timer=null;
      if(token!==scheduleToken14||state.battle!==b||b.paused||!canRunJourney66())return;
      const enemy=b.enemy;
      let active=current();
      if(!active||active.hp<=0){
        if(!autoSwitchFainted(enemy)){endBattle(false);return;}
        active=current();save();render();
      }
      if(state.settings.autoCapture&&b.kind==='wild'&&!b.journeyTrainer&&enemy.hp/maxhp(enemy)<=.36&&
        (typeof shouldAutoCapture16!=='function'||shouldAutoCapture16(enemy))){
        const captureBall=typeof chooseCaptureBall16==='function'?chooseCaptureBall16(enemy):(state.items.ball?'ball':state.items.great?'great':null);
        if(captureBall){capture(captureBall);return;}
      }
      const tactical=tacticalSwitch11(active,enemy);
      if(tactical){
        state.active=tactical.uid;
        b.autoSwitchCount=(b.autoSwitchCount||0)+1;
        b.lastAutoSwitchTurn=b.turn||0;
        ensureProfile();state.profile.metrics.autoSwitches++;
        addLog(`${DB[tactical.n].name} entrou automaticamente para melhorar o confronto.`);
        save();render();counter();return;
      }
      attack();
    },typeof battleDelay109==='function'?battleDelay109(1800):Math.max(120,Math.round(260/state.speed)));
    return;
  }

  const j=ensureJourney14();
  if(j.paused||!state.settings.chain)return;
  if(!state.team.some(p=>p.hp>0)){visitCenter(true);return;}
  if(j.progress>=j.total){
    timer=setTimeout(()=>{if(token===scheduleToken14)timer=null;if(token===scheduleToken14&&canRunJourney66()&&tab!=='team'&&!state.battle&&!j.paused&&state.settings.chain)startCampaignChallenge13();},typeof journeyWait109==='function'?journeyWait109(j):Math.max(150,Math.round(250/state.speed)));
    return;
  }
  timer=setTimeout(()=>{if(token===scheduleToken14)timer=null;
    if(token===scheduleToken14&&canRunJourney66()&&tab!=='team'&&!state.battle&&!busy&&state.settings.chain&&!j.paused)processJourneyNode13();
  },typeof journeyWait109==='function'?journeyWait109(j):Math.max(130,Math.round(250/state.speed)));
};

// Retoma de forma segura ao voltar de outra aba ou quando a janela volta a ficar visível.
document.addEventListener('visibilitychange',()=>{
  if(!document.hidden&&state?.team?.length&&canRunJourney66()&&tab!=='team'&&!state.journey?.paused){
    state.settings.chain=true;
    schedule();
  }
});

// Migração leve: campos novos são opcionais e saves antigos continuam válidos.
if(state?.team?.length){
  ensureJourney14(state);
  state.settings.autoBattle=true;
  if(!state.journey.paused&&tab==='adventure')state.settings.chain=true;
  save();
  render();
  schedule();
}
