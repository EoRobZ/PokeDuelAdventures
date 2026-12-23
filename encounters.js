'use strict';
// Cada espécie de Kanto pertence a um habitat. Faixas são de balanceamento do protótipo.
const habitats={
 'Vila Aurora':{common:[16,19,21,52,83,84],uncommon:[35,39,56,108,128,133],rare:[17,20,22,53,36,40,57,85,113,115,132,137,26,25,82,101,135,125,122,97,96,64,63,65,18,143],legend:[150]},
 'Trilha Verde':{common:[10,13,23,29,32,37,58,77],uncommon:[4,24,30,33,38,59,78,106,107,66,67,68,88,109,81,100],rare:[5,6,31,34,89,110,126,136,51,105,112],legend:[146]},
 'Bosque dos Ecos':{common:[43,46,48,69,11,14],uncommon:[1,44,47,49,70,102,114,123,127,12,15],rare:[2,3,45,71,103,124,94,93,92,42,41],legend:[151]},
 'Trilha Rochosa':{common:[27,50,74,95,104,111],uncommon:[28,75,76,138,140,142,147,148,149],rare:[139,141],legend:[145]},
 'Lago Sereno':{common:[54,60,72,79,98,116,118,120,129],uncommon:[7,55,61,73,80,86,90,99,117,119,121,130,131,134],rare:[8,9,62,87,91],legend:[144]}
};
const byNumber=Object.fromEntries(Object.entries(species).map(([id,d])=>[d.num,id]));
const tiers=[['common',.70,1,3],['uncommon',.24,2,4],['rare',.055,3,6],['legend',.005,6,9]];
// Pesos por faixa, não por espécie; toda espécie tem probabilidade positiva.
function rollWild(habitat,level=1,rng=Math.random){
 const h=habitats[habitat]||habitats['Trilha Verde'];let roll=rng(),tier=tiers[0];
 for(const t of tiers){tier=t;if(roll<t[1])break;roll-=t[1]}
 const list=h[tier[0]],num=list[Math.min(list.length-1,Math.floor(rng()*list.length))];
 const base=Math.max(0,Math.floor((level-1)*.85));
 const lv=Math.min(100,base+tier[2]+Math.floor(rng()*(tier[3]-tier[2]+1)));
 return {id:byNumber[num],lv,tier:tier[0]};
}
const MAX_LEVEL=100,TEAM_LIMIT=6;
function xpNeeded(lv){return lv>=MAX_LEVEL?0:20*lv}
function gainXP(m,amount){if(m.lv>=MAX_LEVEL){m.lv=MAX_LEVEL;m.xp=0;return {earned:0,levels:0}}
 const before=m.lv;let remaining=Math.max(0,Math.floor(amount));let earned=0;
 while(remaining>0&&m.lv<MAX_LEVEL){const used=Math.min(remaining,xpNeeded(m.lv)-m.xp);m.xp+=used;remaining-=used;earned+=used;if(m.xp>=xpNeeded(m.lv)){m.xp=0;m.lv++;syncHP(m)}}
 return {earned,levels:m.lv-before};
}
