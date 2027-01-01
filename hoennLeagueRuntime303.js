'use strict';
// DEV303 native League bridge. Load LAST after core+campaign+AI+Hoenn wrappers.
// No independent combat simulation, no fake KO, no arbitrary reward.
(function(){
 if(window.PokemonLacosLeague303!==true||typeof hoennLeague303!=='function')return;
 // Cold envelope can be checked before mastery/field modules load; do not
 // permit any save until this late entry confirms actual full proof.
 window.PokemonLacosLeagueReady303=true;
 if(state?.hoenn260?.chapter303&&(!valid(state)||SAVE99.blocked)){
  const raw=readRaw99(KEY);if(raw)preserve99(SAVE99.damaged,raw);
  SAVE99.blocked=true;SAVE99.detail='Checkpoint da Liga não passou na verificação; original preservado.';
  if(typeof resetTransient30==='function')resetTransient30();else{clearTimeout(timer);timer=null;busy=false;}
  action=()=>false;navigate77=()=>false;schedule=()=>{clearTimeout(timer);timer=null;};captureEncounter168=()=>false;
  $('main').innerHTML='<section class="card"><h2>Checkpoint protegido</h2><p>O arquivo original da Liga foi preservado. A verificação não foi aprovada.</p></section>';
  return;
 }
 const active=(b=state.battle)=>hoennLeague303(state)&&b?.kind==='league'&&b.region188==='hoenn';
 const oldRoster=aiRoster75;
 aiRoster75=function(b){
  if(!active(b))return oldRoster(b);
  const g=hoennExpectedLeague303(b.stage),pending=b===hoennLeagueTransaction303;
  if(!g||!hoennLeagueLedgerLive303(b,g,pending)||!hoennLeagueRosterIdentity303(state,b))throw Error('Hoenn League roster proof invalid');
  const r=oldRoster(b);
  if(!b.hoennLeague303&&!hoennLeagueLedgerInit303(b,g,r))throw Error('Hoenn League roster identity initialization failed');
  if(!hoennLeagueRosterIdentity303(state,b))throw Error('Hoenn League opponent identity collides with owned Pokémon');
  return r;
 };
 function rollback(raw,checkpoint,reason){
  // Preserve exact last stable checkpoint, not the in-memory actor at hp=0
  // or any reward-bearing partially settled state. Do not fabricate proof.
  if(typeof resetTransient30==='function')resetTransient30();else{clearTimeout(timer);timer=null;busy=false;}
  state=checkpoint;log=checkpoint.history.slice();
  if(raw&&readRaw99(KEY)!==raw&&!preserve99(KEY,raw)){SAVE99.blocked=true;SAVE99.detail='Rollback da Liga indisponível. Preserve seu save.';}
  console.warn('DEV303 League rollback:',String(reason));notify('O turno da Liga não foi confirmado. O último checkpoint foi preservado.');render();return false;
 }
 const oldFinish=finishCampaignBattle;
 finishCampaignBattle=function(win,b,p){
  if(!active(b))return oldFinish(win,b,p);
  const g=hoennExpectedLeague303(b.stage),c=state.hoenn260.chapter303,stage=b.stage;
  if(!g||stage!==state.campaign.league||state.campaign.badges!==8||!Array.isArray(c.clears)||c.clears.length!==stage)throw Error('Hoenn League stage proof boundary invalid');
  const raw=readRaw99(KEY),checkpoint=parseSave99(raw);
  if(!raw||!checkpoint||checkpoint.campaign.league!==stage)throw Error('Hoenn League previous stable checkpoint missing');
  const cash=state.money;
  if(!win){
   c.retryDecision=true;
   try{
    const result=oldFinish(win,b,p),stored=parseSave99(readRaw99(KEY));
    if(!stored||!valid(state)||stored.campaign.league!==stage||stored.money!==cash||stored.hoenn260.chapter303.clears.length!==stage)throw Error('League defeat write invalid');
    return result;
   }catch(e){return rollback(raw,checkpoint,e);}
  }
  if(b.enemy?.hp!==0)return rollback(raw,checkpoint,'unproven enemy knockout');
  let final=false;
  try{
   const r=aiRoster75(b);
   if(!hoennRecordLeagueKO303(b,g))throw Error('Hoenn League actual KO proof invalid');
   hoennLeagueTransaction303=b;
   final=r.reserve.every(q=>q===null);
   let expected=null;
   if(final){
    const q=hoennBuildLeagueProof303(b,g,state.profile.id,Date.now());
    if(!q||!beforeReplace99()||!hoennLeaguePrepareClear303(state,b,q))throw Error('Hoenn League native completion not authorized');
    expected=JSON.stringify(state.hoenn260.chapter303.clears[stage]);
   }
   // Existing native engine owns KO XP, bond, metrics, defeat logic and payout.
   // Core save wrapper advances the real League descriptor before persistence.
   const result=oldFinish(win,b,p),stored=parseSave99(readRaw99(KEY));
   if(!stored||!valid(state)||!stored.hoenn260.chapter303||!Array.isArray(stored.hoenn260.chapter303.clears))throw Error('League stable write invalid');
   if(final){
    if(stored.campaign.badges!==8||stored.campaign.league!==stage+1||stored.money!==cash+g.rewardProposal||stored.hoenn260.chapter303.clears.length!==stage+1||JSON.stringify(stored.hoenn260.chapter303.clears[stage])!==expected||JSON.stringify(state.hoenn260.chapter303.clears[stage])!==expected||state.money!==stored.money)throw Error('League final payout mismatch');
   }else{
    if(stored.campaign.league!==stage||stored.money!==cash||stored.hoenn260.chapter303.clears.length!==stage||!stored.battle||!hoennLeagueLedgerLive303(stored.battle,g)||stored.battle.hoennLeague303.knockouts.length!==b.hoennLeague303.knockouts.length)throw Error('League intermediate KO checkpoint mismatch');
   }
   return result;
  }catch(e){return rollback(raw,checkpoint,e);}
  finally{hoennLeagueTransaction303=null;}
 };
})();
