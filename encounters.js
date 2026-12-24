'use strict';
// Alpha 0.17 — ecologia por mapa. Nenhum lendário em sorteios normais.
// As chaves 0 e 1 são os IDs internos dos mapas 01 e 02.
const byNumber=Object.fromEntries(Object.entries(species).map(([id,d])=>[d.num,id]));
const encounterAreas=Object.freeze({
 1:{'Rota 01 — Alvorada':{common:[16,19,10,13],uncommon:[21],rare:[29,32],levels:[2,4]}},
 2:{'Rota 02 — Bosque Verde':{common:[10,13,43],uncommon:[46,48],rare:[25],levels:[4,6]}},
 3:{'Rota 03 — Lago Sereno':{common:[129,60,21],uncommon:[54,69],rare:[98],levels:[5,8]}},
 4:{'Rota 04 — Vale Rochoso':{common:[74,41,27],uncommon:[50,66],rare:[104],levels:[7,10]}},
 5:{'Rota 05 — Pedra Alta':{common:[74,56,21],uncommon:[29,32,23],rare:[95],levels:[9,12]}},
 7:{'Rota 06 — Desfiladeiro':{common:[74,41,23],uncommon:[28,56],rare:[95],levels:[12,15]}},
 8:{'Rota 07 — Rio dos Ecos':{common:[60,54,129],uncommon:[61,72,98],rare:[79],levels:[14,17]}},
 9:{'Rota 08 — Costa Serena':{common:[72,98,116],uncommon:[86,118],rare:[120],levels:[16,19]}}
});
// Pesos independentes de shiny. Evoluções intermediárias selecionadas apenas no mapa 02.
const encounterWeights=[['common',75],['uncommon',22],['rare',3]];
const reservedEncounterSpecies=new Set([144,145,146,149,150,151]);
// Horários de Pokémon Laços (independentes da raridade e dos shinies).
const dayOnly232=new Set([10,16,21,56,118]);
const nightOnly232=new Set([23,41,43,48]);
function encounterPeriod232(n){return dayOnly232.has(n)?'day':nightOnly232.has(n)?'night':'both';}
function encounterAllowed232(n,night){const period=encounterPeriod232(n);return period==='both'||period===(night?'night':'day');}
function encounterArea(map,habitat){return encounterAreas[map]?.[habitat]??null;}
function validWildEncounter(map,habitat,id,lv,night=null){
 const a=encounterArea(map,habitat),n=species[id]?.num;
 return !!a&&Number.isInteger(lv)&&lv>=a.levels[0]&&lv<=a.levels[1]&&!reservedEncounterSpecies.has(n)&&(night===null||encounterAllowed232(n,night))&&encounterWeights.some(([tier])=>a[tier].includes(n));
}
// Não existe fallback para outra região; uma área não configurada não gera encontros.
function rollWild(map,habitat,rng=Math.random,night=false){
 const a=encounterArea(map,habitat);if(!a)return null;
 const available=Object.fromEntries(encounterWeights.map(([tier])=>[tier,a[tier].filter(n=>encounterAllowed232(n,night))]));
 const pool=encounterWeights.filter(([tier])=>available[tier].length);if(!pool.length)return null;
 const sample=()=>Math.max(0,Math.min(1-Number.EPSILON,rng()));
 let r=sample()*pool.reduce((sum,[,weight])=>sum+weight,0),tier=pool[0][0];
 for(const [name,weight] of pool){tier=name;if(r<weight)break;r-=weight;}
 const list=available[tier],id=byNumber[list[Math.floor(sample()*list.length)]],lv=a.levels[0]+Math.floor(sample()*(a.levels[1]-a.levels[0]+1));
 return validWildEncounter(map,habitat,id,lv,night)?{id,lv,tier}:null;
}
const MAX_LEVEL=100,TEAM_LIMIT=6;
// 0.23.6: progression curve, gentle at the start, steeper after level 8.
function xpNeeded(lv){return lv>=MAX_LEVEL?0:20*lv+2*Math.max(0,lv-8)**2;}
// The base reward is split first; the relative level adjustment is individual.
function xpReward236(share,enemyLevel,participantLevel,egg=false){
 if(!Number.isFinite(share)||share<=0||participantLevel>=MAX_LEVEL)return 0;
 const e=Math.max(1,Math.min(MAX_LEVEL,Number(enemyLevel)||1));
 const p=Math.max(1,Math.min(MAX_LEVEL,Number(participantLevel)||1));
 const factor=Math.min(2,((2*e+10)/(e+p+10))**3);
 const adjusted=Math.max(0,Math.round(share*factor));
 return egg?Math.floor(adjusted*1.25):adjusted;
}
// Preserve the fraction already earned toward the next level, once per save.
function migrateXP236(state){
 if(state.xpCurve236===1)return false;
 const session=state.training225, monsters=new Set([...(state.team||[]),...(state.reserve||[]),...(session?.m?[session.m]:[])]);
 for(const m of monsters){
  if(!m||typeof m!=='object')continue;
  const lv=Math.max(1,Math.min(MAX_LEVEL,Math.floor(Number(m.lv)||1))),need=xpNeeded(lv),oldNeed=20*lv;
  const ratio=Math.max(0,Math.min((oldNeed-1)/oldNeed,(Number(m.xp)||0)/oldNeed));
  m.xp=need?Math.min(need-1,Math.floor(ratio*need)):0;
  if(session?.m===m&&session.kind==='xp')session.xp=need?Math.min(need,Math.max(0,Math.round((Number(session.xp)||0)*need/oldNeed))):0;
 }
 state.xpCurve236=1;return true;
}
function gainXP(m,amount){if(m.lv>=MAX_LEVEL){m.lv=MAX_LEVEL;m.xp=0;return {earned:0,levels:0}}
 const before=m.lv;let remaining=Math.max(0,Math.floor(amount));let earned=0;
 while(remaining>0&&m.lv<MAX_LEVEL){const used=Math.min(remaining,xpNeeded(m.lv)-m.xp);m.xp+=used;remaining-=used;earned+=used;if(m.xp>=xpNeeded(m.lv)){m.xp=0;m.lv++;syncHP(m)}}
 return {earned,levels:m.lv-before};
}
