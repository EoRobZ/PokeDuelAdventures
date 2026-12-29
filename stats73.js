'use strict';
// Loaded last (before combat overrides is fine); early numerical schema is stats73core.js.
// Every capture, egg, level, evolution and imported save uses the same canonical six attributes.
function ensureEggStats73(egg){
 if(!egg||!SPECIES_STATS73[egg.n-1])return;
 if(egg.genetic27||egg.ivs){
  if(!allIV73(egg.ivs))egg.ivs=ivsFor73(egg);
  egg.evs=evsFor73({});
 }
}
function normalizeStatsState73(s){
 if(!s)return s;
 for(const p of [...(s.team||[]),...(s.box||[]),...(s.battle?[s.battle.enemy]:[])])ensureStats73(p);
 for(const pair of s.nursery?.pairs||[])ensureEggStats73(pair.job);
 for(const egg of s.nursery?.incubators||[])ensureEggStats73(egg);
 return s;
}
const normalizeBase73=normalize;
normalize=function(s){return normalizeStatsState73(normalizeBase73(s));};
const saveBase73=save;
save=function(announce=false){normalizeStatsState73(state);return saveBase73(announce);};
// New eggs inherit three independent loci from their parents (each randomly chosen
// parent); the remaining three are independently rolled. The shiny rule survives.
geneticEgg27=function(a,b,n,now){
 ensureStats73(a);ensureStats73(b);
 const shiny=Math.random()<(a.shiny&&b.shiny?1/128:a.shiny||b.shiny?1/256:1/512);
 let ivs;
 for(let j=0;j<256;j++){
  ivs=randomIVs73(false);
  const loci=STAT_KEYS73.slice();
  for(let i=0;i<3;i++){
   const k=loci.splice(rand(0,loci.length-1),1)[0];
   ivs[k]=choice([a,b]).ivs[k];
  }
  if(!shiny||ivTotal73({ivs})>=140)break;
  if(j===255)ivs=randomIVs73(true);
 }
 return {n,shiny,bond:Math.min(25,Math.floor((a.bond+b.bond)/20)),start:now,end:now+NURSERY_BREED_MS,ivs,evs:evsFor73({}),genetic27:true,nature27:Math.random()<.5?choice([a,b]).nature27:choice(Object.keys(NATURES27))};
};
// Initiative uses the permanent SPEED value, plus the same temporary effects.
// Nature is already included in combatStat73, so no second nature multiplier.
battleSpeed12=function(p){
 if(!p||!DB[p.n])return 1;
 ensureMon27(p);
 const w=state?.battle?.weather||weather();
 const weatherBonus=(p.ability27==='swiftSwim'&&w==='Chuva'||p.ability27==='chlorophyll'&&w==='Sol')?1.25:1;
 return Math.max(1,combatStat73(p,'spe')*stageFactor11(p,'spe')*(p.status?.kind==='paralysis'?.55:1)*(HELD27[p.held27]?.spe||1)*weatherBonus);
};
function grantEV73(p,enemy){
 if(!p||!enemy||!SPECIES_YIELD73[enemy.n-1])return 0;
 ensureStats73(p);
 const beforeMax=maxhp(p);let remaining=510-evTotal73(p),added=0;
 SPECIES_YIELD73[enemy.n-1].forEach((v,i)=>{
  const k=STAT_KEYS73[i],delta=Math.max(0,Math.min(v,252-p.evs[k],remaining));
  p.evs[k]+=delta;remaining-=delta;added+=delta;
 });
 // With HP EV gain, living companions gain the increased maximum without
 // losing existing health; fainted companions remain fainted.
 if(p.hp>0)p.hp=Math.min(maxhp(p),p.hp+Math.max(0,maxhp(p)-beforeMax));
 return added;
}
let winningEnemy73=null;
const endBattleStatsBase73=endBattle;
endBattle=function(win){
 const prior=winningEnemy73;
 winningEnemy73=win?state.battle?.enemy||null:null;
 try{return endBattleStatsBase73(win);}finally{winningEnemy73=prior;}
};
const awardTeamXPBase73=awardTeamXP;
awardTeamXP=function(p,amount){
 if(winningEnemy73){
  for(const q of state.team)if(q.uid===p?.uid||q.hp>0)grantEV73(q,winningEnemy73);
 }
 return awardTeamXPBase73(p,amount);
};
// Make every individual CP/IV/EV inspection use the same values as battle.
function statSheet73(p){
 ensureStats73(p);
 const accent=colors[DB[p.n].code[0]]||'#e8c48a',values=STAT_KEYS73.map(k=>combatStat73(p,k)),scale=Math.max(1,...values);
 const rank=ivRank13(p),ev=evTotal73(p),pct=ivPercent73(p),base=STAT_KEYS73.map(k=>baseStat73(p,k));
 const rows=STAT_KEYS73.map((k,i)=>{
  const color=['#82d49c','#f3ad7d','#83b4f5','#c8a0ee','#70cec9','#f6cf78'][i];
  const sign=natureFactor73(p,k)>1?'<small class="stat-nature-up73" title="Natureza aumenta">▲</small>':natureFactor73(p,k)<1?'<small class="stat-nature-down73" title="Natureza reduz">▼</small>':'';
  return '<div class="stat-row73" style="--stat-color73:'+color+'"><div class="stat-name73"><b>'+STAT_LABELS73[k]+' '+sign+'</b><div class="stat-graph73" role="img" aria-label="'+STAT_LABELS73[k]+' '+values[i]+'"><i style="width:'+Math.max(3,Math.round(values[i]/scale*100))+'%"></i></div></div><b class="stat-value73">'+values[i]+'</b><span>'+base[i]+'</span><span><b>'+p.ivs[k]+'</b><small>/31</small></span><span><b>'+p.evs[k]+'</b><small>/252</small></span></div>';
 }).join('');
 return '<section class="stat-sheet73" style="--species73:'+accent+'"><header><div class="stat-crest73">'+spr(p,1.7)+'</div><div><div class="eyebrow">REGISTRO INDIVIDUAL · #'+String(p.n).padStart(3,'0')+'</div><h2>'+esc(DB[p.n].name)+(p.shiny?' ✧':'')+'</h2><div class="stat-types73">'+type(p)+'</div><small>Nível '+p.lv+' · '+esc(NATURES27[p.nature27]?.name||'Equilibrada')+'</small></div><div class="stat-cp73"><span>PODER DE COMBATE</span><b>'+fmt(cp13(p))+'</b><small>CP · índice Laços</small></div></header><div class="stats-summary73"><div><span>Potencial genético</span><strong>'+pct+'% <small>· '+rank+'</small></strong><div class="stat-track73"><i style="width:'+pct+'%"></i></div><small>'+ivTotal73(p)+' / 186 pontos de IV</small></div><div><span>Esforço acumulado</span><strong>'+ev+' <small>/ 510 EV</small></strong><div class="stat-track73 ev73"><i style="width:'+Math.round(ev/510*100)+'%"></i></div><small>Até 252 por atributo</small></div><div><span>Saúde atual</span><strong>'+p.hp+' <small>/ '+maxhp(p)+' PV</small></strong><div class="stat-track73 hp73"><i style="width:'+Math.round(p.hp/maxhp(p)*100)+'%"></i></div><small>PV após nível, IV e EV</small></div></div><div class="stat-table73"><div class="stat-table-head73"><span>Atributo</span><span>Final</span><span>Base</span><span>IV</span><span>EV</span></div>'+rows+'</div><p class="stat-help73">IV representa o potencial individual, de 0 a 31. EV cresce ao derrotar espécies que concedem pontos daquele atributo. A natureza altera atributos não-PV; o CP é um índice próprio de Laços calculado com os seis atributos finais. Estatísticas base das espécies: PokeAPI.</p></section>';
}
const statsActionBase73=action;
action=function(el){
 const result=statsActionBase73(el),a=el.dataset.act;
 if(a!=='details'&&a!=='genetics27')return result;
 const p=allMons().find(x=>x.uid===el.dataset.uid),m=$('modal');
 if(!p||!m?.innerHTML)return result;
 let h=m.innerHTML;
 if(h.includes('stat-sheet73'))return result;
 if(a==='details'&&h.includes('iv-detail-panel')){
  // Keep original EXP/moves, medicine, evolution and close buttons verbatim.
  const start=h.indexOf('<div class="row">'),end=h.indexOf('<p>EXP ');
  if(start>=0&&end>start)h=h.slice(0,start)+statSheet73(p)+h.slice(end);
 }else if(a==='genetics27'&&h.includes('depth-sheet27')){
  const start=h.indexOf('<h2>'),end=h.indexOf('<label>Item equipado');
  if(start>=0&&end>start)h=h.slice(0,start)+statSheet73(p)+'<div class="genetics-extras73"><b>'+esc(ABILITY27[p.ability27][0])+'</b><p>'+esc(ABILITY27[p.ability27][1])+'</p><small>Amizade '+p.bond+'/255 · '+(p.gender27==='female'?'Fêmea':p.gender27==='male'?'Macho':'Sem gênero')+' · bônus EXP '+(p.bond>=230?10:p.bond>=150?5:0)+'%</small><p class="muted small">Itens equipados ficam protegidos contra venda.</p></div>'+h.slice(end);
 }
 if(h.includes('stat-sheet73'))m.innerHTML=h.replace(/<div class="card( collection-modal70)?">/,'<div class="card collection-modal70 stats-modal73">');
 return result;
};
normalizeStatsState73(state);
if(state.team.length){save();render();}
