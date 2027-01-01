'use strict';
(function(){if(window.PokemonLacosJohtoSandbox221!==true)return;
 const babies=JOHTO_ROWS199.filter(p=>p.source.method==='egg');
 const babyIds=new Set(babies.map(p=>p.id));
 for(const n of [243,244,245,249,250,251])NURSERY_BANNED.add(n);
 const originalChild=nurseryChildLegacy27;
 const allowedParent=(p)=>!!p&&!babyIds.has(p.n);
 function selectChild(a,b,region,badges){
  if(!allowedParent(a)||!allowedParent(b))return 0;
  const normal=originalChild(a,b);if(!normal)return 0;
  if(region!=='johto')return a.n>151||b.n>151?0:normal;
  const baby=babies.find(p=>p.source.parents.some(n=>n===a.n||n===b.n));
  if(baby&&badges>=2)return baby.id;
  // Do not create a regional baby before the badge unlock.
  if(baby&&babyIds.has(normal))return 0;
  return normal;
 }
 nurseryChildLegacy27=function(a,b){
  return selectChild(a,b,regionId188(state),state?.campaign?.badges||0);
 };
 window.johtoNurseryAllowedParent226=allowedParent;
 const oldNormalize=normalizeNursery;
 normalizeNursery=function(s){
  if(!s.sandbox221)return oldNormalize(s);
  const raw=s.nursery||{},out=freshNursery(),used=new Set();
  const reg=regionId188(s),jb=reg==='johto'?s.campaign.badges:s.sandbox221.johto?.campaign?.badges||0;
  out.pairs=Array.from({length:Math.min(2,Math.max(1,Array.isArray(raw.pairs)?raw.pairs.length:1))},(_,i)=>{
   const q=raw.pairs?.[i]||{},parents=[];
   for(const uid of Array.isArray(q.parents)?q.parents:[]){
    if(parents.length<2&&!used.has(uid)&&s.training?.uid!==uid&&s.box.some(m=>m.uid===uid&&allowedParent(m)&&!NURSERY_BANNED.has(m.n))){parents.push(uid);used.add(uid);}
   }
   const eggReg=q.job?.originRegion226==='johto'?'johto':'kanto';
   const a=parents.map(uid=>s.box.find(m=>m.uid===uid)),n=selectChild(a[0],a[1],eggReg,jb);
   return {parents,job:n&&validEgg(q.job)&&q.job.n===n?{...q.job,originRegion226:eggReg}:null};
  });
  out.incubators=Array.from({length:Math.min(2,Math.max(1,Array.isArray(raw.incubators)?raw.incubators.length:1))},(_,i)=>validEgg(raw.incubators?.[i])?{...raw.incubators[i],originRegion226:raw.incubators[i].originRegion226==='johto'?'johto':'kanto'}:null);
  for(const uid of used){const t=raw.fed?.[uid];if(Number.isFinite(t))out.fed[uid]=t;}
  s.nursery=out;return out;
 };
})();
