'use strict';
// Pokémon Laços 0.12.0 — iniciativa, clima de batalha e decisões automáticas refinadas.
// Velocidade é derivada dos atributos-base disponíveis no protótipo; não é estatística oficial.

const MOVE_DB_12 = (() => {
  const db = Object.fromEntries(Object.entries(MOVE_DB_11).map(([id, move]) => [id, {...move}]));
  const add = (id, name, t, power, accuracy, extra={}) => {
    db[id] = {id, name, t, power, accuracy, desc: `${types[t] || t} · golpe automático.`, ...extra};
  };
  db.agility = {...db.agility, id:'agility', name:'Agilidade', t:'S', power:0, accuracy:1, category:'status', stages:{target:'self',spe:2}, desc:'Aumenta bastante a Velocidade.'};
  db['focus-energy'] = {id:'focus-energy', name:'Foco de energia', t:'N', power:0, accuracy:1, category:'status', stages:{target:'self',crit:2}, desc:'Aumenta a chance de acerto crítico.'};
  db['scary-face'] = {id:'scary-face', name:'Cara assustadora', t:'N', power:0, accuracy:.92, category:'status', stages:{target:'foe',spe:-2}, desc:'Reduz bastante a Velocidade adversária.'};
  add('aqua-jet','Investida aquática','W',.76,1,{category:'physical',priority:1,desc:'Ataque aquático prioritário.'});
  add('mach-punch','Soco rápido','L',.76,1,{category:'physical',priority:1,desc:'Golpe lutador prioritário.'});
  add('bullet-punch','Soco bala','M',.76,1,{category:'physical',priority:1,desc:'Golpe metálico prioritário.'});
  add('extreme-speed','Velocidade extrema','N',1.12,1,{category:'physical',priority:2,desc:'Ataque de prioridade muito alta.'});
  db['quick-attack'] = {...db['quick-attack'], priority:1, category:'physical'};
  if (db['shadow-sneak']) db['shadow-sneak'] = {...db['shadow-sneak'], priority:1, category:'physical'};
  for (const id of ['agility','focus-energy','scary-face']) {
    if (db[id]) db[id].category='status';
  }
  return db;
})();

const FAMILY_MOVESETS_12 = {
  ...FAMILY_MOVESETS_11,
  4:['ember','flame-wheel','swords-dance','fire-blast'],
  7:['water-gun','aqua-jet','tail-whip','hydro-pump'],
  16:['gust','quick-attack','agility','wing-attack'],
  19:['quick-attack','agility','bite','double-edge'],
  25:['thunder-shock','quick-attack','thunder-wave','thunderbolt'],
  52:['scratch','bite','agility','slash'],
  56:['karate-chop','mach-punch','brick-break','cross-chop'],
  58:['ember','quick-attack','extreme-speed','fire-blast'],
  66:['low-kick','mach-punch','brick-break','cross-chop'],
  81:['thunder-shock','agility','thunderbolt','flash-cannon'],
  92:['lick','night-shade','hypnosis','shadow-sneak'],
  100:['spark','agility','thunder-wave','thunderbolt'],
  107:['comet-punch','bullet-punch','focus-energy','thunder-punch'],
  123:['quick-attack','agility','x-scissor','slash'],
  127:['vice-grip','focus-energy','x-scissor','guillotine'],
  130:['bite','scary-face','aqua-tail','hydro-pump'],
  133:['quick-attack','agility','bite','last-resort'],
  147:['wrap','scary-face','aqua-tail','dragon-claw'],
  150:['confusion','barrier','focus-energy','psychic'],
  151:['swift','psychic','recover','focus-energy']
};

function freshBattleStages12(){
  const blank=()=>({atk:0,def:0,spa:0,spd:0,acc:0,eva:0,spe:0,crit:0});
  return {ally:blank(),enemy:blank()};
}

function weatherMultiplier12(moveOrType){
  const t=typeof moveOrType==='string'?moveOrType:moveOrType?.t;
  const w=state?.battle?.weather || weather();
  if(w==='Chuva') return t==='W'?1.2:t==='F'?.8:1;
  if(w==='Sol') return t==='F'?1.2:t==='W'?.8:1;
  return 1;
}

function battleSpeed12(p){
  if(!p||!DB[p.n])return 1;
  const d=DB[p.n];
  const base=d.atk*.64+d.def*.36;
  const levelFactor=.78+Math.max(1,p.lv)*.012;
  const paralysis=p.status?.kind==='paralysis'?.55:1;
  return Math.max(1,base*levelFactor*stageFactor11(p,'spe')*paralysis);
}
function movePriority12(m){return Math.max(-7,Math.min(7,Number(m?.priority)||0));}
function actionOrder12(ally,enemy,allyMove,enemyMove){
  const ap=movePriority12(allyMove),ep=movePriority12(enemyMove);
  if(ap!==ep)return ap>ep?'ally':'enemy';
  const as=battleSpeed12(ally),es=battleSpeed12(enemy);
  if(Math.abs(as-es)<.0001)return Math.random()<.5?'ally':'enemy';
  return as>es?'ally':'enemy';
}

// Expande o estado temporário da batalha sem alterar o schema persistente do save.
freshBattleStages11 = freshBattleStages12;
getMoves = function(p){
  const root=familyRoot10(p.n),codes=[...DB[p.n].code],primary=codes[0]||'N',secondary=codes[1]||null;
  let ids=FAMILY_MOVESETS_12[root];
  if(!ids){const a=TYPE_MOVESETS_10[primary]||TYPE_MOVESETS_10.N,b=TYPE_MOVESETS_10[secondary||'N']||TYPE_MOVESETS_10.N;ids=[a[0],b[1],a[2],b[3]];}
  const unique=[...new Set(ids)].filter(id=>MOVE_DB_12[id]);
  while(unique.length<4){const pool=[...(TYPE_MOVESETS_10[primary]||TYPE_MOVESETS_10.N),...(TYPE_MOVESETS_10[secondary||'N']||TYPE_MOVESETS_10.N)];const fallback=pool.find(id=>!unique.includes(id));if(!fallback)break;unique.push(fallback);}
  return unique.slice(0,4).map(id=>({...MOVE_DB_12[id]}));
};

const estimatedDamageBase12=estimatedDamage11;
estimatedDamage11=function(a,e,m){
  const raw=estimatedDamageBase12(a,e,m);
  return Math.max(0,raw*weatherMultiplier12(m));
};
const damageBase12=damage;
damage=function(a,e,t,power,move=null){
  const result=damageBase12(a,e,t,power,move);
  if(result.m>0)result.d=Math.max(1,Math.round(result.d*weatherMultiplier12(move||t)));
  return result;
};

applyStages11=function(user,foe,m){
  if(!m?.stages)return false;
  const receiver=m.stages.target==='foe'?foe:user;
  const stages=battleStages11(receiver),changed=[];
  const labels={atk:'Ataque',def:'Defesa',spa:'Ataque Especial',spd:'Defesa Especial',acc:'Precisão',eva:'Esquiva',spe:'Velocidade',crit:'Chance crítica'};
  for(const [stat,delta] of Object.entries(m.stages)){
    if(stat==='target')continue;
    const old=Number(stages[stat])||0,next=Math.max(-6,Math.min(6,old+delta));
    if(next!==old){stages[stat]=next;changed.push(`${labels[stat]||stat} ${next>old?'aumentou':'diminuiu'}`);}
  }
  if(changed.length)addLog(`${DB[receiver.n].name}: ${changed.join(' e ')}.`);
  else addLog(`${DB[receiver.n].name} não pode alterar mais esses atributos.`);
  return !!changed.length;
};

function ensureBattle12State(){
  const b=state?.battle;
  if(!b)return;
  if(!['Sol','Nublado','Chuva'].includes(b.weather)&&!(window.PokemonLacosJohtoSandbox221===true&&window.PokemonLacosJohtoMoves234===true&&b.region188==='johto'&&b.weather==='Areia'&&b.weather235?.kind==='Areia'&&Number.isInteger(b.weather235.until)&&b.weather235.until>=b.turn))b.weather=weather();
  if(!b.stages)b.stages=freshBattleStages12();
  for(const side of ['ally','enemy']){
    if(!b.stages[side])b.stages[side]={};
    for(const key of ['atk','def','spa','spd','acc','eva','spe','crit']){
      if(!Number.isFinite(b.stages[side][key]))b.stages[side][key]=0;
      b.stages[side][key]=Math.max(-6,Math.min(6,b.stages[side][key]));
    }
  }
  b.autoSwitchCount=Math.max(0,Math.floor(Number(b.autoSwitchCount)||0));
}

let battleActionTimer12=null;
function finishRound12(battleRef,enemyRef){
  battleActionTimer12=null;
  if(state.battle!==battleRef||battleRef.enemy!==enemyRef)return;
  busy=false;attackFlash=false;enemyFlash=false;allyHit=false;
  save();render();schedule();
}

function performActor12(side,battleRef,moveHint=null,expectedUid=null){
  if(state.battle!==battleRef)return {stop:true};
  const enemyRef=battleRef.enemy;
  let actor=side==='ally'?current():battleRef.enemy;
  let target=side==='ally'?battleRef.enemy:current();
  if(!actor||actor.hp<=0||!target||target.hp<=0)return {stop:true};
  const actorUid=actor.uid;
  if(!canAct(actor,side)){
    tickStatus(actor);
    if(actor.hp<=0){
      if(side==='ally'){
        if(!autoSwitchFainted(battleRef.enemy)){endBattle(false);return {stop:true};}
      }else{endBattle(true);return {stop:true};}
    }
    if(state.battle!==battleRef||battleRef.enemy!==enemyRef)return {stop:true};
    return {stop:false,skipped:true};
  }
  // Se o Pokémon ativo mudou após a primeira ação, a IA escolhe novamente para o substituto.
  const move=(moveHint&&(!expectedUid||actor.uid===expectedUid))?moveHint:chooseAutoMove(actor,target,side);
  let usable=canUseMove11(actor,target,move)?move:chooseAutoMove(actor,target,side);
  if(window.PokemonLacosEnemy284&&side==='enemy')usable=window.PokemonLacosEnemy284.correct(actor,target,usable,battleRef,side);
  const key=side==='ally'?'lastAllyMove':'lastEnemyMove';
  if(usable?.id==='wait-enemy284'&&window.PokemonLacosEnemy284?.canWait(actor,battleRef)){
    addLog(DB[actor.n].name+' aguarda: nenhuma técnica disponível neste turno.');
  }else if(usable?.id==='wait-sketch270'&&window.PokemonLacosSketch270?.canWait(actor,target,battleRef)){
    // No fake attack, no action-history entry, no consumption of opportunity.
    // Status residual and faint handling below remain native.
    addLog(DB[actor.n].name+' aguarda uma técnica válida para Esboço.');
  }else{
    battleRef[key]=usable.id;
    ensureProfile();state.profile.metrics.movesUsed++;
    if(Math.random()>moveAccuracy11(actor,target,usable)){
      addLog(`${DB[actor.n].name} tentou ${usable.name}, mas errou!`);
    }else{
      hit(actor,target,usable.t,usable.power,usable.name,usable);
    }
  }
  tickStatus(actor);
  if(state.battle!==battleRef||battleRef.enemy!==enemyRef)return {stop:true};
  if(target.hp<=0){
    if(side==='ally'){
      if(actor.hp<=0&&window.PokemonLacosFate259?.mutualKO(battleRef,actor,target)&&!autoSwitchFainted(battleRef.enemy)){
        endBattle(false);
        return {stop:true};
      }
      endBattle(true);
      return {stop:true};
    }
    if(!autoSwitchFainted(battleRef.enemy)){
      endBattle(false);
      return {stop:true};
    }
  }
  if(actor.hp<=0){
    if(side==='ally'){
      if(!autoSwitchFainted(battleRef.enemy)){endBattle(false);return {stop:true};}
    }else{
      endBattle(true);
      return {stop:true};
    }
  }
  if(state.battle!==battleRef||battleRef.enemy!==enemyRef)return {stop:true};
  return {stop:false,actorUid};
}

attack=function(){
  const b=state.battle;
  if(!b||busy||b.paused||!current()||current().hp<=0)return;
  ensureBattle12State();
  const p=current(),e=b.enemy;
  const allyMove=chooseAutoMove(p,e,'ally');
  const enemyMove=chooseAutoMove(e,p,'enemy');
  const firstSide=actionOrder12(p,e,allyMove,enemyMove);
  const firstMove=firstSide==='ally'?allyMove:enemyMove;
  const firstActor=firstSide==='ally'?p:e;
  const secondSide=firstSide==='ally'?'enemy':'ally';
  const secondMove=secondSide==='ally'?allyMove:enemyMove;
  const secondActor=secondSide==='ally'?p:e;
  b.turn=(b.turn||0)+1;
  ensureProfile();state.profile.metrics.battleTurns++;
  busy=true;attackFlash=firstSide==='ally';enemyFlash=firstSide==='enemy';allyHit=false;
  const first=performActor12(firstSide,b,firstMove,firstActor.uid);
  if(first.stop)return;
  render();
  const delay=typeof battleDelay109==='function'?battleDelay109(1200):Math.max(120,Math.round(220/state.speed));
  clearTimeout(battleActionTimer12);
  battleActionTimer12=setTimeout(()=>{
    battleActionTimer12=null;
    if(state.battle!==b||b.enemy!==e)return;
    const second=performActor12(secondSide,b,secondMove,secondActor.uid);
    if(second.stop)return;
    finishRound12(b,e);
  },delay);
};

// Resposta única do adversário após captura malsucedida, poção ou troca preventiva.
counter=function(){
  const b=state.battle;
  if(!b)return;
  ensureBattle12State();
  const e=b.enemy;
  busy=true;enemyFlash=true;attackFlash=false;
  const result=performActor12('enemy',b,null,e.uid);
  if(result.stop)return;
  finishRound12(b,e);
};

const scheduleBase12=schedule;
schedule=function(){ensureBattle12State();return scheduleBase12();};

const arenaBase12=arena;
arena=function(){
  let html=arenaBase12();
  if(!state?.battle)return html;
  const w=state.battle.weather||weather();
  html=html.replace(/<span class="arena-tag">[^<]*<\/span>/,`<span class="arena-tag">${isNight()?'☾ Noite':'☀ Dia'} · ${w}</span>`);
  const match=html.match(/<div class="arena ([^"]*)">/);
  if(match){
    const classes=match[1].split(/\s+/).filter(c=>c&&c!=='rain');
    if(w==='Chuva')classes.push('rain');
    html=html.replace(match[0],`<div class="arena ${classes.join(' ')}">`);
  }
  return html;
};

const adventureBase12=adventure;
adventure=function(){
  return adventureBase12()
    .replace(
      'A IA escolhe golpes temáticos por espécie, considera STAB, efetividade, precisão, status e PV.',
      'A IA escolhe golpes por espécie e situação. A ordem de ação considera prioridade e Velocidade; clima, efetividade, precisão, status e PV influenciam as decisões.'
    )
    .replace(
      'A IA escolhe os golpes dos dois lados e avança automaticamente entre os Pokémon do líder. Não há cura entre adversários.',
      'A IA escolhe os golpes dos dois lados. Prioridade, Velocidade e clima influenciam a ordem e a força dos ataques; os estágios táticos reiniciam a cada adversário. Não há cura entre adversários.'
    );
};


const settingsBase12=settings;
settings=function(){
  return settingsBase12().replace(
    'Gameplay Híbrido 0.11.0 · combate 100% automático, golpes físicos/especiais/táticos, estágios temporários de atributos, múltiplos acertos, precisão dinâmica, condições de status e trocas preventivas.',
    'Gameplay Híbrido 0.12.0 · combate 100% automático, iniciativa por prioridade e Velocidade, clima fixo por batalha, golpes táticos, críticos e trocas automáticas.'
  );
};

// Reaplica o agendador depois que o módulo de combate 0.12.0 assume o controle.
clearTimeout(timer);
ensureBattle12State();
if(state?.team?.length){render();schedule();}
