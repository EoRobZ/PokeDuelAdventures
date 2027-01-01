'use strict';
// Distinct regional arena manifest; all 13 original illustrated assets. Habitat scenery by actual biome.
(function(){
 if(window.PokemonLacosJohtoSandbox221!==true)return;
 const illustrated=new Set(['falkner','bugsy','whitney','morty','chuck','jasmine','pryce','clair','will','koga','bruno','karen','lance']);
 function art(leader){const key=String(leader||'').toLowerCase();return illustrated.has(key)?'assets/scenery/johto/'+key+'.webp':'assets/arenas/johto-'+key+'.svg';}
 function scene(){
  if(!sandboxRegion221(state))return null;
  const b=state.battle,d=campaignBattle(b),cat=regionCatalog188(state);
  if(d)return {key:'johto-leader-'+d.leader.toLowerCase(),path:art(d.leader),label:'Johto · '+d.leader,routeId:state.route,indoor:true};
  if(expeditionActive106())return null;
  const id=b?state.route:state.journey?.nodes?.[state.journey.progress]?.routeId||state.route;
  const r=cat.routes.find(x=>x.id===id);if(!r)return null;
  const night=isNight(),biome=['field','forest','lake','cave'].includes(r.biome)?r.biome:'field',name='habitat-'+biome+(night&&biome!=='cave'?'-night':'')+'.webp';
  return {key:'johto-'+r.biome+(night?'-night':''),path:'assets/scenery/johto/'+name,label:r.title,routeId:r.id,indoor:r.biome==='cave'};

 }
 const before=arenaScene20;arenaScene20=function(){return scene()||before();};
 const oldStage=stageArt42;stageArt42=function(d){return sandboxRegion221(state)&&(d.type==='gym'||d.type==='league')?art(d.leader):oldStage(d);};
 const oldArena=arena;arena=function(...a){const h=oldArena(...a),x=scene();if(!x?.path.includes('/scenery/johto/'))return h;return h.includes(' illustrated64')?h:h.replace(/<div class="arena ([^"]*)"/,'<div class="arena $1 illustrated64" data-illustrated64="'+(x.path.endsWith('-night.webp')?'night':'day')+'"');};
 window.PokemonLacosArena237=Object.freeze({scene,art});
})();
