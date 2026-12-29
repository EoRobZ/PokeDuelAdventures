'use strict';
// New finale uses the original battle scheduler and active Pokémon health, not a detached mock.
const FINAL_ROSTER99=[[65,85],[94,90],[149,94],[150,98]];
const finalSceneBase99=arenaScene20;
arenaScene20=function(){
 if(state.battle?.storyFinal97)return{key:'sanctuary99',path:'assets/story72/santuario99.webp',label:'Santuário do silêncio',indoor:true};
 return finalSceneBase99();
};
const finalArenaBase99=arena;
arena=function(...args){
 const html=finalArenaBase99(...args),f=state.battle?.storyFinal97;
 if(!f)return html;
 const i=Number.isInteger(f.phase99)?f.phase99:3;
 const stage=FINAL_ROSTER99[Math.max(0,Math.min(3,i))];
 const strip='<section class="final-trial99" aria-label="Confronto final, fase '+(i+1)+' de 4"><div class="final-trial-title99">'+icon65('boss',38)+'<div><span>O ÚLTIMO CHAMADO</span><strong>'+(i===3?'Mewtwo · a escolha final':'Santuário · guardiões do chamado')+'</strong><small>Sem captura · PV e suprimentos continuam entre fases</small></div></div><div class="final-stages99">'+FINAL_ROSTER99.map(([n,lv],j)=>'<div class="final-phase99 '+(j<i?'done99':j===i?'active99':'wait99')+'">'+(j<=i?spr({n,shiny:false},.72):icon65('lock',26))+'<b>'+(j<=i?esc(DB[n].name):'???')+'</b><small>'+(j<i?'Superado':j===i?'Fase '+(i+1)+'/4':'A seguir')+'</small></div>').join('')+'</div></section>';
 return strip+html;
};
