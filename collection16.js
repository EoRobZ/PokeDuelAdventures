'use strict';
// Pokémon Laços 0.16.0 — Pokédex Shiny, alertas de novos registros e regras de captura/mercado.
const CAPTURE_RULES_DEFAULT16={
  captureNew:true,captureShiny:true,captureDuplicates:true,
  minIV:70,minCP:0,
  greatBallMinIV:85,greatBallForShiny:true,greatBallForNew:false,
  captureLegendary:true,ultraBallForShiny:true,ultraBallForLegendary:true,ultraBallForNew:false,ultraBallMinIV:95,greatOnlyPriority:true,ultraOnlyPriority:true,autoRestock:true,restockBallTrigger:3,restockBallTarget:20,
  restockGreatTrigger:1,restockGreatTarget:8,restockUltraTrigger:0,restockUltraTarget:0,restockReserve:100,attemptLimit:3,priorityAttempts:6,awaitingStock:false
};
let captureContext16=null,captureContextTimer16=null;
let restockBusy16=false;
function clampCaptureRule16(key,value){
  const limits={ultraBallMinIV:[0,100],restockUltraTrigger:[0,30],restockUltraTarget:[0,99],restockReserve:[0,1000000],attemptLimit:[1,10],priorityAttempts:[1,20],minIV:[0,100],minCP:[0,50000],greatBallMinIV:[0,100],restockBallTrigger:[0,30],restockBallTarget:[1,99],restockGreatTrigger:[0,30],restockGreatTarget:[0,99]};
  if(limits[key]){const [min,max]=limits[key];return Math.max(min,Math.min(max,Math.round(Number(value)||0)));}
  return !!value;
}
function normalizeCaptureRules16(raw){
  const out={...CAPTURE_RULES_DEFAULT16,...(raw&&typeof raw==='object'?raw:{})};
  for(const key of Object.keys(CAPTURE_RULES_DEFAULT16)){
    if(typeof CAPTURE_RULES_DEFAULT16[key]==='boolean')out[key]=!!out[key];
    else if(key in out)out[key]=clampCaptureRule16(key,out[key]);
  }
  out.restockBallTarget=Math.max(out.restockBallTrigger+1,out.restockBallTarget);
  if(out.restockGreatTarget>0)out.restockGreatTarget=Math.max(out.restockGreatTrigger+1,out.restockGreatTarget);if(out.restockUltraTarget>0)out.restockUltraTarget=Math.max(out.restockUltraTrigger+1,out.restockUltraTarget);
  return out;
}
function pushDexNotice16(kind,n){
  if(!state)return;
  const key=`${kind}:${Number(n)}`;
  state.dexNew=Array.isArray(state.dexNew)?state.dexNew:[];
  if(!state.dexNew.includes(key))state.dexNew.push(key);
}
function ensureDexData16(s=state){
  if(!s)return;
  s.shinyCaught=Array.isArray(s.shinyCaught)?[...new Set(s.shinyCaught.filter(n=>Number.isInteger(n)&&DB[n]))]:[];
  for(const p of [...(s.team||[]),...(s.box||[])])if(p?.shiny&&DB[p.n]&&!s.shinyCaught.includes(p.n))s.shinyCaught.push(p.n);
  s.dexNew=Array.isArray(s.dexNew)?[...new Set(s.dexNew.filter(x=>typeof x==='string'&&/^(species|shiny):\d+$/.test(x)))]:[];
  s.captureRules16=normalizeCaptureRules16(s.captureRules16);
}
function priorityCapture24(enemy){return !!(enemy&&(enemy.shiny||LEGENDARY_IDS_13.has(enemy.n)||!state.caught.includes(enemy.n)||state.captureSpecies24?.always?.includes(enemy.n)));}
function shouldAutoCapture16(enemy){
 if(!enemy||!state?.captureRules16||state.battle?.enemy===enemy&&!captureEncounter168(state.battle))return false;
 const r=state.captureRules16,b=state.battle;
 if(b?.enemy===enemy&&b.skipCapture24)return false;
 if(b?.enemy===enemy&&((b.captureAttempts24||0)>=(priorityCapture24(enemy)?r.priorityAttempts:r.attemptLimit)))return false;
 if(b?.enemy===enemy&&typeof hoennRevisitBattle286==='function'&&hoennRevisitBattle286(b,state)&&state.hoenn260.revisit286.captureAll)return true;
 if(state.captureSpecies24?.always?.includes(enemy.n))return true;
 if(enemy.shiny&&r.captureShiny)return true;
 if(LEGENDARY_IDS_13.has(enemy.n)&&r.captureLegendary)return true;
 if(!state.caught.includes(enemy.n)&&r.captureNew)return true;
 return (typeof scannerUnlocked119!=='function'||scannerUnlocked119())&&r.captureDuplicates&&state.caught.includes(enemy.n)&&ivPercent13(enemy)>=r.minIV&&cp13(enemy)>=r.minCP;
}
function allowedBalls24(enemy){
 const r=state.captureRules16||CAPTURE_RULES_DEFAULT16,isNew=!state.caught.includes(enemy.n),legend=LEGENDARY_IDS_13.has(enemy.n),iv=(typeof scannerUnlocked119==='function'&&!scannerUnlocked119())?-1:ivPercent13(enemy);
 const greatList=state.captureSpecies24?.great||[],ultraList=state.captureSpecies24?.ultra||[];
 const great=greatList.length?greatList.includes(enemy.n):(enemy.shiny&&r.greatBallForShiny)||(isNew&&r.greatBallForNew)||iv>=r.greatBallMinIV;
 const ultra=ultraList.length?ultraList.includes(enemy.n):(enemy.shiny&&r.ultraBallForShiny)||(legend&&r.ultraBallForLegendary)||(isNew&&r.ultraBallForNew)||iv>=r.ultraBallMinIV;
 return [...(ultra?['ultra']:[]),...(great?['great']:[]),'ball',...(!greatList.length&&!r.greatOnlyPriority&&!great?['great']:[]),...(!ultraList.length&&!r.ultraOnlyPriority&&!ultra?['ultra']:[])];
}
function chooseCaptureBall16(enemy){return enemy?allowedBalls24(enemy).find(k=>state.items[k]>0)||null:null;}
function totalBalls16(){return ['ball','great','ultra'].reduce((s,k)=>s+Math.max(0,Number(state?.items?.[k])||0),0);}
function buyUpTo16(item,target,beforeDebit=null){
 const price=ITEMS[item]?.cost||0;if(!price||!state.items||!['ball','great','ultra'].includes(item))return 0;
 const need=Math.max(0,Math.floor(target-(Number(state.items[item])||0)));
 const affordable=Math.floor(Math.max(0,state.money-(state.captureRules16?.restockReserve||0))/price),qty=Math.min(need,affordable);
 if(qty>0){if(beforeDebit)beforeDebit();state.items[item]=(Number(state.items[item])||0)+qty;state.money-=qty*price;}return qty;
}
function pauseForStock16(message){
 clearTimeout(timer);timer=null;if(state.battle)state.battle.paused=true;if(state.journey)state.journey.paused=true;state.settings.chain=false;
 if(!state.captureRules16.awaitingStock){state.captureRules16.awaitingStock=true;addLog(message);notify(message);save();render();}return true;
}
function restockItems24(keys,urgent=false){
 if(typeof hoennFieldActive290==='function'&&hoennFieldActive290(state)||typeof hoennRevisitState286==='function'&&hoennRevisitState286(state))return 0;
 const r=state.captureRules16;if(!r.autoRestock)return 0;let count=0;const detail=[];
 for(const item of keys){const cap=item==='ball'?'Ball':item==='great'?'Great':'Ultra',target=r['restock'+cap+'Target'],trigger=r['restock'+cap+'Trigger'];
 if(target>0&&(urgent||state.items[item]<=trigger)){const n=buyUpTo16(item,target,count?null:()=>{if(typeof ledgerBeforeAutoDebit173==='function')ledgerBeforeAutoDebit173();});if(n){count+=n;detail.push(n+' × '+ITEMS[item].name);}}if(urgent&&state.items[item]>0)break;}
 if(count){addLog('Mercado automático: '+detail.join(' · ')+'.');if(typeof ledgerWith103==='function')ledgerWith103('Reposição automática',()=>save(),'capture',detail.join(' · '));else save();}return count;
}
function tryAutoRestock16(){
 // Private Hoenn blocks commerce; enforce before its late adapter installs.
 if(typeof hoennEnabled260==='function'&&hoennEnabled260()&&state?.activeRegion188==='hoenn')return false;
 if(!state?.team?.length||!canRunJourney66()||busy||restockBusy16)return false;
 const r=state.captureRules16,b=state.battle;
 if(b||!state.settings.autoCapture||!state.settings.chain||state.journey?.paused||!r.autoRestock)return false;
 restockItems24(['ball','great','ultra']);return false;
}
function captureRulesCard16(){
  const r=state.captureRules16;
  const check=(key,label,description)=>`<label class="rule-toggle16"><input type="checkbox" data-capture-rule="${key}" ${r[key]?'checked':''}><span><b>${label}</b><small>${description}</small></span></label>`;
  const number=(key,label,unit,min,max)=>`<label class="rule-number16"><span>${label}</span><input type="number" data-capture-rule="${key}" min="${min}" max="${max}" value="${r[key]}"><small>${unit}</small></label>`;
  return `<section class="card capture-rules16"><div class="cardhead"><div><span class="eyebrow">AUTOMAÇÃO · CAPTURA</span><h2>Regras de captura inteligente</h2></div><span class="pill">100% automático</span></div><p class="muted small">As regras são aplicadas aos encontros selvagens. Batalhas contra treinadores continuam sem captura.</p><div class="rule-grid16">${check('captureNew','Pokémon inédito','Sempre tentar capturar uma espécie ainda não registrada.')}${check('captureShiny','Pokémon Shiny','Sempre priorizar a captura de um Shiny.')}${check('captureDuplicates','Repetidos de boa qualidade','Capturar repetidos somente quando atingirem os limites de IV e CP.')}</div><div class="rule-numbers16">${number('minIV','IV mínimo para repetidos','% · 0 a 100',0,100)}${number('minCP','CP mínimo para repetidos','CP',0,50000)}</div><div class="separator"></div><h3>Escolha da Pokébola</h3><div class="rule-grid16">${check('greatBallForShiny','Great Ball em Shiny','Usar Great Ball quando houver estoque.')}${check('greatBallForNew','Great Ball em espécies inéditas','Opcional; caso contrário, usar Poké Bola comum quando possível.')}</div><div class="rule-numbers16">${number('greatBallMinIV','Great Ball a partir de IV','% · para qualquer encontro elegível',0,100)}</div><p class="notice">Nesta versão estão disponíveis Poké Bola e Great Ball. Ultra Ball e Master Ball serão adicionadas quando suas taxas e regras especiais estiverem implementadas.</p><div class="separator"></div><div class="cardhead"><div><span class="eyebrow">MERCADO</span><h3>Reposição automática</h3></div></div>${check('autoRestock','Comprar automaticamente no mercado','Repor o estoque entre encontros e proteger capturas prioritárias.') }<div class="rule-numbers16">${number('restockBallTrigger','Repor Poké Bolas quando chegar a','unidades ou menos',0,30)}${number('restockBallTarget','Comprar até','Poké Bolas',1,99)}${number('restockGreatTrigger','Repor Great Balls quando chegar a','unidades ou menos',0,30)}${number('restockGreatTarget','Comprar até','Great Balls',0,99)}</div><p class="muted small">O sistema compra somente o que falta para atingir os alvos e respeita seu saldo. Se uma captura prioritária aparecer sem bolas e não houver dinheiro, a batalha será pausada para evitar perder o Pokémon.</p></section>`;
}
function assetLibraryCard16(){
  return `<section class="card asset-library16"><div class="cardhead"><div><span class="eyebrow">BIBLIOTECA LOCAL</span><h2>Sprites e animações</h2></div><span class="pill">Animação prioritária</span></div><p class="muted small">O jogo procura os arquivos a partir da pasta do index.html. Não é necessário mudar nomes nem mover sua biblioteca: as pastas podem estar em assets/pokemon ou pokemon.</p><div class="asset-path-grid16"><span><b>Pokémon animados</b><code>pokemon/animated/1.gif</code></span><span><b>Pokémon Shiny animados</b><code>pokemon/animated-shiny/1.gif</code></span><span><b>Shiny estáticos</b><code>pokemon/shiny/1.png</code></span><span><b>PNG normal (reserva)</b><code>pokemon/1.png · 001.png</code></span><span><b>Sprites / Treinadores</b><code>assets/sprites/ · assets/trainers/</code></span><span><b>Arenas / Imagens</b><code>assets/arenas/ · assets/images/</code></span><span><b>Interface / Cards</b><code>assets/ui/ · assets/cards/ · assets/badges/</code></span><span><b>Perfil / Cenários</b><code>assets/profile/ · assets/scenery/</code></span></div><p class="muted small">Ordem normal: animated antes do PNG. Para Shiny: animated-shiny, depois shiny estático e só então os arquivos normais de reserva. GIF, WebP animado e APNG são aceitos.</p><div id="assetAudit16" class="asset-audit16">Verifique somente quando desejar conferir os arquivos locais.</div><button class="mini" data-act="assetAuditStart120">Verificar biblioteca de sprites</button></section>`;
}
function dex16(){
  const pending=[...(state.dexNew||[])];
  state.dexNew=[];
  if(pending.length)save();
  const all=Object.values(DB).sort((a,b)=>a.num-b.num);
  const shinySet=new Set(state.shinyCaught||[]);
  const matches=all.filter(p=>{
    const textMatch=p.name.toLowerCase().includes(dexFilter.toLowerCase())||String(p.num).includes(dexFilter);
    if(!textMatch)return false;
    if(dexMode==='seen')return state.seen.includes(p.num);
    if(dexMode==='caught')return state.caught.includes(p.num);
    return true;
  });
  const shinyPct=(shinySet.size/151*100).toFixed(1);
  const pendingNames=pending.map(key=>{const [kind,n]=key.split(':');const name=DB[Number(n)]?.name||`#${n}`;return `${name}${kind==='shiny'?' Shiny':''}`;});
  return title('Pokédex','Registre espécies vistas, capturadas e suas variantes Shiny.','COLEÇÃO')+
    `<div class="card"><div class="dex-progress"><div class="dex-ring" style="--pct:${state.caught.length/151*100}%"><b>${(state.caught.length/151*100).toFixed(1)}%</b><small>Kanto</small></div><div class="region-list"><div class="region-row"><b>Kanto · normal</b><div class="progress"><i style="width:${state.caught.length/151*100}%"></i></div><small>${state.caught.length} / 151</small></div><div class="region-row"><b>Pokédex Shiny</b><div class="progress shiny-progress16"><i style="width:${shinySet.size/151*100}%"></i></div><small>${shinySet.size} / 151 · ${shinyPct}%</small></div></div></div>`+
    `<div class="stats dex-stats16"><div><b>151</b><small>Catálogo</small></div><div><b>${state.seen.length}</b><small>Vistos</small></div><div><b>${state.caught.length}</b><small>Registrados</small></div><div><b>${shinySet.size}</b><small>Shiny registrados</small></div></div>`+
    `${pending.length?`<div class="dex-new-alert16"><b>✦ ${pending.length} novo(s) registro(s) na Pokédex</b><small>${esc(pendingNames.join(' · '))}</small></div>`:''}`+
    `<div class="controls"><input id="dexSearch" type="text" placeholder="Pesquisar nome ou número" value="${esc(dexFilter)}"><select id="dexMode"><option value="all" ${dexMode==='all'?'selected':''}>Todos</option><option value="seen" ${dexMode==='seen'?'selected':''}>Vistos</option><option value="caught" ${dexMode==='caught'?'selected':''}>Registrados</option><option value="shiny" ${dexMode==='shiny'?'selected':''}>Pokédex Shiny</option></select></div>`+
    `${dexMode==='shiny'?'<p class="muted small shiny-help16">A Pokédex Shiny é independente. Espécies ainda não capturadas em sua forma Shiny permanecem ocultas.</p>':''}`+
    `<div class="dexgrid" style="margin-top:14px">${matches.map(p=>{
      const seen=state.seen.includes(p.num),caught=state.caught.includes(p.num),shiny=shinySet.has(p.num);
      if(dexMode==='shiny')return `<div class="dexcard shiny-dex-card16 ${shiny?'':'shiny-locked16'}"><small>#${String(p.num).padStart(3,'0')}</small><br>${spr({n:p.num,shiny:true},.9)}<b>${shiny?p.name:'???'}</b><small>${shiny?'✦ Shiny registrado':'Shiny não encontrado'}</small></div>`;
      return `<div class="dexcard ${seen?'':'unseen'}"><small>#${String(p.num).padStart(3,'0')}</small><br>${spr({n:p.num},.9)}<b>${seen?p.name:'???'}</b><small>${caught?'✓ Registrado':seen?'Visto':'Não visto'}</small></div>`;
    }).join('')}</div></div>`;
}

const blankBase16=blank;
// DEV335: Kanto public .77 compatibility only; private rules untouched.
function publicKanto335(s){return window.PokemonLacosPublicCompat335===true&&regionId188(s)==='kanto';}
function gentleCaptureProfile268(raw){
 const r=normalizeCaptureRules16(raw);
 return normalizeCaptureRules16({...r,restockReserve:Math.max(300,r.restockReserve),restockBallTrigger:Math.min(r.restockBallTrigger,1),restockBallTarget:Math.min(r.restockBallTarget,6),restockGreatTrigger:0,restockGreatTarget:Math.min(r.restockGreatTarget,2)});
}
blank=function(){const out=blankBase16();out.shinyCaught=[];out.dexNew=[];out.captureRules16=publicKanto335(out)?gentleCaptureProfile268(normalizeCaptureRules16()):normalizeCaptureRules16();return out;};
const normalizeBase16=normalize;
normalize=function(s){const out=normalizeBase16(s);ensureDexData16(out);return out;};
const caughtBase16=caught;
caught=function(n){
  const was=!!state?.caught?.includes(n);
  const result=caughtBase16(n);
  if(!was){pushDexNotice16('species',n);notify(`Novo registro na Pokédex: ${DB[n]?.name||'Pokémon'}!`);}

  return result;
};
const captureBase16=capture;
capture=function(item){
  const b=state?.battle;
  if(b?.kind==='wild'&&!b.journeyTrainer){
    captureContext16={n:b.enemy.n,shiny:!!b.enemy.shiny};
    clearTimeout(captureContextTimer16);
    captureContextTimer16=setTimeout(()=>{captureContext16=null;captureContextTimer16=null;},3500);
  }
  return captureBase16(item);
};
const addBattleNodeBase16=addBattleNode13;
addBattleNode13=function(node){
  addBattleNodeBase16(node);
  const b=state?.battle;
  if(b?.enemy?.shiny&&state.captureRules16?.captureShiny){
    b.paused=false;if(state.journey)state.journey.paused=false;state.settings.chain=true;
    addLog('Shiny detectado: a equipe continuará automaticamente e tentará capturá-lo com prioridade.');
    save();render();schedule();
  }
};
const dexBase16=dex;
dex=function(){return dex16();};
const settingsBase16=settings;
settings=function(){
  return settingsBase16().replace(/Gameplay Híbrido 0\.15\.0[^<]*/,'Gameplay Híbrido 0.17.0 · Pokédex Shiny, captura inteligente e sprites animados prioritários.')+captureRulesCard16()+assetLibraryCard16();
};
const adventureBase16=adventure;
adventure=function(){
  let html=adventureBase16();
  if(state.captureRules16?.captureShiny){
    html=html.replace('Shiny encontrado · aguardando sua decisão','Shiny encontrado · captura automática prioritária');
    html=html.replace('Um Pokémon shiny apareceu. Você pode tentar capturá-lo ou retomar o combate automático.','Um Pokémon Shiny apareceu. A equipe tentará capturá-lo automaticamente com a melhor Pokébola disponível.');
  }
  if(state.captureRules16?.awaitingStock){
    html=html.replace('Combate pausado','Captura aguardando Pokébolas');
    html=html.replace('Percurso pausado','Aguardando reposição de Pokébolas');
    html=html.replace('O adversário é um treinador: captura indisponível.','O estoque de Pokébolas está vazio. Visite o mercado e volte para retomar automaticamente.');
  }
  return html;
};
const bagBase16=bag;
bag=function(){
  return bagBase16()+`<div class="card auto-restock-summary16"><div class="cardhead"><h2>Reposição automática</h2><span class="pill">${state.captureRules16.autoRestock?'Ativada':'Desativada'}</span></div><p class="muted small">Alvos atuais: ${state.captureRules16.restockBallTarget} Poké Bolas e ${state.captureRules16.restockGreatTarget} Great Balls. Ajuste as regras em Configurações.</p><button class="mini" data-tab="settings">Configurar reposição e captura</button></div>`;
};

const scheduleBase16=schedule;
schedule=function(){if(tryAutoRestock16())return;return scheduleBase16();};
const renderCollectionBase16=render;
render=function(){const result=renderCollectionBase16();updateDexBadge16();return result;};
function updateDexBadge16(){
  const button=document.querySelector('.navbtn[data-tab="dex"]');
  if(!button)return;
  const count=state?.dexNew?.length||0;
  button.innerHTML=`▦ &nbsp; Pokédex${count?` <span class="dex-nav-badge16">${count>99?'99+':count}</span>`:''}`;
  button.setAttribute('aria-label',count?`Pokédex, ${count} novos registros`:'Pokédex');
}
function updateCaptureRule16(target){
  const key=target?.dataset?.captureRule;if(!key||!state?.captureRules16||!(key in CAPTURE_RULES_DEFAULT16))return false;
  const value=target.type==='checkbox'?target.checked:target.value;
  state.captureRules16[key]=clampCaptureRule16(key,value);
  state.captureRules16=normalizeCaptureRules16(state.captureRules16);
  save();render();schedule();return true;
}
document.addEventListener('change',e=>{if(updateCaptureRule16(e.target))return;});
document.addEventListener('click',e=>{
  const tabButton=e.target.closest('[data-tab]');
  if(tabButton?.dataset.tab==='adventure')setTimeout(()=>{
    if(!(typeof hoennRevisitState286==='function'&&hoennRevisitState286(state)||typeof hoennFieldActive290==='function'&&hoennFieldActive290(state))&&state?.captureRules16?.awaitingStock&&(!state.battle||chooseCaptureBall16(state.battle.enemy))&&(state.team.length<6||state.box.length<1000)){
      state.captureRules16.awaitingStock=false;
      if(state.battle)state.battle.paused=false;
      if(state.journey)state.journey.paused=false;
      state.settings.chain=true;addLog('Estoque recuperado. A jornada automática foi retomada.');save();render();schedule();
    }
  },0);
});

// Migração aditiva: conserva equipe, jornada, IVs, CP, histórico e a chave de save v1.
if(state){ensureDexData16(state);if(state.team?.length){save();render();schedule();}}
window.PokemonLacosCollection16={defaults:CAPTURE_RULES_DEFAULT16,normalize:normalizeCaptureRules16,shouldCapture:shouldAutoCapture16,chooseBall:chooseCaptureBall16,totalBalls:totalBalls16,restock:tryAutoRestock16,ensureDex:ensureDexData16,renderDex:dex16};
