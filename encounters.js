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
function xpNeeded(lv){return lv>=MAX_LEVEL?0:20*lv}
function gainXP(m,amount){if(m.lv>=MAX_LEVEL){m.lv=MAX_LEVEL;m.xp=0;return {earned:0,levels:0}}
 const before=m.lv;let remaining=Math.max(0,Math.floor(amount));let earned=0;
 while(remaining>0&&m.lv<MAX_LEVEL){const used=Math.min(remaining,xpNeeded(m.lv)-m.xp);m.xp+=used;remaining-=used;earned+=used;if(m.xp>=xpNeeded(m.lv)){m.xp=0;m.lv++;syncHP(m)}}
 return {earned,levels:m.lv-before};
}
