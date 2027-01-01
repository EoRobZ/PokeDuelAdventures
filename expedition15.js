'use strict';
// Pokémon Laços — Gameplay Híbrido 0.15.0
// Captura automática com animação de lançamento, impacto, três balanços e resultado.
// Mantém as probabilidades, os IVs e a progressão de captura já existentes.

const arenaBase15 = arena;
const adventureBase15 = adventure;
const captureBase15 = capture;
const counterBase15 = counter;
const normalizeBase15 = normalize;
const blankBase15 = blank;
const scheduleBase15 = schedule;
const settingsBase15 = settings;

let captureFx15 = null;
let captureTimer15 = null;
let captureToken15 = 0;
let deferCaptureCounter15 = false;
let queuedCaptureCounter15 = false;

// Captura automática fica sempre ativa; saves antigos são migrados sem alterar o schema.
blank = function(){
  const out = blankBase15();
  out.settings.autoCapture = true;
  return out;
};
normalize = function(s){
  const out = normalizeBase15(s);
  if(out.settings && typeof out.settings.autoCapture!=='boolean') out.settings.autoCapture = true;
  return out;
};
schedule = function(){
  return scheduleBase15();
};

function captureDelay15(ms){
  return Math.max(90, Math.round(ms / Math.max(1, Number(state?.speed)||1)));
}
function captureTimerRun15(ms, fn){
  clearTimeout(captureTimer15);
  captureTimer15 = setTimeout(()=>{captureTimer15=null;fn();}, captureDelay15(ms));
}
function captureMarkup15(){
  if(!captureFx15) return '';
  const fx = captureFx15;
  const itemClass = fx.item === 'master' ? 'master-ball' : fx.item === 'ultra' ? 'ultra-ball' : fx.item === 'great' ? 'great-ball' : 'standard-ball';
  const ballName = fx.item === 'master' ? 'Master Ball' : fx.item === 'ultra' ? 'Ultra Ball' : fx.item === 'great' ? 'Great Ball' : 'Poké Bola';
  const label = fx.phase === 'success' ? `${fx.name} capturado!` :
    fx.phase === 'escape' ? `${fx.name} escapou!` :
    fx.phase === 'shake' ? `${ballName} está tentando segurar o Pokémon…` :
    fx.phase === 'impact' ? `${ballName} atingiu o alvo!` : `${ballName} lançada!`;
  return `<div class="capture-fx ${fx.phase}" role="status" aria-live="polite">
    <div class="capture-target-glow"></div>
    <div class="capture-ball-art ${itemClass}" aria-hidden="true"><span class="capture-ball-button"></span></div>
    ${fx.phase === 'success' ? '<div class="capture-sparkles" aria-hidden="true">✦　✧　✦</div><div class="capture-success-ring"></div>' : ''}
    ${fx.phase === 'escape' ? '<div class="capture-escape-burst" aria-hidden="true">✧</div>' : ''}
    <div class="capture-caption">${label}</div>
  </div>`;
}

// Corrige o rótulo do painel: o cartão identifica o Pokémon adversário, não o treinador.
arena = function(){
  let html = arenaBase15();
  html = html.replace(/TREINADOR ADVERSÁRIO/g, 'POKÉMON ADVERSÁRIO');
  html = html.replace(/ADVERSÁRIO SELVAGEM/g, 'POKÉMON SELVAGEM');
  if(captureFx15){
    html = html.replace(/<div class="arena ([^"]*)">/, (match, classes) => `<div class="arena ${classes} capture-${captureFx15.phase}">`);
    const end = html.lastIndexOf('</div>');
    if(end >= 0) html = html.slice(0, end) + captureMarkup15() + html.slice(end);
  }
  return html;
};

// Encontros comuns são capturados automaticamente ao chegar a pouca vida.
// Shiny continua pausado para decisão explícita, como no fluxo aprovado anteriormente.
adventure = function(){
  let html = adventureBase15();
  html = html.replace(/<label class="assist-toggle">[\s\S]*?<\/label>/g, '');
  const b = state?.battle;
  if(b && b.kind === 'wild' && !b.journeyTrainer && !b.enemy?.shiny){
    html = html.replace(/<button data-act="capture" data-item="ball"[\s\S]*?<\/button><button data-act="capture" data-item="great"[\s\S]*?<\/button>/, '');
    html = html.replace(
      'Encontro selvagem: combate automático. A captura é opcional e permanece sob seu controle.',
      'Encontro selvagem: quando o adversário estiver com pouca vida, uma Poké Bola será lançada automaticamente se houver estoque. Consulte o radar para ver a chance real e o risco de fuga.'
    );
  }
  if(b?.enemy?.shiny){
    html = html.replace('Poké Bola ·', 'Lançar Poké Bola ·').replace('Great Ball ·', 'Lançar Great Ball ·');
  }
  return html;
};

// A captura-base chama counter() quando o Pokémon escapa. Durante a animação,
// adiamos essa resposta até o efeito de fuga terminar, evitando sobreposição visual.
counter = function(){
  if(deferCaptureCounter15){
    queuedCaptureCounter15 = true;
    return;
  }
  return counterBase15();
};

capture = function(item){
  const battleRef = state?.battle;
  const enemyRef = battleRef?.enemy;
  if(!captureEncounter168(battleRef)){
    if(trainerEncounter168(battleRef)) notify('Capturas não estão disponíveis em batalhas contra treinadores.');
    return;
  }
  if(busy || captureFx15 || !['ball','great','ultra','master'].includes(item) || !state.items[item] || (state.team.length>=6&&state.box.length>=1000)) return;

  const before = new Set([...state.team, ...state.box].map(p => p.uid));
  const token = ++captureToken15;
  const pokemonName = DB[enemyRef.n].name;
  captureFx15 = {phase:'throw', item, name:pokemonName, shiny:!!enemyRef.shiny};
  busy = true;
  clearTimeout(timer);
  timer = null;
  addLog(`${pokemonName}: Poké Bola lançada!`);
  render();

  const stillSameBattle = () => token === captureToken15 && state.battle === battleRef && battleRef.enemy === enemyRef && captureEncounter168(battleRef);
  captureTimerRun15(560, () => {
    if(!stillSameBattle()) return abortCapture15();
    captureFx15.phase = 'impact';
    render();
    captureTimerRun15(170, () => {
      if(!stillSameBattle()) return abortCapture15();
      captureFx15.phase = 'shake';
      render();
      // Três balanços completos, como na captura cinematográfica já aprovada.
      captureTimerRun15(690, () => {
        if(!stillSameBattle()) return abortCapture15();
        busy = false; // A função-base valida busy e consome a bola somente ao resolver.
        queuedCaptureCounter15 = false;
        deferCaptureCounter15 = true;
        try{
          resolveCaptureWithBall15(item);
        }catch(err){
          console.error('Falha ao resolver captura 0.18.0', err);
          deferCaptureCounter15 = false;
          return abortCapture15('Não foi possível concluir a captura.');
        }finally{
          deferCaptureCounter15 = false;
        }
        // DEV317 rare-source rollback cancels the film and restores the last durable encounter.
        if(window.PokemonLacosRare317===true&&(token!==captureToken15||!captureFx15)){busy=false;return;}
        const captured = [...state.team, ...state.box].find(p => !before.has(p.uid));
        const success = !!captured;
        const shouldCounter = queuedCaptureCounter15;
        busy = true;
        clearTimeout(timer);
        timer = null;
        captureFx15.phase = success ? 'success' : 'escape';
        render();
        captureTimerRun15(success ? 650 : 500, () => {
          if(token !== captureToken15) return;
          captureFx15 = null;
          busy = false;
          save();
          render();
          if(!success && shouldCounter && state.battle === battleRef){
            queuedCaptureCounter15 = false;
            counterBase15();
          }else{
            queuedCaptureCounter15 = false;
            schedule();
          }
        });
      });
    });
  });
};

function resolveCaptureWithBall15(item){if(!captureEncounter168(state.battle))return false;return captureBase15(item);}

function abortCapture15(message='A animação de captura foi interrompida.'){ 
  clearTimeout(captureTimer15);
  captureTimer15 = null;
  captureToken15++;
  captureFx15 = null;
  deferCaptureCounter15 = false;
  queuedCaptureCounter15 = false;
  busy = false;
  if(message) notify(message);
  render();
  schedule();
}

settings = function(){
  return settingsBase15().replace(
    /Gameplay Híbrido 0\.14\.0[^<]*/,
    'Gameplay Híbrido 0.15.0 · captura automática em pouca vida, animação de Poké Bola, identificação correta do Pokémon adversário e odds de captura preservadas.'
  );
};

// A captura automática é o padrão de novos jogos; a preferência existente é preservada.
if(state?.settings && typeof state.settings.autoCapture!=='boolean') state.settings.autoCapture=true;
