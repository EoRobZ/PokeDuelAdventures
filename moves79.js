/* Pokémon Laços 0.79 — Coleção de poderes e máquinas técnicas.
   Factual move data inherited from MOVE_DB_12 + moveFacts74.
   Compatibility/learning milestones are original Laços gameplay, not official cartridge learnsets. */
'use strict';
const movesBase79=getMoves;
const powersTypes79=Object.keys(types);
const powerCatalog79=Object.keys(MOVE_DB_12);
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
function entryMoves158(p){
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
 const q=moveProfilesFor79(p);const b=bondMove158(p);return moveIds79([...entryMoves158(p),...q.base,...q.entries.filter(e=>p.lv>=e.level).map(e=>e.id),...q.evolution,...(b?[b.id]:[])]).filter(id=>naturalAllowed158(p,id));
}
function isDamageMove79(id){const m=MOVE_DB_12[id];return m&&m.category!=='status'&&(m.fixedDamage74||movePower74(m)>0);}
function ensureMonMoves79(p){
 if(!p||!DB[p.n])return null;
 const old=p.moves79;if(old?.version===1&&old.species===p.n&&old.level===p.lv&&Array.isArray(old.learned)&&Array.isArray(old.equipped)){const b=bondMove158(p);if(b&&naturalAllowed158(p,b.id)&&!old.learned.includes(b.id))old.learned.push(b.id);return old;}
 const baseline=entryMoves158(p),learned=moveIds79([...baseline,...learnedNatural79(p),...(Array.isArray(old?.learned)?old.learned:[]),...(Array.isArray(old?.equipped)?old.equipped:[])]);
 const equipped=moveIds79(old?.equipped).filter(id=>learned.includes(id)).slice(0,4);
 for(const id of baseline)if(equipped.length<4&&!equipped.includes(id))equipped.push(id);
 for(const id of learned)if(equipped.length<4&&!equipped.includes(id))equipped.push(id);
 if(!equipped.some(isDamageMove79)){const d=learned.find(isDamageMove79);if(d){if(equipped.length<4)equipped.push(d);else equipped[equipped.length-1]=d;}}
 p.moves79={version:1,species:p.n,level:p.lv,learned,equipped};return p.moves79;
}
function ensureMoveState79(s){
 const raw=s.moves79||{},marks=Array.isArray(raw.marks)?raw.marks:[],tm={};
 for(const id of TM_IDS79){const n=Number(raw.tm?.[id]);if(Number.isFinite(n)&&n>0)tm[id]=Math.max(0,Math.min(999,Math.floor(n)));}
 s.moves79={version:1,tm,marks:[...new Set(marks.filter(k=>TM_MILESTONES79.some(m=>m[0]===k)))]};
 for(const p of [...(s.team||[]),...(s.box||[])]){if(p.moves79){p.moves79={...p.moves79,version:0};}ensureMonMoves79(p);}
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
 if(!moveKnown79(id)||!TM_IDS79.has(id)||!p||!DB[p.n])return false;
 const profile=moveProfilesFor79(p),m=MOVE_DB_12[id];return profile.family.includes(id)||profile.codes.includes(m.t)||(m.t==='N'&&m.category!=='status'&&id==='swift');
}
let powerUid79='',powerSlot79=0,powerMode79='learned',safePowers79=false,pcPowerPage79=0;
function selectedPowerMon79(){return allMons().find(p=>p.uid===powerUid79)||current()||state.team[0]||state.box[0];}
function canEditMoves79(p){return !!p&&ownsMon79(p)&&!state.battle&&!busy&&(tab==='team'||(tab==='powers'&&safePowers79))&&!nurseryHas(p.uid)&&state.training?.uid!==p.uid&&!state.progress37?.trade?.includes(p.uid);}
function learnTM79(uid,id){
 const p=allMons().find(q=>q.uid===uid),data=ensureMoveStateQuick79(state),record=p&&ensureMonMoves79(p);
 if(!p||!canEditMoves79(p)||!compatibleTM79(p,id)||!data.tm[id]||record.learned.includes(id)||tmGate158(id,p).reasons.length||SAVE99.blocked)return false;
 const prev=copy(record),stock=copy(data),raw=readRaw99(KEY);
 record.learned.push(id);data.tm[id]--;if(!data.tm[id])delete data.tm[id];
 try{save();const after=parseSave99(readRaw99(KEY)),mon=[...(after?.team||[]),...(after?.box||[])].find(q=>q.uid===uid);if(!mon?.moves79?.learned.includes(id)||(after.moves79?.tm?.[id]||0)!==(stock.tm[id]-1))throw Error('Falha no save');}catch(_){p.moves79=prev;state.moves79=stock;if(raw&&parseSave99(raw)&&readRaw99(KEY)!==raw)preserve99(KEY,raw);notify('Não foi possível salvar. A TM foi preservada.');return false;}
 addLog(DB[p.n].name+' aprendeu '+MOVE_DB_12[id].name+' com uma TM.');render();return true;
}
function equipMove79(uid,id,slot){
 const p=allMons().find(q=>q.uid===uid),r=p&&ensureMonMoves79(p);
 if(!p||!canEditMoves79(p)||!Number.isInteger(slot)||slot<0||slot>=4||!r.learned.includes(id)||!moveKnown79(id))return false;
 if(r.equipped[slot]===id)return true;
 if(r.equipped.includes(id))return false;
 const next=r.equipped.slice();next[slot]=id;
 if(next.length!==4||new Set(next).size!==4||!next.some(isDamageMove79))return false;
 r.equipped=next;addLog(DB[p.n].name+' equipou '+MOVE_DB_12[id].name+' no espaço '+(slot+1)+'.');save();render();return true;
}
function iconMove79(file,cls=''){return '<img class="'+cls+'" src="assets/ui/icons65/'+file+'.webp" alt="" loading="lazy" decoding="async">';}
function skillIcon159(id,cls=''){return '<img class="'+cls+'" src="assets/ui/skills159/'+esc(id)+'.webp" alt="" loading="lazy" decoding="async">';}
function categoryMove79(m){return m.category==='status'?'Status':m.category==='special'?'Especial':'Físico';}
function moveInfo79(m){
 const force=m.category==='status'?'—':m.fixedDamage74?'Fixo':m.variablePower74?'≈'+movePower74(m):movePower74(m);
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
 const equipped=r.equipped.map((id,i)=>moveCard79(MOVE_DB_12[id],'<button class="slot-select79 '+(i===powerSlot79?'active':'')+'" data-act="powerSlot79" data-n="'+i+'">'+(i===powerSlot79?'Espaço selecionado':'Selecionar espaço')+'</button>',i)).join('');
 const learned=r.learned.filter(id=>!r.equipped.includes(id)),recommend=powerRecommended158(p,learned),ordered=[...recommend,...learned.filter(id=>!recommend.includes(id))],known=ordered.map(id=>moveCard79(MOVE_DB_12[id],(recommend.includes(id)?'<div class="power-rec158">★ '+esc(powerReason158(p,id))+'</div>':'')+'<button data-act="powerEquip79" data-id="'+id+'" '+(!edit?'disabled':'')+'>Equipar no espaço '+(powerSlot79+1)+'</button>')).join('');
 const tmIds=[...TM_IDS79].filter(id=>tmAll158||compatibleTM79(p,id)).sort((a,b)=>{
  const priority=id=>compatibleTM79(p,id)&&!r.learned.includes(id)&&data.tm[id]&&!tmGate158(id,p).reasons.length?0:data.tm[id]&&!r.learned.includes(id)?1:r.learned.includes(id)?3:2;
  return priority(a)-priority(b)||powerScore158(p,b)-powerScore158(p,a)||a.localeCompare(b);
 });
 const tmRec=powerRecommended158(p,tmIds.filter(id=>compatibleTM79(p,id)&&!r.learned.includes(id)));
 const tms=tmIds.map(id=>{const n=data.tm[id]||0,ok=compatibleTM79(p,id),already=r.learned.includes(id),gate=tmGate158(id,p),source=tmSource158(id),learnable=ok&&!already&&!gate.reasons.length&&n>0;
 return moveCard79(MOVE_DB_12[id],'<div class="tm158-meta">'+(ok&&!already&&tmRec.includes(id)?'<b class="power-rec158">★ '+esc(powerReason158(p,id))+'</b>':'')+'<small>Requer Nv. '+gate.level+(gate.badges?' · '+gate.badges+' insígnia(s)':'')+(gate.league?' · Liga':'')+'</small><small>'+esc(source.text)+'</small><div class="tm-foot79"><img src="assets/ui/icons65/tm158.webp" alt=""><span>TM ×'+n+'</span><button data-act="powerLearn79" data-id="'+id+'" '+(!edit||!learnable?'disabled':'')+'>'+(!ok?'Incompatível':already?'Já aprendido':gate.reasons.length?esc(gate.reasons.join(' · ')):!n?'Sem TM':'Aprender')+'</button></div>'+(source.recipe&&!already&&ok&&!n?'<button class="mini" data-act="labTM158" data-id="'+id+'">Ver fabricação</button>':'')+'</div>');}).join('');
 const future=moveIds79([...profile.base,...profile.entries.map(x=>x.id),...profile.evolution]).filter(id=>!r.learned.includes(id)&&bondMove158(p)?.id!==id).map(id=>({id,level:Math.max(powerLevel158(id),profile.entries.find(x=>x.id===id)?.level||1)})).sort((a,b)=>a.level-b.level).map(e=>'<div class="power-future79">'+skillIcon159(e.id,'list-art159')+'<b>'+esc(MOVE_DB_12[e.id].name)+'</b><span>Nv. '+e.level+'</span>'+iconMove79('lock')+'</div>').join('');
 const rewards=TM_MILESTONES79.map(([id,k,n,mid,label])=>'<div class="tm-milestone79 '+(data.marks.includes(id)?'claimed':'')+'">'+skillIcon159(mid,'list-art159')+'<div><b>'+esc(label)+'</b><small>TM · '+esc(MOVE_DB_12[mid]?.name||mid)+'</small></div>'+iconMove79(data.marks.includes(id)?'check':'lock')+'<span>'+Math.min(n,Number(k==='Vitórias'?state.stats.wins:k==='Insígnias'?state.campaign.badges:state.campaign.league)||0)+'/'+n+'</span></div>').join('');
 return title('Poderes e TMs','Personalize os quatro golpes usados nas batalhas automáticas.','COLEÇÃO')+'<section class="power-hero79 power-hero158"><div>'+iconMove79('tm158')+'<div><h2>Oficina de poderes</h2><p>Escolha um Pokémon, veja seus golpes e personalize os quatro espaços.</p></div></div><aside><b>'+totalTM+'</b><small>TMs na mochila</small></aside></section><section class="power-layout79 power-layout158"><aside class="power-roster79"><div class="cardhead"><h2>Companheiros</h2></div><input id="powerSearch158" type="search" placeholder="Buscar Pokémon" value="'+esc(powerSearch158)+'" aria-label="Buscar Pokémon"><div class="power-roster-list158">'+pick+'</div>'+(pages>1?'<footer><button data-act="powerPc79" data-n="-1" '+(pcPowerPage79===0?'disabled':'')+'>‹</button><small>PC '+(pcPowerPage79+1)+' / '+pages+'</small><button data-act="powerPc79" data-n="1" '+(pcPowerPage79+1>=pages?'disabled':'')+'>›</button></footer>':'')+'</aside><div class="power-main79"><header class="power-selected79">'+spr(p,1.4)+'<div><span class="eyebrow">CONJUNTO ATUAL</span><h2>'+esc(monName88(p))+'</h2>'+type(p)+'<p>Nv. '+p.lv+' · '+r.learned.length+' golpes conhecidos</p></div></header><div class="power-grid79">'+equipped+'</div>'+help+powerBond158(p,r)+'<div class="power-tabs79"><button data-act="powerMode79" data-id="learned" class="'+(powerMode79==='learned'?'selected':'')+'">Aprendidos · '+r.learned.length+'</button><button data-act="powerMode79" data-id="tm" class="'+(powerMode79==='tm'?'selected':'')+'">TMs · '+totalTM+'</button><button data-act="powerMode79" data-id="future" class="'+(powerMode79==='future'?'selected':'')+'">Progressão</button></div>'+(powerMode79==='tm'?'<div class="tm158-tools"><h2>Máquinas técnicas</h2><button data-act="tmAll158">'+(tmAll158?'Só compatíveis':'Mostrar todas')+'</button><button data-act="labTM158">Central de TMs · Laboratório</button></div><p class="muted">Uma TM ensina um golpe compatível, respeitando nível e insígnias. O disco não é gasto até o aprendizado ser confirmado.</p><div class="power-grid79">'+(tms||'<p class="power-empty79">Nenhuma TM compatível no catálogo atual.</p>')+'</div>':powerMode79==='future'?'<h2>Próximos poderes</h2><div class="power-future-list79">'+(future||'<p>Todos os poderes de nível disponíveis desta linha já foram desbloqueados.</p>')+'</div><details class="power-reward158"><summary>Recompensas de jornada · '+data.marks.length+'/'+TM_MILESTONES79.length+'</summary><div class="tm-rewards79">'+rewards+'</div></details>':'<h2>Biblioteca de poderes</h2><p class="muted">Recomendados primeiro, conforme tipo, atributos, precisão e potência. Selecione ou arraste para um dos quatro espaços.</p><div class="power-grid79">'+(known||'<p class="power-empty79">Todos os poderes aprendidos estão equipados.</p>')+'</div>')+'<p class="power-disclaimer79">Quatro golpes ativos, sem PP. A compatibilidade e os limites são próprios de Pokémon Laços. Golpes anteriormente aprendidos são preservados.</p></div></section>';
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
