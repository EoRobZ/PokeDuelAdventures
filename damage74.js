/* Pokémon Laços 0.74: one damage model for real combat and deterministic preview.
   Gen VI+ damage fundamentals, with existing Laços move powers and bespoke abilities.
   Sources: Pokémon BDSP official Trainers Guide / battling; Pokémon Showdown sim/battle-actions.ts and data/typechart.ts.
   No hit, scheduler, capture or persistence rewrite. */
'use strict';
const TYPE_KEYS74=Object.freeze(['N','F','W','G','E','I','L','P','T','V','S','B','R','H','D','M','Y','K']);
// Two omissions in the prototype's attack-oriented chart: Flying vs Electric and Dark vs Fighting.
chart.V.E=.5;chart.K.L=.5;
const TYPE_MATRIX74=Object.freeze(Object.fromEntries(TYPE_KEYS74.map(a=>[a,Object.freeze(Object.fromEntries(TYPE_KEYS74.map(d=>[d,chart[a]?.[d]??1])))])));
function typeMultiplier74(t,defTypes){return [...new Set(typeof defTypes==='string'?[...defTypes]:defTypes||[])].reduce((n,d)=>n*(TYPE_MATRIX74[t]?.[d]??1),1);}
function abilityKey74(p){if(shedinjaRule320(p))return 'wonderGuard';return (typeof ability27==='function'&&DB[p?.n])?ability27(p.n):p?.ability27;}
// The type chart itself stays factual. Status moves must not inherit this direct-damage immunity.
function wonderGuardBlocks320(e,t,m=null){
 return shedinjaRule320(e)&&m?.category!=='status'&&(m?.id==='emergency-bite'||mult(t,e)<=1);
}
mult=function(t,e){if(!e||!DB[e.n])return 1;if(t==='T'&&abilityKey74(e)==='levitate')return 0;return typeMultiplier74(t,DB[e.n].code);};
function movePower74(m,power=m?.power){if(m?.category==='status')return 0;const x=Number(m?.basePower??power);if(!Number.isFinite(x)||x<=0)return 0;return Math.max(1,Math.round(m?.basePower!=null||x>2?x:x*70));}
// Factual core move data, loaded before this module. Preserve existing Laços effects/learnsets.
const FIXED_MOVES74=Object.freeze({'night-shade':'level','seismic-toss':'level','sonic-boom':20,'dragon-rage':40});
const HIGH_CRIT74=new Set(['karate-chop','razor-leaf','slash','crabhammer','cross-chop','stone-edge','night-slash']);
function applyMoveFacts74(){
 if(typeof MOVE_FACTS74==='undefined'||typeof MOVE_DB_12==='undefined')return 0;
 let count=0;
 for(const [id,m] of Object.entries(MOVE_DB_12)){
  const row=MOVE_FACTS74[id];if(!Array.isArray(row))continue;
  const [power,accuracy,category,priority,type]=row;
  const legacyPower=movePower74(m);
  if(TYPE_KEYS74.includes(type))m.t=type;
  if(['physical','special','status'].includes(category))m.category=category;
  if(Number.isFinite(priority))m.priority=priority;
  m.accuracy=accuracy==null?1:Math.max(0,Math.min(1,Number(accuracy)/100));
  m.alwaysHit=accuracy==null;
  if(m.category==='status'){m.basePower=0;m.power=0;delete m.fixedDamage74;}
  else if(Number.isFinite(power)&&power>0){m.basePower=power;m.power=power/100;}
  else if(Object.hasOwn(FIXED_MOVES74,id)){m.fixedDamage74=FIXED_MOVES74[id];m.basePower=0;m.power=0;}
  else {m.basePower=legacyPower||40;m.power=m.basePower/100;m.variablePower74=true;}
  if(HIGH_CRIT74.has(id))m.critStage=1;
  // Base power is per strike; preserve the existing variable-hit engine while correcting hit counts.
  if(['comet-punch','fury-attack','spike-cannon'].includes(id))m.hits=[2,5];
  m.desc=m.category==='status'?`${types[m.t]} · Movimento de status. ${m.stages?'Altera atributos.':m.drain<0?'Recupera PV.':m.effect?'Pode aplicar condição.':''}`:`${types[m.t]} · ${m.category==='physical'?'Físico':'Especial'} · ${m.fixedDamage74?'Dano fixo':m.variablePower74?'Potência variável (aprox. '+m.basePower+')':'Potência '+m.basePower}.`;
  count++;
 }
 return count;
}
const MOVE_FACTS_APPLIED74=applyMoveFacts74();
function statsDamage74(p,key){
 if(typeof combatStat73==='function'){const v=Number(combatStat73(p,key));if(Number.isFinite(v)&&v>0)return Math.floor(v);}
 // Standalone compatibility, superseded by the authoritative six-stat module in the integrated release.
 const base=DB[p.n],lv=Math.max(1,Number(p.lv)||1),ivKey=({spa:'atk',spd:'def',spe:'atk'})[key]||key;
 const b=base[key]||(key==='spa'?specialStat11(p,'attack'):key==='spd'?specialStat11(p,'defense'):key==='spe'?(base.atk*.64+base.def*.36):base.atk);
 const iv=Number(p.ivs?.[key]??p.ivs?.[ivKey]??15);
 const nature=typeof NATURES27==='object'?(NATURES27[p.nature27]?.[key]||1):1;
 return Math.max(1,Math.floor((Math.floor((2*b+iv)*lv/100)+5)*nature));
}
function stagesDamage74(p,opts,role){const b=state?.battle;if(opts?.[role+'Stages'])return opts[role+'Stages'];if(!b||opts?.ignoreStages)return {};if(p===b.enemy||p?.uid===b.enemy?.uid)return b.stages?.enemy||{};if(p===current()||p?.uid===current()?.uid)return b.stages?.ally||{};return {};}
function stageD74(n){n=Math.max(-6,Math.min(6,Math.trunc(Number(n)||0)));return n>=0?(2+n)/2:2/(2-n);}
function moveAccuracyD74(a,e,m,opts={}){if(m?.accuracy===true||m?.alwaysHit)return 1;let base=Number(m?.accuracy??1);if(!Number.isFinite(base))base=1;if(base>1)base/=100;
 const delta=Math.max(-6,Math.min(6,(Number(stagesDamage74(a,opts,'attacker').acc)||0)-(Number(stagesDamage74(e,opts,'defender').eva)||0)));
 const gear=m?.category!=='status'&&!m?.fixedDamage74&&movePower74(m)>0?((typeof HELD27==='object'?HELD27[a?.held27]?.accuracy:1)||1):1;return Math.max(0,Math.min(1,base*(delta>=0?(3+delta)/3:3/(3-delta))*gear));
}
moveAccuracy11=function(a,e,m){return moveAccuracyD74(a,e,m);};
function critChance74(a,m,opts={}){if(m?.fixedDamage74||m?.category==='status'||movePower74(m)<=0)return 0;const stage=Math.max(0,Math.min(3,Math.trunc((Number(stagesDamage74(a,opts,'attacker').crit)||0)+(Number(m?.critStage??0)||0))));return Math.min(1,[1/24,1/8,1/2,1][stage]+((typeof HELD27==='object'?HELD27[a?.held27]?.critAdd:0)||0));}
function weatherD74(t,w){return (w==='Sol'?(t==='F'?1.5:t==='W'?.5:1):w==='Chuva'?(t==='W'?1.5:t==='F'?.5:1):1);}
function modifiersDamage74(a,e,t,m,opts={}){const special=m?.category==='special',attAbility=abilityKey74(a),defAbility=abilityKey74(e),attMax=maxhp(a),defMax=maxhp(e);let ability=1,held=1,campaign=1;
 if(Number(a.hp)*3<=attMax&&({overgrow:'G',blaze:'F',torrent:'W',swarm:'B'})[attAbility]===t)ability*=1.25;
 if(Number(a.hp)*3<=attMax&&attAbility==='resolve')ability*=1.05;
 if(defAbility==='sturdy'&&Number(e.hp)>=defMax*.9)ability*=.9;
 if(defAbility==='intimidate'&&!special)ability*=.9;
 if(defAbility==='coldGuard'&&t==='I')ability*=.8;
 if(typeof HELD27==='object'){
  const atkGear=HELD27[a.held27]||{},defGear=HELD27[e.held27]||{};
  held*=special?(atkGear.spa||1):(atkGear.atk||1);
  if(atkGear.typeBoost===t)held*=atkGear.typeFactor||1;
  if(atkGear.expert&&mult(t,e)>1)held*=atkGear.expert;
  held*=defGear.guard||1;held*=special?(defGear.specialGuard||1):(defGear.physGuard||1);
 }
 const b=state?.battle;if(!opts.ignoreCampaign&&typeof campaignBattle==='function'&&campaignBattle(b)&&b.enemy===a&&typeof challengeMeta30==='function')campaign=challengeMeta30(b.kind,b.stage)[2];
 return {weather:weatherD74(t,opts.weather??b?.weather??weather()),ability,held,campaign,burn:(a.status?.kind==='burn'&&!special)?0.5:1,stab:DB[a.n].code.includes(t)?1.5:1};
}
function damageSetup74(a,e,m,opts={}){
 const t=m.t,category=m.category||'physical',power=movePower74(m),effectiveness=mult(t,e),crit=!!opts.critical;
 if(category==='status')return {baseDamage:0,m:effectiveness,critical:false,power};
 if(wonderGuardBlocks320(e,t,m))return {baseDamage:0,m:0,critical:false,power,abilityBlocked:'wonderGuard',typeEffectiveness:effectiveness};
 if(effectiveness===0)return {baseDamage:0,m:effectiveness,critical:false,power};
 if(m.fixedDamage74){const fixed=m.fixedDamage74==='level'?Math.max(1,Math.trunc(Number(a.lv)||1)):Math.max(1,Math.trunc(Number(m.fixedDamage74)||1));return {baseDamage:fixed,fixed,m:effectiveness,critical:false,power};}
 if(!power)return {baseDamage:0,m:effectiveness,critical:false,power};
 const special=category==='special',ak=special?'spa':'atk',dk=special?'spd':'def',ast=stagesDamage74(a,opts,'attacker'),dst=stagesDamage74(e,opts,'defender');
 const as=Number(ast[ak])||0,ds=Number(dst[dk])||0;
 const attack=Math.max(1,Math.floor(statsDamage74(a,ak)*stageD74(crit?Math.max(0,as):as)));
 const sandBonus=window.PokemonLacosJohtoSandbox221===true&&window.PokemonLacosJohtoMoves234===true&&state?.battle?.region188==='johto'&&special&&(opts.weather??state.battle?.weather)==='Areia'&&DB[e.n].code.includes('R')?1.5:1;
 const defense=Math.max(1,Math.floor(statsDamage74(e,dk)*stageD74(crit?Math.min(0,ds):ds)*sandBonus));
 const mod=modifiersDamage74(a,e,t,m,opts),level=Math.max(1,Math.floor(Number(a.lv)||1));
 // Floor each fundamental order; game-specific ability, equipment and campaign applied once after mainline modifiers.
 let d=Math.floor(Math.floor(Math.floor(2*level/5+2)*power*attack/defense)/50)+2;
 d=Math.floor(d*mod.weather);if(crit)d=Math.floor(d*1.5);
 return {baseDamage:d,m:effectiveness,critical:crit,power,attack,defense,modifiers:mod};
}
function damageRoll74(setup,roll=100){if(!setup.baseDamage||!setup.m)return 0;if(setup.fixed)return setup.fixed;const mod=setup.modifiers,rnd=Math.max(85,Math.min(100,Math.trunc(roll)));let d=Math.floor(setup.baseDamage*rnd/100);d=Math.floor(d*mod.stab);d=Math.floor(d*setup.m);d=Math.floor(d*mod.burn);return Math.max(1,Math.floor(d*mod.ability*mod.held*mod.campaign));}
function damageCore74(a,e,m,opts={}){const setup=damageSetup74(a,e,m,opts);return {...setup,d:damageRoll74(setup,opts.roll)};}
function captureClamp74(e,damage,notify=false){
 const b=state?.battle;if(!b||b.enemy!==e||b.kind!=='wild'||b.journeyTrainer||state?.settings?.autoCapture===false||typeof CAPTURE_ELIGIBLE_BASE18!=='function'||!CAPTURE_ELIGIBLE_BASE18(e)||e.hp<=0||damage<e.hp)return damage;
 if(notify&&!b.captureProtected18){b.captureProtected18=true;addLog(`${DB[e.n].name} ficou debilitado com 1 PV para permitir uma tentativa de captura.`);}
 return Math.max(0,e.hp-1);
}
function damagePreview74(a,e,m,opts={}){
 const valid=a&&e&&m&&DB[a.n]&&DB[e.n];if(!valid)return {min:0,max:0,average:0,expected:0,accuracy:0,multiplier:1,type:m?.t,category:m?.category};
 const power=movePower74(m),accuracy=moveAccuracyD74(a,e,m,opts),guarded=wonderGuardBlocks320(e,m.t,m),multiplier=guarded?0:mult(m.t,e),critChance=guarded?0:critChance74(a,m,opts);
 const hitMin=Math.max(1,Math.floor(Number(Array.isArray(m.hits)?m.hits[0]:m.hits)||1)),hitMax=Math.max(hitMin,Math.floor(Number(Array.isArray(m.hits)?m.hits[1]:m.hits)||1));
 const single={min:0,max:0,average:0,critMin:0,critMax:0,critAverage:0};let count=0;
 // Integer range matches the same 16 equiprobable rolls as damage(). All crit and normal rolls enumerated, no RNG consumed.
 const normal=[],critical=[],normalSetup=damageSetup74(a,e,m,{...opts,critical:false}),criticalSetup=damageSetup74(a,e,m,{...opts,critical:true});
 for(let roll=85;roll<=100;roll++){normal.push(damageRoll74(normalSetup,roll));critical.push(damageRoll74(criticalSetup,roll));count++;}
 single.min=normal[0];single.max=normal[15];single.average=normal.reduce((s,x)=>s+x,0)/count;
 single.critMin=critical[0];single.critMax=critical[15];single.critAverage=critical.reduce((s,x)=>s+x,0)/count;
 const min=single.min*hitMin,max=single.max*hitMax,average=single.average*(hitMin+hitMax)/2,critMin=single.critMin*hitMin,critMax=single.critMax*hitMax,critAverage=single.critAverage*(hitMin+hitMax)/2;
 const expected=(average*(1-critChance)+critAverage*critChance)*accuracy;
 let effectiveMin=min,effectiveMax=max,protectedTarget=false;
 if(Number.isFinite(e.hp)){effectiveMin=Math.min(e.hp,min);effectiveMax=Math.min(e.hp,max);}
 if(opts.captureGuard||opts.actual){const clamped=captureClamp74(e,effectiveMax);protectedTarget=clamped<effectiveMax;effectiveMax=clamped;effectiveMin=captureClamp74(e,effectiveMin);}
 return {min,max,average,expected,accuracy,multiplier,effectiveness:multiplier,type:m.t,category:m.category||'physical',power,fixedDamage:m.fixedDamage74||null,variablePower:!!m.variablePower74,critChance,critMin,critMax,critAverage,single,hitMin,hitMax,effectiveMin,effectiveMax,protectedTarget,...(guarded?{abilityBlocked:'wonderGuard',typeEffectiveness:mult(m.t,e)}:{})};
}
// Replaces obsolete stacked wrappers because they had distinct IV/nature/weather adjustments.
// Original hit() still calculates secondary effects, messages, FX and metrics, and capture guards are preserved here.
damage=function(a,e,t,power,move=null){
 const m={...move,t,power},critical=!wonderGuardBlocks320(e,t,m)&&mult(t,e)>0&&movePower74(m)>0&&Math.random()<critChance74(a,m);
 const r=damageCore74(a,e,m,{critical,roll:rand(85,100)});
 const cap=window.PokemonLacosMoves282?.noFaint(m)===true?Math.max(0,e.hp-1):(Number.isFinite(e.hp)?Math.max(0,e.hp):r.d);
 const d=captureClamp74(e,Math.min(cap,r.d),true);
 return {...r,d,rawDamage:r.d};
};
estimatedDamage11=function(a,e,m){return damagePreview74(a,e,m).expected;};
