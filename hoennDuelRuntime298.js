'use strict';
// Private integration-only bridge. Must be last in explicit private HTML.
(function(){
 if(window.PokemonLacosDuel298!==true||window.PokemonLacosTateRoute299!==true)return;
 let running=false,duelTimer=null,picked=[],lastResult=null;
 const active=()=>!!hoennDuelChapter298(state)?.duel298;
 const ready=()=>!SAVE99.blocked&&window.PokemonLacosDuelReady298===true;
 const same=duelEq298;
 function boundary(){
  return ready()&&!busy&&!centerVisit&&!modalOpen128()&&!state.battle&&!state.field192?.job&&!state.hoenn260?.revisit286&&!state.captureRules16?.awaitingStock&&!state.training&&!state.investigation91&&!state.raid124?.current&&!state.tower100?.queued&&state.rematch103?.queued==null&&!state.finalQueue108&&!state.lab117?.job&&!state.fossil129?.job&&!state.campus166?.job&&!state.progress37?.trade?.length&&!state.patrol129?.jobs?.length&&!state.nursery?.pairs?.some(p=>p.job||p.parents?.length)&&!state.nursery?.incubators?.some(Boolean);
 }
 function stop(){running=false;clearTimeout(duelTimer);duelTimer=null;}
 function commitDraft(next){
  if(!next||!ready()||!boundary())return false;
  const prior=state,oldLog=log.slice(),old=readRaw99(KEY);
  if(!old||!valid(prior)||!parseSave99(old)||!beforeReplace99())return false;
  try{
   state=next;log=next.history.slice();if(!valid(state))throw Error('draft invalid');
   save();
   const raw=readRaw99(KEY),stored=parseSave99(raw);
   if(!stored||!same(stored,state)||!valid(state))throw Error('persisted checkpoint mismatch');
   render();return true;
  }catch(e){
   state=prior;log=oldLog;
   if(readRaw99(KEY)!==old&&!preserve99(KEY,old)){SAVE99.blocked=true;SAVE99.detail='Rollback de duplas indisponível; preserve o save.';}
   stop();console.warn('DEV298 rollback:',String(e));return false;
  }
 }
 function queue(){
  clearTimeout(duelTimer);duelTimer=null;
  if(running&&active()&&!document.hidden&&ready()&&tab==='adventure')duelTimer=setTimeout(()=>{duelTimer=null;step();},Math.max(150,Math.round(1200/(state.speed||1))));
 }
 function step(){
  if(!active()||!ready()||!boundary())return false;
  const d=hoennDuelChapter298(state).duel298;
  if(d.status==='active'){
   const next=hoennDuelRound298(state);
   if(!next||!commitDraft(next)){stop();return false;}
   if(hoennDuelChapter298(state).duel298.status==='active'){queue();return true;}
  }
  const final=hoennDuelChapter298(state).duel298,status=final.status,rounds=final.round,ko=final.knockouts.length;
  const settled=hoennDuelSettlement298(state);
  if(!settled||!commitDraft(settled)){stop();return false;}
  stop();lastResult={status,rounds,ko};render();return true;
 }
 function start(){
  if(!boundary()||active()||!hoennTateGate299(state)||state.campaign.badges!==6||picked.length!==2)return false;
  const seed=Math.floor(Math.random()*4294967296)>>>0;
  const draft=hoennDuelBegin298(state,picked,seed);
  if(!draft){const unavailable=state.team.filter(p=>p.hp>0&&!duelMoves298(p,true).some(id=>MOVE_DB_12[id].category!=='status'));notify(unavailable.length?'Duelo indisponível: equipe sem golpe ofensivo compatível em '+unavailable.map(p=>DB[p.n].name).join(', ')+'. Revise os poderes antes de tentar.':'Duelo indisponível: requisitos ou repertório do adversário ainda não validados.');return false;}
  if(!commitDraft(draft))return false;
  lastResult=null;running=true;queue();return true;
 }
 function pair(){const live=state.team.filter(p=>p.hp>0);picked=[...new Set(picked.filter(uid=>live.some(p=>p.uid===uid)))];for(const p of live)if(picked.length<2&&!picked.includes(p.uid))picked.push(p.uid);return picked;}
 function actor(a){const p=a.mon;return '<article class="card" style="min-width:0;text-align:center">'+spr(p,1.1)+'<b>'+esc(DB[p.n].name)+'</b><small> Nv. '+p.lv+' · '+p.hp+'/'+maxhp(p)+' PV</small><div class="bar"><i style="width:'+Math.round(p.hp/maxhp(p)*100)+'%"></i></div></article>';}
 function panel(){
  const d=hoennDuelChapter298(state)?.duel298;
  if(d){
   const logRound=d.events.at(-1),actions=(logRound?.events||[]).filter(e=>e.move).map(e=>'<p>'+esc(DB[d[e.side][e.slot].mon.n].name)+' · '+esc(MOVE_DB_12[e.move].name)+' · '+esc(e.reason)+'</p>').join('');
   return title('Tate e Liza','DEV298 · duelo nativo privado')+'<section class="card"><h2>Duas vozes, uma decisão</h2><p>Rodada '+d.round+' · '+d.knockouts.length+'/4 adversários derrotados · '+(running?'Em andamento':'Pausado')+'</p><div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;background:url(assets/scenery/hoenn/tate-liza.webp) center/cover;padding:8px"><div><b>Seu time</b>'+d.active.map(i=>actor(d.ally[i])).join('')+'</div><div><b>Tate e Liza</b>'+d.enemyActive.map(i=>actor(d.enemy[i])).join('')+'</div></div>'+actions+'<button data-act="hoennDuelPause298">'+(running?'Pausar':'Continuar duelo')+'</button><p>Trocas automáticas. Capturas indisponíveis.</p></section>';
  }
  if(state.campaign.badges===7)return '<section class="card"><h2>Insígnia Mente conquistada</h2><p>Duelo em duplas concluído · '+(hoennDuelChapter298(state).gymClear?.turns||0)+' rodadas · +₽ 7.600. Próxima etapa ainda bloqueada.</p></section>';
  if(!hoennTateGate299(state))return '';
  const uids=pair();
  return '<section class="card"><h2>Prepare a dupla</h2><p>Escolha dois Pokémon vivos. Os demais entram como reservas conforme os desmaios. Somente golpes demonstrados pelo motor de duplas são usados; outros ficam indisponíveis.</p>'+state.team.filter(p=>p.hp>0).map(p=>'<button data-act="hoennDuelPick298" data-uid="'+esc(p.uid)+'" aria-pressed="'+uids.includes(p.uid)+'">'+spr(p,.75)+esc(DB[p.n].name)+' · '+p.hp+'/'+maxhp(p)+' PV · '+duelMoves298(p,true).length+'/'+(p.moves79?.equipped?.length||0)+' golpes compatíveis</button>').join('')+'<button class="primary" data-act="hoennDuelStart298">Iniciar duelo em duplas</button>'+(lastResult?'<p>Última tentativa: '+esc(lastResult.status)+' · '+lastResult.rounds+' rodadas.</p>':'')+'</section>';
 }
 // The actual raw save remains protected until the full runtime can replay.
 window.PokemonLacosDuelReady298=true;
 if((active()||hoennDuelChapter298(state)?.gymClear?.format==='double-2x2')&&!valid(state)){
  const raw=readRaw99(KEY);if(raw)preserve99(SAVE99.damaged,raw);
  SAVE99.blocked=true;SAVE99.detail='Checkpoint de duplas não passou na reprodução; original preservado.';stop();console.warn(SAVE99.detail);
  action=()=>false;navigate77=()=>false;schedule=()=>{clearTimeout(timer);timer=null;};captureEncounter168=()=>false;
  $('main').innerHTML='<section class="card"><h2>Checkpoint protegido</h2><p>O arquivo original foi preservado. A validação da batalha dupla falhou.</p></section>';
  window.PokemonLacosDuelPrivate298={ready:()=>false,active,checkpoint:()=>null};return;
 }
 const oldAction=action;
 action=function(el){
  const a=el?.dataset?.act;
  if(a==='hoennDuelPick298'){
   if(active()||!ready()||!hoennTateGate299(state))return false;const uid=el.dataset.uid;
   if(!state.team.some(p=>p.uid===uid&&p.hp>0))return false;
   pair();if(picked.includes(uid))picked=picked.filter(x=>x!==uid);else{if(picked.length===2)picked.shift();picked.push(uid);}render();return true;
  }
  if(a==='hoennDuelStart298')return start();
  if(a==='hoennDuelPause298'){
   if(!active()||!ready())return false;if(running)stop();else{running=true;queue();}render();return true;
  }
  if(active())return false;
  return oldAction(el);
 };
 const oldNavigate=navigate77;navigate77=function(next,...args){if(active()&&next!=='adventure')return false;return oldNavigate(next,...args);};
 const oldSchedule=schedule;schedule=function(...args){if(active()){clearTimeout(timer);timer=null;return;}return oldSchedule(...args);};
 const oldCapture=captureEncounter168;captureEncounter168=function(...args){return active()?false:oldCapture(...args);};
 const oldEncounter=encounter;encounter=function(...args){return active()?false:oldEncounter(...args);};
 const oldCampaign=campaignAction;campaignAction=function(...args){return active()?false:oldCampaign(...args);};
 const oldStart=startCampaignChallenge13;startCampaignChallenge13=function(...args){return active()?false:oldStart(...args);};
 const oldNode=addBattleNode13;addBattleNode13=function(...args){return active()?false:oldNode(...args);};
 const oldMove=requestMove78;requestMove78=function(...args){return active()?false:oldMove(...args);};
 const oldExecute=executeMove78;executeMove78=function(...args){return active()?false:oldExecute(...args);};
 const oldCenter=visitCenter;visitCenter=function(...args){return active()?false:oldCenter(...args);};
 const oldAdventure=adventure;adventure=function(...args){if(active())return panel();const h=oldAdventure(...args);return hoennTate299(state)&&!(typeof hoennWallace301==="function"&&hoennWallace301(state))&&ready()?h+panel():h;};
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&active()){stop();render();}},true);
 document.addEventListener('change',e=>{if(active()){e.stopImmediatePropagation?.();e.preventDefault?.();}},true);
 document.addEventListener('dragstart',e=>{if(active()){e.stopImmediatePropagation?.();e.preventDefault?.();}},true);
 window.addEventListener?.('pagehide',()=>stop());
 window.PokemonLacosDuelPrivate298={step,pause:stop,active,ready,checkpoint:()=>active()?duelCopy298(hoennDuelChapter298(state).duel298):null};
 if(active())stop();render();
})();
