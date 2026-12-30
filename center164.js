'use strict';
// A welcoming nurse accompanies the existing automatic heal; no changes to recovery state or timing.
const nurseCenterBase164=centerPage;
centerPage=function(){
 const healed=centerVisit?.phase==='healed',player=state.profile?.name||'treinador';
 let h=nurseCenterBase164();
 return h.replace('<div class="center-phase66">','<img class="center-nurse164" src="assets/ui/npc135/enfermeira164.webp" alt="Enfermeira do Vale" decoding="async"><div class="center-phase66">').replace('<div class="recovery-copy66">','<div class="center-nurse-dialog164"><b>Enfermeira do Vale</b><p>“'+(healed?'Prontinho, '+esc(player)+'! Seus companheiros estão recuperados. Uma ótima jornada!':'Seus companheiros estão em boas mãos, '+esc(player)+'. Vamos cuidar deles enquanto você descansa.')+'”</p></div><div class="recovery-copy66">');
};
