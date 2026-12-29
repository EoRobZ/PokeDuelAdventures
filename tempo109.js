'use strict';
// 1.0.10: ritmo de leitura dos golpes, sem espera artificial de percurso.
function battleDelay109(ms){return Math.round(ms/Math.max(1,Math.min(3,Number(state?.speed)||1)));}
function journeyWait109(){
 // Discard obsolete multi-minute travel stamps from any 1.0.9 save.
 if(state&&Object.prototype.hasOwnProperty.call(state,'tempo109'))delete state.tempo109;
 return Math.max(130,battleDelay109(250));
}
window.PokemonLacosTempo109={readingDelay:battleDelay109,wait:journeyWait109};
