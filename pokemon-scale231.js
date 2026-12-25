 'use strict';
// Reference height/length in decimeters, National Dex 1–151.
// Sources: https://pokesizeup.com/pt/pokemon-heights ; https://pokeapi.co/docs/v2
const PokemonScale231=(()=>{
 const dm=[0,7,10,20,6,11,17,5,10,16,3,7,11,3,6,10,3,11,15,3,7,3,12,20,35,4,8,6,10,4,8,13,5,9,14,6,13,6,11,5,10,8,16,5,8,12,3,10,10,15,2,7,4,10,8,17,5,10,7,19,6,10,13,9,13,15,8,15,16,7,10,17,9,16,4,10,14,10,17,12,16,3,10,8,14,18,11,17,9,12,3,15,13,16,15,88,10,16,4,13,5,12,4,20,4,10,15,14,12,6,12,10,19,11,10,22,4,12,6,13,8,11,13,15,14,11,13,15,14,9,65,25,3,3,10,8,9,8,4,10,5,13,18,21,17,16,20,18,40,22,20,4];
 // Long or low-slung bodies: reference measurement may be length, not standing height.
 // These are artistic extent estimates, not alternate Pokédex measurements.
 const extent={23:0.85,24:1.65,41:0.65,50:0.2,51:0.58,72:0.7,79:0.95,86:0.95,87:1.4,95:3.2,108:1.2,129:0.68,130:3.2,131:2.4,147:0.95,148:2.0};
 const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
 function height(id){return (dm[species[id]?.num]||10)/10;}
 function individual(m){return m?.size23==='Pequeno'?.92:m?.size23==='Grande'?1.08:1;}
 function scale(m){const n=species[m?.id]?.num;const ratio=(extent[n]??height(m?.id))/1.1;return (ratio<=1?Math.pow(ratio,.68):1+.48*Math.log(ratio))*individual(m);}
 function battle(img,m){if(!img||!m)return;const v=clamp(scale(m),.36,1.5);img.style.setProperty('--scale231',v.toFixed(4));const own=img.id==='ownimg';
 const ground=img.closest('.fighters')?.querySelector(own?'.battle-shadow22:not(.enemy22)':'.battle-shadow22.enemy22');if(ground)ground.style.setProperty('--scale231',v.toFixed(4));}
 function map(el,m,w,h){if(!el||!m||!w||!h)return;const v=clamp(individual(m),.92,1.08);el.style.width=(100*1.26*v/w)+'%';el.style.height=(100*1.22*v/h)+'%';}
 // Free exploration has its own compressed, legible scale. Ground anchor is unchanged.
 function wild(el,m,w,h){if(!el||!m||!w||!h)return;const v=clamp((.88+.42*scale({...m,size23:'Normal'}))*individual(m),1.02,1.68);el.style.width=(100*1.15*v/w)+'%';el.style.height=(100*1.28*v/h)+'%';}
 function randomSize(){return ['Pequeno','Normal','Normal','Normal','Grande'][Math.floor(Math.random()*5)];}
 return {height,scale,battle,map,wild,randomSize};
})();
