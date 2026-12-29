'use strict';
// 1.0.8 — Egg quality is rolled once, when the compatible pair starts breeding.
// Grade changes only the three *non-inherited* IVs and the shiny odds, never species.
const EGG_GRADES108=Object.freeze({
 common:Object.freeze({label:'Comum',odds:85,floor:0,shiny:1,color:'common'}),
 rare:Object.freeze({label:'Raro',odds:13,floor:12,shiny:1.5,color:'rare'}),
 exceptional:Object.freeze({label:'Excepcional',odds:2,floor:22,shiny:2,color:'exceptional'})
});
function grade108(key){return typeof key==='string'&&Object.hasOwn(EGG_GRADES108,key)?EGG_GRADES108[key]:null;}
function rollGrade108(r=Math.random()){return r<.85?'common':r<.98?'rare':'exceptional';}
function eggShiny108(a,b,key){return Math.min(1/64,shinyEggChance93(a,b)*(grade108(key)?.shiny||1));}
function eggIV108(a,b,key){
 const g=grade108(key)||EGG_GRADES108.common,ivs={},keys=STAT_KEYS73.slice(),inherited={};
 // Choose three distinct inherited loci using the existing uniform parent/attribute rules.
 for(let i=0;i<3;i++){
  const k=keys.splice(rand(0,keys.length-1),1)[0],parent=rand(0,1);
  inherited[k]=parent;ivs[k]=(parent?b:a).ivs[k];
 }
 for(const k of keys)ivs[k]=rand(g.floor,31);
 return {ivs,inherited,total:ivTotal73({ivs})};
}
function eggIVMean108(a,b,key){
 const g=grade108(key)||EGG_GRADES108.common;
 return Math.round((pairRank93(a,b)/4+3*(g.floor+31)/2)/186*100);
}
function eggPct108(p){return new Intl.NumberFormat('pt-BR',{style:'percent',maximumFractionDigits:3}).format(p);}
geneticEgg27=function(a,b,n,now){
 // Keep the validated species/compatibility, bond, nature, EV and project-time rules.
 if(n!==nurseryChild(a,b)||!n||NURSERY_BANNED.has(n)||n===132)return null;
 ensureStats73(a);ensureStats73(b);
 const eggGrade108=rollGrade108(),shiny=Math.random()<eggShiny108(a,b,eggGrade108);
 let best=eggIV108(a,b,eggGrade108);
 // Existing rare Shiny quality boost, bounded; no inherited value is ever falsified.
 if(shiny)for(let i=0;i<255&&best.total<140;i++){
  const next=eggIV108(a,b,eggGrade108);if(next.total>best.total)best=next;
 }
 const parents=[a,b].map(p=>({uid:p.uid,n:p.n,shiny:!!p.shiny,ivs:{...p.ivs}}));
 return {n,shiny,eggGrade108,bond:eggBond108(a,b),
  start:now,end:now+(typeof projectNurseryTime104==='function'?projectNurseryTime104(NURSERY_BREED_MS):NURSERY_BREED_MS),
  ivs:best.ivs,evs:evsFor73({}),genetic27:true,
  nature27:Math.random()<.5?choice([a,b]).nature27:choice(Object.keys(NATURES27)),
  lineage93:{parents,inherited:best.inherited,birthIVs:{...best.ivs},eggGrade108}};
};
// Retain grade across the existing lineage validator. Old eggs stay unknown,
// never awarded a retroactive grade or rerolled at transfer/hatch/restore.
const gradeLineageBase108=daycareLineage93;
daycareLineage93=function(l){
 const clean=gradeLineageBase108(l);
 if(clean&&grade108(l?.eggGrade108))clean.eggGrade108=l.eggGrade108;
 return clean;
};
function ensureEggGrades108(s=state){
 for(const p of [...(s.team||[]),...(s.box||[]),...(s.nursery?.pairs||[]).map(x=>x.job),...(s.nursery?.incubators||[])]){
  if(!p)continue;
  const key=NURSERY_BANNED.has(p.n)||p.n===132?null:grade108(p.eggGrade108)?p.eggGrade108:grade108(p.lineage93?.eggGrade108)?p.lineage93.eggGrade108:null;
  if(key){p.eggGrade108=key;if(p.lineage93)p.lineage93.eggGrade108=key;}
  else{delete p.eggGrade108;if(p.lineage93)delete p.lineage93.eggGrade108;}
 }
 return s;
}
const gradeNormalizeBase108=normalize;
normalize=function(s){return ensureEggGrades108(gradeNormalizeBase108(s));};
ensureEggGrades108();
let gradeHatch108=null;
const gradeMakeBase108=make;
make=function(n,lv,shiny=false){
 const p=gradeMakeBase108(n,lv,shiny);
 // During a validated hatch, attach grade to the actual newborn before the first
 // existing save/commit. A transient render/callback cannot take ownership.
 if(gradeHatch108&&n===gradeHatch108.n&&lv===1&&!!shiny===gradeHatch108.shiny){
  p.eggGrade108=gradeHatch108.key;gradeHatch108=null;
 }
 return p;
};
const gradeActionBase108=nurseryAction;
nurseryAction=function(a,el){
 const i=Number(el?.dataset?.id),egg=a==='nurseryHatch'?state.nursery.incubators[i]:null;
 const ready=egg&&grade108(egg.eggGrade108)&&Date.now()>=egg.end&&state.box.length<1000;
 if(!ready)return gradeActionBase108(a,el);
 gradeHatch108={n:egg.n,shiny:!!egg.shiny,key:egg.eggGrade108};
 try{return gradeActionBase108(a,el);}finally{gradeHatch108=null;}
};
function eggGradeIcon108(key,size){return grade108(key)?'<img src="assets/ui/eggs108/'+key+'.svg" width="'+size+'" height="'+Math.round(size*1.15)+'" alt="" decoding="async">':icon65('egg',size);}
function eggBadge108(key,extra=''){
 const g=grade108(key),label=g?g.label:'Grau não registrado';
 return '<span class="egg108-badge '+(g?'egg108-'+g.color:'egg108-legacy')+'">'+eggGradeIcon108(key,22)+'<span>'+esc(label)+'</span>'+(extra?'<small>'+esc(extra)+'</small>':'')+'</span>';
}
function eggLegend108(){
 return '<section class="egg108-legend" aria-labelledby="egg108-title"><header>'+icon65('egg',42)+'<div><small>GENÉTICA · NOVAS GERAÇÕES</small><h2 id="egg108-title">Três graus de ovos</h2><p>O grau é sorteado uma única vez no início da reprodução. A espécie depende sempre dos pais, não do grau.</p></div></header><div class="egg108-tiers">'+Object.entries(EGG_GRADES108).map(([key,g])=>'<article class="egg108-tier egg108-'+g.color+'"><div class="egg108-token">'+eggGradeIcon108(key,64)+'</div><div><h3>'+g.label+'</h3><span class="egg108-odds">'+g.odds+'% dos ovos</span><dl><dt>3 IVs sorteados</dt><dd>'+g.floor+'–31</dd><dt>Chance Shiny</dt><dd>×'+String(g.shiny).replace('.',',')+'</dd></dl></div></article>').join('')+'</div><p class="egg108-note">Três IVs continuam herdados dos pais. O grau superior não garante IV perfeito, Shiny ou espécie lendária. Ovos antigos preservam sua genética e não recebem um grau novo. A chance Shiny máxima é 1 em 64 (dois pais Shiny e grau excepcional).</p></section>';
}
function eggPairProjection108(a,b){
 return '<div class="egg108-pair"><h4>Qualidade genética possível</h4><div class="egg108-projections">'+Object.entries(EGG_GRADES108).map(([key,g])=>'<div class="egg108-'+g.color+'"><span>'+g.label+' · '+g.odds+'%</span><strong>'+eggIVMean108(a,b,key)+'%</strong><small>IV médio estimado</small><small>Shiny '+eggPct108(eggShiny108(a,b,key))+'</small></div>').join('')+'</div><small>Estimativas de IV para ovos não Shiny. O grau não altera os IVs que vierem dos pais.</small></div>';
}
const eggGardenBase108=creche103Garden;
creche103Garden=function(q,i,d){
 let h=eggGardenBase108(q,i,d);
 if(q.job)return h.replace('</b>'+nurseryTimer(q.job,'Ovo pronto'),'</b>'+eggBadge108(q.job.eggGrade108,'Grau do ovo')+nurseryTimer(q.job,'Ovo pronto'));
 const parents=q.parents.map(nurseryMon).filter(Boolean);
 if(parents.length===2&&nurseryChild(...parents)){
  // Replace only the obsolete two-stat common-egg preview.
  h=h.replace(/<div class="creche103-stats">[\s\S]*?<\/div><\/div><small>\* Para ovos comuns; não é uma garantia\.<\/small>/,eggPairProjection108(...parents));
 }
 return h;
};
const eggIncBase108=creche103Inc;
creche103Inc=function(e,i){
 let h=eggIncBase108(e,i);
 if(e){const key=grade108(e.eggGrade108)?.color||'legacy';h=h.replace(icon65('egg',92),eggGradeIcon108(e.eggGrade108,92)).replace('creche103-egg-live','creche103-egg-live egg108-egg-'+key).replace('</div><h3>','</div>'+eggBadge108(e.eggGrade108,'Grau do ovo')+'<h3>');}
 return h;
};
const eggArrivalBase108=crecheArrival103;
crecheArrival103=function(){
 const h=eggArrivalBase108(),p=[...state.team,...state.box].find(x=>x.uid===state.daycare93?.lastChild);
 return h&&p?h.replace('</h2>','</h2>'+eggBadge108(p.eggGrade108,'Grau de nascimento')):h;
};
const eggLineageHTMLBase108=lineageHTML93;
lineageHTML93=function(l,ivs=null,reveal=true){
 return (grade108(l?.eggGrade108)?eggBadge108(l.eggGrade108,reveal?'Grau de nascimento':'Grau do ovo'):'')+eggLineageHTMLBase108(l,ivs,reveal);
};
const eggGeneticsBase108=daycareGenetics93;
daycareGenetics93=function(){
 return eggGeneticsBase108().replace('O Shiny mantém chances de 1/512 (pais comuns), 1/256 (um Shiny), 1/128 (dois).','Ovos comuns mantêm as chances Shiny de 1/512 (pais comuns), 1/256 (um Shiny), 1/128 (dois). Raros multiplicam por 1,5 e excepcionais por 2 (limite de 1/64).').replaceAll('<small>Chance Shiny</small>','<small>Shiny · grau comum</small>');
};
const eggDaycareBase108=daycarePage;
daycarePage=function(){
 return eggDaycareBase108().replace('<div class="creche103-content">',eggLegend108()+'<div class="creche103-content">');
};
// Grade stays visible in the Pokémon's individual dossier after the birth alert.
const eggStatSheetBase108=statSheet73;
statSheet73=function(p){
 const h=eggStatSheetBase108(p);
 return grade108(p?.eggGrade108)?h.replace('<div class="stat-types73">','<div class="egg108-dossier">'+eggBadge108(p.eggGrade108,'Grau de nascimento')+'</div><div class="stat-types73">'):h;
};
