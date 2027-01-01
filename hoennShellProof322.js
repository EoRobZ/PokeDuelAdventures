'use strict';
// DEV322 one native evolution source only. No route encounter and no retroactive shell.
function hoennShellFlag322(){return window.PokemonLacosShedShell322===true&&window.PokemonLacosShedinja320===true;}
function hoennShellGate322(s){return hoennShellFlag322()&&s?.activeRegion188==='hoenn'&&hoennNorman293(s)&&Number.isInteger(s.campaign?.badges)&&s.campaign.badges>=4;}
function hoennShellEq322(a,b){return JSON.stringify(a)===JSON.stringify(b);}
function hoennShellCapacity322(s){return Array.isArray(s?.box)&&s.box.length<1000&&Number.isSafeInteger(s.items?.ball)&&s.items.ball>0;}
function hoennShellOwned322(s){return hoennShellGate322(s)&&Array.isArray(s.hoenn260?.shell322)&&s.hoenn260.shell322.length>0;}
function hoennShellHistory322(s,uid,source,lv){
 const h=s.captureHistory24;
 if(!Array.isArray(h)||!source||source.n!==290||source.shiny!==true&&source.shiny!==false||!['ball','great','ultra'].includes(source.ball)||!Number.isSafeInteger(source.at)||source.at<=0)return false;
 const r=h.filter(x=>x?.uid===uid);if(r.length>1)return false;
 if(r.length===1)return r[0].n===290&&r[0].ball===source.ball&&r[0].shiny===source.shiny&&r[0].at===source.at&&Number.isInteger(r[0].lv)&&r[0].lv>=1&&r[0].lv<=lv;
 return h.length===200&&h.every(x=>Number.isFinite(x?.at)&&x.at>=source.at);
}
function hoennShellSource322(p,s){
 const o=p?.origin108,c=p?.captureBall153,t=p?.capturedAt24;
 if(!p||![290,291].includes(p.n)||p.originRegion187!=='hoenn'||!o||o.version!==1||o.trainerId!==s.profile?.id||o.method!=='capture'||o.verified!==true||typeof o.trainerName!=='string'||!Number.isSafeInteger(t)||t<=0||o.recordedAt!==t||!c||c.n!==290||c.shiny!==p.shiny||c.at!==t||!hoennShellHistory322(s,p.uid,c,p.lv))return null;
 return {origin:{...o},ball:{...c}};
}
function hoennShellShape322(s){try{
 const l=s?.hoenn260?.shell322,owned=[...(s?.team||[]),...(s?.box||[])],dex=[...(s?.caught||[]),...(s?.seen||[]),...(s?.shinyCaught||[]),...(s?.shinySeen24||[])];
 if(l==null)return !owned.some(p=>p?.n===292||p?.shellOrigin322!=null)&&!dex.includes(292);
 if(!hoennShellGate322(s)||!Array.isArray(l)||l.length<1||l.length>1000||!s.caught?.includes(290)||!s.caught?.includes(291)||!s.caught?.includes(292)||!s.seen?.includes(292))return false;
 const ids=new Set();
 for(const [i,r] of l.entries()){
  const o=r?.source?.origin,c=r?.source?.ball;
  if(!r||r.version!==1||r.seq!==i+1||r.owner!==s.profile?.id||r.from!==290||r.parentTo!==291||r.to!==292||r.method!=='shed-shell'||r.item!=='ball'||!hoennUid255(r.parentUid)||!hoennUid255(r.uid)||r.parentUid===r.uid||ids.has(r.parentUid)||ids.has(r.uid)||!hoennInt255(r.level,20,100)||!hoennInt255(r.at,1,Number.MAX_SAFE_INTEGER)||r.at<(l[i-1]?.at||0)||!hoennInt255(r.stockBefore,1,1e9)||r.stockAfter!==r.stockBefore-1||!hoennInt255(r.boxBefore,0,999)||!allIV73(r.ivs)||!Object.hasOwn(STAT_NATURE73,r.nature)||typeof r.shiny!=='boolean'||!o||o.version!==1||o.trainerId!==r.owner||o.method!=='capture'||o.verified!==true||typeof o.trainerName!=='string'||!c||c.shiny!==r.shiny||o.recordedAt!==c.at||c.at>r.at||!hoennShellHistory322(s,r.parentUid,c,r.level))return false;
  ids.add(r.parentUid);ids.add(r.uid);
  if((s.captureHistory24||[]).some(x=>x.uid===r.uid))return false;
  const p=owned.find(x=>x.uid===r.parentUid),q=owned.find(x=>x.uid===r.uid);
  if(p&&(p.n!==291||p.lv<r.level||p.shiny!==r.shiny||p.nature27!==r.nature||!allIV73(p.ivs)||STAT_KEYS73.some(k=>p.ivs[k]<r.ivs[k])||!hoennShellEq322(hoennShellSource322(p,s),r.source)))return false;
  if(q&&(q.n!==292||q.originRegion187!=='hoenn'||q.lv<r.level||q.shiny!==r.shiny||q.gender27!=='none'||q.ability27!=='wonderGuard'||q.nature27!==r.nature||!allIV73(q.ivs)||STAT_KEYS73.some(k=>q.ivs[k]<r.ivs[k])||!hoennShellEq322(q.origin108,{version:1,trainerId:r.owner,trainerName:o.trainerName,method:'shedShell',verified:true,recordedAt:r.at})||!hoennShellEq322(q.shellOrigin322,{version:1,seq:r.seq,parentUid:r.parentUid,at:r.at,item:'ball'})||q.captureBall153!=null||q.capturedAt24!=null))return false;
  if(r.shiny&&(!s.shinyCaught?.includes(290)||!s.shinyCaught?.includes(291)||!s.shinyCaught?.includes(292)||!s.shinySeen24?.includes(292)))return false;
 }
 if(owned.some(q=>q.n===292?!l.some(r=>r.uid===q.uid):q.shellOrigin322!=null))return false;
 if([...(s.shinyCaught||[]),...(s.shinySeen24||[])].includes(292)&&!l.some(r=>r.shiny))return false;
 return true;
}catch(_){return false;}}
