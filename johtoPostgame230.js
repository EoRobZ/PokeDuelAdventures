'use strict';
// Sandbox regional postgame: no use of the Kanto circuit counter or first-run prize.
(function(){
 if(window.PokemonLacosJohtoSandbox221!==true)return;
 const champion=s=>sandboxRegion221(s)&&s.campaign.badges===8&&s.campaign.league===5;
 const cycles=s=>Number.isSafeInteger(s.sandbox221.postRuns230)&&s.sandbox221.postRuns230>=0?s.sandbox221.postRuns230:0;
 const old=startCampaignChallenge13;
 startCampaignChallenge13=function(...args){
  if(!champion(state))return old(...args);
  const j=ensureJourney13(),d=stageDescriptor13();
  if(d.type!=='postgame'||j.progress<j.total||state.battle||busy||centerVisit)return false;
  state.sandbox221.postRuns230=cycles(state)+1;
  state.journey=freshJourney13(state);state.journey.paused=false;state.settings.chain=true;
  state.route=d.routes[0];state.journey.lastEvent='Travessia de Johto concluída · Monte Prateado continua disponível.';
  addLog('Johto · travessia '+cycles(state)+' concluída.');save();render();schedule();return true;
 };
 const oldAction=action;
 action=function(el){if(el?.dataset?.act==='postRun30'&&champion(state)){if(state.battle||busy||centerVisit)return false;state.journey.paused=false;state.settings.chain=true;save();render();schedule();return true;}return oldAction(el);};
 const oldAdventure=adventure;adventure=function(...args){const h=oldAdventure(...args);if(!champion(state))return h;
  return h+'<section class="card"><div class="cardhead"><h2>Monte Prateado · Johto</h2><span class="pill">'+cycles(state)+' travessias concluídas</span></div><p>A jornada prossegue após a Liga com encontros locais. O progresso de Kanto permanece separado.</p></section>';
 };
 window.PokemonLacosPostgame230=Object.freeze({cycles:()=>champion(state)?cycles(state):null});
})();
