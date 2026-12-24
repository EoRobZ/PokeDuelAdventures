'use strict';
// Alpha 0.17 — ecologia por mapa. Nenhum lendário em sorteios normais.
// As chaves 0 e 1 são os IDs internos dos mapas 01 e 02.
const byNumber=Object.fromEntries(Object.entries(species).map(([id,d])=>[d.num,id]));
const encounterAreas=Object.freeze({
 0:{
  'Vila Aurora':{common:[16,19,10],uncommon:[13,21],rare:[35,39],levels:[2,4]},
  'Trilha Verde':{common:[10,13,16,19],uncommon:[23,29,32],rare:[25,56],levels:[3,5]},
  'Bosque dos Ecos':{common:[10,13,43,69],uncommon:[46,48],rare:[25,29],levels:[4,6]},
  'Trilha Rochosa':{common:[27,74],uncommon:[50,41],rare:[104],levels:[4,6]},
  'Lago Sereno':{common:[54,60,129],uncommon:[118,98],rare:[79],levels:[3,6]}
 },
 1:{
  'Trilha Verde':{common:[21,23,29,32],uncommon:[52,56,58],rare:[37,63],levels:[6,9]},
  'Bosque dos Ecos':{common:[43,46,48,69],uncommon:[102,114],rare:[11,14,25],levels:[7,10]},
  'Trilha Rochosa':{common:[27,50,74],uncommon:[41,66,104],rare:[95,111],levels:[8,12]}
 }
});
// Pesos independentes de shiny. Evoluções intermediárias selecionadas apenas no mapa 02.
const encounterWeights=[['common',75],['uncommon',22],['rare',3]];
const reservedEncounterSpecies=new Set([144,145,146,150,151]);
function encounterArea(map,habitat){return encounterAreas[map]?.[habitat]??null;}
function validWildEncounter(map,habitat,id,lv){
 const a=encounterArea(map,habitat),n=species[id]?.num;
 return !!a&&Number.isInteger(lv)&&lv>=a.levels[0]&&lv<=a.levels[1]&&!reservedEncounterSpecies.has(n)&&encounterWeights.some(([tier])=>a[tier].includes(n));
}
// Não existe fallback para outra região; uma área não configurada não gera encontros.
function rollWild(map,habitat,rng=Math.random){
 const a=encounterArea(map,habitat);if(!a)return null;
 const pool=encounterWeights.filter(([tier])=>a[tier]?.length);if(!pool.length)return null;
 const sample=()=>Math.max(0,Math.min(1-Number.EPSILON,rng()));
 let r=sample()*pool.reduce((sum,[,weight])=>sum+weight,0),tier=pool[0][0];
 for(const [name,weight] of pool){tier=name;if(r<weight)break;r-=weight;}
 const list=a[tier],id=byNumber[list[Math.floor(sample()*list.length)]],lv=a.levels[0]+Math.floor(sample()*(a.levels[1]-a.levels[0]+1));
 return validWildEncounter(map,habitat,id,lv)?{id,lv,tier}:null;
}
const MAX_LEVEL=100,TEAM_LIMIT=6;
function xpNeeded(lv){return lv>=MAX_LEVEL?0:20*lv}
function gainXP(m,amount){if(m.lv>=MAX_LEVEL){m.lv=MAX_LEVEL;m.xp=0;return {earned:0,levels:0}}
 const before=m.lv;let remaining=Math.max(0,Math.floor(amount));let earned=0;
 while(remaining>0&&m.lv<MAX_LEVEL){const used=Math.min(remaining,xpNeeded(m.lv)-m.xp);m.xp+=used;remaining-=used;earned+=used;if(m.xp>=xpNeeded(m.lv)){m.xp=0;m.lv++;syncHP(m)}}
 return {earned,levels:m.lv-before};
}
