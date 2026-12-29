'use strict';
// Pokémon Laços 0.18.0 — identidade visual da batalha, captura por HP e Master Ball lendária.
// Patch aditivo: preserva save v1, combate automático, coleção e assets existentes.

const CAPTURE_RULES_DEFAULT18 = CAPTURE_RULES_DEFAULT16;
CAPTURE_RULES_DEFAULT18.minHpPercent = 25;
CAPTURE_RULES_DEFAULT18.statusHpPercent = 40;
CAPTURE_RULES_DEFAULT18.masterBallForLegendary = true;

const normalizeCaptureRulesBase18=normalizeCaptureRules16;
normalizeCaptureRules16=function(raw){
  const out=normalizeCaptureRulesBase18(raw);
  out.statusHpPercent=Math.max(out.minHpPercent,out.statusHpPercent);
  return out;
};
const clampCaptureRuleBase18 = clampCaptureRule16;
clampCaptureRule16 = function(key,value){
  if(key==='minHpPercent') return Math.max(5,Math.min(60,Math.round(Number(value)||25)));
  if(key==='statusHpPercent') return Math.max(10,Math.min(70,Math.round(Number(value)||40)));
  return clampCaptureRuleBase18(key,value);
};

// Master Ball existe no inventário, mas não é mercadoria comum do mercado.
ITEMS.master = {name:'Master Ball',cost:0,desc:'Captura garantida. Reservada para Pokémon lendários.'};

function ensureMasterBallState18(s=state){
  if(!s)return;
  if(!s.items||typeof s.items!=='object')s.items={};
  s.items.master=Math.max(0,Math.floor(Number(s.items.master)||0));
  s.captureRules16=normalizeCaptureRules16(s.captureRules16);
  s.masterBallRewarded18=!!s.masterBallRewarded18;
}
const blankBase18=blank;
blank=function(){
  const out=blankBase18();
  out.items.master=0;
  out.masterBallRewarded18=false;
  out.captureRules16=normalizeCaptureRules16(out.captureRules16);
  return out;
};
const normalizeBase18=normalize;
normalize=function(s){
  const out=normalizeBase18(s);
  ensureMasterBallState18(out);
  return out;
};
ensureMasterBallState18(state);

const CAPTURE_ELIGIBLE_BASE18=shouldAutoCapture16;
function hpRatioCapture18(enemy){return Math.max(0,Number(enemy?.hp)||0)/Math.max(1,maxhp(enemy));}
function captureHpLimit18(enemy){
  const r=state?.captureRules16||CAPTURE_RULES_DEFAULT18;
  const status=enemy?.status?.kind;
  if(['sleep','freeze'].includes(status))return r.statusHpPercent;
  if(['paralysis','poison','burn'].includes(status))return Math.max(r.minHpPercent,Math.round(r.minHpPercent+(r.statusHpPercent-r.minHpPercent)*.65));
  return r.minHpPercent;
}
function masterBallEligible18(enemy){
  return !!(enemy&&LEGENDARY_IDS_13?.has(enemy.n)&&state?.captureRules16?.masterBallForLegendary&&state?.items?.master>0);
}
function captureHpReady18(enemy){
  return hpRatioCapture18(enemy)*100<=captureHpLimit18(enemy);
}
shouldAutoCapture16=function(enemy){
  if(!CAPTURE_ELIGIBLE_BASE18(enemy))return false;
  if(masterBallEligible18(enemy))return true;
  return captureHpReady18(enemy);
};
const chooseCaptureBallBase18=chooseCaptureBall16;
chooseCaptureBall16=function(enemy){
  if(masterBallEligible18(enemy))return 'master';
  return chooseCaptureBallBase18(enemy);
};

// Um alvo que já é elegível para captura não é nocauteado por um golpe excessivo.
// Ele fica com 1 PV para que a regra de HP possa executar a tentativa automática.
const damageBase18=damage;
damage=function(attacker,target,type,power,move=null){
  const result=damageBase18(attacker,target,type,power,move);
  const b=state?.battle;
  const protectedTarget=!!(b&&b.enemy===target&&b.kind==='wild'&&!b.journeyTrainer&&state?.settings?.autoCapture!==false&&CAPTURE_ELIGIBLE_BASE18(target));
  if(protectedTarget&&target.hp>0&&result?.d>=target.hp){
    result.d=Math.max(0,target.hp-1);
    if(!b.captureProtected18){
      b.captureProtected18=true;
      addLog(`${DB[target.n].name} ficou debilitado com 1 PV para permitir uma tentativa de captura.`);
    }
  }
  return result;
};
const tickStatusBase18=tickStatus;
tickStatus=function(mon){
  const b=state?.battle,wasHp=Number(mon?.hp)||0;
  const protectedTarget=!!(b&&b.enemy===mon&&b.kind==='wild'&&!b.journeyTrainer&&state?.settings?.autoCapture!==false&&CAPTURE_ELIGIBLE_BASE18(mon));
  const kind=mon?.status?.kind;
  if(protectedTarget&&wasHp>0&&(kind==='poison'||kind==='burn')){
    const statusDamage=Math.max(1,Math.ceil(maxhp(mon)*(kind==='poison'?.085:.0625)));
    if(wasHp<=statusDamage){
      // Mantém o processamento/registro do status sem deixar a mensagem afirmar um nocaute falso.
      mon.hp=statusDamage+1;
      const result=tickStatusBase18(mon);
      mon.hp=1;
      if(!b.captureProtected18){b.captureProtected18=true;addLog(`${DB[mon.n].name} resistiu com 1 PV para permitir uma tentativa de captura.`);}
      return result;
    }
  }
  return tickStatusBase18(mon);
};

// A Master Ball pode ser usada com qualquer HP, mas somente em lendários.
const captureBase18=capture;
capture=function(item){
  const b=state?.battle,enemy=b?.enemy;
  if(item==='master'&&(!b||b.kind!=='wild'||b.journeyTrainer||!LEGENDARY_IDS_13.has(enemy?.n))){
    notify('A Master Ball fica reservada para Pokémon lendários.');
    return;
  }
  if(!['ball','great','ultra','master'].includes(item))return;
  if(item==='master'&&!state?.items?.master){notify('Você não possui uma Master Ball.');return;}
  if(b?.enemy?.hp<=0||!current()||current().hp<=0)return;
  if(item!=='master'&&b?.kind==='wild'&&!b.journeyTrainer&&!captureHpReady18(enemy)){
    notify(`Aguarde o Pokémon ficar abaixo de ${captureHpLimit18(enemy)}% dos PV para lançar uma Pokébola.`);
    return;
  }
  return captureBase18(item);
};

// Intercepta antes do agendador antigo (que usa o limite geral de 36%) para permitir
// a Master Ball em qualquer HP. Poké Bola/Great Ball respeitam o limite configurado.
function secureCaptureStock18(){
 const b=state.battle;if(!b)return false;
 if(chooseCaptureBall16(b.enemy))return true;
 restockItems24(allowedBalls24(b.enemy),true);
 return !!chooseCaptureBall16(b.enemy);
}
const scheduleBase18=schedule;
schedule=function(){
 const b=state?.battle;
 if(state.settings.autoCapture&&canRunJourney66()&&!busy&&b&&!b.paused&&b.kind==='wild'&&!b.journeyTrainer&&current()?.hp>0&&b.enemy.hp>0&&CAPTURE_ELIGIBLE_BASE18(b.enemy)){
   const ready=masterBallEligible18(b.enemy)||captureHpReady18(b.enemy);
   if(ready){
     if(state.team.length>=6&&state.box.length>=1000){pauseForStock16('PC cheio. Libere espaço para continuar capturando.');return;}
     if(secureCaptureStock18()){capture(chooseCaptureBall16(b.enemy));return;}
     if(priorityCapture24(b.enemy)){pauseForStock16('Captura prioritária: sem Pokébolas permitidas ou saldo para reposição. Reabasteça no mercado.');return;}
     // Repetido sem suprimentos: volta ao combate, sem desperdiçar recursos reservados.
     b.captureAttempts24=state.captureRules16.attemptLimit;
   }
 }
 return scheduleBase18();
};

// Primeira insígnia concede uma Master Ball única. Saves que já venceram Brock recebem
// a recompensa na migração, sem duplicá-la em carregamentos posteriores.
function grantBrockMasterBall18(s=state){
  if(!s||s.masterBallRewarded18||Number(s.campaign?.badges||0)<1)return false;
  ensureMasterBallState18(s);
  s.items.master++;
  s.masterBallRewarded18=true;
  addLog('Recompensa especial: você recebeu 1 Master Ball pela conquista da primeira insígnia. Ela será reservada para lendários.');
  return true;
}
const endBattleBase18=endBattle;
endBattle=function(win){
  const badgesBefore=Number(state?.campaign?.badges)||0;
  const result=endBattleBase18(win);
  const badgesAfter=Number(state?.campaign?.badges)||0;
  if(win&&badgesBefore<1&&badgesAfter>=1&&!state.masterBallRewarded18){
    grantBrockMasterBall18(state);
    save();render();
  }
  return result;
};
if(state&&state.campaign?.badges>=1&&!state.masterBallRewarded18){grantBrockMasterBall18(state);save();}

// Configuração de HP e Master Ball é acrescentada ao painel já existente.
const captureRulesCardBase18=captureRulesCard16;
captureRulesCard16=function(){
  let html=captureRulesCardBase18();
  const hpSettings=`<div class="separator"></div><h3>Momento certo da captura</h3><p class="muted small">Poké Bola e Great Ball aguardam o alvo ficar debilitado. Status negativos permitem tentar um pouco antes.</p><div class="rule-numbers16"><label class="rule-number16"><span>HP máximo para lançar</span><input type="number" data-capture-rule="minHpPercent" min="5" max="60" value="${state.captureRules16.minHpPercent}"><small>% · padrão 25%</small></label><label class="rule-number16"><span>HP máximo com status</span><input type="number" data-capture-rule="statusHpPercent" min="10" max="70" value="${state.captureRules16.statusHpPercent}"><small>% · padrão 40%</small></label></div>`;
  html=html.replace('<div class="separator"></div><h3>Escolha da Pokébola</h3>',hpSettings+'<div class="separator"></div><h3>Escolha da Pokébola</h3>');
  const masterRule=`<label class="rule-toggle16"><input type="checkbox" data-capture-rule="masterBallForLegendary" ${state.captureRules16.masterBallForLegendary?'checked':''}><span><b>Reservar Master Ball para lendários</b><small>Uso automático em lendários elegíveis, independentemente do HP. A Master Ball não é vendida no mercado.</small></span></label>`;
  html=html.replace('<p class="notice">Nesta versão estão disponíveis Poké Bola e Great Ball. Ultra Ball e Master Ball serão adicionadas quando suas taxas e regras especiais estiverem implementadas.</p>',masterRule+'<p class="notice">Master Ball: captura garantida, obtida como recompensa especial. Ultra Ball e outras bolas serão avaliadas em uma próxima etapa.</p>');
  return html;
};

// A Master Ball aparece no inventário, mas não pode ser comprada nem entrar na reposição automática.
const bagBase18=bag;
bag=function(){
  let html=bagBase18();
  const masterCard=`<div class="itemcard"><h3>Master Ball</h3><p>Captura garantida. Reservada para Pokémon lendários.</p><div class="row between"><b>${state.items.master||0} un.</b><span class="muted small">Recompensa especial</span></div><div class="notice">Não disponível para compra. Você recebe uma ao conquistar a primeira insígnia.</div></div>`;
  const pattern=/<div class="itemcard"><h3>Master Ball<\/h3>[\s\S]*?<\/div><\/div>/;
  if(pattern.test(html))html=html.replace(pattern,masterCard);
  else html=html.replace('</div></div>',`</div>${masterCard}</div>`);
  return html;
};
const actionBase18=action;
action=function(el){
  if(el?.dataset?.act==='buy'&&el?.dataset?.item==='master'){
    notify('A Master Ball não é vendida no mercado.');
    return;
  }
  return actionBase18(el);
};

// Arena reutilizável: reaproveita as artes existentes e deixa a seleção pronta para novos biomas.
const ARENA_PROFILE_BY_TYPE18={R:'cave',W:'lake',E:'forest',G:'forest',P:'lake',S:'cave',F:'cave',T:'cave',I:'lake',L:'cave',H:'cave',D:'lake',N:'forest'};
function arenaProfile18(){
  const b=state?.battle,challenge=campaignBattle(b);
  if(challenge?.type&&ARENA_PROFILE_BY_TYPE18[challenge.type])return ARENA_PROFILE_BY_TYPE18[challenge.type];
  const r=route();
  return ['forest','lake','cave'].includes(r?.biome)?r.biome:'forest';
}
const arenaBase18=arena;
arena=function(){
  let html=arenaBase18();
  const profile=arenaProfile18(),b=state?.battle;
  html=html.replace(/<div class="arena ([^"]*)">/,(match,classes)=>`<div class="arena ${classes} battle-layout18 arena-profile18-${profile}" data-arena-profile18="${profile}" data-arena-weather18="${esc(weather())}" data-arena-night18="${isNight()?'1':'0'}">`);
  html=html.replace('<div class="battle-hud enemy-hud">','<div class="battle-hud enemy-hud battle-hud-opponent18" data-battle-side="opponent" aria-label="Informações do Pokémon adversário">');
  html=html.replace('<div class="battle-hud ally-hud">','<div class="battle-hud ally-hud battle-hud-player18" data-battle-side="player" aria-label="Informações do seu Pokémon">');
  html=html.replace(/(<div class="battle-hud enemy-hud[^>]*>[\s\S]*?<div><small>)[^<]*(<\/small><b>)/,'$1POKÉMON ADVERSÁRIO$2');
  html=html.replace(/<div class="stage-actor ally([^"]*)"/,(match,classes)=>`<div class="stage-actor ally${classes} battle-actor-player18" data-battle-side="player" aria-label="Seu Pokémon"`);
  html=html.replace(/<div class="stage-actor enemy([^"]*)"/,(match,classes)=>`<div class="stage-actor enemy${classes} battle-actor-opponent18" data-battle-side="opponent" aria-label="Pokémon adversário"`);
  return html;
};

const hydrateArenaBase18=hydrateArenaImages16;
hydrateArenaImages16=function(){
  for(const el of document.querySelectorAll('.arena')){
    const key=el.dataset.arenaProfile18||(el.classList.contains('lake')?'lake':el.classList.contains('cave')?'cave':'forest');
    if(el.dataset.arenaResolved18===key)continue;
    el.dataset.arenaResolved18=key;
    resolveAsset16('arena',key).then(found=>{
      if(found&&el.isConnected){el.style.backgroundImage=`url("${found.url}")`;el.dataset.arenaAsset16=found.url;}
      else if(el.isConnected){el.dataset.arenaAsset16='fallback-css';}
    });
  }
};

const settingsBase18=settings;
settings=function(){
  return settingsBase18().replace(/Gameplay Híbrido 0\.17\.0[^<]*/,'Gameplay Híbrido 0.18.0 · painéis alinhados aos Pokémon, captura por HP, proteção de alvos elegíveis e Master Ball exclusiva para lendários.');
};

// Saves importados após a inicialização também recebem os novos campos e a recompensa retroativa.
document.addEventListener('change',e=>{
  if(e.target?.id==='importFile')setTimeout(()=>{
    ensureMasterBallState18(state);
    if(state?.campaign?.badges>=1&&!state.masterBallRewarded18)grantBrockMasterBall18(state);
    save();render();schedule();
  },220);
});

if(state){ensureMasterBallState18(state);if(state.campaign?.badges>=1&&!state.masterBallRewarded18){grantBrockMasterBall18(state);}save();render();}
window.PokemonLacosBattle18={captureHpLimit:captureHpLimit18,captureHpReady:captureHpReady18,masterBallEligible:masterBallEligible18,arenaProfile:arenaProfile18};
