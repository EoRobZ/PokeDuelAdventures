'use strict';
// DEV-only Hoenn formation UI candidate, OFF BY DEFAULT. No release.
(function(){
 const on=(s=state)=>hoennFieldEnabled290(s)&&!!window.PokemonLacosField192;
 const locked=()=>on()&&typeof window.fieldActive192==='function'&&window.fieldActive192(state);
 const fieldActions=new Set(['fieldRoute195','fieldForecast195','fieldRecommended197','fieldStart192','fieldCancel192','fieldClaim192']);
 const conflicts=new Set(['hoennLeague303','hoennStart260','hoennPause260','hoennRecommend265','hoennPractice265','hoennExtend265','hoennBrawly271','hoennWattson276','hoennFlannery283','hoennNorman293','hoennNormanCare293','hoennWinona296','hoennWinonaWeather296','hoennTate299','hoennTateReport299','hoennWallace301','hoennWallaceReport301','resumeBattle','toggleBattlePause','capture','useBall','goCenter','center','heal','centerBack','speed','import']);
 const mutateBlocked=()=>{notify('A equipe está em formação. Resgate ou cancele antes de iniciar outra atividade.');return false;};
 const priorAction=action;action=function(el){
  if(!on())return priorAction(el);
  const a=el?.dataset?.act;
  if(fieldActions.has(a)){
   if(!sandboxHoenn260(state)||!hoennExtended265(state)||hoennTerminal271(state)||state.hoenn260?.revisit286)return false;
   if(!locked()&&(state.battle||busy||centerVisit||SAVE99.blocked||state.settings.chain||!state.journey.paused||modalOpen128()))return false;
   const ok=window.PokemonLacosField192.dispatch288(el);
   if((a==='fieldCancel192'||a==='fieldClaim192')&&ok&&!locked())schedule();
   return ok;
  }
  if(locked()&&(conflicts.has(a)||String(a).startsWith('hoennRevisit')))return mutateBlocked();
  if(a==='center'&&!locked())return priorAction({dataset:{act:'goCenter'}});
  return priorAction(el);
 };
 const priorNavigate=navigate77;navigate77=function(next){if(locked()&&!['adventure','progression','settings'].includes(next))return mutateBlocked();return priorNavigate(next);};
 const priorCampaign=campaignAction;campaignAction=function(a,el){if(locked()&&['campaignGym','campaignLeague'].includes(a))return mutateBlocked();return priorCampaign(a,el);};
 const priorStart=startCampaignChallenge13;startCampaignChallenge13=function(...args){if(locked())return false;return priorStart(...args);};
 const priorResume=resumeAllowed77;resumeAllowed77=function(...args){return locked()?false:priorResume(...args);};
 const priorSchedule=schedule;schedule=function(...args){
  if(locked()){
   if(timer!=null){clearTimeout(timer);timer=null;}
   window.PokemonLacosField192.claimReady288();
   if(locked())return;
  }
  return priorSchedule(...args);
 };
 function panel(){
  if(!on()||!hoennExtended265(state)||hoennTerminal271(state)||state.hoenn260?.revisit286)return '';
  return window.PokemonLacosField192.markup().replace('Patrulhas e instalações continuam independentes.','Durante a formação, o percurso automático de Hoenn fica pausado.');
 }
 function lockButtons(html){
  if(!locked())return html;
  return html.replace(/data-act="(hoennLeague303|hoennStart260|hoennPause260|hoennRecommend265|hoennPractice265|hoennExtend265|hoennBrawly271|hoennWattson276|hoennFlannery283|hoennNorman293|hoennNormanCare293|hoennWinona296|hoennWinonaWeather296|hoennTate299|hoennTateReport299|hoennWallace301|hoennWallaceReport301|hoennRevisitOpen286)"/g,'disabled data-act="$1"');
 }
 const priorAdv=adventure;adventure=function(...args){const html=priorAdv(...args);return on()?lockButtons(html)+panel():html;};
 const priorProg=progression;progression=function(...args){const html=priorProg(...args);return on()?lockButtons(html)+panel():html;};
 if(window.PokemonLacosHoennIntegration290===true){window.PokemonLacosHoennRuntimeReady290=true;if(locked())schedule();}
})();
