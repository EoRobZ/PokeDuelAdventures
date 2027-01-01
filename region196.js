'use strict';
// DEV-only safe archive groundwork. No regional switch is enabled here.
// Global Pokémon exist once in team/box; regional records contain UID refs only.
(function(){
 const blankPrior=blank;
 blank=function(){const s=blankPrior();if(window.PokemonLacosDev184Enabled===true)s[KEY196]={version:1,records:{}};return s;};
 function boundary196(){return !busy&&!state.battle&&!centerVisit&&battleActionTimer12==null&&captureTimer15==null&&!captureFx15&&!SAVE99.blocked&&!state.recovery90&&!state.captureRules16?.awaitingStock&&!state.story97?.absent&&!state.story97?.returnPending&&!state.story97?.separationScene128?.status?.includes('pending')&&!storyActivity128()&&!modalOpen128()&&!window.fieldActive192?.()&&!window.PokemonLacosIdle177?.pending?.();}
 function record196(){
  if(window.PokemonLacosDev184Enabled!==true||!valid(state)||!kantoStoryGate181(state)||regionId188(state)!=='kanto'||!boundary196())return null;
  const cat=kantoCat196(),r={version:1,region:'kanto',owner:owner196(state),savedAt:Date.now(),campaign:copy(state.campaign),route:state.route,routeWins:Object.fromEntries(cat.routes.map(x=>[x.id,state.routeWins?.[x.id]||0])),journey:copy(state.journey),party:state.team.map(p=>p.uid),leader:state.active,story:{returned:true,finalWon:true,epilogueRead:true,escrow:false,initialUid:state.story97.starterUid}};
  return validateRecord196(r,state)?r:null;
 }
 function archive196(){
  const r=record196();if(!r){notify('Conclua o epílogo e aguarde um checkpoint seguro.');return false;}
  // Preserve the actual current progress. Repeating the operation with an
  // identical journey is idempotent and never creates a second party.
  const prior=state[KEY196]?.records?.kanto;if(prior&&JSON.stringify({...prior,savedAt:0})===JSON.stringify({...r,savedAt:0})){notify('Checkpoint regional já registrado.');return false;}
  const before=copy(state),rawBefore=readRaw99(KEY);
  state[KEY196]={version:1,records:{kanto:r}};
  save();const raw=parseSave99(readRaw99(KEY));
  if(!raw||SAVE99.detail||JSON.stringify(raw[KEY196]?.records?.kanto)!==JSON.stringify(r)){
   state=before;if(rawBefore&&parseSave99(rawBefore)&&readRaw99(KEY)!==rawBefore)preserve99(KEY,rawBefore);
   notify('Não foi possível registrar o checkpoint. Seu progresso foi preservado.');return false;
  }
  notify('Histórico regional registrado. A equipe, coleção e os recursos continuam intactos.');render();return true;
 }
 const actionPrior=action;action=function(el){if(el?.dataset?.act==='regionArchive196')return archive196();return actionPrior(el);}
 const progressPrior=progression;progression=function(...a){const h=progressPrior(...a);if(window.PokemonLacosDev184Enabled!==true||!kantoStoryGate181(state))return h;return '<div class="card"><span class="eyebrow">HISTÓRICO REGIONAL · DEV</span><h2>Kanto · Temporada 01</h2><p>O próximo arco não está liberado. Registre o checkpoint da temporada sem duplicar sua equipe.</p><button data-act="regionArchive196" class="mini">'+(state[KEY196]?.records?.kanto?'Atualizar checkpoint de Kanto':'Registrar checkpoint de Kanto')+'</button></div>'+h};
 window.PokemonLacosRegion196=Object.freeze({inspect:()=>copy(state[KEY196]||{version:1,records:{}}),eligible:()=>!!record196()});
})();
