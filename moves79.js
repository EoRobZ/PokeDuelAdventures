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
const TM_IDS79=new Set(TM_MILESTONES79.map(x=>x[3]));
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
 const q=moveProfilesFor79(p);return moveIds79([...q.base,...q.entries.filter(e=>p.lv>=e.level).map(e=>e.id),...q.evolution]);
}
function isDamageMove79(id){const m=MOVE_DB_12[id];return m&&m.category!=='status'&&(m.fixedDamage74||movePower74(m)>0);}
function ensureMonMoves79(p){
 if(!p||!DB[p.n])return null;
 const old=p.moves79;if(old?.version===1&&old.species===p.n&&old.level===p.lv&&Array.isArray(old.learned)&&Array.isArray(old.equipped))return old;
 const baseline=moveDefault79(p),learned=moveIds79([...baseline,...learnedNatural79(p),...(Array.isArray(old?.learned)?old.learned:[])]);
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
 if(!p||!canEditMoves79(p)||!compatibleTM79(p,id)||!data.tm[id]||record.learned.includes(id))return false;
 record.learned.push(id);data.tm[id]--;if(!data.tm[id])delete data.tm[id];
 addLog(DB[p.n].name+' aprendeu '+MOVE_DB_12[id].name+' com uma TM.');save();render();return true;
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
function categoryMove79(m){return m.category==='status'?'Status':m.category==='special'?'Especial':'Físico';}
function moveInfo79(m){
 const force=m.category==='status'?'—':m.fixedDamage74?'Fixo':m.variablePower74?'≈'+movePower74(m):movePower74(m);
 const category=m.category==='status'?'medicine':m.category==='special'?'shiny':'attack';
 return '<div class="power-info79"><span title="Potência base">'+iconMove79('attack')+'<b>'+force+'</b><small>Potência</small></span><span title="Precisão natural">'+iconMove79('duel')+'<b>'+Math.round((m.accuracy??1)*100)+'%</b><small>Precisão</small></span><span title="Categoria">'+iconMove79(category)+'<b>'+categoryMove79(m)+'</b><small>Categoria</small></span></div>';
}
function moveCard79(m,extra='',slot=null){
 return '<article class="power-card79" style="--move79:'+colors[m.t]+'"><div class="power-title79"><span class="power-type79">'+'<img class="skill-art83" src="assets/ui/skills83/'+esc(m.id)+'.svg" alt="" loading="lazy" decoding="async">'+iconMove79('type-'+m.t,'skill-type83')+'</span><div><small>'+types[m.t]+'</small><h3>'+esc(m.name)+'</h3></div>'+(slot!=null?'<span class="slot-number79">0'+(slot+1)+'</span>':'')+'</div>'+moveInfo79(m)+(m.desc?'<p>'+esc(m.desc)+(m.effect?' · '+esc(STATUS_NAMES_10[m.effect]||'efeito especial'):'')+'</p>':'')+extra+'</article>';
}
function moveCards79(p){return '<div class="power-grid79 compact-power79">'+getMoves(p).map((m,i)=>moveCard79(m,'',i)).join('')+'</div>';}
function powerEditStatus79(p){
 if(!p)return '';
 if(state.battle||busy)return '<aside class="power-note79">'+iconMove79('lock')+'<div><b>Combate em andamento</b><p>Veja os poderes agora. Para editar, aguarde o fim do encontro atual.</p></div>'+(!safePowers79?'<button data-act="safePowers79">Preparar edição</button>':'<span class="pill">Aguardando…</span>')+'</aside>';
 if(nurseryHas(p.uid)||state.training?.uid===p.uid)return '<aside class="power-note79">'+iconMove79('lock')+'<div><b>Companheiro em atividade</b><p>Retire do treinamento ou creche antes de editar.</p></div></aside>';
 if(safePowers79)return '<aside class="power-note79 safe-power79">'+iconMove79('check')+'<div><b>Janela segura de edição</b><p>Ao sair desta aba, a jornada retoma automaticamente.</p></div><button data-act="releasePowers79">Concluir edição</button></aside>';
 return '<aside class="power-note79">'+iconMove79('hourglass')+'<div><b>Jornada automática</b><p>Escolha uma janela segura para editar sem iniciar outro encontro durante a troca.</p></div><button data-act="safePowers79">Preparar edição</button></aside>';
}
function powers79(){
 const p=selectedPowerMon79();if(!p)return title('Poderes e TMs','Escolha um companheiro primeiro.','COLEÇÃO');
 const data=ensureMoveStateQuick79(state),r=ensureMonMoves79(p),profile=moveProfilesFor79(p),totalTM=Object.values(data.tm).reduce((a,b)=>a+b,0),help=powerEditStatus79(p),edit=canEditMoves79(p);
 const roster=[...state.team,...state.box.slice(pcPowerPage79*12,pcPowerPage79*12+12)];
 const pick=roster.map(q=>'<button class="power-mon79 '+(q.uid===p.uid?'selected':'')+'" data-act="powerSelect79" data-uid="'+esc(q.uid)+'">'+spr(q,.8)+'<span><b>'+esc(DB[q.n].name)+'</b><small>Nv. '+q.lv+' · '+(state.team.includes(q)?'Equipe':'PC')+'</small></span></button>').join('');
 const equipped=r.equipped.map((id,i)=>moveCard79(MOVE_DB_12[id],'<button class="slot-select79 '+(i===powerSlot79?'active':'')+'" data-act="powerSlot79" data-n="'+i+'">'+(i===powerSlot79?'Espaço selecionado':'Selecionar espaço')+'</button>',i)).join('');
 const known=r.learned.filter(id=>!r.equipped.includes(id)).map(id=>moveCard79(MOVE_DB_12[id],'<button data-act="powerEquip79" data-id="'+id+'" '+(!edit?'disabled':'')+'>Equipar no espaço '+(powerSlot79+1)+'</button>')).join('');
 const tms=Object.entries(data.tm).filter(([id,n])=>n>0&&moveKnown79(id)).map(([id,n])=>{const ok=compatibleTM79(p,id),already=r.learned.includes(id);return moveCard79(MOVE_DB_12[id],'<div class="tm-foot79">'+'<img src="assets/ui/skills83/tm.svg" alt="">'+ '<span>TM ×'+n+'</span><button data-act="powerLearn79" data-id="'+id+'" '+(!edit||!ok||already?'disabled':'')+'>'+(!ok?'Incompatível':already?'Já aprendido':'Aprender')+'</button></div>');}).join('');
 const future=profile.entries.filter(x=>p.lv<x.level&&!r.learned.includes(x.id)).slice(0,5).map(e=>'<div class="power-future79">'+iconMove79('type-'+MOVE_DB_12[e.id].t)+'<b>'+esc(MOVE_DB_12[e.id].name)+'</b><span>Nv. '+e.level+'</span>'+iconMove79('lock')+'</div>').join('');
 const rewards=TM_MILESTONES79.map(([id,k,n,mid,label])=>'<div class="tm-milestone79 '+(data.marks.includes(id)?'claimed':'')+'">'+iconMove79(data.marks.includes(id)?'check':'lock')+'<div><b>'+esc(label)+'</b><small>TM · '+esc(MOVE_DB_12[mid]?.name||mid)+'</small></div><span>'+Math.min(n,Number(k==='Vitórias'?state.stats.wins:k==='Insígnias'?state.campaign.badges:state.campaign.league)||0)+'/'+n+'</span></div>').join('');
 return title('Poderes e TMs','Personalize os quatro golpes usados nas batalhas automáticas.','COLEÇÃO')+'<section class="power-hero79"><div>'+iconMove79('attack')+'<div><span class="eyebrow">OFICINA TÁTICA · VALE DOS ECOS</span><h2>O poder de cada laço</h2><p>Aprenda por nível, evolução e máquinas técnicas conquistadas na jornada. Sem PP e sem comandos por turno.</p></div></div><aside><b>'+totalTM+'</b><small>TMs na mochila</small><b>'+r.learned.length+'</b><small>Poderes conhecidos</small></aside></section>'+help+'<section class="power-layout79"><aside class="power-roster79"><div class="cardhead"><h2>Companheiros</h2></div><div>'+pick+'</div>'+(state.box.length>12?'<footer><button data-act="powerPc79" data-n="-1" '+(pcPowerPage79===0?'disabled':'')+'>‹</button><small>PC '+(pcPowerPage79+1)+' / '+Math.ceil(state.box.length/12)+'</small><button data-act="powerPc79" data-n="1" '+((pcPowerPage79+1)*12>=state.box.length?'disabled':'')+'>›</button></footer>':'')+'</aside><div class="power-main79"><header class="power-selected79">'+spr(p,1.5)+'<div><span class="eyebrow">CONJUNTO ATUAL</span><h2>'+esc(DB[p.n].name)+'</h2>'+type(p)+'<p>Nv. '+p.lv+' · quatro golpes ativos</p></div></header><div class="power-grid79">'+equipped+'</div><div class="power-tabs79"><button data-act="powerMode79" data-id="learned" class="'+(powerMode79==='learned'?'selected':'')+'">Aprendidos · '+r.learned.length+'</button><button data-act="powerMode79" data-id="tm" class="'+(powerMode79==='tm'?'selected':'')+'">Máquinas técnicas · '+totalTM+'</button><button data-act="powerMode79" data-id="future" class="'+(powerMode79==='future'?'selected':'')+'">Progressão</button></div>'+(powerMode79==='tm'?'<h2>Máquinas técnicas</h2><p class="muted">Cada TM é consumida apenas ao ensinar um novo golpe a um Pokémon compatível.</p><div class="power-grid79">'+(tms||'<p class="power-empty79">Nenhuma máquina disponível. Conquiste mais marcos da jornada.</p>')+'</div>':powerMode79==='future'?'<h2>Próximos poderes</h2><div class="power-future-list79">'+(future||'<p>Todos os poderes de nível disponíveis desta linha já foram desbloqueados.</p>')+'</div><h2>Recompensas de jornada</h2><div class="tm-rewards79">'+rewards+'</div>':'<h2>Biblioteca de poderes</h2><p class="muted">Selecione um dos quatro espaços acima e equipe um dos poderes já aprendidos.</p><div class="power-grid79">'+(known||'<p class="power-empty79">Todos os poderes aprendidos estão equipados.</p>')+'</div>')+'<p class="power-disclaimer79">Potência, categoria, precisão e tipos são dados de referência reais. A compatibilidade, os níveis de aprendizado e os marcos de TMs são uma seleção própria de Pokémon Laços.</p></div></section>';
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
document.addEventListener('click',e=>{
 const el=e.target?.closest?.('[data-tab="powers"]');if(!el||el.disabled)return;
 e.preventDefault();e.stopImmediatePropagation();openPowers79();
},true);
function initPowersNav79(){
 if(document.querySelector('[data-tab="powers"]'))return;
 const dex=document.querySelector('[data-tab="dex"]');
 dex?.insertAdjacentHTML?.('afterend','<button class="navbtn" data-tab="powers"><span class="nav-icon55 nav-icon65" aria-hidden="true">'+iconMove79('attack','icon65')+'</span><span class="nav-text55">Poderes / TMs</span></button>');
}
ensureMoveState79(state);rewardMoves79(state,false);initPowersNav79();if(state.team.length){save();render();}
