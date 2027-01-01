'use strict';
// DEV303 native League roster/proof for Hoenn only. Never loaded into public index.
// Gym 296 and Tate 298 proof formats stay unchanged. No stage unlock in this file.
let hoennLeagueTransaction303=null;
function hoennExpectedLeague303(stage){
 const g=HOENN_LEAGUE255[stage],size=stage===4?6:4;
 return hoennInt255(stage,0,4)&&g&&Array.isArray(g.teamProposed)&&g.teamProposed.length===size?g:null;
}
function hoennLeagueActorKind303(b,g){return !!b&&b.kind==='league'&&b.region188==='hoenn'&&hoennExpectedLeague303(b.stage)===g;}
function hoennLeagueLedgerInit303(b,g,r){
 try{
  if(!hoennLeagueActorKind303(b,g))return false;
  if(b.hoennLeague303)return hoennLeagueLedgerLive303(b,g);
  const N=g.teamProposed.length;
  if(!r||b.index!==0||b.turn!==0||!Array.isArray(r.defeated)||r.defeated.length!==0||!Array.isArray(r.reserve)||r.reserve.length!==N||r.reserve[0]!==null)return false;
  const mons=[b.enemy,...r.reserve.slice(1)];
  if(mons.some(m=>!m||m.shiny!==false||!Number.isFinite(m.hp)||m.hp<=0||!validHp73(m)))return false;
  const ids=mons.map(hoennSlotIdentity296);
  if(!hoennRosterIDs296(ids,g))return false;
  b.hoennLeague303={version:1,kind:'league',stage:b.stage,leader:g.leader,roster:ids,knockouts:[]};return true;
 }catch(_){return false;}
}
function hoennLeagueLedgerLive303(b,g,allowPending=false){
 try{
  if(!hoennLeagueActorKind303(b,g))return false;
  const r=b.aiRoster75,l=b.hoennLeague303,N=g.teamProposed.length;
  if(!hoennInt255(b.index,0,N-1)||!hoennInt255(b.turn,0,10000))return false;
  if(!r)return l==null&&b.index===0&&b.turn===0&&b.enemy?.n===g.teamProposed[0][0]&&b.enemy?.lv===g.teamProposed[0][1]&&b.enemy?.shiny===false&&b.enemy?.hp>0&&hoennUid255(b.enemy.uid)&&validHp73(b.enemy);
  if(l?.version!==1||l.kind!=='league'||l.stage!==b.stage||l.leader!==g.leader||!hoennRosterIDs296(l.roster,g)||!hoennKnockouts296(l.knockouts,l.roster,b.turn)||!Array.isArray(r.reserve)||r.reserve.length!==N||!Array.isArray(r.defeated)||!hoennUnique255(r.defeated)||!r.defeated.every(i=>hoennInt255(i,0,N-1)))return false;
  const ko=l.knockouts.map(x=>x.slot),pending=allowPending&&b===hoennLeagueTransaction303&&ko.length===r.defeated.length+1&&ko.at(-1)===b.index&&b.enemy?.hp===0;
  if(ko.length!==r.defeated.length+(pending?1:0)||r.defeated.some((slot,i)=>slot!==ko[i]))return false;
  if(!hoennSlotMatches296(b.enemy,l.roster[b.index])||!validHp73(b.enemy)||r.defeated.includes(b.index)&&b.enemy.hp!==0)return false;
  for(let i=0;i<N;i++){const p=r.reserve[i];if(i===b.index||r.defeated.includes(i)){if(p!==null)return false;}else if(!hoennSlotMatches296(p,l.roster[i])||p.hp<=0||!validHp73(p))return false;}
  return true;
 }catch(_){return false;}
}
function hoennLeagueRosterIdentity303(s,b){
 try{
  const ids=b?.hoennLeague303?.roster||[b?.enemy],owned=new Set([...(s.team||[]),...(s.box||[])].map(p=>p.uid));
  return Array.isArray(ids)&&ids.length>=1&&ids.every(x=>x&&hoennUid255(x.uid)&&!owned.has(x.uid));
 }catch(_){return false;}
}
function hoennRecordLeagueKO303(b,g){
 if(!b?.aiRoster75||!hoennLeagueLedgerLive303(b,g)||b.enemy.hp!==0||b.aiRoster75.defeated.includes(b.index))return false;
 const l=b.hoennLeague303;l.knockouts.push({...l.roster[b.index],order:l.knockouts.length,turn:b.turn,hp:0});return true;
}
function hoennCompleteLeague303(q,stage,owner,openedAt=1){
 try{
  const g=hoennExpectedLeague303(stage);
  return !!g&&q?.version===1&&q.kind==='league'&&q.stage===stage&&q.owner===owner&&typeof owner==='string'&&owner.length>0&&q.leader===g.leader&&hoennInt255(q.at,openedAt,Number.MAX_SAFE_INTEGER)&&hoennInt255(q.turns,1,10000)&&Array.isArray(q.defeated)&&q.defeated.length===g.teamProposed.length&&q.defeated.every((slot,i)=>slot===i)&&hoennRosterIDs296(q.roster,g)&&hoennKnockouts296(q.knockouts,q.roster,q.turns)&&q.knockouts.length===q.roster.length&&q.knockouts.at(-1).turn===q.turns;
 }catch(_){return false;}
}
function hoennBuildLeagueProof303(b,g,owner,at){
 try{
  if(b!==hoennLeagueTransaction303||!hoennLeagueLedgerLive303(b,g,true)||b.enemy.hp!==0||b.hoennLeague303.knockouts.length!==g.teamProposed.length||b.aiRoster75.reserve.some(p=>p!==null))return null;
  const l=b.hoennLeague303,q={version:1,kind:'league',stage:b.stage,owner,leader:g.leader,at,defeated:l.roster.map(x=>x.slot),turns:Math.max(1,b.turn),roster:JSON.parse(JSON.stringify(l.roster)),knockouts:JSON.parse(JSON.stringify(l.knockouts))};
  return hoennCompleteLeague303(q,b.stage,owner)?q:null;
 }catch(_){return null;}
}
// When tactics75 rewrites b.index to the final numeric slot just before the last
// native payout, actual b.enemy may have a different identity. Validate the true
// final KO against immutable trace rather than that temporary numeric index.
function hoennSettlingLeague303(b,g,q,owner,openedAt){
 try{
  return b===hoennLeagueTransaction303&&hoennLeagueActorKind303(b,g)&&hoennCompleteLeague303(q,b.stage,owner,openedAt)&&b.index===g.teamProposed.length-1&&b.enemy?.hp===0&&Array.isArray(b.aiRoster75?.reserve)&&b.aiRoster75.reserve.length===g.teamProposed.length&&b.aiRoster75.reserve.every(p=>p===null)&&hoennSlotMatches296(b.enemy,q.knockouts.at(-1))&&JSON.stringify(b.hoennLeague303?.roster)===JSON.stringify(q.roster)&&JSON.stringify(b.hoennLeague303?.knockouts)===JSON.stringify(q.knockouts)&&JSON.stringify(b.aiRoster75.defeated)===JSON.stringify(q.knockouts.map(x=>x.slot));
 }catch(_){return false;}
}
// League progression projects the old Wallace terminal without changing it.
// Tate proof requires league0, which is true for the old historical context,
// not the current league phase. Never mutate live campaign or routeWins.
function hoennWallaceArchive303(s,structureOnly=false){
 try{
  const c=s?.hoenn260?.chapter303,a=c?.wallaceArchive,j=a?.journey,keys=Object.keys(a?.routeWins||{});
  if(typeof hoennLeague303!=='function'||!hoennLeague303(s)||s.campaign?.badges!==8||!hoennInt255(s.campaign?.league,0,5)||!a||Array.isArray(a)||typeof a!=='object'||!a.routeWins||Array.isArray(a.routeWins)||typeof a.routeWins!=='object'||!hoennInt255(c.openedAt,a.chapter301?.gymClear?.at,Number.MAX_SAFE_INTEGER)||j?.region!=='hoenn'||j.stageKey!=='postgame:0'||j.stageType!=='postgame'||j.stageIndex!==0||j.paused!==true||j.progress!==64||j.total!==64||!Array.isArray(j.nodes)||j.nodes.some(n=>!n||typeof n!=='object'||Array.isArray(n))||!hoennJourney255({journey:j},'hoenn')||!hoennNodesMatch271(j,hoennNodes301())||keys.length!==23||!HOENN_ALL_ROUTES301.every(id=>Object.hasOwn(a.routeWins,id)&&hoennInt255(a.routeWins[id],0,1e9)&&a.routeWins[id]===s.routeWins[id])||JSON.stringify(a.chapter301)!==JSON.stringify(s.hoenn260.chapter301))return false;
  if(structureOnly)return true; // caller must verify full prior sandbox proof projection
  const projected={...s,campaign:{...s.campaign,badges:8,league:0},journey:j,routeWins:a.routeWins,route:HOENN_ROUTES301.at(-1),battle:null,hoenn260:{...s.hoenn260,chapter303:undefined}};
  return hoennWallaceProof301(projected)&&hoennTateArchive301(projected)&&hoennWinonaProof296(projected);
 }catch(_){return false;}
}
