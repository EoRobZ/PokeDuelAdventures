'use strict';
// Kanto: formação ativa, sem catálogo ou registro de regiões futuras.
window.PokemonLacosMeritEnabled210=true;
function regionId188(s){return 'kanto';}
function regionContentEnabled181(n){return Number.isInteger(n)&&n>=1&&n<=151;}
function playableSpeciesIds181(){return Object.keys(DB).map(Number).filter(regionContentEnabled181);}
function regionCatalog188(s){return {id:'kanto',season:1,title:'Vale dos Ecos',routes:ROUTES,gyms:GYMS,league:LEAGUE,leagueRoute:'victory',leagueGoal:12,postgameRoute:'hidden',postgameGoal:5,initialRoute:'forest'};}
function meritSaveRegion210(s){return !!s&&(!s.activeRegion188||s.activeRegion188==='kanto')&&(!s.journey?.region||s.journey.region==='kanto')&&(!s.battle?.region188||s.battle.region188==='kanto')&&(!s.idle177?.stamp?.region||s.idle177.stamp.region==='kanto')&&(!s.idle177?.queued?.region||s.idle177.queued.region==='kanto')&&(!Array.isArray(s.idle177?.receipts)||s.idle177.receipts.every(r=>!r?.region||r.region==='kanto'));}
