'use strict';
// Pokémon Laços 0.11.0 — inteligência tática e resolução de combate.
// Atributos especiais são derivados dos atributos-base existentes do protótipo;
// não representam uma tabela oficial de estatísticas Pokémon.
const MOVE_DB_11 = (() => {
  const db = Object.fromEntries(Object.entries(MOVE_DB_10).map(([id, raw]) => {
    const move = {...raw};
    const special = ['F','W','G','E','I','S','D','Y'].includes(move.t);
    move.category = (move.power <= .35 && (move.effect || move.drain < 0)) ? 'status' : (special ? 'special' : 'physical');
    if (['fire-punch','ice-punch','thunder-punch','dragon-claw','shadow-ball','night-shade'].includes(id)) move.category = 'physical';
    if (['shadow-ball','night-shade'].includes(id)) move.category = 'special';
    return [id, move];
  }));
  const add = (id,name,t,extra={}) => { db[id] = {id,name,t,power:0,accuracy:1,category:'status',desc:'Movimento tático sem dano direto.',...extra}; };
  add('swords-dance','Dança das espadas','N',{stages:{target:'self',atk:2},desc:'Aumenta bastante o Ataque.'});
  add('growl','Rosnado','N',{accuracy:.96,stages:{target:'foe',atk:-1},desc:'Reduz o Ataque do adversário.'});
  add('tail-whip','Chicote de cauda','N',{accuracy:.98,stages:{target:'foe',def:-1},desc:'Reduz a Defesa do adversário.'});
  add('screech','Estridente','N',{accuracy:.82,stages:{target:'foe',def:-2},desc:'Reduz muito a Defesa do adversário.'});
  add('calm-mind','Calma mental','S',{stages:{target:'self',spa:1,spd:1},desc:'Aumenta Ataque Especial e Defesa Especial.'});
  add('light-screen','Tela de luz','S',{stages:{target:'self',spd:2},desc:'Aumenta a Defesa Especial.'});
  add('reflect','Refletir','S',{stages:{target:'self',def:2},desc:'Aumenta a Defesa.'});
  add('defense-curl','Enrolar','N',{stages:{target:'self',def:1},desc:'Aumenta a Defesa.'});
  add('sand-attack','Ataque de areia','T',{accuracy:.96,stages:{target:'foe',acc:-1},desc:'Reduz a precisão do adversário.'});
  add('smokescreen','Cortina de fumaça','N',{accuracy:.96,stages:{target:'foe',acc:-1},desc:'Reduz a precisão do adversário.'});
  // Movimentos de preparação passam a ser realmente não ofensivos.
  for (const id of ['will-o-wisp','sleep-powder','stun-spore','spore','thunder-wave','toxic','poison-powder','hypnosis','sing','yawn','lovely-kiss','soft-boiled','recover','acid-armor','barrier','splash']) {
    if (db[id]) { db[id].category='status'; if (db[id].effect || db[id].drain < 0 || db[id].stages) db[id].power=0; }
  }
  db['acid-armor']={...db['acid-armor'],category:'status',power:0,stages:{target:'self',def:2},desc:'Aumenta bastante a Defesa.'};
  db.barrier={...db.barrier,category:'status',power:0,stages:{target:'self',def:2},desc:'Cria uma barreira que aumenta a Defesa.'};
  db['double-kick']={...db['double-kick'],category:'physical',hits:2};
  db['bonemerang']={...db['bonemerang'],category:'physical',hits:2};
  db['fury-attack']={...db['fury-attack'],category:'physical',hits:[2,3]};
  db['spike-cannon']={...db['spike-cannon'],category:'physical',hits:[2,3]};
  db['quick-attack']={...db['quick-attack'],priority:1};
  db['shadow-ball']={...db['shadow-ball'],category:'special'};
  db['night-shade']={...db['night-shade'],category:'special'};
  return db;
})();

const FAMILY_MOVESETS_11 = {
  ...FAMILY_MOVESETS_10,
  1:['vine-whip','razor-leaf','sleep-powder','solar-beam'],
  4:['ember','flame-wheel','swords-dance','fire-blast'],
  7:['water-gun','bubble-beam','tail-whip','hydro-pump'],
  16:['gust','quick-attack','sand-attack','wing-attack'],
  19:['quick-attack','bite','growl','double-edge'],
  25:['thunder-shock','quick-attack','thunder-wave','thunderbolt'],
  27:['scratch','mud-slap','defense-curl','earthquake'],
  35:['disarming-voice','sing','calm-mind','moonblast'],
  52:['scratch','bite','growl','slash'],
  74:['rock-throw','defense-curl','bulldoze','earthquake'],
  95:['rock-throw','screech','bulldoze','stone-edge'],
  113:['pound','sing','soft-boiled','light-screen'],
  122:['confusion','barrier','reflect','psychic'],
  133:['quick-attack','bite','growl','swift'],
  150:['confusion','barrier','calm-mind','psychic'],
  151:['swift','psychic','recover','calm-mind']
};

function freshBattleStages11(){const blank=()=>({atk:0,def:0,spa:0,spd:0,acc:0,eva:0});return {ally:blank(),enemy:blank()};}
function battleSide11(p){return state?.battle?.enemy?.uid===p?.uid?'enemy':'ally';}
function battleStages11(p){if(!state?.battle)return {atk:0,def:0,spa:0,spd:0,acc:0,eva:0};if(!state.battle.stages)state.battle.stages=freshBattleStages11();const side=battleSide11(p);if(!state.battle.stages[side])state.battle.stages[side]={atk:0,def:0,spa:0,spd:0,acc:0,eva:0};return state.battle.stages[side];}
function stageFactor11(p,stat){const stage=Math.max(-6,Math.min(6,Number(battleStages11(p)[stat])||0));return stage>=0?(2+stage)/2:2/(2-stage);}
function specialStat11(p,which){const d=DB[p.n],affinity=[...d.code].some(t=>['F','W','G','E','I','S','D','Y'].includes(t))?1.08:.94;return Math.max(1,Math.round((which==='attack'?d.atk*.62+d.def*.38:d.def*.62+d.atk*.38)*affinity));}
function moveAccuracy11(a,e,m){const raw=(m.accuracy??1)*stageFactor11(a,'acc')/stageFactor11(e,'eva');return Math.max(.25,Math.min(1,raw));}
function moveStatusBlocked11(m,e){if(!m?.effect||e?.status)return true;const code=DB[e.n].code;if(statusImmune(e,m.effect))return true;if(m.effect==='paralysis'&&m.t==='E'&&code.includes('T'))return true;if(m.effect==='poison'&&m.t==='P'&&code.includes('M'))return true;return false;}
function resolvedEffect11(m){if(m?.effect!=='random')return m?.effect||null;const candidates=['burn','paralysis','freeze'].filter(k=>!statusImmune(state.battle?.enemy||{n:1},k));return candidates.length?choice(candidates):'burn';}
function estimatedDamage11(a,e,m){if(!a||!e||!m||m.category==='status')return 0;const effectiveness=mult(m.t,e);if(effectiveness<=0)return 0;const special=m.category==='special',atk=special?specialStat11(a,'attack'):DB[a.n].atk,def=special?specialStat11(e,'defense'):DB[e.n].def,atkStage=stageFactor11(a,special?'spa':'atk'),defStage=stageFactor11(e,special?'spd':'def'),burn=(a.status?.kind==='burn'&&!special)?0.8:1,base=(a.lv*2+atk*2)*atkStage*burn,guard=def*defStage*.55+e.lv*.35+10,stab=DB[a.n].code.includes(m.t)?1.25:1,hits=Array.isArray(m.hits)?(m.hits[0]+m.hits[1])/2:(m.hits||1),crit=1.08;return Math.max(1,((base*m.power/guard)*stab*effectiveness*crit*hits)*moveAccuracy11(a,e,m));}
function statusValue11(kind,e){const base={sleep:1.05,freeze:.95,paralysis:.72,poison:.55,burn:.58,confusion:.48,random:.58}[kind]||.4;return base*(.55+.45*(e.hp/maxhp(e)));}
function stageUtility11(user,foe,m){if(!m.stages)return 0;const receiver=m.stages.target==='foe'?foe:user;const current=battleStages11(receiver);let value=0;for(const [stat,delta] of Object.entries(m.stages)){if(stat==='target')continue;const old=Number(current[stat])||0,room=delta>0?6-old:old+6,usable=Math.min(Math.abs(delta),Math.max(0,room));if(usable>0)value+=usable*(m.stages.target==='foe'?.19:.23)}if(m.stages.target!=='foe'&&user.hp/maxhp(user)<.38)value*=.5;if(m.stages.target==='foe'&&foe.hp/maxhp(foe)<.18)value*=.45;return value;}
function usableMove11(m,e){if(!m)return false;if(m.category==='status'){if(m.stages&&stageUtility11(current(),e,m)>0)return true;if(m.drain<0)return current().hp<maxhp(current())*.88;if(m.effect)return !moveStatusBlocked11(m,e)&&mult(m.t,e)>0||!moveStatusBlocked11(m,e)&&m.t!=='E';return false;}return mult(m.t,e)>0;}
function scoreMove11(p,e,m,side='ally'){
  const b=state?.battle,previous=b?(side==='enemy'?b.lastEnemyMove:b.lastAllyMove):null;
  if(m.category==='status'){
    let score=stageUtility11(p,e,m);
    if(m.effect&&!moveStatusBlocked11(m,e))score+=Math.max(.1,m.chance??1)*statusValue11(m.effect,e)*1.25;
    if(m.drain<0){const missing=Math.max(0,(maxhp(p)-p.hp)/maxhp(p));score+=Math.min(missing,Math.abs(m.drain))*2.25;}
    if(m.id==='splash')score=0;
    if(previous===m.id)score*=.75;
    return score;
  }
  const effectiveness=mult(m.t,e),expected=estimatedDamage11(p,e,m);if(effectiveness<=0||expected<=0)return -1;
  let score=expected/maxhp(e)*4.1;
  if(expected>=e.hp)score+=.95;
  if(effectiveness>1)score+=.12*(Math.log2(effectiveness));
  if(m.effect&&!moveStatusBlocked11(m,e))score+=Math.max(.05,m.chance??.1)*statusValue11(m.effect,e)*.7;
  if(m.recoil){const recoilRatio=(expected*m.recoil)/Math.max(1,p.hp);score-=recoilRatio*.55;if(recoilRatio>.65)score-=.55;}
  if(previous===m.id)score*=.82;
  if((m.accuracy??1)<.78)score*=.9;
  return score;
}
function chooseAutoMove11(p,e,side='ally'){const scored=getMoves(p).map(m=>({...m,score:scoreMove11(p,e,m,side)})).filter(m=>m.score>0.015);if(!scored.length)return {id:'emergency-bite',t:'K',name:'Mordida de emergência',power:.65,accuracy:1,category:'physical',desc:'Recurso automático contra imunidades.'};const top=Math.max(...scored.map(m=>m.score)),near=scored.filter(m=>m.score>=top*.965);return near[Math.floor(Math.random()*near.length)];}
function applyStages11(user,foe,m){if(!m?.stages)return false;const receiver=m.stages.target==='foe'?foe:user,stages=battleStages11(receiver),changed=[];for(const [stat,delta] of Object.entries(m.stages)){if(stat==='target')continue;const old=Number(stages[stat])||0,next=Math.max(-6,Math.min(6,old+delta));if(next!==old){stages[stat]=next;changed.push(`${({atk:'Ataque',def:'Defesa',spa:'Ataque Especial',spd:'Defesa Especial',acc:'Precisão',eva:'Esquiva'})[stat]||stat} ${next>old?'aumentou':'diminuiu'}`)}}if(changed.length)addLog(`${DB[receiver.n].name}: ${changed.join(' e ')}.`);else addLog(`${DB[receiver.n].name} não pode alterar mais esses atributos.`);return !!changed.length;}
function expectedIncoming11(enemy,defender){return Math.max(0,...getMoves(enemy).filter(m=>m.category!=='status').map(m=>estimatedDamage11(enemy,defender,m)));}
function tacticalSwitch11(active,enemy){const b=state.battle;if(!b||!active||!enemy||(b.autoSwitchCount||0)>=2||(b.lastAutoSwitchTurn===b.turn))return null;const activeRatio=active.hp/maxhp(active),incoming=expectedIncoming11(enemy,active),incapacitated=['sleep','freeze'].includes(active.status?.kind),urgent=activeRatio<=.23||incoming>=active.hp*.88||(incapacitated&&incoming>=active.hp*.22);if(!urgent)return null;const next=chooseBestSwitch(enemy,active.uid);if(!next)return null;const nextRatio=next.hp/maxhp(next),nextIncoming=expectedIncoming11(enemy,next),safer=nextIncoming/Math.max(1,next.hp)<(incoming/Math.max(1,active.hp))*.78,offense=offensivePotential(next,enemy),currentOff=offensivePotential(active,enemy);if(nextRatio<.28||nextIncoming>=next.hp*.9||!safer||offense<currentOff*.68)return null;return next;}
function canUseMove11(p,e,m){if(!m)return false;if(m.category==='status'){if(m.stages)return stageUtility11(p,e,m)>.001;if(m.drain<0)return p.hp<maxhp(p)*.88;if(m.effect)return !moveStatusBlocked11(m,e);return false;}return mult(m.t,e)>0;}
