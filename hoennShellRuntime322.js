'use strict';
(function(){
 if(!hoennShellFlag322())return;
 if(KEY!=='pokemon-lacos-hoenn-shed-shell-322-private-v1'&&!(window.PokemonLacosUnified326===true&&KEY==='pokemon-lacos-hoenn-integrated-326-private-v1')&&!(window.PokemonLacosUnified331===true&&KEY==='pokemon-lacos-hoenn-own-entry-331-private-v1')&&!(window.PokemonLacosUnified334===true&&KEY==='pokemon-lacos-hoenn-johto-rehearsal-334-private-v1')&&!(window.PokemonLacosUnified348===true&&KEY==='pokemon-lacos-previa-johto-robson-352-v1'))throw Error('DEV322 isolated save required');
 if(state?.hoenn260?.shell322&&!valid(state)){SAVE99.blocked=true;SAVE99.detail='Prova de origem da casca inválida. Save original preservado.';clearTimeout(timer);timer=null;return;}
 const quiet=()=>hoennShellGate322(state)&&valid(state)&&!SAVE99.blocked&&!busy&&!state.battle&&!centerVisit&&!state.field192?.job&&!hoennRevisitState286(state)&&!state.idle177?.queued&&state.settings.chain===false&&state.journey.paused===true;
 const oldEvolution=applyEvolution;
 applyEvolution=function(p,to,method='nível'){
  if(!hoennShellGate322(state)||p?.n!==290||to!==291||method!=='nível'||p.lv<20||![...state.team,...state.box].includes(p))return oldEvolution(p,to,method);
  const origin=hoennShellSource322(p,state),has=origin&&hoennShellCapacity322(state)&&!(state.hoenn260.shell322||[]).some(r=>r.parentUid===p.uid);
  if(!has){const result=oldEvolution(p,to,method);if(result)notify('Nincada evoluiu. Uma casca extra exige origem comprovada, 1 Poké Bola comum e espaço no PC.');return result;}
  const at=Date.now(),stock=state.items.ball,boxBefore=state.box.length,level=p.lv,iv={...p.ivs},nature=p.nature27,shiny=p.shiny;
  // Native make only creates a regional companion in memory. No capture action/history/reward is synthesized.
  const shell=make(292,level,shiny),existing=[...state.team,...state.box];
  if(!hoennUid255(shell.uid)||existing.some(x=>x.uid===shell.uid)||(state.hoenn260.shell322||[]).some(r=>r.uid===shell.uid||r.parentUid===shell.uid))throw Error('UID da casca indisponível');
  shell.ivs={...iv};shell.nature27=nature;shell.gender27='none';shell.ability27='wonderGuard';shell.hp=1;shell.xp=0;shell.held27=null;shell.originRegion187='hoenn';shell.origin108={version:1,trainerId:state.profile.id,trainerName:origin.origin.trainerName,method:'shedShell',verified:true,recordedAt:at};shell.expLifetime108=0;shell.expLifetimeFrom108='acquired';
  const seq=(state.hoenn260.shell322||[]).length+1;
  shell.shellOrigin322={version:1,seq,parentUid:p.uid,at,item:'ball'};
  const q={version:1,seq,owner:state.profile.id,from:290,parentTo:291,to:292,method:'shed-shell',item:'ball',parentUid:p.uid,uid:shell.uid,level,at,stockBefore:stock,stockAfter:stock-1,boxBefore,source:origin,ivs:iv,nature,shiny};
  const done=oldEvolution(p,to,method);
  if(!done||p.n!==291)return done;
  // All state changes belong to the same native level gain/claim transaction.
  state.items.ball--; (state.hoenn260.shell322??=[]).push(q);state.box.push(shell);caught(292);
  addLog('A casca de Nincada deu origem a Shedinja. Uma Poké Bola comum foi utilizada.');notify('Shedinja nasceu da casca de Nincada!');
  return done;
 };
 function equip(uid){
  const mon=allMons().find(m=>m.uid===uid&&m.n===292);
  if(!quiet()||modalOpen128()||!mon||!eligible39(mon)||mon.hp<=0||!state.hoenn260.shell322?.some(r=>r.uid===uid))return false;
  const before=copy(state),raw=readRaw99(KEY),logs=log.slice(),ids=[uid,...state.team.filter(p=>p.uid!==uid).map(p=>p.uid)].slice(0,6);
  if(!raw||!parseSave99(raw)||!beforeReplace99()){notify('Não foi possível preservar o backup. Exporte seu progresso antes de alterar a equipe.');return false;}
  if(!applyPreset39(ids))return false;
  save();const saved=parseSave99(readRaw99(KEY));
  if(!saved||!valid(state)||saved.active!==uid||!hoennShellEq322(saved.team.map(m=>m.uid),ids)||!['hoenn260','campaign','journey','routeWins','items','money','regionRecords196'].every(k=>hoennShellEq322(saved[k],before[k]))){
   state=before;ledgerObject103=before;log=logs;if(readRaw99(KEY)!==raw)preserve99(KEY,raw);render();return false;
  }
  render();notify('Shedinja está liderando sua equipe.');return true;
 }
 const oldAction=action;action=function(el){
  const d=el?.dataset||{},p=state.box.find(m=>m.uid===d.uid);
  if(d.act==='hoennShellEquip322')return equip(d.uid);
  if(d.act==='hoennShellTrain322')return !!(quiet()&&p?.n===290&&safeTraining81(p)&&startLevel162(p.uid));
  if(d.act==='hoennShellClaim322')return !!(quiet()&&p?.n===290&&state.training?.uid===p.uid&&levelSession162(state.training)&&claimLevel162());
  return oldAction(el);
 };
 const oldProgression=progression;progression=function(...args){
  const h=oldProgression(...args);if(!hoennShellGate322(state))return h;
  const a=state.box.filter(p=>p.n===290),shells=allMons().filter(p=>p.n===292);if(!a.length&&!shells.length)return h;
  return h+'<section class="card"><h2>Casca de Nincada</h2><p>Quando Nincada evolui naturalmente a partir do nível 20, uma casca pode dar origem a Shedinja se houver uma Poké Bola comum e espaço no PC. Ninjask não é perdido. Sem recursos, a evolução normal ocorre sem casca.</p>'+a.map(p=>{
   const t=state.training,job=t?.uid===p.uid&&levelSession162(t),ok=quiet()&&(job?!remainingTraining81(t):safeTraining81(p)&&p.lv<levelCap()&&state.money>=levelCost162(p.lv));
   return '<article><b>'+esc(DB[p.n].name)+' · Nv. '+p.lv+'</b><small> · Poké Bolas '+state.items.ball+' · '+(job?'Treino de nível em curso':('₽ '+fmt(levelCost162(p.lv))+' · '+durationTraining81(levelDuration162(p.lv)/1000)))+'</small> <button data-act="'+(job?'hoennShellClaim322':'hoennShellTrain322')+'" data-uid="'+esc(p.uid)+'" '+(ok?'':'disabled')+'>'+(job?'Receber experiência':'Treinar nível')+'</button></article>';
  }).join('')+shells.map(p=>'<article><b>'+esc(DB[p.n].name)+(p.shiny?' ✧':'')+' · Nv. '+p.lv+'</b><small> · Casca de Nincada · 1 PV · Proteção Maravilhosa</small> <button data-act="hoennShellEquip322" data-uid="'+esc(p.uid)+'" '+(!quiet()||!eligible39(p)||!p.hp?'disabled':'')+'>Liderar equipe'+(state.team.length===6&&!state.team.some(m=>m.uid===p.uid)?' (troca o último)':'')+'</button></article>').join('')+'</section>';
 };
 render();
})();
