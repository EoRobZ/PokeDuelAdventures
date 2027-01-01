'use strict';
// DESIGN ONLY. Never loaded by index.html or a live game. No state mutation.
// Level-up reference for Johto, actual move registry and Laços power gates.
// No generic move, no TM, no hidden-information targeting, no unsupported effect.
function legalEnemyMoves273(row,lv){
 const fake={n:row.id,lv,bond:0};
 return [...new Set(row.levelUp.filter(x=>x.level<=lv&&MOVE_DB_12[x.id]&&(x.implementedReference||MOVE_DB_12[x.id].johtoOnly234)&&naturalAllowed158(fake,x.id)).map(x=>x.id))].sort();
}
const excluded273=new Set(['struggle','emergency-bite','guillotine','horn-drill','fissure','sheer-cold','self-destruct','explosion','counter','mirror-coat','destiny-bond','sketch','transform','mimic','metronome','sleep-talk','assist','bide','pursuit','endeavor','roar','whirlwind','baton-pass','perish-song','mean-look','ingrain']);
const status273=new Set(['growl','tail-whip','leer','harden','defense-curl','amnesia','charm','cotton-spore','confuse-ray','supersonic','sweet-kiss','thunder-wave','poison-powder','stun-spore','sleep-powder','hypnosis','sing','fake-tears','double-team','iron-defense','howl','growth','metal-sound','sweet-scent','tickle','sand-attack','reflect','light-screen','safeguard','mist']);
function hasDirect273(id){
 const m=MOVE_DB_12[id];
 return !!m&&m.category!=='status'&&!excluded273.has(id)&&!m.conditional249&&!m.fixedDamage74&&(movePower74(m)>0||m.present259===true);
}
function moveScore273(id,row){
 const m=MOVE_DB_12[id];if(!m||!hasDirect273(id))return 0;
 const p={n:row.id};
 // This is deliberately a build-time neutral effectiveness proxy, not damage.
 // Does not inspect a player's team, IV or a secret next action.
 const stat=m.category==='physical'?baseStat73(p,'atk'):baseStat73(p,'spa');
 const own=(DB[row.id]?.code||'').includes(m.t)?1.5:1;
 const pow=m.present259?52:movePower74(m);
 const acc=Math.min(1,Math.max(.05,m.alwaysHit?1:Number(m.accuracy??1)||1));
 return pow*acc*own*(.65+Math.min(stat,180)/200);
}
function planEnemy273(row,lv,context){
 const legal=legalEnemyMoves273(row,lv),blockers=[];
 if(row.id===202){return {legal,slots:['counter','mirror-coat','safeguard','destiny-bond'].filter(id=>legal.includes(id)),blockers:['requires_enemy_reactive_counter_scope'],status:'HOLD_NOT_ACTIVE'};}
 if(row.id===235){return {legal,slots:legal.includes('sketch')?['sketch']:[],blockers:['requires_enemy_sketch_history_and_capture_provenance'],status:'HOLD_NOT_ACTIVE'};}
 if(row.id===225){return {legal,slots:legal.includes('present')?['present']:[],blockers:legal.includes('present')?[]:['requires_verified_present'],status:legal.includes('present')?'CANDIDATE_NATIVE_REHEARSAL':'HOLD_NOT_ACTIVE'};}
 const damage=legal.filter(hasDirect273).sort((a,b)=>moveScore273(b,row)-moveScore273(a,row)||a.localeCompare(b));
 const support=legal.filter(id=>status273.has(id)).sort((a,b)=>{const a1=MOVE_DB_12[a],b1=MOVE_DB_12[b];return Number(b1.accuracy??1)-Number(a1.accuracy??1)||a.localeCompare(b)});
 if(!damage.length)return {legal,slots:support.slice(0,2),blockers:['no_legal_supported_direct_attack_do_not_invent'],status:'HOLD_NOT_ACTIVE'};
 const slots=[damage[0]],types=new Set([MOVE_DB_12[damage[0]].t]);
 // A second attack of a different type is preferable to redundant STAB.
 for(const id of damage.slice(1)){if(slots.length>=3)break;if(!types.has(MOVE_DB_12[id].t)){slots.push(id);types.add(MOVE_DB_12[id].t);}}
 const max=context==='trainer'?4:lv<12?2:lv<26?3:4;
 // One status option max; every candidate needs native AI/status regression.
 if(support.length&&slots.length<max)slots.push(support[0]);
 for(const id of damage.slice(1)){if(slots.length>=max)break;if(!slots.includes(id))slots.push(id);}
 return {legal,slots:slots.slice(0,max),blockers,status:'CANDIDATE_NATIVE_REHEARSAL'};
}
function auditEnemyPlan273(){
 const rows=new Map(JOHTO_ROWS199.map(r=>[r.id,r]));
 const inspect=(row,lv,context,source)=>{
  const p=make(row.id,lv,false),legacy=getMoves(p).map(x=>x.id);
  const result=planEnemy273(row,lv,context),best=(ids)=>Math.max(0,...ids.map(x=>moveScore273(x,row)));
  const newIds=result.slots.filter(x=>MOVE_DB_12[x]?.johtoOnly234);
  const legacyScore=best(legacy),planScore=best(result.slots);
  return {n:row.id,name:row.name,lv,context,source,legacy,...result,newIds,legacyOutOfLegal:legacy.filter(x=>!result.legal.includes(x)),neutralProxyLegacy:Math.round(legacyScore*100)/100,neutralProxyPlan:Math.round(planScore*100)/100,neutralProxyRatio:legacyScore?Math.round(planScore/legacyScore*1000)/1000:null};
 };
 const wild=[],trainers=[];
 for(const row of JOHTO_ROWS199){const rid=row.source.habitat||row.source.wildAfterQuest;if(!rid||!['wild','rare','companion-expedition'].includes(row.source.method))continue;const r=JOHTO_CATALOG194.routes.find(x=>x.id===rid);if(!r)continue;for(const lv of [...new Set(r.level)])wild.push(inspect(row,lv,'wild',rid));}
 for(const g of [...JOHTO_CATALOG194.gyms,...JOHTO_CATALOG194.league])for(const [id,lv] of g.team)if(id>=152&&rows.has(id))trainers.push(inspect(rows.get(id),lv,'trainer',g.leader));
 const allPoolEndpoints=[],olderPoolEndpoints=[];
 for(const r of JOHTO_CATALOG194.routes){
  const ids=[...new Set([...(r.day||[]),...(r.night||[]),...(r.rain||[])])];
  for(const id of ids)for(const lv of [...new Set(r.level)]){
   if(rows.has(id))allPoolEndpoints.push(inspect(rows.get(id),lv,'wild',r.id));
   else olderPoolEndpoints.push({n:id,lv,source:r.id,nonChange:true});
  }
 }
 return {status:'DESIGN_ONLY_NO_RUNTIME',wild,trainers,allPoolEndpoints,olderPoolEndpoints,summary:{wild:wild.length,trainers:trainers.length,held:[...wild,...trainers].filter(x=>x.blockers.length).map(x=>({n:x.n,lv:x.lv,blockers:x.blockers})),candidateWithNew:[...wild,...trainers].filter(x=>!x.blockers.length&&x.newIds.length).length,legacyAboveOrIllegal:[...wild,...trainers].filter(x=>x.legacyOutOfLegal.length).length}};
}
