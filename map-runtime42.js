'use strict';
(()=>{try{const edits=MapBuilder42.check(globalThis.LACOS_MAPAS_ATIVOS||{}), oldLayout=Chapter20.layout, oldPortals=Geography24.portals;
 for(const [k,m] of Object.entries(edits)){const i=+k;Chapter20.people[i].splice(0,Chapter20.people[i].length,...m.people);for(const b of m.buildings){const target=Chapter20.buildings.find(a=>a.map===i&&a.id===b.id);if(target)Object.assign(target,b);}}
 Chapter20.layout=i=>edits[i]?edits[i].terrain.map(r=>r.slice()):oldLayout(i);
 Geography24.portals=i=>(edits[i]?.portals||oldPortals(i)).map(p=>{const back=(edits[p.map]?.portals||oldPortals(p.map)).find(a=>a.map===i);return {...p,target:back?Geography24.edge(p.map,back.side,back.p,1):p.target};});
 Geography24.transition=Chapter20.transition=(i,x,y)=>{for(const p of Geography24.portals(i)){const [a,b]=Geography24.edge(i,p.side,p.p);if(['W','E'].includes(p.side)?x===a&&Math.abs(y-b)<=1:y===b&&Math.abs(x-a)<=1)return{map:p.map,x:p.target[0],y:p.target[1]};}return null;};
 globalThis.LacosCollision42=(i,x,y,t)=>edits[i]?.collision?.[x+','+y]??Geography24.blocked.has(t);
 console.info('Map Builder 4.2: mapas ativos',Object.keys(edits));
 }catch(e){console.error('Mapas personalizados rejeitados; originais mantidos.',e);}})();
