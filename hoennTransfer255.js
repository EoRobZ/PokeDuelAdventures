'use strict';
// Noncommittable detached regional archive and partition rehearsal for a
// future three-region runtime. No localStorage, no actual game valid()/save(),
// no UI and no activation. Existing regionRecords196 remains untouched.
const HOENN_PRACTICE255=['trainer183','mastery184','research189','field192'];
const HOENN_SCOPE255=['events85','raid124'];
const hoennClone255=x=>JSON.parse(JSON.stringify(x));
const hoennUid255=x=>typeof x==='string'&&/^[a-z0-9]{1,100}$/.test(x);
const hoennUnique255=ids=>new Set(ids).size===ids.length;
function hoennRoster255(s){
 if(!Array.isArray(s?.team)||s.team.length<1||s.team.length>6||!Array.isArray(s.box)||s.box.length>1000||!s.team.some(p=>p.uid===s.active))return null;
 const all=[...s.team,...s.box];
 if(!hoennUnique255(all.map(p=>p.uid))||all.some(p=>!hoennUid255(p.uid)||!hoennInt255(p.n,1,386)||!hoennInt255(p.lv,1,100)))return null;
 return all;
}
function hoennBoundary255(s,c){
 // Actual activation must call native valid(s) before and after commitment.
 // This contract only models safe boundary proof supplied by that future app.
 return !!s&&c?.runtimeValidated===true&&c.rehearsal===true&&!c.busy&&!c.centerVisit&&!c.saveBlocked&&
  !s.battle&&!s.raid124?.current&&!s.field192?.job&&!s.idle177?.queued&&!s.captureRules16?.awaitingStock&&
  !s.sandbox221?.field233&&!s.sandbox221?.special224&&!s.sandbox221?.story240?.pending&&
  !s.sandbox221?.legend231?.active&&!s.story97?.returnPending&&!s.recovery90&&!c.modalOpen;
}
function hoennJourney255(s,region){
 const j=s.journey;
 return j?.region===region&&typeof j.stageKey==='string'&&Array.isArray(j.nodes)&&hoennInt255(j.total,1,150)&&j.nodes.length===j.total&&hoennInt255(j.progress,0,j.total)&&j.nodes.every((n,i)=>n.index===i&&typeof n.routeId==='string'&&n.done===(i<j.progress));
}
function hoennArchive255(s){
 if(!hoennRoster255(s)||!['kanto','johto','hoenn'].includes(s.activeRegion188)||!hoennJourney255(s,s.activeRegion188)||!s.routeWins||typeof s.routeWins!=='object'||![...HOENN_PRACTICE255,...HOENN_SCOPE255].every(k=>s[k]&&typeof s[k]==='object'))return null;
 const region=s.activeRegion188,owner=s.profile?.id;
 if(typeof owner!=='string'||!hoennUid255(owner.toLowerCase())||!hoennInt255(s.campaign?.badges,0,8)||!hoennInt255(s.campaign?.league,0,5))return null;
 const snapshot={region,owner,campaign:hoennClone255(s.campaign),route:s.route,routeWins:hoennClone255(s.routeWins),journey:hoennClone255(s.journey),party:s.team.map(p=>p.uid),leader:s.active,
  practice:Object.fromEntries(HOENN_PRACTICE255.map(k=>[k,hoennClone255(s[k])])),
  regionalScope:Object.fromEntries(HOENN_SCOPE255.map(k=>[k,hoennClone255(s[k])]))};
 // Global collections/masterball, inventory, money and PC remain singular,
 // not per-region snapshots which could be restored for duplicate resources.
 if(region==='johto')snapshot.johtoStory=hoennClone255(s.sandbox221?.story240||null);
 return snapshot;
}
function hoennJohtoStoryComplete255(s){
 const records=s.sandbox221?.story240?.records;
 return !!records&&Array.from({length:8},(_,i)=>records['g'+(i+1)]?.complete).every(v=>Array.isArray(v)&&v.length===3&&v.every((x,i)=>x.step===i&&hoennInt255(x.choice,0,1)));
}
function hoennDeparture255(s,c){
 const old=hoennRoster255(s);
 if(!hoennBoundary255(s,c)||s.activeRegion188!=='johto'||!old||old.length>1000||s.campaign.badges!==8||s.campaign.league!==5||s.journey?.stageKey!=='postgame:0'||s.route!=='johto:silver-mountain'||!hoennJohtoStoryComplete255(s))return null;
 const k=s.regionRecords196?.records?.kanto;
 if(!k||k.region!=='kanto'||k.owner!==s.profile.id||k.campaign?.badges!==8||k.campaign?.league!==5||!k.story?.epilogueRead)return null;
 if(!['money','items','caught','seen','shinyCaught','captureHistory24','masterBallRewarded18','regionRecords196','regionPractice215','idle177'].every(k=>Object.hasOwn(s,k)))return null;
 const archive=hoennArchive255(s);
 if(!archive)return null;
 return {kind:'DEV_NONCOMMITTABLE',owner:s.profile.id,from:'johto',to:'hoenn',source:JSON.stringify(s),archive,legacyKanto:JSON.stringify(k),starterIds:[252,255,258],initialRoute:'hoenn:littleroot-meadow',routeWins:Object.fromEntries(HOENN_ROUTES255.map(r=>[r.id,0])),pcAfter:old.length};
}
function hoennStarterDraft255(s,p,starter,c){
 const fresh=hoennDeparture255(s,c);
 if(!fresh||p?.kind!=='DEV_NONCOMMITTABLE'||p.source!==fresh.source||p.legacyKanto!==fresh.legacyKanto||JSON.stringify(p.archive)!==JSON.stringify(fresh.archive))return null;
 const all=hoennRoster255(s);
 if(!starter||!fresh.starterIds.includes(starter.n)||starter.lv!==5||!hoennUid255(starter.uid)||all.some(x=>x.uid===starter.uid)||starter.originRegion187!=='hoenn'||starter.shiny!==false||!Number.isFinite(starter.hp)||starter.hp<=0)return null;
 // Deliberately not a valid real save: no actual new journey, no activation.
 // Native constructors and region-scoped fresh merit/raid/event adapters needed.
 return {kind:'DEV_NONCOMMITTABLE',owner:s.profile.id,legacyKantoBytes:fresh.legacyKanto,archiveJohto:hoennClone255(fresh.archive),
  proposed:{activeRegion188:'hoenn',campaign:{badges:0,league:0},route:fresh.initialRoute,routeWins:hoennClone255(fresh.routeWins),journey:null,team:[hoennClone255(starter)],box:all.map(hoennClone255),active:starter.uid},
  preserved:{money:s.money,items:hoennClone255(s.items),caught:hoennClone255(s.caught),seen:hoennClone255(s.seen),shinyCaught:hoennClone255(s.shinyCaught),captureHistory24:hoennClone255(s.captureHistory24),masterBallRewarded18:hoennClone255(s.masterBallRewarded18),legacyRegionRecords196:hoennClone255(s.regionRecords196),legacyRegionPractice215:hoennClone255(s.regionPractice215),idle177:hoennClone255(s.idle177)}};
}
