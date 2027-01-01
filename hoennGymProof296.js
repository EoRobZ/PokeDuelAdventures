'use strict';
// Private future Hoenn gym proof; no runtime registration or chapter activation.
// Native tactical order may differ from slot order. Only the canonical list
// of defeated slots is sorted; the immutable KO history retains real order.
// Only this exact in-memory actor can temporarily hold one pending KO while
// the synchronous native finish routine commits defeated slots. Never saved.
let hoennKOTransaction296=null;
function hoennExpectedGym296(stage){
 const g=HOENN_GYMS255[stage];
 return g&&Array.isArray(g.teamProposed)&&g.teamProposed.length>=3&&g.teamProposed.length<=6?g:null;
}
function hoennRosterLedgerRequired296(stage){return Number.isInteger(stage)&&stage>=5;}
function hoennSlotIdentity296(mon,slot){return {slot,uid:mon.uid,n:mon.n,lv:mon.lv};}
function hoennRosterIDs296(ids,g){
 return Array.isArray(ids)&&ids.length===g.teamProposed.length&&ids.every((x,i)=>x?.slot===i&&hoennUid255(x.uid)&&x.n===g.teamProposed[i][0]&&x.lv===g.teamProposed[i][1])&&hoennUnique255(ids.map(x=>x.uid));
}
function hoennSlotMatches296(mon,id){
 return !!mon&&!!id&&mon.uid===id.uid&&mon.n===id.n&&mon.lv===id.lv&&mon.shiny===false&&Number.isFinite(mon.hp)&&mon.hp>=0;
}
function hoennKnockouts296(events,ids,turn){
 return Array.isArray(events)&&events.length<=ids.length&&hoennUnique255(events.map(x=>x?.slot))&&events.every((x,i)=>x&&x.order===i&&hoennInt255(x.slot,0,ids.length-1)&&x.uid===ids[x.slot].uid&&x.n===ids[x.slot].n&&x.lv===ids[x.slot].lv&&hoennInt255(x.turn,0,turn)&&(i===0||x.turn>=events[i-1].turn)&&x.hp===0);
}
function hoennLedgerInit296(b,g,r){
 if(b.hoennGym296)return hoennLedgerLive296(b,g);
 if(!r||b.index!==0||b.turn!==0||r.defeated.length!==0||r.reserve.length!==g.teamProposed.length||r.reserve[0]!=null)return false;
 const mons=[b.enemy,...r.reserve.slice(1)];
 if(mons.some(m=>!m||m.shiny!==false||!Number.isFinite(m.hp)||m.hp<=0))return false;
 const ids=mons.map(hoennSlotIdentity296);
 if(!hoennRosterIDs296(ids,g))return false;
 b.hoennGym296={version:1,stage:b.stage,leader:g.leader,roster:ids,knockouts:[]};
 return true;
}
function hoennLedgerLive296(b,g,allowPending=false){
 const r=b.aiRoster75,l=b.hoennGym296,N=g.teamProposed.length;
 if(!hoennInt255(b.index,0,N-1)||!hoennInt255(b.turn,0,10000))return false;
 if(!r)return l==null&&b.index===0&&b.turn===0&&b.enemy?.n===g.teamProposed[0][0]&&b.enemy?.lv===g.teamProposed[0][1]&&b.enemy?.shiny===false&&b.enemy?.hp>0&&hoennUid255(b.enemy.uid);
 if(l?.version!==1||l.stage!==b.stage||l.leader!==g.leader||!hoennRosterIDs296(l.roster,g)||!hoennKnockouts296(l.knockouts,l.roster,b.turn)||!Array.isArray(r.reserve)||r.reserve.length!==N||!Array.isArray(r.defeated)||!hoennUnique255(r.defeated)||!r.defeated.every(i=>hoennInt255(i,0,N-1)))return false;
 const ko=l.knockouts.map(x=>x.slot),pending=allowPending&&ko.length===r.defeated.length+1&&ko.at(-1)===b.index&&b.enemy?.hp===0;
 if(ko.length!==(r.defeated.length+(pending?1:0))||r.defeated.some((slot,i)=>slot!==ko[i]))return false;
 if(!hoennSlotMatches296(b.enemy,l.roster[b.index])||r.defeated.includes(b.index)&&b.enemy.hp!==0)return false;
 for(let i=0;i<N;i++){
  const p=r.reserve[i];
  if(i===b.index||r.defeated.includes(i)){if(p!==null)return false;}
  else if(!hoennSlotMatches296(p,l.roster[i])||p.hp<=0)return false;
 }
 return true;
}
function hoennRecordKO296(b,g){
 if(!b?.aiRoster75||!hoennLedgerLive296(b,g)||b.enemy.hp!==0||b.aiRoster75.defeated.includes(b.index))return false;
 const l=b.hoennGym296;
 l.knockouts.push({...l.roster[b.index],order:l.knockouts.length,turn:b.turn,hp:0});
 return true;
}
function hoennCompleteGym296(q,stage,owner,openedAt=1){
 const g=hoennExpectedGym296(stage);
 if(!g||q?.leader!==g.leader||!hoennInt255(q.at,openedAt,Number.MAX_SAFE_INTEGER)||!hoennInt255(q.turns,1,10000)||!Array.isArray(q.defeated)||q.defeated.length!==g.teamProposed.length||q.defeated.some((slot,i)=>slot!==i))return false;
 // Historical format is deliberately unchanged; all pre-Winona native saves
 // wrote sorted indices, no opponent identity trace. Do NOT synthesize one.
 if(!hoennRosterLedgerRequired296(stage))return g.teamProposed.length===3&&q.version==null;
 return q.version===1&&q.stage===stage&&q.owner===owner&&typeof owner==='string'&&owner.length>0&&hoennRosterIDs296(q.roster,g)&&hoennKnockouts296(q.knockouts,q.roster,q.turns)&&q.knockouts.length===q.roster.length&&q.knockouts.at(-1).turn===q.turns;
}
function hoennBuildGymProof296(b,g,owner,at){
 if(!hoennLedgerLive296(b,g,true)||b.enemy.hp!==0||b.hoennGym296.knockouts.length!==g.teamProposed.length||b.aiRoster75.reserve.some(p=>p!==null))return null;
 const l=b.hoennGym296,q={version:1,stage:b.stage,owner,leader:g.leader,at,defeated:l.roster.map(x=>x.slot),turns:Math.max(1,b.turn),roster:JSON.parse(JSON.stringify(l.roster)),knockouts:JSON.parse(JSON.stringify(l.knockouts))};
 return hoennCompleteGym296(q,b.stage,owner)?q:null;
}
// Native engine can temporarily force b.index to final numeric slot after
// tactical KO order. Validate the actual final actor identity against trace,
// not rewritten slot, and never treat this as an ordinary ongoing battle.
function hoennSettlingGym296(b,g,q,owner,openedAt){
 if(!hoennCompleteGym296(q,b.stage,owner,openedAt)||b.kind!=='gym'||b.index!==g.teamProposed.length-1||b.enemy?.hp!==0||!Array.isArray(b.aiRoster75?.reserve)||b.aiRoster75.reserve.length!==g.teamProposed.length||b.aiRoster75.reserve.some(p=>p!==null))return false;
 if(!hoennRosterLedgerRequired296(b.stage))return g.teamProposed.some(([n,lv])=>b.enemy.n===n&&b.enemy.lv===lv);
 return hoennSlotMatches296(b.enemy,q.knockouts.at(-1))&&JSON.stringify(b.hoennGym296?.roster)===JSON.stringify(q.roster)&&JSON.stringify(b.hoennGym296?.knockouts)===JSON.stringify(q.knockouts)&&JSON.stringify(b.aiRoster75.defeated)===JSON.stringify(q.knockouts.map(x=>x.slot));
}
