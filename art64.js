'use strict';
// 0.64 — Direction of art only. No change to battle or the save schema.
const sceneBase64=arenaScene20;
const ART64=Object.freeze({
 'arena_plain42.png':'ecos64_planicie.webp',
 'arena_forest42.png':'ecos64_bosque.webp',
 'arena_lake42.png':'ecos64_lago.webp',
 'arena_riverside20.png':'ecos64_lago.webp',
 'arena_cave42.png':'ecos64_cristais.webp',
 'arena_desert42.png':'ecos64_deserto.webp',
 'arena_lab42.png':'ecos64_laboratorio.webp',
 'arena_brock.png':'ecos64_brock.webp',
 'arena_brock42.png':'ecos64_brock.webp',
 'arena_misty42.png':'ecos64_misty.webp',
 'arena_surge42.png':'ecos64_surge.webp',
 'arena_erika42.png':'ecos64_erika.webp',
 'arena_koga42.png':'ecos64_koga.webp',
 'arena_sabrina42.png':'ecos64_sabrina.webp',
 'arena_blaine42.png':'ecos64_blaine.webp',
 'arena_giovanni42.png':'ecos64_giovanni.webp'
});
const ART_NIGHT64=Object.freeze({'arena_plain42.png':'ecos64_planicie_noite.webp','arena_forest42.png':'ecos64_bosque_noite.webp','arena_lake42.png':'ecos64_lago_noite.webp','arena_riverside20.png':'ecos64_lago_noite.webp'});
function scenePath64(path,night=false){
 const file=String(path||'').split('/').pop(),replacement=night&&ART_NIGHT64[file]||ART64[file];
 return replacement?'assets/scenery/'+replacement:path;
}
arenaScene20=function(){
 const scene=sceneBase64();
 const night=!scene.indoor&&isNight();
 return {...scene,path:scenePath64(scene.path,night)};
};
const stageBase64=stageArt42;
stageArt42=function(d){return scenePath64(stageBase64(d));};
const arenaBase64=arena;
arena=function(){
 const html=arenaBase64(), scene=arenaScene20();
 if(!scene.path.includes('ecos64_'))return html;
 const nightArt=scene.path.endsWith('_noite.webp');
 return html.replace(/<div class="arena ([^"]*)"/,'<div class="arena $1 illustrated64" data-illustrated64="'+(nightArt?'night':'day')+'"');
};
const settingsBase64=settings;
settings=function(){return settingsBase64().replace(/Gameplay Híbrido 0\.63\.0[^<]*/,'Gameplay Híbrido 0.64.0 · ambientes ilustrados do Vale dos Ecos.');};
window.PokemonLacosArt64={scenePath:scenePath64,scene:arenaScene20};
if(state.team.length)render();
