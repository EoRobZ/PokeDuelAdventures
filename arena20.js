'use strict';
// 0.20 — arte selecionada explicitamente por contexto, sem depender de classes de bioma antigas.
const ARENA_ART20=Object.freeze({
 forest:{file:'arena_forest.png',label:'Bosque'},
 lake:{file:'arena_lake.png',label:'Lago'},
 riverside:{file:'arena_riverside20.png',label:'Margem do rio'},
 cave:{file:'arena_cave.png',label:'Caverna'},
 brock:{file:'arena_brock.png',label:'Ginásio de Brock'}
});
const ARENA_ROUTE_ART20=Object.freeze({forest:'forest',lake:'riverside',cave:'cave',grove:'riverside',granite:'cave',celeste:'lake',port:'lake',petals:'forest',marsh:'lake',temple:'cave',volcano:'cave',earth:'cave',victory:'cave',hidden:'riverside'});
const ARENA_LEADER_ART20=Object.freeze({'Brock':'brock','Misty':'lake','Lt. Surge':'lake','Erika':'forest','Koga':'cave','Sabrina':'cave','Blaine':'cave','Giovanni':'cave','Lorelei':'lake','Bruno':'cave','Agatha':'cave','Lance':'riverside','Rival':'forest'});
function arenaScene20(){
 const b=state?.battle,meta=arenaDescriptor19();
 const node=!b?state?.journey?.nodes?.[state.journey.progress]:null;
 const routeId=node?.routeId||state?.route||'forest';
 const key=meta.gym?ARENA_LEADER_ART20[meta.gym]:ARENA_ROUTE_ART20[routeId];
 const chosen=ARENA_ART20[key]||ARENA_ART20.forest;
 return {key:key||'forest',path:'assets/scenery/'+chosen.file,label:meta.gym?'Ginásio / Liga · '+meta.gym:chosen.label,routeId};
}
const arenaBase20=arena;
arena=function(){
 const html=arenaBase20(), scene=arenaScene20();
 // A imagem canônica entra imediatamente no próprio HTML. Nenhum caminho legado pode substituí-la.
 return html.replace(/<div class="arena ([^"]*)"/,`<div class="arena $1 arena-scene20" data-arena-file20="${scene.path}" data-arena-key20="${scene.key}" style="--arena-art20:url('${scene.path}')"`)
  .replace(/(<span class="arena-title">)([\s\S]*?)(<\/span>)/,(_,a,t,z)=>`${a}${t}<small class="arena-location20">${esc(scene.label)}</small>${z}`);
};
// Os renderizadores anteriores procuravam primeiro assets/arenas e podiam aplicar o arquivo errado.
// Nesta tela as artes são resolvidas unicamente pelo manifesto acima; outras imagens mantêm a busca anterior.
const hydrateArenaOld20=hydrateArenaImages16;
hydrateArenaImages16=function(){
 for(const el of document.querySelectorAll('.arena[data-arena-file20]')){
   el.dataset.arenaAsset16=el.dataset.arenaFile20;
   el.dataset.arenaResolved18=el.dataset.arenaKey20;
 }
 // Todas as arenas de combate usam agora o manifesto. Evita probes e sobrescrita tardia de background.
};
const settingsBase20=settings;
settings=function(){return settingsBase20().replace(/Gameplay Híbrido 0\.19\.0[^<]*/,'Gameplay Híbrido 0.20.0 · orientação frontal dos combatentes, cenários explícitos por etapa e IV preservado na captura.');};
window.PokemonLacosArena20={scene:arenaScene20,art:ARENA_ART20,routes:ARENA_ROUTE_ART20,leaders:ARENA_LEADER_ART20};
if(state?.team?.length)render();
