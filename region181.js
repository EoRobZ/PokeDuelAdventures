'use strict';
// Isolated regional foundation. The live season remains Kanto. Ranges are
// generation collection groups, not geographical origin of every species.
const REGIONS181=Object.freeze([
 ['kanto','Kanto',1,151],['johto','Johto',152,251],['hoenn','Hoenn',252,386],
 ['sinnoh','Sinnoh',387,493],['unova','Unova',494,649],['kalos','Kalos',650,721],
 ['alola','Alola',722,809],['galar','Galar / Hisui',810,905],['paldea','Paldea',906,1025]
].map(([id,name,first,last],i)=>Object.freeze({id,name,first,last,total:last-first+1,season:i+1})));
const REGION_RELEASE181=Object.freeze({kanto:true}); // cannot be bypassed by save content
function regionOf181(n){return Number.isInteger(n)?REGIONS181.find(r=>n>=r.first&&n<=r.last)||null:null;}
function regionBy181(id){return REGIONS181.find(r=>r.id===id)||null;}
function inRegion181(n,id){return regionOf181(n)?.id===id;}
function regionContentEnabled181(n,s=typeof state==='undefined'?null:state){const r=regionOf181(n);return !!r&&(REGION_RELEASE181[r.id]===true||(r.id==='johto'&&window.PokemonLacosJohtoSandbox221===true)||(hoennUnlockedSpecies265(n,s)&&s?.activeRegion188==='hoenn'));}
function regionIds181(values,id='kanto'){return [...new Set((Array.isArray(values)?values:[]).filter(n=>inRegion181(n,id)))];}
function regionSpeciesIds181(id='kanto',db=DB){return Object.keys(db).map(Number).filter(n=>inRegion181(n,id));}
function playableSpeciesIds181(db=DB){return Object.keys(db).map(Number).filter(n=>regionContentEnabled181(n));}
function regionDexStats181(s,id='kanto',shiny=false){
 const r=regionBy181(id);if(!r)throw RangeError('Região desconhecida');
 const caught=regionIds181(shiny?s.shinyCaught:s.caught,id);
 const seen=regionIds181([...(Array.isArray(shiny?s.shinySeen24:s.seen)?(shiny?s.shinySeen24:s.seen):[]),...caught],id);
 return {caught,seen,count:caught.length,seenCount:seen.length,total:r.total,percent:Math.round(caught.length/r.total*1000)/10};
}
function kantoDexCount181(s,shiny=false){return regionDexStats181(s,'kanto',shiny).count;}
function kantoStoryGate181(s){
 const c=s.campaign||{},story=s.story97||{};
 return c.badges===8&&c.league===5&&story.returned===true&&story.finalWon===true&&Array.isArray(story.read)&&story.read.includes('epilogue');
}
function regionLocked181(id,s){if(id==='kanto')return false;return REGION_RELEASE181[id]!==true||!kantoStoryGate181(s);}
function regionKey181(id,key){if(!regionBy181(id)||typeof key!=='string'||!/^[-a-z0-9]+$/.test(key))throw RangeError('Chave regional inválida');return id+':'+key;}

// Optional legacy Shiny arrays must not silently discard valid future-season
// records on a downgraded or locked build. Unknown malformed fields retain
// their existing normalization policy; recognized but unavailable IDs block.
function hasLockedRegionalRecords181(s){return [s?.shinyCaught,s?.shinySeen24,s?.shinyDexSeen20].some(a=>Array.isArray(a)&&a.some(n=>regionOf181(n)&&!regionContentEnabled181(n,s)));}
