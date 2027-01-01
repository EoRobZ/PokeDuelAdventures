'use strict';
// DEVELOPER REHEARSAL ONLY: this module has no game action, persistence or
// registry activation. It resolves an actual regional pool from the source
// catalogue, never from Kanto's fallback or unfiltered Johto roster tables.
function johtoHabitat214(routeId,context,weather='Sol',node='wild',stateSnapshot=state){
 if(!johtoContext206(context)||!['wild','rare'].includes(node)||!Number.isInteger(context.hour)||context.hour<0||context.hour>23)return null;
 const route=JOHTO_CATALOG194.routes.find(r=>r.id===routeId);
 if(!route||context.badges<(route.badge||0)||context.league<(route.league||0))return null;
 const t=johtoTime206(context.hour),key=weather==='Chuva'?'rain':t==='night'?'night':'day';
 const rows=JOHTO_ROWS199.filter(x=>x.source.habitat===routeId||x.source.wildAfterQuest===routeId);
 const check=(n,method)=>johtoAcquire206(n,{...context,method,habitat:routeId,verifiedSource:method==='rare'?'rare':undefined}).ok;
 // Kanto species in this route retain existing fossil/legendary/companion
 // restrictions. No use of Kanto's generic rare pool; no route fallback.
 const ordinaryKanto=(route[key]||[]).filter(n=>n<152&&DB[n]&&storyWildUnlocked143(n,stateSnapshot)&&!isPatrolFossil129(n)&&!LEGENDARY_IDS_13.has(n)&&n!==149);
 const ordinaryJohto=rows.filter(row=>check(row.id,'wild')).map(row=>row.id);
 const ordinary=[...new Set([...ordinaryKanto,...ordinaryJohto])];
 // A rare node is a genuine verified source only for the specific species
 // assigned here by the Johto catalogue. If none, keep the ordinary pool.
 const rare=node==='rare'?rows.filter(row=>route.specialSources?.some(x=>x.id===row.id&&x.method==='rare')&&check(row.id,'rare')).map(row=>row.id):[];
 return {route:routeId,method:rare.length?'rare':'wild',species:rare.length?rare:ordinary,ordinary,rare};
}

// Ordinary pool for an offline window spanning different weather/hours.
// Uses only already-known opponents when the engine intersects q.seen.
function johtoOfflinePool221(r,s=state){
 if(!sandboxRegion221(s))return [];
 const c={rehearsal:true,region:'johto',badges:s.campaign.badges,league:s.campaign.league,initialId:s.sandbox221.initialId,completedQuests:JOHTO_ROWS199.filter(x=>x.source.method==='companion-expedition'&&s.companion136?.claimed?.[x.source.quest]?.n===x.id).map(x=>x.source.quest)};
 return [...new Set([5,8,13,20].flatMap(hour=>['Sol','Chuva'].flatMap(w=>johtoHabitat214(r.id,{...c,hour},w,'wild',s)?.ordinary||[])))];
}
