'use strict';
// Dynamic gates apply to future wild spawns, not trainer rosters, evolution,
// saved ownership, existing encounters or prior discovery/expedition records.
const storyRandomBase143=randomPool13,storyNormalBase143=normalPool85,storyRareBase143=rarePool85;
function storyWildFallback143(pool,s=state){return storyFilter143(pool,s).filter(n=>DB[n]&&!isPatrolFossil129(n)&&!LEGENDARY_IDS_13.has(n)&&n!==149);}
randomPool13=function(r){const p=storyWildFallback143(storyRandomBase143(r));return p.length?p:[16];};
normalPool85=function(r){const p=storyWildFallback143(storyNormalBase143(r));if(p.length)return p;const local=storyWildFallback143([...r.day,...r.night,...r.rain]);return local.length?(r.circuit126?avoid126(local,postHistory126().wild):local):[16];};
function storyPotentialRare143(r){return [...new Set([...storyRareBase143({...r,circuit126:false}),...storyRareCandidates143(r,state,true)])].filter(n=>DB[n]&&!isPatrolFossil129(n)&&!LEGENDARY_IDS_13.has(n)&&n!==149);}
rarePool85=function(r,s=state){
 const base=storyWildFallback143(storyRareBase143({...r,circuit126:false}),s),pool=[...new Set([...base,...storyRareCandidates143(r,s)])];
 const result=r?.circuit126?avoid126(pool,postHistory126(s).wild):pool;
 return result.length?result:pool.length?pool:[16];
};
// Legacy direct encounter uses route() rather than normalPool85. Also prevents
// its region UI and the Atlas from advertising the locked wild encounters.
const storyRouteBase143=route,storyAtlasBase143=atlasSpecies60;
route=function(){const r=storyRouteBase143(),filtered={...r};for(const key of ['day','night','rain']){const p=storyWildFallback143(r[key]||[]);filtered[key]=p.length?p:[16];}return filtered;};
atlasSpecies60=function(g,key){return storyWildFallback143(storyAtlasBase143(g,key));};
const storyEncounterBase143=encounter;
encounter=function(trainer=false,forcedSpecies=null,forcedShiny=null){if(!trainer&&forcedSpecies&&!storyWildUnlocked143(forcedSpecies)){notify('Conclua a expedição de Laços antes de buscar esta espécie.');return false;}return storyEncounterBase143(trainer,forcedSpecies,forcedShiny);};
// An old report may have been accepted before installing this version. Finish
// the current encounter normally, then return rather than spawning a locked
// target. Queued journeys cancel without altering the campaign or its scores.
const storyStartHunt143=startInvestigation91,storySpawnHunt143=spawnInvestigation91;
startInvestigation91=function(x){if(x===investigation91()&&!storyWildUnlocked143(x.n)&&!state.battle&&!busy){requestReturn91();return false;}return storyStartHunt143(x);};
spawnInvestigation91=function(x){if(x===investigation91()&&!storyWildUnlocked143(x.n)&&!state.battle&&!busy){x.returnRequested=true;return closeInvestigation91('return');}return storySpawnHunt143(x);};
window.PokemonLacosStoryHabitats143={unlocked:storyWildUnlocked143,rare:r=>storyRareCandidates143(r),habitats:STORY_HABITATS143};
