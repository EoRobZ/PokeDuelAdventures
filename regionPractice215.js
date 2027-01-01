'use strict';
// Detached regional scope proposal: no runtime activation, no storage access.
// A region's "gym:0" is not the same as another region's "gym:0".
const REGION_PRACTICE_KEYS215=Object.freeze(['trainer183','mastery184','research189','field192']);
function scopePractice215(original,draft){
 if(!valid(original)||!kantoStoryGate181(original)||regionId188(original)!=='kanto'||regionId188(draft)!=='johto'||draft.regionPractice215||!draft.regionRecords196?.records?.kanto||original.field192?.job||original.idle177?.queued||original.battle||draft.battle||draft.campaign?.badges!==0||draft.campaign?.league!==0||draft.journey!==null)return null;
 if(!REGION_PRACTICE_KEYS215.every(k=>JSON.stringify(original[k])===JSON.stringify(draft[k])))return null;
 const archive=Object.fromEntries(REGION_PRACTICE_KEYS215.filter(k=>original[k]!=null).map(k=>[k,copy(original[k])]));
 const oldReceipt=Math.max(original.trainer183?.lastOfflineUntil||0,...(original.idle177?.receipts||[]).map(r=>Number.isSafeInteger(r.until)?r.until:0),0);
 const out=copy(draft),baseline=qualificationCounters185(out);
 // The new starter already belongs to this profile at arrival. Do not award
 // a new merit bonus just because the species registry will be mounted later.
 baseline.collection=new Set(out.caught.filter(n=>Number.isInteger(n)&&n>=1&&n<=251)).size;
 out.regionPractice215={version:1,owner:owner196(original),records:{kanto:archive},lastOfflineUntil:oldReceipt};
 out.trainer183={version:1,seq:0,started:Date.now(),lastOfflineUntil:oldReceipt,activeTotal:0,offlineTotal:0,stages:{},routes:{}};
 out.mastery184={version:1,enabled:true,first:0,practices:{},baseline};
 out.research189={version:1,mode:'practice',route:null,stages:{}};
 out.field192={version:1,stages:{},job:null,last:null};
 if(out.idle177){out.idle177.stamp=null;out.idle177.queued=null;}
 return out;
}
function regionalPracticeRestore215(draft,target){
 if(regionId188(draft)!=='johto'||target!=='kanto'||draft.field192?.job||draft.idle177?.queued||draft.battle||draft.regionPractice215?.version!==1||draft.regionPractice215.owner!==owner196(draft))return null;
 const old=draft.regionPractice215.records?.[target];
 if(!old||!REGION_PRACTICE_KEYS215.every(k=>old[k]?.version===1))return null;
 const snapshot=Object.fromEntries(REGION_PRACTICE_KEYS215.map(k=>[k,copy(old[k])]));
 // Offline receipts are global history; a receipt credited in Johto must
 // never be credited as new Kanto practice after return.
 snapshot.trainer183.lastOfflineUntil=Math.max(snapshot.trainer183.lastOfflineUntil||0,draft.trainer183?.lastOfflineUntil||0,draft.regionPractice215.lastOfflineUntil||0,...(draft.idle177?.receipts||[]).map(r=>Number.isSafeInteger(r.until)?r.until:0));
 return snapshot;
}
