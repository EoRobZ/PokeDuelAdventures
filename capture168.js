'use strict';
const captureStart168=capture;
capture=function(item){
 const b=state.battle;repairEncounter168();
 if(!captureEncounter168(b)){if(trainerEncounter168(b))notify('Pokémon de treinador não pode ser capturado.');return false;}
 return captureStart168(item);
};
const captureResolve168=resolveCaptureWithBall15;
resolveCaptureWithBall15=function(item){repairEncounter168();if(!captureEncounter168(state.battle))return false;return captureResolve168(item);};
const captureSchedule168=schedule;
schedule=function(...args){repairEncounter168();return captureSchedule168(...args);};
const captureRender168=render;
render=function(...args){repairEncounter168();return captureRender168(...args);};
const captureArena168=arena;
arena=function(...args){
 repairEncounter168();const html=captureArena168(...args),b=state.battle;
 if(!b||!b.enemy)return html;
 // The title must distinguish wild encounters from humans, even though both
 // historically used kind=wild internally. Preserve narrative/raid titles.
 if(b.storyFinal97||b.tower100||b.rematch103||b.raid124Token)return html;
 const label=trainerEncounter168(b)?'POKÉMON DO TREINADOR':'POKÉMON SELVAGEM';
 return html.replace(/(<div class="battle-hud enemy-hud[^>]*>[\s\S]*?<div><small>)[^<]*(<\/small><b>)/,'$1'+label+'$2');
};
repairEncounter168();
