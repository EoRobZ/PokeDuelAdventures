'use strict';
// Campeonato concluído não significa que um jogo automático deve parar.
// Endless ordinary postgame route; optional excursions continue to use their own queue/snapshot.
function champion108(s=state){return regionId188(s)==='kanto'&&s?.campaign?.badges===8&&s.campaign?.league===5;}
function resumeChampion108(s){
 if(!champion108(s)||s.battle||s.recovery90||s.captureRules16?.awaitingStock||s.journey?.stageKey!=='postgame:0')return s;
 s.journey.paused=false;s.settings.chain=true;return s;
}
const championNormalizeBase108=normalize;
normalize=function(s){const out=resumeChampion108(championNormalizeBase108(s));out.finalQueue108=champion108(out)&&!out.story97?.finalWon&&!out.battle?.storyFinal97&&out.finalQueue108===true;return out;};
resumeChampion108(state);
// Previously this function blocked the resume logic and liveness monitor.
postgameStop66=function(){
 // Preserve the closed private Hoenn League terminal during cold bootstrap.
 // Kanto and Johto still use their existing repeatable postgame traversals.
 const s=state,j=s?.journey,c=s?.hoenn260?.chapter303;
 return !!(window.PokemonLacosLeague303===true&&s?.activeRegion188==='hoenn'&&c?.version===1&&Array.isArray(c.clears)&&c.clears.length===5&&s.campaign?.badges===8&&s.campaign?.league===5&&j?.stageKey==='postgame:0'&&j.stageType==='postgame'&&j.progress===j.total&&j.paused===true&&s.settings?.chain===false&&!s.battle);
};
const championStartBase108=startCampaignChallenge13;
startCampaignChallenge13=function(){
 const j=ensureJourney13(),d=stageDescriptor13();
 if(!champion108()||d.type!=='postgame')return championStartBase108();
 if(j.progress<j.total)return false;
 if(state.battle||busy||centerVisit)return false;
 ensureProfile();
 // Reward only the first completion: a normal repeating route still awards
 // earned battle/capture/XP/coins and regular supplies from each node.
 if(!state.polish30.postPaid&&state.polish30.postRuns===0){
  state.money+=2500;state.items.ultra+=5;
  addLog('Primeira expedição pós-Liga concluída: ₽ 2.500 · 5 Ultra Balls.');
 }
 state.polish30.postRuns=Math.max(0,Number(state.polish30.postRuns)||0)+1;
 state.polish30.postPaid=true;
 state.journey=freshJourney13(state);
 state.journey.paused=false;state.settings.chain=true;state.route=state.journey.nodes[0]?.routeId||d.routes[0]||'hidden';
 state.journey.lastEvent='Expedição '+state.polish30.postRuns+' concluída. Nova travessia automática iniciada.';
 addLog(state.journey.lastEvent);save();render();schedule();return true;
};
const championAdventureBase108=adventure;
adventure=function(...args){
 let h=championAdventureBase108(...args);
 if(!champion108())return h;
 h=h.replace(/<button[^>]*data-act="postRun30"[^>]*>[\s\S]*?<\/button>/g,'<span class="pill">Exploração automática contínua</span>');
 h=h.replace('Campanha concluída','Campeão do Vale · exploração contínua');
 h=h.replace('O percurso especial pode ser repetido livremente.','O percurso especial reinicia automaticamente.');
 return h;
};
// Finale remains independently selectable even when ordinary exploration never stops.
function finaleQueueEligible108(){
 const x=initStory97();
 return champion108()&&!x.finalWon&&!x.absent&&!state.battle?.storyFinal97&&!investigation91()&&!expSelected106()&&!towerRun100()&&!towerState100().queued&&!rematchRun103()&&rematchState103().queued===null;
}
const finalePanelBase108=finalePanel97;
finalePanel97=function(){
 const h=finalePanelBase108();if(!finaleQueueEligible108())return h;
 if(state.finalQueue108)return h.replace(/<button[^>]*data-act="story97Final"[^>]*>[\s\S]*?<\/button>/,'<button class="mini" data-act="cancelFinal108">Cancelar pedido</button>').replace('Prepare a equipe para enfrentar a origem do sinal.','Confronto agendado após o encontro atual e eventual recuperação.');
 if(!finalReady97())return h.replace(/<button[^>]*data-act="story97Final"[^>]*>[\s\S]*?<\/button>/,'<button class="primary" data-act="story97Final">Iniciar após o encontro</button>');
 return h;
};
const finaleScheduleBase108=schedule;
schedule=function(){
 if(state.finalQueue108&&finaleQueueEligible108()&&finalReady97()&&canRunJourney66()&&tab!=='team'&&!(tab==='powers'&&safePowers79)&&!teamReturn46){
  state.finalQueue108=false;return startFinal97();
 }
 return finaleScheduleBase108();
};
const championAction108=action;
action=function(el){
 if(el?.dataset?.act==='cancelFinal108'){state.finalQueue108=false;save();render();schedule();return;}
 if(el?.dataset?.act==='story97Final'&&finaleQueueEligible108()&&!finalReady97()){state.finalQueue108=true;addLog('Confronto final solicitado. Aguarde a conclusão do encontro atual.');save();render();schedule();return;}
 if(el?.dataset?.act==='postRun30'&&champion108()){if(!state.battle&&!busy){state.settings.chain=true;state.journey.paused=false;save();render();schedule();}return;}
 return championAction108(el);
};
window.PokemonLacosChampion108={active:()=>champion108(),resume:()=>resumeChampion108(state)};
