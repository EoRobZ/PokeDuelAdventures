'use strict';
// DEV310 R2: exactly three catalogued stone branches; no new encounter sources.
const HOENN_STONE310=Object.freeze({271:Object.freeze({base:270,to:272,item:'waterStone'}),274:Object.freeze({base:273,to:275,item:'leafStone'}),300:Object.freeze({base:300,to:301,item:'moonStone'})});
const HOENN_STONE_TARGETS310=Object.freeze(Object.values(HOENN_STONE310).map(x=>x.to));
function hoennStoneFlag310(){return window.PokemonLacosAcq310===true;}
function hoennStoneSpecies310(n,s){return hoennStoneFlag310()&&s?.activeRegion188==='hoenn'&&hoennWattson276(s)&&Array.isArray(s.hoenn260?.stone310)&&s.hoenn260.stone310.some(q=>q?.to===n);}
function hoennStoneEq310(a,b){return JSON.stringify(a)===JSON.stringify(b);}
function hoennStoneRule310(p){return HOENN_STONE310[p?.n]||Object.values(HOENN_STONE310).find(x=>x.to===p?.n);}
function hoennStoneRecord310(p,s,base=hoennStoneRule310(p)?.base){
 const o=p?.origin108,c=p?.captureBall153,t=p?.capturedAt24;
 if(!Number.isInteger(base)||p?.originRegion187!=='hoenn'||!o||o.version!==1||o.trainerId!==s.profile?.id||o.method!=='capture'||o.verified!==true||!Number.isSafeInteger(t)||t<=0||o.recordedAt!==t||!c||c.n!==base||c.shiny!==p.shiny||c.at!==t||!['ball','great','ultra'].includes(c.ball))return null;
 const h=s.captureHistory24;
 if(!Array.isArray(h))return null;
 const records=h.filter(r=>r?.uid===p.uid);
 if(records.length>1)return null;
 if(records.length===1){
  const r=records[0];if(r.n!==base||r.shiny!==p.shiny||r.ball!==c.ball||r.at!==t||!Number.isInteger(r.lv)||r.lv<1||r.lv>p.lv)return null;
 }else if(h.length<200||!h.every(r=>Number.isFinite(r?.at)&&r.at>=t))return null;
 return {trainerId:o.trainerId,recordedAt:t,ball:c.ball,shiny:p.shiny};
}
function hoennStoneLedgerValid310(s){
 const l=s?.hoenn260?.stone310;
 const owned=[...(s?.team||[]),...(s?.box||[])],hasTarget=n=>HOENN_STONE_TARGETS310.includes(n);
 if(l==null)return !owned.some(p=>hasTarget(p?.n))&&![...(s?.caught||[]),...(s?.seen||[]),...(s?.shinyCaught||[]),...(s?.shinySeen24||[])].some(hasTarget);
 if(!hoennStoneFlag310()||!hoennWattson276(s)||s.activeRegion188!=='hoenn'||!Array.isArray(l)||!l.length||l.length>10000||!Number.isInteger(s.profile?.metrics?.stoneEvolutions)||s.profile.metrics.stoneEvolutions<l.length||!Number.isInteger(s.profile.metrics.evolutions)||s.profile.metrics.evolutions<l.length)return false;
 const uids=new Set();
 for(const [i,q] of l.entries()){
  const r=HOENN_STONE310[q?.from];
  if(!r||q.version!==1||q.seq!==i+1||q.owner!==s.profile?.id||!hoennUid255(q.uid)||uids.has(q.uid)||q.to!==r.to||q.item!==r.item||!s.caught?.includes(q.from)||!s.caught?.includes(q.to)||!s.caught?.includes(r.base)||!s.seen?.includes(q.to)||!Number.isSafeInteger(q.at)||q.at<=0||q.at<(l[i-1]?.at||0)||!Number.isInteger(q.level)||q.level<1||q.level>100||!Number.isInteger(q.stockBefore)||q.stockBefore<1||q.stockAfter!==q.stockBefore-1||!q.source||q.source.trainerId!==q.owner||!Number.isSafeInteger(q.source.recordedAt)||q.source.recordedAt<=0||q.source.recordedAt>q.at||!['ball','great','ultra'].includes(q.source.ball)||typeof q.source.shiny!=='boolean')return false;
  if(q.from===271&&q.level<14||q.from===274&&q.level<14)return false;
  uids.add(q.uid);
  const h=(s.captureHistory24||[]).filter(r=>r?.uid===q.uid);
  if(h.length>1||h.length===1&&(h[0].n!==r.base||h[0].ball!==q.source.ball||h[0].at!==q.source.recordedAt||h[0].shiny!==q.source.shiny||h[0].lv>q.level))return false;
  if(!h.length&&((s.captureHistory24||[]).length<200||!s.captureHistory24.every(r=>Number.isFinite(r?.at)&&r.at>=q.source.recordedAt)))return false;
  const p=owned.find(p=>p.uid===q.uid);
  if(p&&(p.n!==q.to||p.lv<q.level||!hoennStoneEq310(hoennStoneRecord310(p,s,r.base),q.source)))return false;
  if(q.source.shiny&&(!s.shinyCaught?.includes(q.to)||!s.shinyCaught?.includes(r.base)))return false;
 }
 if(owned.some(p=>hasTarget(p?.n)&&!uids.has(p.uid)))return false;
 if([...(s.caught||[]),...(s.seen||[])].some(n=>hasTarget(n)&&!l.some(q=>q.to===n)))return false;
 if([...(s.shinyCaught||[]),...(s.shinySeen24||[])].some(n=>hasTarget(n)&&!l.some(q=>q.to===n&&q.source.shiny)))return false;
 return true;
}
