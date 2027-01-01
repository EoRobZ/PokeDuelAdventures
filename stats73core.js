'use strict';
// Loaded after species.js + speciesStats73.js and before game.js.
// Pure numerical functions, so the original bootstrap can validate a v73 save.
const STAT_KEYS73=['hp','atk','def','spa','spd','spe'];
const STAT_LABELS73={hp:'PV',atk:'Ataque',def:'Defesa',spa:'Ataque especial',spd:'Defesa especial',spe:'Velocidade'};
const STAT_NATURE73={neutral:{},brave:{atk:1.1,spe:.9},bold:{def:1.1,atk:.9},timid:{spe:1.1,atk:.9},adamant:{atk:1.1,spa:.9},modest:{spa:1.1,atk:.9},calm:{spd:1.1,atk:.9},jolly:{spe:1.1,spa:.9},careful:{spd:1.1,spa:.9}};
function hashStats73(v){let h=2166136261;for(const c of String(v))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0;}
function isIV73(v){return Number.isInteger(v)&&v>=0&&v<=31;}
function allIV73(ivs){return !!ivs&&STAT_KEYS73.every(k=>isIV73(ivs[k]));}
function allEV73(evs){return !!evs&&STAT_KEYS73.every(k=>Number.isInteger(evs[k])&&evs[k]>=0&&evs[k]<=252)&&STAT_KEYS73.reduce((s,k)=>s+evs[k],0)<=510;}
function ivsFor73(p){
 const old=p?.ivs||{}, seed=String(p?.uid||p?.start||p?.n||0),out={};
 for(const k of STAT_KEYS73)if(isIV73(old[k]))out[k]=old[k];
 // Legacy trio: choose the missing three deterministically within their bounds,
 // with the exact same total. Existing percentage, capture filters and rarity survive.
 const classic=['atk','def','hp'],extras=['spa','spd','spe'];
 if(classic.every(k=>isIV73(old[k]))&&extras.every(k=>!isIV73(old[k]))){
  let remaining=classic.reduce((s,k)=>s+old[k],0);
  const order=extras.slice().sort((a,b)=>hashStats73(seed+a)-hashStats73(seed+b));
  for(let i=0;i<order.length;i++){
   const k=order[i],lo=Math.max(0,remaining-31*(order.length-1-i)),hi=Math.min(31,remaining);
   out[k]=lo+(hashStats73(seed+'iv73'+k)%(hi-lo+1));remaining-=out[k];
  }
 }
 for(const k of STAT_KEYS73)if(!isIV73(out[k]))out[k]=hashStats73(seed+'iv73'+k)%32;
 return Object.fromEntries(STAT_KEYS73.map(k=>[k,out[k]]));
}
function evsFor73(p){
 const out={};let remaining=510;for(const k of STAT_KEYS73){const v=p?.evs?.[k];out[k]=Math.min(remaining,252,Math.max(0,Number.isFinite(v)?Math.floor(v):0));remaining-=out[k];}
 return out;
}
function baseStat73(p,key){const i=STAT_KEYS73.indexOf(key),row=SPECIES_STATS73[Number(p?.n)-1];return i>=0&&row?row[i]:0;}
function natureFactor73(p,key){return (STAT_NATURE73[p?.nature27]||{})[key]||1;}
// DEV320 substrate only: no species or ownership registration. Early bootstrap uses this same math.
function shedinjaRule320(p){return typeof window!=='undefined'&&window.PokemonLacosShedinja320===true&&p?.n===292;}
function valueStat73(p,key,ivs,evs){
 if(key==='hp'&&shedinjaRule320(p))return 1;
 const base=baseStat73(p,key);if(!base)return 1;
 const lv=Math.max(1,Math.min(100,Math.floor(Number(p?.lv)||1))),ev=Math.floor(evs[key]/4),iv=ivs[key];
 const core=Math.floor((2*base+iv+ev)*lv/100);
 return key==='hp'?core+lv+10:Math.max(1,Math.floor((core+5)*natureFactor73(p,key)+1e-8));
}
function combatStat73(p,key){
 if(!STAT_KEYS73.includes(key))return 1;
 const ivs=allIV73(p?.ivs)?p.ivs:ivsFor73(p),evs=allEV73(p?.evs)?p.evs:evsFor73(p);
 return valueStat73(p,key,ivs,evs);
}
function maxHp73(p){return combatStat73(p,'hp');}
function legacyHp73(p){
 if(shedinjaRule320(p))return 1;
 const d=DB[p.n],iv=isIV73(p?.ivs?.hp)?p.ivs.hp:0;
 return Math.round(d.hp*.65+p.lv*3.2)+Math.round(iv*.25);
}
function validHp73(p){
 if(!p||!Number.isFinite(p.hp)||p.hp<0||!SPECIES_STATS73[p.n-1])return false;
 if(shedinjaRule320(p)&&p.hp!==0&&p.hp!==1)return false;
 if(p.stats73===1)return allIV73(p.ivs)&&allEV73(p.evs)&&p.hp<=maxHp73(p);
 return p.hp<=legacyHp73(p);
}
function ensureStats73(p){
 if(!p||!SPECIES_STATS73[p.n-1])return p;
 if(p.stats73===1&&allIV73(p.ivs)&&allEV73(p.evs)&&Number.isFinite(p.hp)&&p.hp>=0&&p.hp<=valueStat73(p,'hp',p.ivs,p.evs)&&(!shedinjaRule320(p)||p.hp===0||p.hp===1))return p;
 const old=p.stats73!==1,from=old?legacyHp73(p):maxHp73(p),before=Number.isFinite(p.hp)?p.hp:from;
 if(!allIV73(p.ivs))p.ivs=ivsFor73(p);
 if(!allEV73(p.evs))p.evs=evsFor73(p);
 p.stats73=1;
 const to=maxHp73(p);
 p.hp=before<=0?0:old?Math.max(1,Math.min(to,Math.round(to*before/Math.max(1,from)))):Math.max(1,Math.min(to,before));
 return p;
}
function randomIVs73(shiny=false){
 let ivs;for(let j=0;j<256;j++){
  ivs=Object.fromEntries(STAT_KEYS73.map(k=>[k,rand(0,31)]));
  // Existing Laços rule: shiny companions use a higher-potential distribution.
  if(!shiny||STAT_KEYS73.reduce((s,k)=>s+ivs[k],0)>=140)return ivs;
 }
 return Object.fromEntries(STAT_KEYS73.map(k=>[k,24]));
}
function ivTotal73(p){if(!p)return 0;const ivs=allIV73(p?.ivs)?p.ivs:ivsFor73(p);return STAT_KEYS73.reduce((s,k)=>s+ivs[k],0);}
function ivPercent73(p){return Math.round(ivTotal73(p)/186*100);}
function evTotal73(p){if(!p)return 0;const evs=allEV73(p?.evs)?p.evs:evsFor73(p);return STAT_KEYS73.reduce((s,k)=>s+evs[k],0);}
function cpValue73(p){
 if(!p||!SPECIES_STATS73[p.n-1])return 0;
 // Laços CP index, derived from all six actual permanent stats, not GO CP.
 const [hp,atk,def,spa,spd,spe]=STAT_KEYS73.map(k=>combatStat73(p,k));
 return Math.max(10,Math.floor(Math.sqrt(atk*spa)*Math.sqrt(def*spd)*Math.sqrt(hp)*(0.65+Math.sqrt(spe)/25)/10));
}
