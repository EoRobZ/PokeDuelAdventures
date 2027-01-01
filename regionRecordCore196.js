'use strict';
// Validate archive at initial game load, before any state normalization.
const KEY196='regionRecords196',uid=x=>typeof x==='string'&&/^[a-z0-9]{1,100}$/.test(x),int=(x,lo,hi)=>Number.isSafeInteger(x)&&x>=lo&&x<=hi;
 const owner196=s=>s.profile?.id||'';
 function kantoCat196(){return REGION_RELEASE181.kanto===true?regionCatalog188({activeRegion188:'kanto'}):null;}
 function validateRecord196(r,s){
  const cat=kantoCat196(),routes=new Set(cat?.routes.map(x=>x.id)||[]),j=r?.journey;
  if(!cat||!r||r.version!==1||r.region!=='kanto'||r.owner!==owner196(s)||typeof r.owner!=='string'||!uid(r.owner.toLowerCase())||!int(r.savedAt,1,Number.MAX_SAFE_INTEGER)||!int(r.campaign?.badges,8,8)||!int(r.campaign?.league,5,5)||!routes.has(r.route))return false;
  if(!r.story||r.story.returned!==true||r.story.finalWon!==true||r.story.epilogueRead!==true||r.story.escrow!==false||!uid(r.story.initialUid))return false;
  if(!r.routeWins||typeof r.routeWins!=='object'||Array.isArray(r.routeWins)||Object.keys(r.routeWins).length!==routes.size||Object.entries(r.routeWins).some(([k,v])=>!routes.has(k)||!int(v,0,1e9)))return false;
  if(!j||j.region!=='kanto'||j.stageKey!=='postgame:0'||j.stageType!=='postgame'||!Array.isArray(j.nodes)||!int(j.total,1,100)||j.total!==j.nodes.length||!int(j.progress,0,j.total)||j.nodes.some((n,i)=>n.index!==i||!routes.has(n.routeId)||typeof n.done!=='boolean'||n.done!==(i<j.progress)))return false;
  return Array.isArray(r.party)&&int(r.party.length,1,6)&&r.party.every(uid)&&new Set(r.party).size===r.party.length&&r.party.includes(r.leader)&&!Object.hasOwn(r,'team')&&!Object.hasOwn(r,'box')&&!Object.hasOwn(r,'money')&&!Object.hasOwn(r,'items');
 }
 function validateArchive196(s){
  const d=s?.[KEY196];if(d===undefined)return true;
  return !!d&&d.version===1&&d.records&&typeof d.records==='object'&&!Array.isArray(d.records)&&Object.keys(d.records).every(k=>k==='kanto'&&validateRecord196(d.records[k],s));
 }
