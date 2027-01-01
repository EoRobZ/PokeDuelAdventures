'use strict';
// Private regional nursery rehearsal; existing Kanto breeding jobs retain their species.
(function(){
 if(window.PokemonLacosJohtoSandbox221!==true)return;
 const oldAvailable=nurseryAvailable;
 nurseryAvailable=function(){return oldAvailable().filter(p=>window.johtoNurseryAllowedParent226(p)&&(regionId188(state)==='johto'||p.n<=151));};
 const oldGen=geneticEgg27;
 geneticEgg27=function(a,b,n,now){const egg=oldGen(a,b,n,now);if(egg)egg.originRegion226=regionId188(state);return egg;};
 // Actual origin is stamped at the first existing hatch save, even when the
 // player visits the other region with an egg already incubating.
 let hatching=null;
 const oldStamp=stampOrigin108;
 stampOrigin108=function(p,m,s=state){const v=oldStamp(p,m,s);if(m==='hatch'&&hatching&&p.n===hatching.n)p.originRegion187=hatching.originRegion226==='johto'?'johto':'kanto';return v;};
 const oldAction=nurseryAction;
 nurseryAction=function(a,el){
  const egg=a==='nurseryHatch'?state.nursery.incubators[Number(el?.dataset?.id)]:null;
  hatching=egg&&Date.now()>=egg.end?egg:null;
  try{return oldAction(a,el);}finally{hatching=null;}
 };
 function eligible(){return sandboxRegion221(state)&&state.campaign.badges>=2&&!state.sandbox221.mysteryEgg226&&state.nursery.incubators.includes(null)&&!state.battle&&!busy&&!centerVisit&&!SAVE99.blocked;}
 function mystery(){
  if(!eligible())return false;
  const raw=readRaw99(KEY),before=copy(state),oldLog=log.slice();
  const i=state.nursery.incubators.indexOf(null),now=Date.now();
  try{
   const p=make(175,1,Math.random()<1/512);
   state.nursery.incubators[i]={n:175,shiny:p.shiny,bond:0,start:now,end:now+Math.max(120000,projectNurseryTime104(NURSERY_HATCH_MS)),ivs:{...p.ivs},evs:evsFor73({}),nature27:p.nature27,genetic27:true,originRegion226:'johto',story226:'johto:ovo-misterioso'};
   state.sandbox221.mysteryEgg226=true;
   ensureProfile();state.profile.metrics.eggsProduced++;
   addLog('O pesquisador de Violet entregou um ovo misterioso.');save();
   const after=parseSave99(readRaw99(KEY));if(!after?.sandbox221?.mysteryEgg226||after.nursery?.incubators?.[i]?.story226!=='johto:ovo-misterioso')throw Error('checkpoint');
   render();return true;
  }catch(_){state=before;log=oldLog;if(raw&&parseSave99(raw)&&readRaw99(KEY)!==raw)preserve99(KEY,raw);return false;}
 }
 const oldPage=daycarePage;
 daycarePage=function(){const out=oldPage();if(!sandboxRegion221(state))return out;
  return out+'<section class="card"><h2>Ovo misterioso de Johto</h2><p>Após duas insígnias, um pesquisador de Violet confia um ovo à sua creche. O tempo de incubação é real.</p><button class="mini" data-act="johtoMystery226" '+(!eligible()?'disabled':'')+'>'+ (state.sandbox221.mysteryEgg226?'Ovo já recebido':'Receber ovo misterioso')+'</button></section>';
 };
 const previous=action;action=function(el){if(el?.dataset?.act==='johtoMystery226')return mystery();return previous(el);};
 window.PokemonLacosNursery226=Object.freeze({eligible,mystery});
})();
