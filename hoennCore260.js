'use strict';
// Older private/public entries do not load the separate League module.
// When enabled, a missing module is an error, never a synthetic gate.
function hoennLeague303(s){if(window.PokemonLacosLeague303===true)throw Error('Módulo da Liga de Hoenn indisponível.');return false;}
function hoennLeagueOwned303(s){return hoennLeague303(s);}

// PRIVATE preview: five chapters, seventeen habitats, five native leaders; only scoped species.
// The 135-row catalog stays a detached proposal. No regional production release.
const HOENN_FIRST_IDS265=Object.freeze([252,253,254,255,256,257,258,259,260,261,262,263,264,276,277]);
const HOENN_EXTRA_IDS265=Object.freeze([265,266,267,268,269,273,274,285,286,287,288,289,299,304]);
const HOENN_BRAWLY_IDS271=Object.freeze([278,279,293,294,295,296,297,305,306,307,308]);
// Only ordinary native sources and their genuine level evolutions. Stone
// evolutions remain disabled until the explicit regional item system is tested.
const HOENN_WATTSON_IDS276=Object.freeze([270,271,283,284,300,309,310,311,312,313,314,315,316,317]);
const HOENN_FLANNERY_IDS283=Object.freeze([322,323,324,325,326,327,328,329,330,331,332,333,334,335,336,337,338,343,344]);
// Fifth chapter references exactly the catalogued Petalburg-reserve ordinary
// source and two older ordinary pools. No special fishing/detector/expedition
// species is silently made available. Shedinja creation remains a separate task.
const HOENN_WINONA_IDS296=Object.freeze([357]);
const HOENN_TATE_IDS299=Object.freeze([353,354,355,356]);
const HOENN_WALLACE_IDS301=Object.freeze([361,362,363,364,365]);
const HOENN_WALLACE_OPPONENT301=Object.freeze([321,340,350]);
const HOENN_WALLACE_OLDER_WILD301=Object.freeze({'hoenn:shoal-cave':Object.freeze([80,86,87,91,220]),'hoenn:sootopolis-basin':Object.freeze([61,73,80,118])});
const HOENN_WALLACE_OLDER_OWNED301=Object.freeze([61,73,80,86,87,91,118,119,220,221]);
const HOENN_TATE_OLDER_WILD299=Object.freeze({'hoenn:mount-pyre':Object.freeze([92,93,94,96]),'hoenn:lilycove-reef':Object.freeze([72,116,226,54])});
const HOENN_TATE_OLDER_OWNED299=Object.freeze([92,93,94,96,97,116,117]);
const HOENN_NORMAN_IDS293=Object.freeze([290,291]);
const HOENN_NORMAN_OLDER_WILD293=Object.freeze({'hoenn:dewford-deep-sea':Object.freeze([54,72,79,226]),'hoenn:climate-institute':Object.freeze([81,82,100,101,125])});
const HOENN_NORMAN_OLDER_OWNED293=Object.freeze([54,55,72,73,79,80,81,82,100,101,125,226]);
const HOENN_LEAGUE_OPPONENT303=Object.freeze([319,359,302,373,346,348,376]);
const HOENN_LEAGUE_OLDER303=Object.freeze([68,75,82,105,112,227]);
const HOENN_ROUTE303="hoenn:ever-grande";
const HOENN_PREVIEW_IDS260=Object.freeze([...(window.PokemonLacosShedShell322===true&&window.PokemonLacosShedinja320===true?[292]:[]),...(window.PokemonLacosRare322===true?[303,358]:[]),...(window.PokemonLacosRare317===true?[280,281,282]:[]),...(window.PokemonLacosAcq310===true?[272,275,301]:[]),...(window.PokemonLacosLeague303===true?HOENN_LEAGUE_OPPONENT303:[]),...HOENN_FIRST_IDS265,...HOENN_EXTRA_IDS265,...HOENN_BRAWLY_IDS271,...HOENN_WATTSON_IDS276,...HOENN_FLANNERY_IDS283,...(window.PokemonLacosNorman293===true?HOENN_NORMAN_IDS293:[]),...(window.PokemonLacosWinona296===true?HOENN_WINONA_IDS296:[]),...(window.PokemonLacosTateRoute299===true?HOENN_TATE_IDS299:[]),...(window.PokemonLacosWallace301===true?[...HOENN_WALLACE_IDS301,...HOENN_WALLACE_OPPONENT301]:[])]);
const HOENN_ROUTE260='hoenn:littleroot-meadow',HOENN_TRAIL265='hoenn:petalburg-trail',HOENN_WOODS265='hoenn:petalburg-woods';
const HOENN_ROUTES265=Object.freeze([HOENN_ROUTE260,HOENN_TRAIL265,HOENN_WOODS265]);
const HOENN_ROUTES271=Object.freeze(['hoenn:rustboro-quarry','hoenn:granite-cove','hoenn:dewford-shore']);
const HOENN_ALL_ROUTES271=Object.freeze([...HOENN_ROUTES265,...HOENN_ROUTES271]);
const HOENN_ROUTES276=Object.freeze(['hoenn:slateport-market','hoenn:cycling-path','hoenn:mauville-lake','hoenn:verdanturf-meadow']);
const HOENN_ALL_ROUTES276=Object.freeze([...HOENN_ALL_ROUTES271,...HOENN_ROUTES276]);
const HOENN_ROUTES283=Object.freeze(['hoenn:fiery-path','hoenn:chimney-slope','hoenn:ash-valley','hoenn:meteor-falls']);
const HOENN_ALL_ROUTES283=Object.freeze([...HOENN_ALL_ROUTES276,...HOENN_ROUTES283]);
const HOENN_ROUTES293=Object.freeze(['hoenn:petalburg-reserve','hoenn:dewford-deep-sea','hoenn:climate-institute']);
const HOENN_ALL_ROUTES293=Object.freeze([...HOENN_ALL_ROUTES283,...HOENN_ROUTES293]);
const HOENN_ROUTES296=Object.freeze(["hoenn:fortree-canopy","hoenn:safari-border"]);
const HOENN_ALL_ROUTES296=Object.freeze([...HOENN_ALL_ROUTES293,...HOENN_ROUTES296]);
const HOENN_ROUTES299=Object.freeze(['hoenn:mount-pyre','hoenn:lilycove-reef']);
const HOENN_ALL_ROUTES299=Object.freeze([...HOENN_ALL_ROUTES296,...HOENN_ROUTES299]);
const HOENN_ROUTES301=Object.freeze(['hoenn:shoal-cave','hoenn:sootopolis-basin']);
const HOENN_ALL_ROUTES301=Object.freeze([...HOENN_ALL_ROUTES299,...HOENN_ROUTES301]);
const HOENN_STORAGE260=window.PokemonLacosUnified348===true?"pokemon-lacos-previa-johto-robson-352-v1":window.PokemonLacosUnified334===true?"pokemon-lacos-hoenn-johto-rehearsal-334-private-v1":window.PokemonLacosUnified331===true?"pokemon-lacos-hoenn-own-entry-331-private-v1":window.PokemonLacosUnified326===true?"pokemon-lacos-hoenn-integrated-326-private-v1":window.PokemonLacosComposed322===true?"pokemon-lacos-hoenn-composed-322-private-v1":window.PokemonLacosShedShell322===true?"pokemon-lacos-hoenn-shed-shell-322-private-v1":window.PokemonLacosRare322===true?"pokemon-lacos-hoenn-rare-322-private-v1":window.PokemonLacosRare317===true?"pokemon-lacos-hoenn-rare-317-private-v1":window.PokemonLacosUnified315===true?"pokemon-lacos-hoenn-unified-315-private-v1":window.PokemonLacosAcq310===true?"pokemon-lacos-hoenn-unified-314-private-v1":window.PokemonLacosIntegratedStorage313===true?"pokemon-lacos-hoenn-storage-313-private-v1":window.PokemonLacosUnified311===true?"pokemon-lacos-hoenn-unified-311-private-v1":window.PokemonLacosLeague303===true?"pokemon-lacos-hoenn-league-303-private-v1":window.PokemonLacosWallace301===true?"pokemon-lacos-hoenn-sandbox-301-v1":window.PokemonLacosDuel298===true?"pokemon-lacos-hoenn-dual-298-private-v1":window.PokemonLacosTateRoute299===true?"pokemon-lacos-hoenn-sandbox-299-v1":window.PokemonLacosWinona296===true?"pokemon-lacos-hoenn-sandbox-296-v1":window.PokemonLacosUnified295===true?'pokemon-lacos-hoenn-sandbox-295-v1':window.PokemonLacosNorman293===true?'pokemon-lacos-hoenn-sandbox-293-v1':window.PokemonLacosUnified294===true?'pokemon-lacos-hoenn-sandbox-294-v1':window.PokemonLacosUnified291===true?'pokemon-lacos-hoenn-sandbox-291-v1':window.PokemonLacosHoennIntegration290===true?'pokemon-lacos-hoenn-sandbox-290-v1':'pokemon-lacos-hoenn-sandbox-283-v1',HOENN_INACTIVE_STORAGE260=window.PokemonLacosUnified348===true?"pokemon-lacos-hoenn-johto-transaction-348-inactive-private-v1":window.PokemonLacosUnified334===true?"pokemon-lacos-hoenn-johto-rehearsal-334-inactive-private-v1":window.PokemonLacosUnified331===true?"pokemon-lacos-hoenn-own-entry-331-inactive-private-v1":window.PokemonLacosUnified326===true?"pokemon-lacos-hoenn-integrated-326-inactive-private-v1":window.PokemonLacosComposed322===true?"pokemon-lacos-hoenn-composed-322-inactive-private-v1":window.PokemonLacosShedShell322===true?"pokemon-lacos-hoenn-shed-shell-322-inactive-private-v1":window.PokemonLacosRare322===true?"pokemon-lacos-hoenn-rare-322-inactive-v1":window.PokemonLacosRare317===true?"pokemon-lacos-hoenn-rare-317-inactive-v1":window.PokemonLacosUnified315===true?"pokemon-lacos-hoenn-unified-315-inactive-private-v1":window.PokemonLacosAcq310===true?"pokemon-lacos-hoenn-unified-314-inactive-private-v1":window.PokemonLacosIntegratedStorage313===true?"pokemon-lacos-hoenn-storage-313-inactive-private-v1":window.PokemonLacosUnified311===true?"pokemon-lacos-hoenn-unified-311-inactive-private-v1":window.PokemonLacosLeague303===true?"pokemon-lacos-hoenn-league-303-inactive-v1":window.PokemonLacosWallace301===true?"pokemon-lacos-hoenn-sandbox-301-inactive-v1":window.PokemonLacosDuel298===true?"pokemon-lacos-hoenn-dual-298-private-inactive-v1":window.PokemonLacosTateRoute299===true?"pokemon-lacos-hoenn-sandbox-299-inactive-v1":window.PokemonLacosWinona296===true?"pokemon-lacos-hoenn-sandbox-296-inactive-v1":window.PokemonLacosUnified295===true?'pokemon-lacos-hoenn-sandbox-295-inactive-v1':window.PokemonLacosNorman293===true?'pokemon-lacos-hoenn-sandbox-293-inactive-v1':window.PokemonLacosUnified294===true?'pokemon-lacos-hoenn-sandbox-294-inactive-v1':window.PokemonLacosUnified291===true?'pokemon-lacos-hoenn-sandbox-291-inactive-v1':window.PokemonLacosHoennIntegration290===true?'pokemon-lacos-hoenn-sandbox-290-inactive-v1':'pokemon-lacos-hoenn-sandbox-283-inactive-v1';
let hoennDraft260=null;
function hoennEnabled260(){return window.PokemonLacosHoennSandbox260===true&&window.PokemonLacosJohtoSandbox221===true;}
function hoennRuntimeSpecies260(n){return hoennEnabled260()&&HOENN_PREVIEW_IDS260.includes(n);}
function hoennExtended265(s){return s?.hoenn260?.chapter265?.version===1;}
function hoennBrawly271(s){return s?.hoenn260?.chapter271?.version===1;}
function hoennWattson276(s){return s?.hoenn260?.chapter276?.version===1;}
function hoennFlannery283(s){return s?.hoenn260?.chapter283?.version===1;}
function hoennNorman293(s){return window.PokemonLacosNorman293===true&&s?.hoenn260?.chapter293?.version===1;}
function hoennWinona296(s){return window.PokemonLacosWinona296===true&&s?.hoenn260?.chapter296?.version===1;}
function hoennTate299(s){return window.PokemonLacosTateRoute299===true&&s?.hoenn260?.chapter299?.version===1;}
function hoennWallace301(s){return window.PokemonLacosWallace301===true&&s?.hoenn260?.chapter301?.version===1;}
function hoennCurrentStage271(s){return hoennWallace301(s)?7:hoennTate299(s)?6:hoennWinona296(s)?5:hoennNorman293(s)?4:hoennFlannery283(s)?3:hoennWattson276(s)?2:hoennBrawly271(s)?1:0;}
function hoennChapter271(s){return [s.hoenn260?.chapter265,s.hoenn260?.chapter271,s.hoenn260?.chapter276,s.hoenn260?.chapter283,s.hoenn260?.chapter293,s.hoenn260?.chapter296,s.hoenn260?.chapter299,s.hoenn260?.chapter301][hoennCurrentStage271(s)];}
function hoennTerminal271(s){return hoennLeague303(s)?s.campaign?.league===5:s.campaign?.badges===hoennCurrentStage271(s)+1;}
function hoennStageRoutes276(s){return hoennLeague303(s)?[HOENN_ROUTE303]:[HOENN_ROUTES265,HOENN_ROUTES271,HOENN_ROUTES276,HOENN_ROUTES283,HOENN_ROUTES293,HOENN_ROUTES296,HOENN_ROUTES299,HOENN_ROUTES301][hoennCurrentStage271(s)];}
function hoennStageLeader276(s){return hoennLeague303(s)?HOENN_LEAGUE255[Math.min(4,s.campaign.league)].leader:HOENN_GYMS255[hoennCurrentStage271(s)].leader;}
function hoennStageBadge276(s){return ['Pedra','Punho','Dínamo','Calor','Equilíbrio','Pena','Mente','Chuva'][hoennCurrentStage271(s)];}
function hoennStageProof276(s){return [hoennGymProof265,hoennBrawlyProof271,hoennWattsonProof276,hoennFlanneryProof283,hoennNormanProof293,hoennWinonaProof296,hoennTateProof299,hoennWallaceProof301][hoennCurrentStage271(s)](s);}
function hoennNextHint276(s){return ['Abra a passagem para Dewford.','Abra o caminho para Mauville.','Abra a passagem para Lavaridge.',window.PokemonLacosNorman293===true?'Abra o retorno a Petalburg.':'Próximos ginásios bloqueados.',window.PokemonLacosWinona296===true?'Abra o caminho para Fortree.':'Próximos ginásios bloqueados.',window.PokemonLacosTateRoute299===true?'Abra a investigação de Monte Pira.':'Próximos ginásios bloqueados.',window.PokemonLacosWallace301===true?'Abra a passagem para Sootopolis.':'Próximos ginásios bloqueados.','Liga de Hoenn bloqueada nesta prévia.'][hoennCurrentStage271(s)];}
function hoennUnlockedSpecies265(n,s){if(n===292)return window.PokemonLacosShedShell322===true&&typeof hoennShellOwned322==='function'&&hoennShellOwned322(s);if(window.PokemonLacosRare322===true&&[302,303,358,359].includes(n)&&typeof hoennRareSpecies322==='function'&&hoennRareSpecies322(n,s))return true;if([280,281,282].includes(n))return window.PokemonLacosRare317===true&&typeof hoennRareSpecies317==='function'&&hoennRareSpecies317(n,s);if([272,275,301].includes(n))return window.PokemonLacosAcq310===true&&hoennStoneSpecies310(n,s);return hoennRuntimeSpecies260(n)&&(hoennLeague303(s)&&HOENN_LEAGUE_OPPONENT303.includes(n)||HOENN_FIRST_IDS265.includes(n)||hoennExtended265(s)&&HOENN_EXTRA_IDS265.includes(n)||hoennBrawly271(s)&&HOENN_BRAWLY_IDS271.includes(n)||hoennWattson276(s)&&HOENN_WATTSON_IDS276.includes(n)||hoennFlannery283(s)&&HOENN_FLANNERY_IDS283.includes(n)||hoennNorman293(s)&&HOENN_NORMAN_IDS293.includes(n)||hoennWinona296(s)&&HOENN_WINONA_IDS296.includes(n)||hoennTate299(s)&&HOENN_TATE_IDS299.includes(n)||hoennWallace301(s)&&(HOENN_WALLACE_IDS301.includes(n)||HOENN_WALLACE_OPPONENT301.includes(n)));}
function hoennLegacyNormanSpecies293(n,s){return hoennNorman293(s)&&HOENN_NORMAN_OLDER_OWNED293.includes(n);}
function hoennLegacyTateSpecies299(n,s){return hoennTate299(s)&&HOENN_TATE_OLDER_OWNED299.includes(n);}
function hoennLegacyWallaceSpecies301(n,s){return hoennWallace301(s)&&HOENN_WALLACE_OLDER_OWNED301.includes(n);}
function hoennOwnedAllowed265(n,s){if(window.PokemonLacosRare322===true&&[302,303,358,359].includes(n))return typeof hoennRareOwned322==='function'&&hoennRareOwned322(n,s);if([280,281,282].includes(n))return window.PokemonLacosRare317===true&&typeof hoennRareOwned317==='function'&&hoennRareOwned317(n,s);if(HOENN_WALLACE_OPPONENT301.includes(n)||HOENN_LEAGUE_OPPONENT303.includes(n))return false;if(hoennLeagueOwned303(s)&&HOENN_LEAGUE_OLDER303.includes(n))return true;return hoennLegacyWallaceSpecies301(n,s)||hoennLegacyTateSpecies299(n,s)||hoennLegacyNormanSpecies293(n,s)||hoennUnlockedSpecies265(n,s)&&n!==299&&(n!==304||hoennBrawly271(s));}
function hoennPool260(id=HOENN_ROUTE260,s=null){
 const r=hoennRoute255(id);
 if(hoennLeague303(s)&&id===HOENN_ROUTE303)return HOENN_LEAGUE_OLDER303.filter(n=>r.ordinaryPool.includes(n)&&r.olderOrdinarySupplement.includes(n)&&!!DB[n]);
 if(!r||!(HOENN_ROUTES265.includes(id)||hoennBrawly271(s)&&HOENN_ROUTES271.includes(id)||hoennWattson276(s)&&HOENN_ROUTES276.includes(id)||hoennFlannery283(s)&&HOENN_ROUTES283.includes(id)||hoennNorman293(s)&&HOENN_ROUTES293.includes(id)||hoennWinona296(s)&&HOENN_ROUTES296.includes(id)||hoennTate299(s)&&HOENN_ROUTES299.includes(id)||hoennWallace301(s)&&HOENN_ROUTES301.includes(id)))return [];
 if(hoennNorman293(s)&&s.campaign?.badges>=4&&HOENN_NORMAN_OLDER_WILD293[id])return HOENN_NORMAN_OLDER_WILD293[id].filter(n=>r.ordinaryPool.includes(n)&&r.olderOrdinarySupplement.includes(n)&&!!DB[n]);
 const native=r.nativePool.filter(n=>hoennRuntimeSpecies260(n)&&hoennSource255(n,{rehearsal:true,region:'hoenn',badges:s?.campaign?.badges||0,league:0,method:'wild',route:id,initialId:s?.hoenn260?.initialId}).ok);
 if(hoennTate299(s)&&s.campaign?.badges>=6&&HOENN_TATE_OLDER_WILD299[id])return [...native,...HOENN_TATE_OLDER_WILD299[id].filter(n=>r.ordinaryPool.includes(n)&&r.olderOrdinarySupplement.includes(n)&&!!DB[n])];
 if(hoennWallace301(s)&&s.campaign?.badges>=7&&HOENN_WALLACE_OLDER_WILD301[id])return [...native,...HOENN_WALLACE_OLDER_WILD301[id].filter(n=>r.ordinaryPool.includes(n)&&r.olderOrdinarySupplement.includes(n)&&!!DB[n])];
 return native;
}
function hoennCatalog260(s){
 const expanded=hoennExtended265(s),brawly=hoennBrawly271(s),wattson=hoennWattson276(s),flannery=hoennFlannery283(s),norman=hoennNorman293(s),winona=hoennWinona296(s),tate=hoennTate299(s),wallace=hoennWallace301(s),ids=hoennLeague303(s)?[...HOENN_ALL_ROUTES301,HOENN_ROUTE303]:wallace?HOENN_ALL_ROUTES301:tate?HOENN_ALL_ROUTES299:winona?HOENN_ALL_ROUTES296:norman?HOENN_ALL_ROUTES293:flannery?HOENN_ALL_ROUTES283:wattson?HOENN_ALL_ROUTES276:brawly?HOENN_ALL_ROUTES271:expanded?HOENN_ROUTES265:[HOENN_ROUTE260],routes=ids.map((id,i)=>{
  const r=hoennRoute255(id),pool=hoennPool260(id,s);return {id,name:r.title,title:r.title,num:'DEV '+String(i+1).padStart(2,'0'),desc:'Ensaio privado · Nv. '+r.levels.join('–'),level:[...r.levels],day:pool,night:pool,rain:pool,badge:r.badges,biome:r.biome}
 });
 const gym=(i,routeIds)=>{const g=HOENN_GYMS255[i];return {leader:g.leader,badge:['Pedra','Punho','Dínamo','Calor','Equilíbrio','Pena','Mente','Chuva'][i],type:['R','L','E','F','N','V','P','A'][i],symbol:['◆','✦','ϟ','♨','⚖','羽','◉','◉'][i],routes:routeIds.slice(),goals:g.stageGoals.slice(),team:g.teamProposed.map(a=>a.slice()),reward:g.rewardProposal}};
 const gyms=expanded?[gym(0,HOENN_ROUTES265)]:[{leader:'Roxanne (não habilitada)',badge:'Ainda indisponível',type:'R',symbol:'◇',routes:ids.slice(),goals:[4],team:[],reward:0}];if(brawly)gyms.push(gym(1,HOENN_ROUTES271));if(wattson)gyms.push(gym(2,HOENN_ROUTES276));if(flannery)gyms.push(gym(3,HOENN_ROUTES283));if(norman)gyms.push(gym(4,HOENN_ROUTES293));if(winona)gyms.push(gym(5,HOENN_ROUTES296));if(tate)gyms.push({...gym(6,HOENN_ROUTES299),fightKind:"double-2x2-native-required",duelBlocked:true});if(wallace)gyms.push(gym(7,HOENN_ROUTES301));
 return {id:'hoenn',season:3,title:'Hoenn · ensaio privado',routes,gyms,league:hoennLeague303(s)?HOENN_LEAGUE255.map((g,i)=>({leader:g.leader,type:["K","H","I","D","M"][i],symbol:"◆",badge:"Liga",team:g.teamProposed.map(x=>x.slice()),reward:g.rewardProposal})):[],leagueRoute:ids.at(-1),leagueGoal:hoennLeague303(s)&&s.campaign.league<5?s.hoenn260.chapter303.routeBaseline+HOENN_LEAGUE255[s.campaign.league].practiceGoal:Infinity,postgameRoute:ids.at(-1),postgameGoal:0,initialRoute:ids[0]};
}
function hoennNodes265(expanded=false){
 const specs=expanded?[[HOENN_ROUTE260,8,[2,5]],[HOENN_TRAIL265,18,[3,7,11,15]],[HOENN_WOODS265,24,[3,7,11,15,19,23]]]:[[HOENN_ROUTE260,8,[2,5]]];
 const nodes=[];for(const [routeId,count,rests] of specs)for(let i=0;i<count;i++){const rest=rests.includes(i);nodes.push({index:nodes.length,type:rest?'event':'battle',event:rest?'rest':'wild',routeId,done:false});}return nodes;
}
function hoennNodes271(){
 const specs=[[HOENN_ROUTES271[0],22,[3,7,11,15,19]],[HOENN_ROUTES271[1],24,[3,7,11,15,19,23]],[HOENN_ROUTES271[2],26,[3,7,11,15,19,23]]];
 const nodes=[];for(const [routeId,count,rests] of specs)for(let i=0;i<count;i++){const rest=rests.includes(i);nodes.push({index:nodes.length,type:rest?'event':'battle',event:rest?'rest':'wild',routeId,done:false});}return nodes;
}
function hoennNodes276(){
 // Third chapter: 96 real nodes, 72 battles and 24 rests. Device/terrain
 // story title does not fabricate any quest result; the native engine does.
 const specs=HOENN_ROUTES276.map(id=>[id,24,[3,7,11,15,19,23]]);
 const nodes=[];for(const [routeId,count,rests] of specs)for(let i=0;i<count;i++){const rest=rests.includes(i);nodes.push({index:nodes.length,type:rest?'event':'battle',event:rest?'rest':'wild',routeId,done:false});}return nodes;
}
function hoennNodes283(){const specs=HOENN_ROUTES283.map(id=>[id,26,[3,7,11,15,19,23]]),nodes=[];for(const [routeId,count,rests] of specs)for(let i=0;i<count;i++){const rest=rests.includes(i);nodes.push({index:nodes.length,type:rest?'event':'battle',event:rest?'rest':'wild',routeId,done:false});}return nodes;}
function hoennNodes293(){const specs=HOENN_ROUTES293.map(id=>[id,32,[3,7,11,15,19,23,27,31]]),nodes=[];for(const [routeId,count,rests] of specs)for(let i=0;i<count;i++){const rest=rests.includes(i);nodes.push({index:nodes.length,type:rest?'event':'battle',event:rest?'rest':'wild',routeId,done:false});}return nodes;}
function hoennNormanMissionReady293(s){const j=hoennWinona296(s)?s.hoenn260.chapter296?.normanArchive?.journey:s?.journey;return hoennNorman293(s)&&j?.progress===96&&hoennNodesMatch271(j,hoennNodes293())&&hoennJourney255({journey:j},'hoenn')&&j.progress===j.total&&HOENN_ROUTES293.every(id=>hoennInt255(s.routeWins?.[id],6,1e9));}
function hoennNormanCareProof293(s){const m=s.hoenn260?.chapter293?.careReport;return !!m&&hoennNormanMissionReady293(s)&&m.owner===s.profile?.id&&['habitat','partnership'].includes(m.choice)&&hoennInt255(m.at,s.hoenn260.chapter293.openedAt,Number.MAX_SAFE_INTEGER)&&Object.keys(m.routeWins||{}).length===3&&HOENN_ROUTES293.every(id=>m.routeWins[id]===s.routeWins[id]);}
function hoennNodes296(){const nodes=[];for(const routeId of HOENN_ROUTES296)for(let i=0;i<32;i++){const rest=[3,7,11,15,19,23,27,31].includes(i);nodes.push({index:nodes.length,type:rest?'event':'battle',event:rest?'rest':'wild',routeId,done:false});}return nodes;}
function hoennWinonaMissionReady296(s){const j=hoennTate299(s)?s.hoenn260.chapter299?.winonaArchive?.journey:s?.journey;return hoennWinona296(s)&&j?.progress===64&&j.progress===j.total&&hoennNodesMatch271(j,hoennNodes296())&&hoennJourney255({journey:j},'hoenn')&&HOENN_ROUTES296.every(id=>hoennInt255(s.routeWins?.[id],10,1e9));}
function hoennWinonaWeatherProof296(s){const m=s.hoenn260?.chapter296?.weatherReport;return !!m&&hoennWinonaMissionReady296(s)&&m.owner===s.profile?.id&&['canopy','sanctuary'].includes(m.choice)&&hoennInt255(m.at,s.hoenn260.chapter296.openedAt,Number.MAX_SAFE_INTEGER)&&Object.keys(m.routeWins||{}).length===2&&HOENN_ROUTES296.every(id=>m.routeWins[id]===s.routeWins[id]);}
function hoennWinonaProof296(s){const q=s.hoenn260?.chapter296?.gymClear;return hoennCompleteGym296(q,5,s.profile?.id,s.hoenn260.chapter296.openedAt)&&hoennWinonaWeatherProof296(s)&&!q.roster.some(x=>[...s.team,...(s.box||[])].some(p=>p.uid===x.uid));}
function hoennChapterTaskReady296(s){return hoennWallace301(s)?hoennWallaceMissionReady301(s):hoennTate299(s)?hoennTateMissionReady299(s):hoennWinona296(s)?hoennWinonaWeatherProof296(s):!hoennNorman293(s)||hoennNormanCareProof293(s);}
function hoennNodes299(){const nodes=[];for(const routeId of HOENN_ROUTES299)for(let i=0;i<32;i++){const rest=[3,7,11,15,19,23,27,31].includes(i);nodes.push({index:nodes.length,type:rest?'event':'battle',event:rest?'rest':'wild',routeId,done:false});}return nodes;}
function hoennTateRoutesReady299(s){const j=s?.journey;return hoennTate299(s)&&((s.campaign?.badges===6&&j?.stageKey==='gym:6')||(window.PokemonLacosDuel298===true&&s.campaign?.badges===7&&j?.stageKey==='postgame:0'))&&j?.progress===64&&j.progress===j.total&&hoennNodesMatch271(j,hoennNodes299())&&hoennJourney255({journey:j},'hoenn')&&hoennInt255(s.routeWins?.[HOENN_ROUTES299[0]],10,1e9)&&hoennInt255(s.routeWins?.[HOENN_ROUTES299[1]],12,1e9);}
const HOENN_TATE_REPORTS299=Object.freeze([['researchReport',['readings','listening']],['tideReport',['memory','observe']],['pairReport',['coverage','strategy']]]);
function hoennTateReportValid299(s,i){const c=s.hoenn260?.chapter299,entry=HOENN_TATE_REPORTS299[i],m=c?.[entry?.[0]],prev=i?c?.[HOENN_TATE_REPORTS299[i-1][0]]:null;return !!(entry&&m&&hoennTateRoutesReady299(s)&&m.owner===s.profile?.id&&entry[1].includes(m.choice)&&hoennInt255(m.at,prev?.at||c.openedAt,Number.MAX_SAFE_INTEGER)&&Object.keys(m.routeWins||{}).length===2&&HOENN_ROUTES299.every(id=>m.routeWins[id]===s.routeWins[id])&&(!i||hoennTateReportValid299(s,i-1)));}
function hoennTateMissionReady299(s){return hoennTateReportValid299(s,2);}
function hoennTateGate299(s){return !!(hoennTate299(s)&&s.campaign.badges===6&&hoennTateMissionReady299(s)&&!s.battle&&!s.field192?.job&&!s.hoenn260?.revisit286&&s.journey?.paused===true&&s.settings?.chain===false&&typeof qualificationEnabled184==='function'&&qualificationEnabled184(s)&&typeof qualificationMet184==='function'&&qualificationMet184(s));}
// Route-only gate. A future validated two-active bridge must replace this
// fail-closed proof guard; no single-battle shortcut or seventh badge.
function hoennTateTerminalProof299(s){return window.PokemonLacosDuel298===true&&s.campaign.badges===7&&hoennTateMissionReady299(s)&&hoennDuelFinalProof298(s);}
function hoennTateProof299(s){return hoennWallace301(s)?hoennTateArchive301(s):hoennTateTerminalProof299(s);}
function hoennTateArchive301(s){
 try{
 const a=s.hoenn260?.chapter301?.tateArchive,j=a?.journey,keys=Object.keys(a?.routeWins||{});
 if(!hoennWallace301(s)||![7,8].includes(s.campaign?.badges)||s.campaign?.league!==0||!a||typeof a!=='object'||Array.isArray(a)||!a.routeWins||typeof a.routeWins!=='object'||Array.isArray(a.routeWins)||!hoennInt255(s.hoenn260.chapter301.openedAt,a.chapter299?.gymClear?.at,Number.MAX_SAFE_INTEGER)||j?.region!=='hoenn'||j.stageKey!=='postgame:0'||j.stageType!=='postgame'||j.stageIndex!==0||j.paused!==true||j.progress!==64||j.total!==64||!Array.isArray(j.nodes)||j.nodes.some(n=>!n||typeof n!=='object'||Array.isArray(n))||!hoennJourney255({journey:j},'hoenn')||!hoennNodesMatch271(j,hoennNodes299())||keys.length!==21||!HOENN_ALL_ROUTES299.every(id=>Object.hasOwn(a.routeWins,id)&&hoennInt255(a.routeWins[id],0,1e9)&&a.routeWins[id]===s.routeWins[id])||JSON.stringify(a.chapter299)!==JSON.stringify(s.hoenn260.chapter299)||a.chapter299?.duel298!=null)return false;
 const projected={...s,campaign:{...s.campaign,badges:7},journey:j,routeWins:a.routeWins,route:HOENN_ROUTES299.at(-1),battle:null,hoenn260:{...s.hoenn260,chapter301:undefined}};
 return hoennTateTerminalProof299(projected)&&hoennWinonaArchive299(projected);
 }catch(_){return false;}
}
function hoennNodes301(){const nodes=[];for(const routeId of HOENN_ROUTES301)for(let i=0;i<32;i++){const rest=[3,7,11,15,19,23,27,31].includes(i);nodes.push({index:nodes.length,type:rest?'event':'battle',event:rest?'rest':'wild',routeId,done:false});}return nodes;}
function hoennWallaceRoutesReady301(s){const j=s?.journey;return hoennWallace301(s)&&j?.progress===64&&j.progress===j.total&&hoennNodesMatch271(j,hoennNodes301())&&hoennJourney255({journey:j},'hoenn')&&HOENN_ROUTES301.every(id=>hoennInt255(s.routeWins?.[id],12,1e9));}
const HOENN_WALLACE_REPORTS301=Object.freeze([['lakeReport',['margins','fishers']],['controlReport',['isolate','data']],['tideReport',['choice','partners']]]);
function hoennWallaceReportValid301(s,i){const c=s.hoenn260?.chapter301,entry=HOENN_WALLACE_REPORTS301[i],m=c?.[entry?.[0]],prev=i?c?.[HOENN_WALLACE_REPORTS301[i-1][0]]:null;return !!(entry&&m&&hoennWallaceRoutesReady301(s)&&m.owner===s.profile?.id&&entry[1].includes(m.choice)&&hoennInt255(m.at,prev?.at||c.openedAt,Number.MAX_SAFE_INTEGER)&&Object.keys(m.routeWins||{}).length===2&&HOENN_ROUTES301.every(id=>m.routeWins[id]===s.routeWins[id])&&(!i||hoennWallaceReportValid301(s,i-1)));}
function hoennWallaceMissionReady301(s){return hoennWallaceReportValid301(s,2);}
function hoennWallaceProof301(s){const q=s.hoenn260?.chapter301?.gymClear;return hoennCompleteGym296(q,7,s.profile?.id,s.hoenn260.chapter301.openedAt)&&hoennWallaceMissionReady301(s)&&!q.roster.some(x=>[...s.team,...(s.box||[])].some(p=>p.uid===x.uid));}

function hoennTateChooseWild299(r,pool){if(!(window.PokemonLacosTateRoute299===true&&HOENN_ROUTES299.includes(r.id))&&!(window.PokemonLacosWallace301===true&&HOENN_ROUTES301.includes(r.id)))return choice(pool);const weights=isNight()?r.nightWeights:r.dayWeights;const weighted=pool.flatMap(n=>Array.from({length:Math.max(1,Math.min(20,Number(weights?.[n])||1))},()=>n));return choice(weighted);}
function hoennGymProof271(q,leader){
 const stage=HOENN_GYMS255.findIndex(g=>g.leader===leader);return stage>=0&&stage<5&&!!q&&q.leader===leader&&q.version==null&&hoennInt255(q.at,1,Number.MAX_SAFE_INTEGER)&&hoennInt255(q.turns,1,10000)&&Array.isArray(q.defeated)&&q.defeated.length===3&&q.defeated.every((slot,i)=>slot===i);
}
function hoennGymProof265(s){return hoennGymProof271(s.hoenn260?.chapter265?.gymClear,'Roxanne');}
function hoennBrawlyProof271(s){return hoennGymProof271(s.hoenn260?.chapter271?.gymClear,'Brawly');}
function hoennWattsonProof276(s){return hoennGymProof271(s.hoenn260?.chapter276?.gymClear,'Wattson');}
function hoennFlanneryProof283(s){return hoennGymProof271(s.hoenn260?.chapter283?.gymClear,'Flannery');}
function hoennNormanProof293(s){return hoennGymProof271(s.hoenn260?.chapter293?.gymClear,'Norman')&&hoennNormanCareProof293(s);}
function hoennNodesMatch271(j,expected){return j?.total===expected.length&&j.nodes.every((n,i)=>n.routeId===expected[i].routeId&&n.type===expected[i].type&&n.event===expected[i].event);}
function hoennRoxanneArchive271(s){
 const a=s.hoenn260?.chapter271?.roxanneArchive,j=a?.journey,keys=Object.keys(a?.routeWins||{});
 return !!a&&j?.region==='hoenn'&&j.stageKey==='postgame:0'&&hoennJourney255({journey:j},'hoenn')&&j.progress===j.total&&hoennNodesMatch271(j,hoennNodes265(true))&&keys.length===3&&HOENN_ROUTES265.every(id=>a.routeWins[id]===s.routeWins[id])&&JSON.stringify(a.chapter265)===JSON.stringify(s.hoenn260.chapter265)&&hoennGymProof265(s);
}
function hoennBrawlyArchive276(s){
 const a=s.hoenn260?.chapter276?.brawlyArchive,j=a?.journey,keys=Object.keys(a?.routeWins||{});
 return !!a&&j?.region==='hoenn'&&j.stageKey==='postgame:0'&&hoennJourney255({journey:j},'hoenn')&&j.progress===j.total&&hoennNodesMatch271(j,hoennNodes271())&&keys.length===6&&HOENN_ALL_ROUTES271.every(id=>a.routeWins[id]===s.routeWins[id])&&JSON.stringify(a.chapter271)===JSON.stringify(s.hoenn260.chapter271)&&hoennBrawlyProof271(s)&&hoennRoxanneArchive271(s);
}
function hoennWattsonArchive283(s){const a=s.hoenn260?.chapter283?.wattsonArchive,j=a?.journey,keys=Object.keys(a?.routeWins||{});return !!a&&j?.region==='hoenn'&&j.stageKey==='postgame:0'&&hoennJourney255({journey:j},'hoenn')&&j.progress===j.total&&hoennNodesMatch271(j,hoennNodes276())&&keys.length===10&&HOENN_ALL_ROUTES276.every(id=>a.routeWins[id]===s.routeWins[id])&&JSON.stringify(a.chapter276)===JSON.stringify(s.hoenn260.chapter276)&&hoennWattsonProof276(s)&&hoennBrawlyArchive276(s);}
function hoennFlanneryArchive293(s){const a=s.hoenn260?.chapter293?.flanneryArchive,j=a?.journey,keys=Object.keys(a?.routeWins||{});return !!a&&j?.region==='hoenn'&&j.stageKey==='postgame:0'&&hoennJourney255({journey:j},'hoenn')&&j.progress===j.total&&hoennNodesMatch271(j,hoennNodes283())&&keys.length===14&&HOENN_ALL_ROUTES283.every(id=>a.routeWins[id]===s.routeWins[id])&&JSON.stringify(a.chapter283)===JSON.stringify(s.hoenn260.chapter283)&&hoennFlanneryProof283(s)&&hoennWattsonArchive283(s);}
function hoennNormanArchive296(s){const a=s.hoenn260?.chapter296?.normanArchive,j=a?.journey,keys=Object.keys(a?.routeWins||{});return !!a&&j?.region==='hoenn'&&j.stageKey==='postgame:0'&&hoennJourney255({journey:j},'hoenn')&&j.progress===j.total&&hoennNodesMatch271(j,hoennNodes293())&&keys.length===17&&HOENN_ALL_ROUTES293.every(id=>a.routeWins[id]===s.routeWins[id])&&JSON.stringify(a.chapter293)===JSON.stringify(s.hoenn260.chapter293)&&hoennNormanProof293(s)&&hoennFlanneryArchive293(s);}
function hoennWinonaArchive299(s){const a=s.hoenn260?.chapter299?.winonaArchive,j=a?.journey,keys=Object.keys(a?.routeWins||{});return !!a&&j?.region==='hoenn'&&j.stageKey==='postgame:0'&&hoennJourney255({journey:j},'hoenn')&&j.progress===j.total&&hoennNodesMatch271(j,hoennNodes296())&&keys.length===19&&HOENN_ALL_ROUTES296.every(id=>a.routeWins[id]===s.routeWins[id])&&JSON.stringify(a.chapter296)===JSON.stringify(s.hoenn260.chapter296)&&hoennWinonaProof296(s)&&hoennNormanArchive296(s);}
function hoennSnapshot260(s){
 return {regional:hoennArchive255(s),sandbox221:hoennClone255(s.sandbox221)};
}
function hoennValidArchive260(a,s){
 const r=a?.regional,old=a?.sandbox221,k=s?.regionRecords196?.records?.kanto;
 return r?.region==='johto'&&r.owner===s.profile?.id&&r.campaign?.badges===8&&r.campaign?.league===5&&r.route==='johto:silver-mountain'&&r.journey?.region==='johto'&&r.journey?.stageKey==='postgame:0'&&hoennJourney255({journey:r.journey},'johto')&&old?.version===1&&old.owner===s.profile?.id&&[152,155,158].includes(old.initialId)&&hoennJohtoStoryComplete255({sandbox221:old})&&JSON.stringify(r.johtoStory)===JSON.stringify(old.story240)&&k?.owner===r.owner&&k.campaign?.badges===8&&k.campaign?.league===5&&k.story?.epilogueRead===true&&Array.isArray(r.party)&&r.party.includes(r.leader)&&hoennUnique255(r.party)&&r.party.every(uid=>s.box?.some(p=>p.uid===uid&&p.originRegion187==='johto'));
}
function hoennGymRosterValid265(b){
 const g=HOENN_GYMS255[b.stage]?.teamProposed,r=b.aiRoster75;if(!g)return false;
 if(b.stage>=5)return hoennLedgerLive296(b,hoennExpectedGym296(b.stage),b===hoennKOTransaction296);
 if(!r)return b.index===0&&b.turn===0;
 if(!Array.isArray(r.reserve)||r.reserve.length!==g.length||!Array.isArray(r.defeated)||!hoennUnique255(r.defeated)||r.defeated.some(i=>!hoennInt255(i,0,g.length-1)))return false;
 const uids=[b.enemy.uid];
 for(let i=0;i<g.length;i++){
  const p=r.reserve[i];
  if(i===b.index||r.defeated.includes(i)){if(p!=null)return false;continue;}
  if(!p||p.n!==g[i][0]||p.lv!==g[i][1]||p.shiny!==false||!hoennUid255(p.uid)||!Number.isFinite(p.hp)||p.hp<=0)return false;
  uids.push(p.uid);
 }
 return hoennUnique255(uids)&&(!r.defeated.includes(b.index)||b.enemy.hp<=0);
}
// Completed route nodes are proof of access; both archived journeys are separately validated.
function hoennRevisitEnabled286(){return hoennEnabled260()&&window.PokemonLacosHoennIntegration290===true&&window.PokemonLacosHoennRevisit286===true}
function hoennVisitedRoutes286(s){
 if(!hoennRevisitEnabled286()||s?.activeRegion188!=='hoenn')return [];
 const journeys=[s.hoenn260?.chapter271?.roxanneArchive?.journey,s.hoenn260?.chapter276?.brawlyArchive?.journey,s.hoenn260?.chapter283?.wattsonArchive?.journey,s.hoenn260?.chapter293?.flanneryArchive?.journey,s.hoenn260?.chapter296?.normanArchive?.journey,s.hoenn260?.chapter299?.winonaArchive?.journey,s.hoenn260?.chapter301?.tateArchive?.journey,s.hoenn260?.chapter303?.wallaceArchive?.journey,...(s.hoenn260?.chapter303?.clears||[]).map(q=>q?.routeArchive?.journey),s.journey];
 const ids=new Set();
 for(const j of journeys){if(!Array.isArray(j?.nodes))continue;for(const id of new Set(j.nodes.map(n=>n.routeId))){if(j.nodes.filter(n=>n.routeId===id).every(n=>n.done===true))ids.add(id);}}
 return (hoennLeague303(s)?[...HOENN_ALL_ROUTES301,HOENN_ROUTE303]:hoennWallace301(s)?HOENN_ALL_ROUTES301:hoennTate299(s)?HOENN_ALL_ROUTES299:hoennWinona296(s)?HOENN_ALL_ROUTES296:hoennNorman293(s)?HOENN_ALL_ROUTES293:HOENN_ALL_ROUTES283).filter(id=>ids.has(id)&&hoennPool260(id,s).length>0);
}
function hoennRevisitState286(s){
 const x=s?.hoenn260?.revisit286;
 return !!(hoennRevisitEnabled286()&&!s?.field192?.job&&x?.version===1&&hoennInt255(x.openedAt,1,Number.MAX_SAFE_INTEGER)&&s.route===x.route&&hoennVisitedRoutes286(s).includes(x.route)&&(hoennExtended265(s)?hoennStageRoutes276(s):[HOENN_ROUTE260]).includes(x.returnRoute)&&typeof x.captureAll==='boolean'&&typeof x.returnAutoCapture==='boolean'&&s.settings?.autoCapture===x.captureAll&&s.settings?.chain===false&&s.journey?.paused===true);
}
// DEV295: new, ordinary wild generation only. Existing captures and legacy in-flight
// encounters are never rescaled. Preparation battles and leader rosters are not wild capture sources.
// Bootstrap validation precedes xp105.js and expedition13.js. Mirror their pure
// level-cap/retry formulas here, so cold saves with marked encounters never
// depend on functions loaded after game.js.
function hoennLevelCap295(s){
 const badges=Math.max(0,Math.min(8,Math.floor(Number(s?.campaign?.badges)||0))),league=Math.max(0,Math.min(5,Math.floor(Number(s?.campaign?.league)||0)));
 return badges<8?20+badges*10:95+league;
}
function hoennRetryRelief295(s){
 const j=s?.journey,r=j?.retry105,depth=r&&r.index===j.progress&&Number.isInteger(r.count)?Math.min(100,Math.max(0,r.count)):0;
 return Math.min(4,2*Math.floor(depth/2));
}
function hoennOrdinaryRange295(r,s,relief=0){
 if(!r||!Array.isArray(r.levels)||r.levels.length!==2||!hoennInt255(r.levels[0],1,100)||!hoennInt255(r.levels[1],r.levels[0],100)||!hoennInt255(relief,0,4))return null;
 const lo=Math.max(1,r.levels[0]-relief),rawHi=Math.max(1,r.levels[1]-relief),cap=window.PokemonLacosUnified295===true?hoennLevelCap295(s):100,hi=Math.min(rawHi,cap);
 return hoennInt255(cap,1,100)&&lo<=hi?[lo,hi]:null;
}
function hoennSourceRange295(r,s,relief=0){
 if(window.PokemonLacosUnified295!==true)return {};
 const range=hoennOrdinaryRange295(r,s,relief);return range?{levelRule:295,levelRelief:relief,levelRange:range}:{};
}
function hoennSourceLevelValid295(b,s,relief=0){
 const x=b?.hoennSource260;
 // Unmarked previous saves predate this rule; the existing legacy validator stays intact.
 if(x?.levelRule==null)return x?.levelRange==null&&x?.levelRelief==null;
 if(window.PokemonLacosUnified295!==true||x.levelRule!==295||x.levelRelief!==relief)return false;
 const r=hoennRoute255(x.route),range=hoennOrdinaryRange295(r,s,relief);
 return !!(range&&Array.isArray(x.levelRange)&&x.levelRange.length===2&&range.every((n,i)=>n===x.levelRange[i])&&hoennInt255(b?.enemy?.lv,range[0],range[1]));
}
function hoennRevisitBattle286(b,s){
 const r=hoennRoute255(s.route);
 return !!(hoennRevisitState286(s)&&b?.hoennRevisit286===true&&b.region188==='hoenn'&&b.kind==='wild'&&b.journeyNode===false&&b.journeyTrainer===false&&b.journeyIndex==null&&b.journeyEvent==null&&!b.prep184&&!b.expedition106&&!b.aiRoster75&&!b.investigation91&&!b.events85&&!b.raid124Token&&!b.rematch103&&!b.tower100&&!b.storyFinal97&&!b.routeTrainer86&&b.hoennSource260?.route===s.route&&r&&(b.hoennSource260?.method==='wild'&&!b.hoennRare317&&!b.hoennRare322&&hoennPool260(s.route,s).includes(b.enemy?.n)||window.PokemonLacosRare317===true&&typeof hoennRareBattle317==='function'&&hoennRareBattle317(b,s)||window.PokemonLacosRare322===true&&typeof hoennRareBattle322==='function'&&hoennRareBattle322(b,s))&&hoennInt255(b.enemy?.lv,r.levels[0],r.levels[1])&&hoennSourceLevelValid295(b,s,0)&&![...s.team,...(s.box||[])].some(p=>p.uid===b.enemy.uid));
}
// Early shape validation: no dependency on the late field module or recursive regional catalog.
function hoennFieldEnabled290(s){return hoennEnabled260()&&window.PokemonLacosHoennIntegration290===true&&window.PokemonLacosHoennField288===true&&s?.activeRegion188==='hoenn';}
function hoennFieldActive290(s){return !!(hoennFieldEnabled290(s)&&s.field192?.job);}
function hoennFieldShape290(s){
 const x=s.field192?.job;if(!x)return true;if(s.field192.version!==1)return false;
 if(!hoennFieldEnabled290(s)||s.hoenn260?.revisit286||s.battle||s.captureRules16?.awaitingStock||s.investigation91||s.raid124?.current||s.tower100?.queued||s.rematch103?.queued!=null||s.finalQueue108||!hoennExtended265(s)||hoennTerminal271(s)||s.journey?.stageKey!==(hoennLeague303(s)?'league:'+s.campaign.league:'gym:'+hoennCurrentStage271(s))||s.journey?.progress!==s.journey?.total||s.settings?.chain!==false||s.journey?.paused!==true||x.owner!==s.profile?.id||x.region!=='hoenn'||x.stage!==s.journey.stageKey||!hoennStageRoutes276(s).includes(x.route)||!hoennInt255(x.minutes,15,480)||x.minutes%3||!hoennInt255(x.start,1,Number.MAX_SAFE_INTEGER)||x.end!==x.start+x.minutes*60000||!Number.isSafeInteger(x.end)||typeof x.chain!=='boolean'||typeof x.paused!=='boolean')return false;
 if(!Array.isArray(x.team)||x.team.length<1||x.team.length>6||!hoennUnique255(x.team.map(p=>p?.uid))||x.team.some(p=>!hoennUid255(p?.uid)||!hoennOwnedAllowed265(p.n,s)||!Number.isFinite(p.hp)||p.hp<=0||!hoennInt255(p.lv,1,100)||typeof p.shiny!=='boolean'||p.originRegion187!=='hoenn'))return false;
 const live=s.team.filter(p=>p.hp>0).map(p=>p.uid).sort(),snapshot=x.team.map(p=>p.uid).sort();
 return JSON.stringify(live)===JSON.stringify(snapshot)&&Array.isArray(x.seen)&&x.seen.length<=1025&&hoennUnique255(x.seen)&&x.seen.every(n=>Number.isInteger(n)&&s.seen?.includes(n))&&x.seen.some(n=>hoennPool260(x.route,s).includes(n));
}
function sandboxHoenn260(s) {
 if(window.PokemonLacosShedShell322===true&&(typeof hoennShellShape322!=='function'||!hoennShellShape322(s)))return false;
 if(window.PokemonLacosRare322===true&&(typeof hoennRareShape322!=='function'||!hoennRareShape322(s)))return false;
 if(s?.hoenn260?.rare322!=null&&window.PokemonLacosRare322!==true)return false;
 if(s?.hoenn260?.rare322?.active&&s?.hoenn260?.rare317?.active)return false;
 if(window.PokemonLacosRare317===true&&(typeof hoennRareShape317!=='function'||!hoennRareShape317(s)))return false;
 if(s?.hoenn260?.rare317!=null&&window.PokemonLacosRare317!==true)return false;
 if(window.PokemonLacosAcq310===true&&!hoennStoneLedgerValid310(s))return false;
 if(hoennLeague303(s))return hoennLeagueShape303(s);
 if(s?.hoenn260?.chapter303!=null)return false;
 if(!hoennEnabled260()||s?.activeRegion188!=='hoenn'||s.hoenn260?.version!==1||s.hoenn260.owner!==s.profile?.id||!HOENN_STARTERS255.has(s.hoenn260.initialId)||s.sandbox221||s.campaign?.league!==0||!Array.isArray(s.team)||!s.team.every(p=>p.originRegion187==='hoenn'&&hoennOwnedAllowed265(p.n,s))||!hoennValidArchive260(s.hoenn260.johtoArchive,s)||s.regionPractice215?.owner!==s.profile?.id)return false;
 const j=s.journey,b=s.battle,expanded=hoennExtended265(s),brawly=hoennBrawly271(s),wattson=hoennWattson276(s),flannery=hoennFlannery283(s),norman=hoennNorman293(s),winona=hoennWinona296(s),tate=hoennTate299(s),wallace=hoennWallace301(s),ids=wallace?HOENN_ALL_ROUTES301:tate?HOENN_ALL_ROUTES299:winona?HOENN_ALL_ROUTES296:norman?HOENN_ALL_ROUTES293:flannery?HOENN_ALL_ROUTES283:wattson?HOENN_ALL_ROUTES276:brawly?HOENN_ALL_ROUTES271:expanded?HOENN_ROUTES265:[HOENN_ROUTE260],badges=s.campaign?.badges,stage=hoennCurrentStage271(s),terminal=badges===stage+1,stageRoutes=expanded?hoennStageRoutes276(s):ids;
 const revisit=s.hoenn260.revisit286,excluded=s.hoenn260.revisitExcluded286;
 if(revisit!=null&&!hoennRevisitState286(s)||excluded!=null&&(!hoennRevisitEnabled286()||!Array.isArray(excluded)||!hoennUnique255(excluded)||excluded.some(n=>!(hoennLeagueOwned303(s)&&HOENN_LEAGUE_OLDER303.includes(n)||HOENN_PREVIEW_IDS260.includes(n)||hoennLegacyNormanSpecies293(n,s)||hoennLegacyTateSpecies299(n,s)||hoennLegacyWallaceSpecies301(n,s))||!s.caught?.includes(n))))return false;
 if(window.PokemonLacosHoennIntegration290===true&&!hoennFieldShape290(s))return false;
 if(!revisit&&!stageRoutes.includes(s.route)||!hoennInt255(badges,stage,expanded?stage+1:0)||expanded&&!hoennInt255(s.hoenn260.chapter265.openedAt,1,Number.MAX_SAFE_INTEGER)||badges>=1&&!hoennGymProof265(s)||brawly&&(!hoennInt255(s.hoenn260.chapter271.openedAt,1,Number.MAX_SAFE_INTEGER)||!hoennRoxanneArchive271(s))||badges>=2&&!hoennBrawlyProof271(s)||wattson&&(!expanded||!brawly||!hoennInt255(s.hoenn260.chapter276.openedAt,1,Number.MAX_SAFE_INTEGER)||!hoennBrawlyArchive276(s))||badges>=3&&!hoennWattsonProof276(s)||flannery&&(!expanded||!brawly||!wattson||!hoennInt255(s.hoenn260.chapter283.openedAt,1,Number.MAX_SAFE_INTEGER)||!hoennWattsonArchive283(s))||badges>=4&&!hoennFlanneryProof283(s)||s.hoenn260.chapter293!=null&&!norman||norman&&(!expanded||!brawly||!wattson||!flannery||!hoennInt255(s.hoenn260.chapter293.openedAt,1,Number.MAX_SAFE_INTEGER)||!hoennFlanneryArchive293(s)||s.hoenn260.chapter293.careReport!=null&&!hoennNormanCareProof293(s))||badges>=5&&!hoennNormanProof293(s)||s.hoenn260.chapter296!=null&&!winona||winona&&(!norman||!hoennInt255(s.hoenn260.chapter296.openedAt,s.hoenn260.chapter293.openedAt,Number.MAX_SAFE_INTEGER)||!hoennNormanArchive296(s)||s.hoenn260.chapter296.weatherReport!=null&&!hoennWinonaWeatherProof296(s))||badges>=6&&!hoennWinonaProof296(s)||s.hoenn260.chapter299!=null&&!tate||tate&&(!winona||(!wallace&&badges!==6&&badges!==7)||!hoennInt255(s.hoenn260.chapter299.openedAt,s.hoenn260.chapter296.openedAt,Number.MAX_SAFE_INTEGER)||!hoennWinonaArchive299(s)||!wallace&&HOENN_TATE_REPORTS299.some(([key],i)=>s.hoenn260.chapter299[key]!=null&&!hoennTateReportValid299(s,i))||!hoennDuelShape298(s)||badges===6&&s.hoenn260.chapter299.gymClear!=null||badges>=7&&(s.hoenn260.chapter299.duel298!=null||!hoennTateProof299(s)))||s.hoenn260.chapter301!=null&&!wallace||wallace&&(!tate||(badges!==7&&badges!==8)||!hoennInt255(s.hoenn260.chapter301.openedAt,s.hoenn260.chapter299.openedAt,Number.MAX_SAFE_INTEGER)||HOENN_WALLACE_REPORTS301.some(([key],i)=>s.hoenn260.chapter301[key]!=null&&!hoennWallaceReportValid301(s,i)))||badges===8&&!hoennWallaceProof301(s))return false;
 // A complete proof is not accepted before the actual badge transaction.
 if(wallace&&badges===7&&s.hoenn260.chapter301.gymClear!=null&&(!b||b!==hoennKOTransaction296||!hoennWallaceProof301(s)))return false;
 if(winona&&badges===5&&s.hoenn260.chapter296.gymClear!=null&&(!b||b!==hoennKOTransaction296||!hoennWinonaProof296(s)))return false;
 if(tate&&s.hoenn260.chapter299.duel298!=null&&window.PokemonLacosDuelReady298===true&&(!qualificationEnabled184(s)||!qualificationMet184(s)))return false;
 if(!j&&s!==hoennDraft260)return false;
 if(!hoennUid255(s.hoenn260.initialUid)||![...s.team,...(s.box||[])].some(p=>p.uid===s.hoenn260.initialUid&&p.originRegion187==='hoenn'&&p.n>=s.hoenn260.initialId&&p.n<=s.hoenn260.initialId+2))return false;
 if(s.box?.some(p=>p.originRegion187==='hoenn'&&!hoennOwnedAllowed265(p.n,s))||s.box?.some(p=>p.n>=252&&p.originRegion187!=='hoenn'))return false;
 if([...(s.caught||[]),...(s.shinyCaught||[])].some(n=>n>=252&&!hoennOwnedAllowed265(n,s)))return false;
 const chapter=hoennChapter271(s);if(expanded&&((chapter.extraPracticeRemaining!=null&&!hoennInt255(chapter.extraPracticeRemaining,0,10))||(chapter.retryDecision!=null&&typeof chapter.retryDecision!=='boolean')))return false;
 if(Object.keys(s.routeWins||{}).length!==ids.length||ids.some(id=>!hoennInt255(s.routeWins[id],0,1e9)))return false;
 const expected=wallace?hoennNodes301():tate?hoennNodes299():winona?hoennNodes296():norman?hoennNodes293():flannery?hoennNodes283():wattson?hoennNodes276():brawly?hoennNodes271():hoennNodes265(expanded);
 if(j&&(j.region!=='hoenn'||!(j.stageKey==='gym:'+stage||terminal&&j.stageKey==='postgame:0')||!hoennJourney255(s,'hoenn')||!hoennNodesMatch271(j,expected)||expanded&&!brawly&&j.progress<8||terminal&&j.progress!==j.total))return false;
 if(b&&revisit){if(!hoennRevisitBattle286(b,s))return false;}else if(b){
  if(b.hoennRevisit286!=null)return false;
  const proof=hoennStageProof276(s),g=HOENN_GYMS255[stage].teamProposed,settling=b.kind==='gym'&&b.enemy?.hp===0&&b.index===g.length-1&&proof&&(stage>=5?hoennSettlingGym296(b,hoennExpectedGym296(stage),chapter.gymClear,s.profile?.id,chapter.openedAt):Array.isArray(b.aiRoster75?.reserve)&&b.aiRoster75.reserve.length===g.length&&b.aiRoster75.reserve.every(p=>p==null));
  if(b.region188!=='hoenn'||badges!==stage&&!settling)return false;
  if(b.kind==='gym'){
   if(tate&&!wallace)return false;
   if(stage>=5&&(b.hoennGym296?.roster!=null&&!Array.isArray(b.hoennGym296.roster)||(b.hoennGym296?.roster||[b.enemy]).some(x=>!x||[...s.team,...(s.box||[])].some(p=>p.uid===x.uid))))return false;
   if(!expanded||!hoennChapterTaskReady296(s)||j?.progress!==j?.total||b.stage!==stage||!hoennInt255(b.index,0,g.length-1)||b.journeyNode||b.enemy?.shiny||(!settling&&(b.enemy?.n!==g[b.index][0]||b.enemy?.lv!==g[b.index][1]||!hoennGymRosterValid265(b)))||(settling&&!g.some(([n,lv])=>b.enemy.n===n&&b.enemy.lv===lv)))return false;
  }else if(b.prep184){
   if(!expanded||j?.progress!==j?.total||b.kind!=='wild'||b.journeyNode||!b.journeyTrainer||b.enemy?.shiny||b.prep184.stage!=='gym:'+stage||b.prep184.route!==s.route||!hoennPool260(s.route,s).includes(b.enemy?.n))return false;
  }else if(b.kind!=='wild'||b.journeyTrainer||!b.journeyNode||b.journeyEvent!=='wild'||b.journeyIndex!==j?.progress||j?.nodes?.[j.progress]?.routeId!==s.route||!hoennPool260(s.route,s).includes(b.enemy?.n)||b.hoennSource260?.route!==s.route||b.hoennSource260?.method!=='wild'||!hoennSourceLevelValid295(b,s,hoennBrawly271(s)?hoennRetryRelief295(s):0))return false;
 }
 return (!s.idle177?.stamp||s.idle177.stamp.region==='hoenn')&&!s.idle177?.queued&&(!Array.isArray(s.idle177?.receipts)||s.idle177.receipts.every(r=>!r.region||['kanto','johto','hoenn'].includes(r.region)));
}
function hoennRegistry260(){
 const out={species:{},stats:{},yields:{}};
 for(const n of HOENN_PREVIEW_IDS260){const r=hoennRow255(n),b=r.baseStats,c=r.typeCode;out.species[n]={num:n,name:r.name,code:c,type:[...c].map(t=>types[t]).join(' / '),hp:b[0],atk:b[1],def:b[2],move:moves[c[0]],color:colors[c[0]],wild:false};out.stats[n]=b.slice();out.yields[n]=r.evYield.slice();}
 return out;
}
