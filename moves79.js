/* Pokémon Laços 0.79 — Coleção de poderes e máquinas técnicas.
   Factual move data inherited from MOVE_DB_12 + moveFacts74.
   Compatibility/learning milestones are original Laços gameplay, not official cartridge learnsets. */
'use strict';
const movesBase79=getMoves;
const powersTypes79=Object.keys(types);
const powerCatalog79=Object.keys(MOVE_DB_12).filter(id=>!MOVE_DB_12[id].johtoOnly234);
const TM_MILESTONES79=Object.freeze([
 ['wins5','Vitórias',5,'quick-attack','Primeiras cinco vitórias'],
 ['wins20','Vitórias',20,'swift','20 vitórias'],
 ['wins50','Vitórias',50,'aerial-ace','50 vitórias'],
 ['wins100','Vitórias',100,'brick-break','100 vitórias'],
 ['wins200','Vitórias',200,'shadow-ball','200 vitórias'],
 ['wins350','Vitórias',350,'dragon-pulse','350 vitórias'],
 ['badge1','Insígnias',1,'rock-slide','Insígnia Rocha'],
 ['badge2','Insígnias',2,'surf','Insígnia Cascata'],
 ['badge3','Insígnias',3,'thunderbolt','Insígnia Trovão'],
 ['badge4','Insígnias',4,'giga-drain','Insígnia Arco-íris'],
 ['badge5','Insígnias',5,'sludge-bomb','Insígnia Alma'],
 ['badge6','Insígnias',6,'psychic','Insígnia Pântano'],
 ['badge7','Insígnias',7,'flamethrower','Insígnia Vulcão'],
 ['badge8','Insígnias',8,'earthquake','Insígnia Terra'],
 ['league1','Liga',1,'ice-beam','Primeira vitória na Liga'],
 ['league2','Liga',2,'cross-chop','Duas vitórias na Liga'],
 ['league3','Liga',3,'shadow-ball','Três vitórias na Liga'],
 ['league4','Liga',4,'dragon-claw','Quatro vitórias na Liga'],
 ['league5','Liga',5,'hyper-beam','Liga concluída']
].map(Object.freeze));
// Three repeatable research lines. Existing milestone rewards remain unchanged.
const TM_LAB158=Object.freeze({
  basic:Object.freeze(['quick-attack','swift','aerial-ace','rock-slide','brick-break','bulldoze']),
  tactical:Object.freeze(['surf','giga-drain','sludge-bomb','thunderbolt','flamethrower','ice-punch','fire-punch','thunder-punch','shadow-ball']),
  master:Object.freeze(['ice-beam','psychic','dragon-pulse','dragon-claw','earthquake','flash-cannon','dazzling-gleam','cross-chop','hyper-beam'])
});
const TM_IDS79=new Set([...TM_MILESTONES79.map(x=>x[3]),...Object.values(TM_LAB158).flat()].filter(id=>Object.hasOwn(MOVE_DB_12,id)));
const BOND_MOVE158=Object.freeze({
  1:{id:'solar-beam',lv:48,bond:230},4:{id:'fire-blast',lv:48,bond:230},7:{id:'hydro-pump',lv:48,bond:230},25:{id:'thunder',lv:45,bond:230},
  92:{id:'night-slash',lv:40,bond:150},131:{id:'blizzard',lv:48,bond:230},133:{id:'last-resort',lv:60,bond:150},143:{id:'double-edge',lv:48,bond:230},147:{id:'outrage',lv:60,bond:230}
});
function bondMove158(p){return BOND_MOVE158[familyRoot10(p.n)]||null;}
function powerLevel158(id){
 const m=MOVE_DB_12[id];if(!m)return 100;
 if(m.fixedDamage74==='ohko'||['guillotine','explosion','self-destruct'].includes(id))return 60;
 if(m.fixedDamage74)return 20;
 if(m.category==='status')return m.drain<0?20:1;
 const power=movePower74(m);
 return power<=65?1:power<=80?12:power<=95?24:power<=110?36:power<=130?48:60;
}
function tmGate158(id,p,s=state){
 const m=MOVE_DB_12[id];if(!m)return {level:100,badges:8,league:5,reasons:['Golpe indisponível']};
 const v=movePower74(m),level=Math.max(8,powerLevel158(id)),badges=v<=65?0:v<=80?1:v<=95?2:v<=110?4:v<=130?6:8,league=id==='hyper-beam'?5:0,reasons=[];
 if(p&&p.lv<level)reasons.push('Nv. '+level);
 if((s.campaign?.badges||0)<badges)reasons.push(badges+' insígnia(s)');
 if((s.campaign?.league||0)<league)reasons.push('Liga concluída');
 return {level,badges,league,reasons};
}
function naturalAllowed158(p,id){const b=bondMove158(p);return p.lv>=powerLevel158(id)&&(!b||b.id!==id||(p.lv>=b.lv&&(p.bond||0)>=b.bond));}
function privateDelibirdPresent259(p){return p?.n===225&&window.PokemonLacosJohtoSandbox221===true&&window.PokemonLacosJohtoMoves234===true&&MOVE_DB_12.present?.johtoOnly234===true&&MOVE_DB_12.present.present259===true;}
// Private Johto slot changes preserve the established Kanto editor.
function shortSlots264(p){return !!p&&window.PokemonLacosJohtoSandbox221===true&&window.PokemonLacosJohtoMoves234===true&&(p.originRegion187==='johto'||(p.n>=152&&p.n<=251));}
function reactiveWobb264(p){return p?.n===202&&shortSlots264(p)&&MOVE_DB_12.counter?.johtoOnly234===true&&MOVE_DB_12['mirror-coat']?.johtoOnly234===true;}
function naturalWobb264(p){return ['counter','mirror-coat','safeguard','destiny-bond'].filter(id=>MOVE_DB_12[id]&&naturalAllowed158(p,id));}
// Sketch must be normalized before the late regional battle modules load.
function sketchSpecies270(p){return p?.n===235&&shortSlots264(p)&&MOVE_DB_12.sketch?.johtoOnly234===true;}
const SKETCH_MILESTONES270=[1,11,21,31,41,51,61,71,81,91];
const SKETCH_FORBIDDEN270=new Set(['sketch','struggle','emergency-bite','wait-sketch270','mimic','transform','mirror-move','sleep-talk','assist','metronome','chatter','revival-blessing']);
function sketchCopyable270(id){return typeof id==='string'&&Object.hasOwn(MOVE_DB_12,id)&&!SKETCH_FORBIDDEN270.has(id);}
function sketchLevel270(p){return SKETCH_MILESTONES270.filter(x=>x<=p.lv).at(-1)||1;}
function sketchState270(p){
 const old=p.sketch270,lv=sketchLevel270(p),eligible=SKETCH_MILESTONES270;
 if(!old){return p.sketch270={version:1,seen:lv,pending:lv,armed:false,past:[]};}
 // Bad/duplicate historical records cannot mint fresh opportunities on reload.
 const sane=old.version===1&&eligible.includes(old.seen)&&Array.isArray(old.past);
 const past=[],used=new Set(),ids=new Set();
 if(Array.isArray(old.past))for(const row of old.past.slice(0,10)){
  if(!row||!eligible.includes(row.milestone)||used.has(row.milestone)||ids.has(row.id)||!sketchCopyable270(row.id)||!Number.isInteger(row.sourceSpecies)||!DB[row.sourceSpecies]||typeof row.sourceUid!=='string'||!/^[a-z0-9]{1,100}$/.test(row.sourceUid)||!Number.isInteger(row.sourceTurn)||row.sourceTurn<0||typeof row.route!=='string'||!row.route.startsWith('johto:')||row.route.length>150||typeof row.encounter!=='string'||!row.encounter.length||row.encounter.length>200)continue;
  used.add(row.milestone);ids.add(row.id);past.push({milestone:row.milestone,id:row.id,sourceSpecies:row.sourceSpecies,sourceUid:row.sourceUid,sourceTurn:row.sourceTurn,route:row.route,encounter:row.encounter});
 }
 const invalid=!sane||past.length!==old.past.length||past.some(r=>r.milestone>old.seen);
 const seen=invalid?91:Math.max(old.seen,lv,...used);
 let pending=!invalid&&eligible.includes(old.pending)&&old.pending<=old.seen&&!used.has(old.pending)?old.pending:null;
 const oldPending=pending;
 if(!invalid&&!pending&&lv>old.seen&&!used.has(lv))pending=lv;
 // Losing levels or crossing marks with an outstanding opportunity never
 // duplicates a pending copy. One new opportunity at most from a level gain.
 const armed=!!pending&&pending===oldPending&&old.armed===true;
 const next={version:1,seen,pending,armed,past};
 if(JSON.stringify(old)===JSON.stringify(next))return old;
 return p.sketch270=next;
}
function sketchLearned270(p){const q=sketchState270(p);return [...q.past.map(x=>x.id),...(q.pending?['sketch']:[])];}
function validSlotSet264(p,r,next){
 const short=shortSlots264(p),reactive=reactiveWobb264(p);
 return Array.isArray(next)&&next.length>=(short?1:4)&&next.length<=4&&new Set(next).size===next.length&&Array.from(next).every(id=>typeof id==='string'&&moveKnown79(id)&&r.learned.includes(id))&&(next.some(isDamageMove79)||(reactive&&next.some(id=>['counter','mirror-coat','destiny-bond'].includes(id)))||sketchSpecies270(p));
}
function entryMoves158(p){
 // Early boot happens before the later regional selector. A newly learned
 // Delibird must not acquire legacy type-family powers merely by reloading.
 // Existing learned/TM/equipped records are still merged unchanged below.
 if(sketchSpecies270(p))return sketchLearned270(p).slice(0,4);
 if(reactiveWobb264(p))return naturalWobb264(p);
 if(privateDelibirdPresent259(p))return ['present'];
 const q=moveProfilesFor79(p),typesNow=[...DB[p.n].code],pool=moveIds79([...q.base,...q.family,...typesNow.flatMap(t=>TYPE_MOVESETS_10[t]||[]),...powerCatalog79.filter(id=>typesNow.includes(MOVE_DB_12[id].t)&&!TM_IDS79.has(id)), 'tackle','scratch','growl','tail-whip','pound','quick-attack']);
 const legal=pool.filter(id=>naturalAllowed158(p,id)&&(!TM_IDS79.has(id)||q.family.includes(id)||q.base.includes(id)||id==='quick-attack'));
 const out=legal.slice(0,4);if(!out.some(isDamageMove79)){out[out.length?out.length-1:0]='tackle';}return moveIds79(out).slice(0,4);
}
let tmRecipeCache158=null;
function tmLabRecipes158(){
 if(tmRecipeCache158)return tmRecipeCache158;
 const tiers=[['basic','tmBasic158',1,0,3e3,8,{alloy:1,resin:1}],['tactical','tmTactical158',3,1,9e3,20,{alloy:1,resin:1,core:1}],['master','tmMaster158',6,2,22000,40,{alloy:2,resin:1,core:2}]];
 return tmRecipeCache158=tiers.flatMap(([tier,requires,badge,level,cost,mins,uses])=>TM_LAB158[tier].filter(moveKnown79).map(id=>{
  const g=tmGate158(id,null,{campaign:{badges:8,league:5}});
  return {id:'tm158_'+id,kind:'tmCraft',tmId:id,tmTier:tier,name:'TM · '+MOVE_DB_12[id].name,desc:'Produz uma máquina de uso único. Aprendizado exige Nv. '+g.level+' e compatibilidade do Pokémon.',cost:cost+(id==='hyper-beam'?18000:0),mins:mins+(id==='hyper-beam'?20:0),badges:Math.max(badge,g.badges),level,league:g.league,requires:[requires],uses:{...uses},qty:1,repeat:true,art:tier==='basic'?'bench':tier==='tactical'?'scope':'resonance'};
 }));
}
const powerProfiles79=new Map();
function moveKnown79(id){return typeof id==='string'&&Object.hasOwn(MOVE_DB_12,id);}
function moveIds79(list){return [...new Set(Array.isArray(list)?list.filter(moveKnown79):[])];}
function moveDefault79(p){return moveIds79(movesBase79(p).map(m=>m.id));}
function evolutionStage79(n){
 let stage=0,seen=new Set();
 while(!seen.has(n)){seen.add(n);const parent=Object.keys(EVOS).find(k=>Number(EVOS[k][1])===n)||Object.keys(STONE_EVOS_10).find(k=>(Array.isArray(STONE_EVOS_10[k])?STONE_EVOS_10[k]:[STONE_EVOS_10[k]]).some(x=>x.to===n))||Object.keys(typeof LINK27==='object'?LINK27:{}).find(k=>LINK27[k]===n);
 if(!parent)break;stage++;n=Number(parent);}
 return stage;
}
function moveProfilesFor79(p){
 if(powerProfiles79.has(p.n))return powerProfiles79.get(p.n);
 const codes=[...DB[p.n].code],root=familyRoot10(p.n),family=moveIds79([...(FAMILY_MOVESETS_10[root]||[]),...(FAMILY_MOVESETS_11[root]||[]),...(FAMILY_MOVESETS_12[root]||[])]),base=moveDefault79(p),pool=moveIds79(codes.flatMap(t=>TYPE_MOVESETS_10[t]||[]));
 // Additional curated type paths fill naturally at higher level, maintaining the original family four moves as defaults.
 const themed=powerCatalog79.filter(id=>codes.includes(MOVE_DB_12[id].t)&&!base.includes(id)&&!family.includes(id)&&!pool.includes(id));
 const stage=evolutionStage79(p.n),natural=moveIds79([...family,...pool,...themed]).filter(id=>!base.includes(id)&&(!TM_IDS79.has(id)||family.includes(id)||pool.includes(id)));
 const levelSteps=[8,14,20,28,36,44,52,60,70,80,90,100];
 // Same-type relatives reserve their last two non-TM extra moves for evolution
 // rather than granting them early via level. New dual types get their own route.
 const evolutionPool=themed.filter(id=>!TM_IDS79.has(id)).slice(-4);
 const evolution=new Set(stage?evolutionPool.slice(0,Math.min(evolutionPool.length,stage*2)):[]);
 const entries=natural.filter(id=>!evolutionPool.includes(id)).slice(0,levelSteps.length).map((id,i)=>({id,level:levelSteps[i],source:'level'}));
 const result={base,family:moveIds79([...family,...base]),entries,evolution:[...evolution],codes,stage};
 powerProfiles79.set(p.n,result);return result;
}
function learnedNatural79(p){
 if(sketchSpecies270(p))return sketchLearned270(p);
 if(reactiveWobb264(p))return naturalWobb264(p);
 if(privateDelibirdPresent259(p))return ['present'];
 const q=moveProfilesFor79(p);const b=bondMove158(p);return moveIds79([...entryMoves158(p),...q.base,...q.entries.filter(e=>p.lv>=e.level).map(e=>e.id),...q.evolution,...(b?[b.id]:[])]).filter(id=>naturalAllowed158(p,id));
}
function isDamageMove79(id){const m=MOVE_DB_12[id];return m&&m.category!=='status'&&((id==='present'&&privateDelibirdPresent259({n:225}))||m.fixedDamage74||movePower74(m)>0);}
function ensureMonMoves79(p){
 if(!p||!DB[p.n])return null;
 const old=p.moves79;
 if(sketchSpecies270(p)){
  const learned=sketchLearned270(p),r={learned};
  let equipped=moveIds79(old?.equipped).filter(id=>learned.includes(id)).slice(0,4);
  if(!equipped.length&&learned.length)equipped=learned.slice(0,Math.min(4,learned.length));
  if(old?.version===1&&old.species===p.n&&old.level===p.lv&&JSON.stringify(old.learned)===JSON.stringify(learned)&&JSON.stringify(old.equipped)===JSON.stringify(equipped))return old;
  p.moves79={version:1,species:p.n,level:p.lv,learned,equipped,manualSlots264:true};return p.moves79;
 }
 // Wobbuffet's real native repertoire is reactive. In the private sandbox,
 // discard old fabricated default attacks; no public save uses this rule.
 if(reactiveWobb264(p)){
  const learned=naturalWobb264(p),r={learned};
  let equipped=moveIds79(old?.equipped).filter(id=>learned.includes(id)).slice(0,4);
  if(!validSlotSet264(p,r,equipped))equipped=learned.slice(0,4);
  if(old?.version===1&&old.species===p.n&&old.level===p.lv&&JSON.stringify(old.learned)===JSON.stringify(learned)&&JSON.stringify(old.equipped)===JSON.stringify(equipped))return old;
  p.moves79={version:1,species:p.n,level:p.lv,learned,equipped,manualSlots264:true};return p.moves79;
 }
 if(old?.version===1&&old.species===p.n&&old.level===p.lv&&Array.isArray(old.learned)&&Array.isArray(old.equipped)){const b=bondMove158(p);if(b&&naturalAllowed158(p,b.id)&&!old.learned.includes(b.id))old.learned.push(b.id);return old;}
 const manual=shortSlots264(p)&&old?.manualSlots264===true;
 const preserved=manual&&old.species===p.n&&old.level===p.lv;
 const baseline=preserved?[]:entryMoves158(p),learned=moveIds79([...baseline,...(preserved?[]:learnedNatural79(p)),...(Array.isArray(old?.learned)?old.learned:[]),...(Array.isArray(old?.equipped)?old.equipped:[])]);
 // During reload the legacy bootstrap runs before regional selection; keep
 // an explicitly edited set and its known repertoire, not synthetic slots.
 const equipped=moveIds79(old?.equipped).filter(id=>learned.includes(id)).slice(0,4);
 if(!manual||!validSlotSet264(p,{learned},equipped)){
 for(const id of baseline)if(equipped.length<4&&!equipped.includes(id))equipped.push(id);
 for(const id of learned)if(equipped.length<4&&!equipped.includes(id))equipped.push(id);
 }
 if(!equipped.some(isDamageMove79)){const d=learned.find(isDamageMove79);if(d){if(equipped.length<4)equipped.push(d);else equipped[equipped.length-1]=d;}}
 p.moves79={version:1,species:p.n,level:p.lv,learned,equipped,...(manual?{manualSlots264:true}:{})};return p.moves79;
}
// DEV312 private source guard: preserve factual Johto-row repertoires of
// legacy Pokémon captured in Hoenn before the late regional adapters load.
// Reuses the exact implemented-reference/level predicate of johtoSandbox221.
// Existing learned moves (including legitimately taught TMs) are retained;
// never repair/delete an unknown historical move merely from this bootstrap.
function hoennLegacyMoveProfile312(p,s){
 if(window.PokemonLacosUnified311!==true||!p||s?.activeRegion188!=='hoenn'||p.originRegion187!=='hoenn'||window.PokemonLacosHoennIntegration290!==true||typeof hoennEnabled260!=='function'||!hoennEnabled260()||typeof johtoRow199!=='function'||hoennRuntimeSpecies260(p.n))return null;
 if(!hoennOwnedAllowed265(p.n,s))return null;
 const row=johtoRow199(p.n);if(!row)return null; // Kanto legacy has no Johto row: unchanged.
 const ids=moveIds79(row.levelUp.filter(x=>(x.implementedReference||MOVE_DB_12[x.id]?.johtoOnly234)&&MOVE_DB_12[x.id]&&x.level<=p.lv&&naturalAllowed158(p,x.id)).map(x=>x.id));
 const base=ids.slice(-4);if(!base.some(isDamageMove79)){if(base.length===4)base.pop();base.unshift('tackle');}
 return {base,learned:moveIds79([...base,...ids])};
}
function preserveHoennLegacyMoveState312(p,s){
 const profile=hoennLegacyMoveProfile312(p,s);if(!profile)return false;
 const old=p.moves79,valid=old?.version===1&&old.species===p.n&&old.level===p.lv&&Array.isArray(old.learned)&&Array.isArray(old.equipped)&&moveIds79(old.learned).length===old.learned.length&&moveIds79(old.equipped).length===old.equipped.length&&old.equipped.length<=4&&old.equipped.every(id=>old.learned.includes(id))&&old.equipped.some(isDamageMove79);
 if(valid&&profile.learned.every(id=>old.learned.includes(id)))return true;
 // A missing/older repertoire can gain only the factual level-qualified moves.
 const learned=moveIds79([...profile.base,...profile.learned,...(Array.isArray(old?.learned)?old.learned:[]),...(Array.isArray(old?.equipped)?old.equipped:[])]);
 const equipped=moveIds79(old?.equipped).filter(id=>learned.includes(id)).slice(0,4);
 for(const id of [...profile.base,...learned])if(equipped.length<4&&!equipped.includes(id))equipped.push(id);
 if(!equipped.some(isDamageMove79)){const d=learned.find(isDamageMove79);if(d){if(equipped.length<4)equipped.push(d);else equipped[equipped.length-1]=d;}}
 p.moves79={version:1,species:p.n,level:p.lv,learned,equipped};return true;
}
// DEV332: genuine Johto-origin repertoire is selected before late adapters.
// Existing valid manual/TM slots and learned order are retained. Special
// reactive/sketch/present rules are already resolved by the early engine.
function preserveJohtoBootstrap332(p,s){
 if(window.PokemonLacosJohtoBoot332!==true||window.PokemonLacosJohtoSandbox221!==true||!(sandboxRegion221(s)||sandboxKanto221(s)||sandboxHoenn260(s))||typeof johtoRow199!=="function")return false;
 if(sketchSpecies270(p)||reactiveWobb264(p)||privateDelibirdPresent259(p))return false;
 const row=johtoRow199(p.n);if(!row)return false;
 // A Kanto-origin parent may evolve into a Johto species without losing its
 // genuine original capture identity. Keep its factual new level repertoire
 // before the generic bootstrap, retaining every old learned/equipped move.
 const evolved=window.PokemonLacosJohtoEvolved349===true&&p.n>151&&(p.originRegion187||'kanto')==='kanto'&&p.origin108?.verified===true&&Number.isInteger(row.source?.fromId)&&row.source.fromId<=151;
 if(p.originRegion187!=="johto"&&!evolved)return false;
 const ids=moveIds79(row.levelUp.filter(x=>(x.implementedReference||MOVE_DB_12[x.id]?.johtoOnly234)&&MOVE_DB_12[x.id]&&x.level<=p.lv&&naturalAllowed158(p,x.id)).map(x=>x.id));
 const base=ids.slice(-4);if(!base.some(isDamageMove79)){
  // DEV334: match the late own-entry331 choice during early bootstrap.
  // Only replace a fabricated Tackle when a supported earlier natural attack exists.
  const prior=window.PokemonLacosUnified331===true&&window.PokemonLacosOwnEntry331===true&&p.originRegion187==='johto'&&!ids.includes('tackle')?ids.slice().reverse().find(isDamageMove79):null;
  if(base.length===4)base.pop();base.unshift(prior||'tackle');
 }
 const old=p.moves79,complete=old?.version===1&&old.species===p.n&&old.level===p.lv&&Array.isArray(old.learned)&&Array.isArray(old.equipped)&&moveIds79(old.learned).length===old.learned.length&&moveIds79(old.equipped).length===old.equipped.length&&old.equipped.length<=4&&old.equipped.every(id=>old.learned.includes(id))&&old.equipped.some(isDamageMove79);
 if(complete&&[...base,...ids].every(id=>old.learned.includes(id)))return true;
 const manual=old?.manualSlots264===true&&shortSlots264(p),learned=moveIds79([...base,...ids,...(Array.isArray(old?.learned)?old.learned:[]),...(Array.isArray(old?.equipped)?old.equipped:[])]),equipped=moveIds79(old?.equipped).filter(id=>learned.includes(id)).slice(0,4);
 if(!manual||!validSlotSet264(p,{learned},equipped)){for(const id of [...base,...learned])if(equipped.length<4&&!equipped.includes(id))equipped.push(id);}
 if(!equipped.some(isDamageMove79)){const d=learned.find(isDamageMove79);if(d){if(equipped.length<4)equipped.push(d);else equipped[equipped.length-1]=d;}}
 p.moves79={version:1,species:p.n,level:p.lv,learned,equipped,...(manual?{manualSlots264:true}:{})};return true;
}
function ensureMoveState79(s){
 const raw=s.moves79||{},marks=Array.isArray(raw.marks)?raw.marks:[],tm={};
 for(const id of TM_IDS79){const n=Number(raw.tm?.[id]);if(Number.isFinite(n)&&n>0)tm[id]=Math.max(0,Math.min(999,Math.floor(n)));}
 s.moves79={version:1,tm,marks:[...new Set(marks.filter(k=>TM_MILESTONES79.some(m=>m[0]===k)))]};
 for(const p of [...(s.team||[]),...(s.box||[])]){if(preserveHoennLegacyMoveState312(p,s)||preserveJohtoBootstrap332(p,s))continue;if(p.moves79){p.moves79={...p.moves79,version:0};}ensureMonMoves79(p);}
 return s.moves79;
}
function ensureMoveStateQuick79(s){return s.moves79?.version===1?s.moves79:ensureMoveState79(s);}
function rewardMoves79(s,announce=true){
 const data=ensureMoveStateQuick79(s),granted=[];
 for(const [key,kind,threshold,id,label] of TM_MILESTONES79){
  const val=kind==='Vitórias'?s.stats?.wins:kind==='Insígnias'?s.campaign?.badges:s.campaign?.league;
  if(Number(val)>=threshold&&!data.marks.includes(key)&&moveKnown79(id)){
   data.marks.push(key);data.tm[id]=Math.min(999,(data.tm[id]||0)+1);granted.push(MOVE_DB_12[id].name);
  }
 }
 if(granted.length&&announce&&s===state&&state.team.length){addLog('Máquina'+(granted.length>1?'s':'')+' técnica'+(granted.length>1?'s':'')+' recebida'+(granted.length>1?'s':'')+': '+granted.join(', ')+'.');}
 return granted;
}
getMoves=function(p){
 // No modifications to adversaries or campaign rosters: only an individualized set once owned.
 const equipped=p?.moves79?.equipped;
 if(sketchSpecies270(p)&&p.sketch270&&Array.isArray(equipped))return moveIds79(equipped).slice(0,4).map(id=>({...MOVE_DB_12[id]}));
 if(Array.isArray(equipped)&&equipped.length)return moveIds79(equipped).slice(0,4).map(id=>({...MOVE_DB_12[id]}));
 return movesBase79(p);
};
function ownsMon79(p){return !!p&&allMons().some(q=>q===p);}
const gainBaseMoves79=gain;
gain=function(p,amount){
 const owned=ownsMon79(p),before=owned?new Set(ensureMonMoves79(p).learned):null,oldLv=p?.lv,oldN=p?.n,out=gainBaseMoves79(p,amount);
 if(owned&&p.lv!==oldLv){const unlocked=ensureMonMoves79(p).learned.filter(id=>!before.has(id));if(unlocked.length&&oldN===p.n)addLog(DB[p.n].name+' desbloqueou poderes: '+unlocked.map(id=>MOVE_DB_12[id].name).join(', ')+'. Editáveis entre batalhas.');}
 return out;
};
const evolutionBaseMoves79=applyEvolution;
applyEvolution=function(p,to,method){
 const owned=ownsMon79(p),before=owned?new Set(ensureMonMoves79(p).learned):null,out=evolutionBaseMoves79(p,to,method);
 if(out&&owned){const unlocked=ensureMonMoves79(p).learned.filter(id=>!before.has(id));if(unlocked.length)addLog(DB[p.n].name+' descobriu poderes de evolução: '+unlocked.map(id=>MOVE_DB_12[id].name).join(', ')+'.');}
 return out;
};
const saveBaseMoves79=save,normalizeBaseMoves79=normalize,blankBaseMoves79=blank;
save=function(...args){ensureMoveStateQuick79(state);for(const p of allMons())ensureMonMoves79(p);rewardMoves79(state);return saveBaseMoves79(...args);};
normalize=function(s){const out=normalizeBaseMoves79(s);ensureMoveState79(out);rewardMoves79(out,false);return out;};
blank=function(){const s=blankBaseMoves79();ensureMoveState79(s);return s;};
function compatibleTM79(p,id){
 if(!moveKnown79(id)||!TM_IDS79.has(id)||!p||!DB[p.n]||reactiveWobb264(p)||sketchSpecies270(p))return false;
 const profile=moveProfilesFor79(p),m=MOVE_DB_12[id];return profile.family.includes(id)||profile.codes.includes(m.t)||(m.t==='N'&&m.category!=='status'&&id==='swift');
}
let powerUid79='',powerSlot79=0,powerMode79='learned',safePowers79=false,pcPowerPage79=0;
function selectedPowerMon79(){return allMons().find(p=>p.uid===powerUid79)||current()||state.team[0]||state.box[0];}
function canEditMoves79(p){return !!p&&ownsMon79(p)&&!state.battle&&!busy&&(tab==='team'||(tab==='powers'&&safePowers79))&&!nurseryHas(p.uid)&&state.training?.uid!==p.uid&&!state.progress37?.trade?.includes(p.uid);}
function learnTM79(uid,id){
 const p=allMons().find(q=>q.uid===uid),data=ensureMoveStateQuick79(state),record=p&&ensureMonMoves79(p);
 if(!p||!canEditMoves79(p)||!compatibleTM79(p,id)||!data.tm[id]||record.learned.includes(id)||tmGate158(id,p).reasons.length||SAVE99.blocked)return false;
 const prev=copy(record),stock=copy(data),raw=readRaw99(KEY);
 if(shortSlots264(p)&&record.equipped.length<4)record.manualSlots264=true;
 record.learned.push(id);data.tm[id]--;if(!data.tm[id])delete data.tm[id];
 try{save();const after=parseSave99(readRaw99(KEY)),mon=[...(after?.team||[]),...(after?.box||[])].find(q=>q.uid===uid);if(!mon?.moves79?.learned.includes(id)||(after.moves79?.tm?.[id]||0)!==(stock.tm[id]-1))throw Error('Falha no save');}catch(_){p.moves79=prev;state.moves79=stock;if(raw&&parseSave99(raw)&&readRaw99(KEY)!==raw)preserve99(KEY,raw);notify('Não foi possível salvar. A TM foi preservada.');return false;}
 addLog(DB[p.n].name+' aprendeu '+MOVE_DB_12[id].name+' com uma TM.');render();return true;
}
function putSlots264(p,r,next){
 if(!validSlotSet264(p,r,next)||SAVE99.blocked)return false;
 const old=copy(r),raw=readRaw99(KEY);
 r.equipped=next.slice();if(shortSlots264(p))r.manualSlots264=true;
 try{save();const after=parseSave99(readRaw99(KEY)),mon=[...(after?.team||[]),...(after?.box||[])].find(q=>q.uid===p.uid);if(!mon||JSON.stringify(mon.moves79?.equipped)!==JSON.stringify(next)||(shortSlots264(p)&&mon.moves79.manualSlots264!==true)||SAVE99.detail)throw Error('Falha no save');}
 catch(_){p.moves79=old;if(raw&&parseSave99(raw)&&readRaw99(KEY)!==raw)preserve99(KEY,raw);notify('Não foi possível salvar. Os poderes anteriores foram preservados.');return false;}
 return true;
}
function equipMove79(uid,id,slot){
 const p=allMons().find(q=>q.uid===uid),r=p&&ensureMonMoves79(p);
 if(!p||!canEditMoves79(p)||!Number.isInteger(slot)||slot<0||slot>=4||!r.learned.includes(id)||!moveKnown79(id)||slot>r.equipped.length)return false;
 if(r.equipped[slot]===id)return true;
 if(r.equipped.includes(id))return false;
 const next=r.equipped.slice();next[slot]=id;
 if(!validSlotSet264(p,r,next))return false;
 if(shortSlots264(p)){if(!putSlots264(p,r,next))return false;addLog(DB[p.n].name+' equipou '+MOVE_DB_12[id].name+' no espaço '+(slot+1)+'.');}
 else{r.equipped=next;addLog(DB[p.n].name+' equipou '+MOVE_DB_12[id].name+' no espaço '+(slot+1)+'.');save();}
 render();return true;
}
function removeMove264(uid,slot,expected){
 const p=allMons().find(q=>q.uid===uid),r=p&&ensureMonMoves79(p);
 if(!shortSlots264(p)||!canEditMoves79(p)||!Number.isInteger(slot)||slot<0||slot>=r.equipped.length||r.equipped[slot]!==expected)return false;
 const next=r.equipped.filter((_,i)=>i!==slot);if(!putSlots264(p,r,next))return false;
 powerSlot79=Math.min(powerSlot79,next.length,3);render();return true;
}
function iconMove79(file,cls=''){return '<img class="'+cls+'" src="assets/ui/icons65/'+file+'.webp" alt="" loading="lazy" decoding="async">';}
function skillIcon159(id,cls=''){return '<img class="'+cls+'" src="assets/ui/skills159/'+esc(id)+'.webp" alt="" loading="lazy" decoding="async">';}
function categoryMove79(m){return m.category==='status'?'Status':m.category==='special'?'Especial':'Físico';}
function moveInfo79(m){
 const force=m.category==='status'?'—':m.fixedDamage74?'Fixo':m.johtoOnly234===true&&m.reversal290===true?'20–200':m.johtoOnly234===true&&m.revenge297===true?'60–120':m.variablePower74?'≈'+movePower74(m):movePower74(m);
 const category=m.category==='status'?'medicine':m.category==='special'?'shiny':'attack';
 return '<div class="power-info79"><span title="Potência base">'+iconMove79('attack')+'<b>'+force+'</b><small>Potência</small></span><span title="Precisão natural">'+iconMove79('duel')+'<b>'+Math.round((m.accuracy??1)*100)+'%</b><small>Precisão</small></span><span title="Categoria">'+iconMove79(category)+'<b>'+categoryMove79(m)+'</b><small>Categoria</small></span></div>';
}
function moveCard79(m,extra='',slot=null){
 return '<article class="power-card79" style="--move79:'+colors[m.t]+'"><div class="power-title79"><span class="power-type79">'+'<img class="skill-art83" src="assets/ui/skills159/'+esc(m.id)+'.webp" alt="" loading="lazy" decoding="async">'+iconMove79('type-'+m.t,'skill-type83')+'</span><div><small>'+types[m.t]+'</small><h3>'+esc(m.name)+'</h3></div>'+(slot!=null?'<span class="slot-number79">0'+(slot+1)+'</span>':'')+'</div>'+moveInfo79(m)+(m.desc?'<p>'+esc(m.desc)+(m.effect?' · '+esc(STATUS_NAMES_10[m.effect]||'efeito especial'):'')+'</p>':'')+extra+'</article>';
}
function moveCards79(p){return '<div class="power-grid79 compact-power79">'+getMoves(p).map((m,i)=>moveCard79(m,'',i)).join('')+'</div>';}
function powerEditStatus79(p){
 if(!p)return '';
 if(state.battle||busy)return '<aside class="power-note79">'+iconMove79('lock')+'<div><b>Combate em andamento</b><p>Veja os poderes agora. Para editar, aguarde o fim do encontro atual.</p></div>'+(!safePowers79?'<button data-act="safePowers79">Preparar edição</button>':'<span class="pill">Aguardando…</span>')+'</aside>';
 if(nurseryHas(p.uid)||state.training?.uid===p.uid)return '<aside class="power-note79">'+iconMove79('lock')+'<div><b>Companheiro em atividade</b><p>Retire do treinamento ou creche antes de editar.</p></div></aside>';
 if(safePowers79)return '<aside class="power-note79 safe-power79">'+iconMove79('check')+'<div><b>Janela segura de edição</b><p>Ao sair desta aba, a jornada retoma automaticamente.</p></div><button data-act="releasePowers79">Concluir edição</button></aside>';
 return '<aside class="power-note79">'+iconMove79('hourglass')+'<div><b>Jornada automática</b><p>Escolha uma janela segura para editar sem iniciar outro encontro durante a troca.</p></div><button data-act="safePowers79">Preparar edição</button></aside>';
}
let powerSearch158='',tmAll158=false;
function powerScore158(p,id){
 const m=MOVE_DB_12[id];if(!m||m.category==='status')return 0;
 if(m.fixedDamage74)return 18;
 const atk=combatStat73(p,m.category==='special'?'spa':'atk'),max=Math.max(1,combatStat73(p,'atk'),combatStat73(p,'spa'));
 return movePower74(m)*(m.accuracy??1)*(DB[p.n].code.includes(m.t)?1.5:1)*(atk/max)*(m.recoil?.85:1);
}
function powerRecommended158(p,ids){const equipped=ensureMonMoves79(p).equipped,typesActive=new Set(equipped.map(id=>MOVE_DB_12[id]?.t));return ids.filter(isDamageMove79).slice().sort((a,b)=>(powerScore158(p,b)*(typesActive.has(MOVE_DB_12[b].t)?1:1.1)-powerScore158(p,a)*(typesActive.has(MOVE_DB_12[a].t)?1:1.1))||a.localeCompare(b)).slice(0,3);}
function powerReason158(p,id){const m=MOVE_DB_12[id],same=DB[p.n].code.includes(m.t),fav=combatStat73(p,m.category==='special'?'spa':'atk')>=combatStat73(p,m.category==='special'?'atk':'spa');return (same?'Afinidade de tipo':'Cobertura adicional')+(fav?' · Combina com seus atributos':'');}
function tmSource158(id){const names=TM_MILESTONES79.filter(x=>x[3]===id).map(x=>x[4]),recipe=tmLabRecipes158().find(t=>t.tmId===id);return {recipe,text:[...names,...(recipe?['Fabricação no laboratório']:[])].join(' · ')};}
function powerBond158(p,r){
 const b=bondMove158(p);if(!b)return '';
 const known=r.learned.includes(b.id),ready=naturalAllowed158(p,b.id),bond=bondValue108(p);
 return '<section class="power-bond158">'+skillIcon159(b.id,'bond-art159')+'<div><span class="eyebrow">TÉCNICA DE LAÇO · LINHAGEM</span><b>'+esc(MOVE_DB_12[b.id].name)+'</b><small>'+(known?'Aprendido · disponível na biblioteca':ready?'Conquistado pelo vínculo':'Nv. '+b.lv+' · '+Math.min(bond,b.bond)+'/'+b.bond+' laços')+'</small><div class="progress"><i style="width:'+Math.min(100,Math.round(100*bond/b.bond))+'%"></i></div></div><span class="pill">'+(known?'✓':'🔒')+'</span></section>';
}
function powers79(){
 const p=selectedPowerMon79();if(!p)return title('Poderes e TMs','Escolha um companheiro primeiro.','COLEÇÃO');
 const data=ensureMoveStateQuick79(state),r=ensureMonMoves79(p),profile=moveProfilesFor79(p),totalTM=Object.values(data.tm).reduce((a,b)=>a+b,0),help=powerEditStatus79(p),edit=canEditMoves79(p);
 const query=powerSearch158.trim().toLocaleLowerCase('pt-BR'),match=q=>!query||monName88(q).toLocaleLowerCase('pt-BR').includes(query)||DB[q.n].name.toLocaleLowerCase('pt-BR').includes(query),allBox=state.box.filter(match),pages=Math.max(1,Math.ceil(allBox.length/12));pcPowerPage79=Math.min(pcPowerPage79,pages-1);
 const roster=[...state.team.filter(match),...allBox.slice(pcPowerPage79*12,pcPowerPage79*12+12)];
 if(!roster.includes(p))roster.unshift(p);
 const pick=roster.map(q=>'<button class="power-mon79 '+(q.uid===p.uid?'selected':'')+'" data-act="powerSelect79" data-uid="'+esc(q.uid)+'">'+spr(q,.8)+'<span><b>'+esc(monName88(q))+'</b><small>Nv. '+q.lv+' · '+(state.team.includes(q)?'Equipe':'PC')+'</small></span></button>').join('');
 if(shortSlots264(p))powerSlot79=Math.min(powerSlot79,r.equipped.length,3);
 const equipped=r.equipped.map((id,i)=>moveCard79(MOVE_DB_12[id],'<button class="slot-select79 '+(i===powerSlot79?'active':'')+'" data-act="powerSlot79" data-n="'+i+'">'+(i===powerSlot79?'Espaço selecionado':'Selecionar espaço')+'</button>',i)).join('');
 const learned=r.learned.filter(id=>!r.equipped.includes(id)),recommend=powerRecommended158(p,learned),ordered=[...recommend,...learned.filter(id=>!recommend.includes(id))],known=ordered.map(id=>moveCard79(MOVE_DB_12[id],(recommend.includes(id)?'<div class="power-rec158">★ '+esc(powerReason158(p,id))+'</div>':'')+'<button data-act="powerEquip79" data-id="'+id+'" '+(!edit?'disabled':'')+'>Equipar no espaço '+(powerSlot79+1)+'</button>')).join('');
 const tmIds=[...TM_IDS79].filter(id=>tmAll158||compatibleTM79(p,id)).sort((a,b)=>{
  const priority=id=>compatibleTM79(p,id)&&!r.learned.includes(id)&&data.tm[id]&&!tmGate158(id,p).reasons.length?0:data.tm[id]&&!r.learned.includes(id)?1:r.learned.includes(id)?3:2;
  return priority(a)-priority(b)||powerScore158(p,b)-powerScore158(p,a)||a.localeCompare(b);
 });
 const tmRec=powerRecommended158(p,tmIds.filter(id=>compatibleTM79(p,id)&&!r.learned.includes(id)));
 const tms=tmIds.map(id=>{const n=data.tm[id]||0,ok=compatibleTM79(p,id),already=r.learned.includes(id),gate=tmGate158(id,p),source=tmSource158(id),learnable=ok&&!already&&!gate.reasons.length&&n>0;
 return moveCard79(MOVE_DB_12[id],'<div class="tm158-meta">'+(ok&&!already&&tmRec.includes(id)?'<b class="power-rec158">★ '+esc(powerReason158(p,id))+'</b>':'')+'<small>Requer Nv. '+gate.level+(gate.badges?' · '+gate.badges+' insígnia(s)':'')+(gate.league?' · Liga':'')+'</small><small>'+esc(source.text)+'</small><div class="tm-foot79"><img src="assets/ui/icons65/tm158.webp" alt=""><span>TM ×'+n+'</span><button data-act="powerLearn79" data-id="'+id+'" '+(!edit||!learnable?'disabled':'')+'>'+(!ok?'Incompatível':already?'Já aprendido':gate.reasons.length?esc(gate.reasons.join(' · ')):!n?'Sem TM':'Aprender')+'</button></div>'+(source.recipe&&!already&&ok&&!n?'<button class="mini" data-act="labTM158" data-id="'+id+'">Ver fabricação</button>':'')+'</div>');}).join('');
 const future=moveIds79([...profile.base,...profile.entries.map(x=>x.id),...profile.evolution]).filter(id=>!r.learned.includes(id)&&bondMove158(p)?.id!==id&&!(sketchSpecies270(p)&&id==='sketch')).map(id=>({id,level:Math.max(powerLevel158(id),profile.entries.find(x=>x.id===id)?.level||1)})).sort((a,b)=>a.level-b.level).map(e=>'<div class="power-future79">'+skillIcon159(e.id,'list-art159')+'<b>'+esc(MOVE_DB_12[e.id].name)+'</b><span>Nv. '+e.level+'</span>'+iconMove79('lock')+'</div>').join('');
 const rewards=TM_MILESTONES79.map(([id,k,n,mid,label])=>'<div class="tm-milestone79 '+(data.marks.includes(id)?'claimed':'')+'">'+skillIcon159(mid,'list-art159')+'<div><b>'+esc(label)+'</b><small>TM · '+esc(MOVE_DB_12[mid]?.name||mid)+'</small></div>'+iconMove79(data.marks.includes(id)?'check':'lock')+'<span>'+Math.min(n,Number(k==='Vitórias'?state.stats.wins:k==='Insígnias'?state.campaign.badges:state.campaign.league)||0)+'/'+n+'</span></div>').join('');
 return title('Poderes e TMs',shortSlots264(p)?'Personalize os golpes usados nas batalhas automáticas.':'Personalize os quatro golpes usados nas batalhas automáticas.','COLEÇÃO')+'<section class="power-hero79 power-hero158"><div>'+iconMove79('tm158')+'<div><h2>Oficina de poderes</h2><p>Escolha um Pokémon, veja seus golpes e personalize '+(shortSlots264(p)?'os espaços disponíveis':'os quatro espaços')+'.</p></div></div><aside><b>'+totalTM+'</b><small>TMs na mochila</small></aside></section><section class="power-layout79 power-layout158"><aside class="power-roster79"><div class="cardhead"><h2>Companheiros</h2></div><input id="powerSearch158" type="search" placeholder="Buscar Pokémon" value="'+esc(powerSearch158)+'" aria-label="Buscar Pokémon"><div class="power-roster-list158">'+pick+'</div>'+(pages>1?'<footer><button data-act="powerPc79" data-n="-1" '+(pcPowerPage79===0?'disabled':'')+'>‹</button><small>PC '+(pcPowerPage79+1)+' / '+pages+'</small><button data-act="powerPc79" data-n="1" '+(pcPowerPage79+1>=pages?'disabled':'')+'>›</button></footer>':'')+'</aside><div class="power-main79"><header class="power-selected79">'+spr(p,1.4)+'<div><span class="eyebrow">CONJUNTO ATUAL</span><h2>'+esc(monName88(p))+'</h2>'+type(p)+'<p>Nv. '+p.lv+' · '+r.learned.length+' golpes conhecidos</p></div></header><div class="power-grid79">'+equipped+'</div>'+help+powerBond158(p,r)+'<div class="power-tabs79"><button data-act="powerMode79" data-id="learned" class="'+(powerMode79==='learned'?'selected':'')+'">Aprendidos · '+r.learned.length+'</button><button data-act="powerMode79" data-id="tm" class="'+(powerMode79==='tm'?'selected':'')+'">TMs · '+totalTM+'</button><button data-act="powerMode79" data-id="future" class="'+(powerMode79==='future'?'selected':'')+'">Progressão</button></div>'+(powerMode79==='tm'?'<div class="tm158-tools"><h2>Máquinas técnicas</h2><button data-act="tmAll158">'+(tmAll158?'Só compatíveis':'Mostrar todas')+'</button><button data-act="labTM158">Central de TMs · Laboratório</button></div><p class="muted">Uma TM ensina um golpe compatível, respeitando nível e insígnias. O disco não é gasto até o aprendizado ser confirmado.</p><div class="power-grid79">'+(tms||'<p class="power-empty79">Nenhuma TM compatível no catálogo atual.</p>')+'</div>':powerMode79==='future'?'<h2>Próximos poderes</h2><div class="power-future-list79">'+(future||'<p>Todos os poderes de nível disponíveis desta linha já foram desbloqueados.</p>')+'</div><details class="power-reward158"><summary>Recompensas de jornada · '+data.marks.length+'/'+TM_MILESTONES79.length+'</summary><div class="tm-rewards79">'+rewards+'</div></details>':'<h2>Biblioteca de poderes</h2><p class="muted">Recomendados primeiro, conforme tipo, atributos, precisão e potência. Selecione ou arraste para um dos quatro espaços.</p><div class="power-grid79">'+(known||'<p class="power-empty79">Todos os poderes aprendidos estão equipados.</p>')+'</div>')+'<p class="power-disclaimer79">'+(shortSlots264(p)?'De um a quatro golpes ativos, sem PP.':'Quatro golpes ativos, sem PP.')+' A compatibilidade e os limites são próprios de Pokémon Laços. Golpes anteriormente aprendidos são preservados.</p></div></section>';
}
function openPowers79(uid){
 if(!state.team.length)return false;
 if(uid&&allMons().some(p=>p.uid===uid))powerUid79=uid;else if(!powerUid79)powerUid79=current()?.uid||'';
 const prior=tab;powerSlot79=0;tab='powers';if(prior==='team'&&!state.battle&&!busy){safePowers79=true;state.settings.chain=false;if(state.journey)state.journey.paused=true;clearTimeout(timer);timer=null;}closeModal();resumeJourney66();save();render();schedule();return true;
}
function beginSafePowers79(){
 safePowers79=true;state.settings.chain=false;if(state.journey)state.journey.paused=true;
 if(!state.battle&&!busy){clearTimeout(timer);timer=null;}save();render();schedule();
}
function releaseSafePowers79(){safePowers79=false;resumeJourney66();save();render();schedule();}
const resumeBaseMoves79=resumeJourney66;
resumeJourney66=function(){if(tab==='powers'&&safePowers79)return;return resumeBaseMoves79();};
const scheduleBaseMoves79=schedule;
schedule=function(){if(tab==='powers'&&safePowers79&&!state.battle&&!busy){state.settings.chain=false;if(state.journey)state.journey.paused=true;clearTimeout(timer);timer=null;return;}return scheduleBaseMoves79();};
const renderBaseMoves79=render;
render=function(...args){
 if(tab!=='powers'){safePowers79=false;return renderBaseMoves79(...args);}
 const prior=adventure;adventure=powers79;try{return renderBaseMoves79(...args);}finally{adventure=prior;}
};
const actionBaseMoves79=action;
action=function(el){
 const a=el.dataset.act,k=el.dataset.id;
 if(a==='openPowers79')return openPowers79(el.dataset.uid);
 if(a==='safePowers79')return beginSafePowers79();
 if(a==='releasePowers79')return releaseSafePowers79();
 if(a==='tmAll158'){tmAll158=!tmAll158;render();return;}
 if(a==='powerSelect79'){if(allMons().some(p=>p.uid===el.dataset.uid))powerUid79=el.dataset.uid;powerSlot79=0;render();return;}
 if(a==='powerSlot79'){powerSlot79=Math.max(0,Math.min(3,Math.floor(Number(el.dataset.n)||0)));render();return;}
 if(a==='powerMode79'){if(['learned','tm','future'].includes(k))powerMode79=k;render();return;}
 if(a==='powerPc79'){pcPowerPage79=Math.max(0,Math.min(Math.max(0,Math.ceil(state.box.length/12)-1),pcPowerPage79+Number(el.dataset.n||0)));render();return;}
 if(a==='powerLearn79'){if(!learnTM79(selectedPowerMon79()?.uid,k))notify('Não foi possível aprender esse poder. Confira a compatibilidade e a janela segura.');return;}
 if(a==='powerEquip79'){if(!equipMove79(selectedPowerMon79()?.uid,k,powerSlot79))notify('Não foi possível equipar. Mantenha quatro golpes únicos, com ao menos um ofensivo.');return;}
 const result=actionBaseMoves79(el);
 if(a==='details'){
  const p=allMons().find(x=>x.uid===el.dataset.uid),modal=$('modal');
  if(p&&modal?.innerHTML&&!modal.innerHTML.includes('data-act="openPowers79"')){
   const cards='<section class="power-detail79"><div class="cardhead"><h2>Poderes equipados</h2><button data-act="openPowers79" data-uid="'+esc(p.uid)+'">Editar poderes / TMs</button></div>'+moveCards79(p)+'</section>';
   // Insert after existing stat sheet / before close controls; preserve every original action.
   const old=modal.innerHTML.match(/(<p class="muted small">Golpes automáticos[^<]*<\/p>)<div class="grid">(?:<div class="itemcard">[\s\S]*?<\/div>)+<\/div>/);
   if(old)modal.innerHTML=modal.innerHTML.replace(old[0],old[1]+cards);
   else modal.innerHTML=modal.innerHTML.replace(/(<button[^>]*data-act="cancel"[^>]*>)/,cards+'$1');
   if(!modal.innerHTML.includes('data-act="openPowers79"'))modal.innerHTML=modal.innerHTML.replace(/(<\/div>\s*)$/,cards+'$1');
  }
 }
 return result;
};
document.addEventListener('input',e=>{if(tab==='powers'&&e.target?.id==='powerSearch158'){const v=e.target.value,pos=e.target.selectionStart;powerSearch158=v;pcPowerPage79=0;render();const el=$('powerSearch158');el?.focus?.();try{el?.setSelectionRange?.(pos,pos)}catch(_){}}});
document.addEventListener('click',e=>{
 const el=e.target?.closest?.('[data-tab="powers"]');if(!el||el.disabled)return;
 e.preventDefault();e.stopImmediatePropagation();openPowers79();
},true);
function initPowersNav79(){
 if(document.querySelector('[data-tab="powers"]'))return;
 const dex=document.querySelector('[data-tab="dex"]');
 dex?.insertAdjacentHTML?.('afterend','<button class="navbtn" data-tab="powers"><span class="nav-icon55 nav-icon65" aria-hidden="true">'+iconMove79('tm158','icon65')+'</span><span class="nav-text55">Poderes / TMs</span></button>');
}
ensureMoveState79(state);rewardMoves79(state,false);initPowersNav79();if(state.team.length){save();render();}
