'use strict';
(()=>{
 try{
  const pack=Array.isArray(globalThis.LACOS_MAPAS_WORLDCREATOR44)?globalThis.LACOS_MAPAS_WORLDCREATOR44:[];
  if(!pack.length){globalThis.LacosWorldCreatorRuntime44={registered:0,baseCount:Chapter20.names.length};return;}
  const tileTypes=new Set(['plain','grass','tree','rock','water','path','paving','fence','sand','bridge','earth','gravel','mineral','shorepath','house']);
  const allowedKinds=new Set(['talk','heal','shop']);
  const clone=v=>JSON.parse(JSON.stringify(v));
  const opposite={W:'E',E:'W',N:'S',S:'N'};
  const baseCount=Chapter20.names.length;
  const basePortals=Geography24.portals.bind(Geography24);
  const baseTransition=Geography24.transition.bind(Geography24);
  const baseLayout=Chapter20.layout.bind(Chapter20);
  const baseHint=typeof Geography24.hint==='function'?Geography24.hint.bind(Geography24):()=>'';
  const baseHabitat=typeof Geography24.habitat==='function'?Geography24.habitat.bind(Geography24):()=>false;
  const baseEncounterArea=typeof globalThis.encounterArea==='function'?globalThis.encounterArea.bind(globalThis):()=>null;
  const sizes=Geography24.sizes;
  const validSide=s=>['W','E','N','S'].includes(s);
  const point=(m,x,y)=>Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&y>=0&&x<m.w&&y<m.h;
  const edge=(m,side,p,inset=0)=>side==='W'?[inset,p]:side==='E'?[m.w-1-inset,p]:side==='N'?[p,inset]:[p,m.h-1-inset];
  const habitatTiles=new Set(['grass','sand','mineral','earth','gravel']);
  const reservedSpecies=new Set([144,145,146,149,150,151]);
  const encounterPresets={
   forest:{habitatTile:'grass',levels:[2,5],common:[16,19,10,13],uncommon:[21],rare:[29,32]},
   coast:{habitatTile:'sand',levels:[5,8],common:[72,98,116],uncommon:[86,118],rare:[120]},
   cave:{habitatTile:'mineral',levels:[8,12],common:[74,41,27],uncommon:[50,66],rare:[95]},
   volcano:{habitatTile:'earth',levels:[10,15],common:[74,27,56],uncommon:[66,95],rare:[126]},
   mixed:{habitatTile:'grass',levels:[4,8],common:[16,19,10,13],uncommon:[21,43,46],rare:[29,32,48]}
  };
  const inferEncounters=m=>{
   const tiles=new Set(m.terrain.flat());
   const key=tiles.has('grass')?'forest':tiles.has('sand')?'coast':tiles.has('mineral')||tiles.has('gravel')?'cave':tiles.has('earth')?'volcano':null;
   if(!key)return {enabled:false,preset:'forest',habitatTiles:['grass'],common:[16,19,10,13],uncommon:[21],rare:[29,32],levels:[2,5]};
   return {enabled:true,preset:key,habitatTiles:[encounterPresets[key].habitatTile],common:encounterPresets[key].common.slice(),uncommon:encounterPresets[key].uncommon.slice(),rare:encounterPresets[key].rare.slice(),levels:encounterPresets[key].levels.slice()};
  };
  const normalizeEncounters=m=>{
   const raw=m.encounters&&typeof m.encounters==='object'?m.encounters:inferEncounters(m);
   const preset=encounterPresets[raw.preset]||encounterPresets.forest;
   const tiles=Array.isArray(raw.habitatTiles)?raw.habitatTiles:[raw.habitatTile||preset.habitatTile];
   const levels=Array.isArray(raw.levels)?raw.levels:preset.levels;
   const validList=(v)=>Array.isArray(v)&&v.length<=151&&v.every(n=>Number.isInteger(n)&&n>=1&&n<=151&&!reservedSpecies.has(n));
   if(typeof raw.enabled!=='boolean'||!tiles.length||tiles.some(t=>!habitatTiles.has(t))||!Array.isArray(levels)||levels.length!==2||!Number.isInteger(levels[0])||!Number.isInteger(levels[1])||levels[0]<1||levels[1]>100||levels[0]>levels[1]||!validList(raw.common||preset.common)||!validList(raw.uncommon||preset.uncommon)||!validList(raw.rare||preset.rare)||(raw.enabled&&!(raw.common||preset.common).length))throw Error('Configuração de encontros Pokémon inválida em '+m.name+'.');
   return {enabled:raw.enabled,preset:raw.preset||'forest',habitatTiles:tiles.slice(),common:(raw.common||preset.common).slice(),uncommon:(raw.uncommon||preset.uncommon).slice(),rare:(raw.rare||preset.rare).slice(),levels:levels.slice()};
  };
  if(pack.length>100)throw Error('Quantidade de mapas World Creator 4.4 inválida.');
  const maps=pack.map((m,i)=>{
   if(!m||typeof m!=='object'||typeof m.name!=='string'||!m.name.trim()||!Number.isInteger(m.w)||!Number.isInteger(m.h)||m.w<10||m.h<10||m.w>120||m.h>120||!Array.isArray(m.terrain)||m.terrain.length!==m.h||m.terrain.some(r=>!Array.isArray(r)||r.length!==m.w||r.some(t=>!tileTypes.has(t)))||!Array.isArray(m.people)||!Array.isArray(m.buildings)||!m.insertBetween)throw Error('Estrutura inválida no mapa World Creator '+(i+1)+'.');
   if(m.people.length>100||m.buildings.length>80)throw Error('Excesso de NPCs ou construções no mapa '+m.name+'.');
   for(const n of m.people){if(!point(m,n.x,n.y)||typeof n.name!=='string'||!n.name.trim()||!Number.isInteger(n.actor)||n.actor<0||!allowedKinds.has(n.kind))throw Error('NPC inválido em '+m.name+'.');}
   for(const b of m.buildings){if(!point(m,b.x,b.y)||!Array.isArray(b.box)||b.box.length!==4||b.box.some(v=>!Number.isInteger(v))||b.box[2]<1||b.box[3]<1||!point(m,b.box[0],b.box[1])||!point(m,b.box[0]+b.box[2]-1,b.box[1]+b.box[3]-1)||(!['heal','shop','gym','home'].includes(b.art)&&!(typeof b.art==='string'&&b.art.startsWith('custom_')&&typeof b.sprite_ref==='string')))throw Error('Construção inválida em '+m.name+'.');}
   const item=clone(m);item.encounters=normalizeEncounters(item);return item;
  });
  const customByIndex=new Map();
  maps.forEach((m,i)=>{const index=baseCount+i;customByIndex.set(index,m);});
  maps.forEach((m,i)=>{const index=baseCount+i;Chapter20.names.push(m.name);Chapter20.people.push(clone(m.people));sizes.push([m.w,m.h]);for(const b of m.buildings)Chapter20.buildings.push({...clone(b),map:index});});
  const overrides=new Map();
  const getPortals=m=>clone(overrides.get(m)||basePortals(m));
  for(let i=0;i<maps.length;i++){
   const m=maps[i],link=m.insertBetween,index=baseCount+i;
   if(!Number.isInteger(link.from)||!Number.isInteger(link.to)||link.from===link.to||link.from<0||link.to<0||link.from>=index||link.to>=index)throw Error('Conexão inválida em '+m.name+'.');
   const fromList=getPortals(link.from),toList=getPortals(link.to);
   const fromPortal=fromList.find(p=>p.map===link.to)||(validSide(link.fromSide)&&Number.isInteger(link.fromP)?{side:link.fromSide,p:link.fromP,map:link.to}:null),toPortal=toList.find(p=>p.map===link.from)||(validSide(link.toSide)&&Number.isInteger(link.toP)?{side:link.toSide,p:link.toP,map:link.from}:null);
   if(!fromPortal||!toPortal)throw Error('Os destinos escolhidos não estão conectados nem possuem coordenadas de saída válidas: '+m.name+'.');
   const entrySide=link.entrySide||opposite[fromPortal.side],exitSide=link.exitSide||opposite[toPortal.side];
   const entryLimit=['W','E'].includes(entrySide)?m.h:m.w,exitLimit=['W','E'].includes(exitSide)?m.h:m.w;
   const entryP=Number.isInteger(link.entryP)?link.entryP:Math.floor(entryLimit/2),exitP=Number.isInteger(link.exitP)?link.exitP:Math.floor(exitLimit/2);
   if(!validSide(entrySide)||!validSide(exitSide)||entryP<1||entryP>=entryLimit-1||exitP<1||exitP>=exitLimit-1)throw Error('Saída inválida em '+m.name+'.');
   const gate=fromPortal.requiredGate||null;
   const entryTarget=edge(m,entrySide,entryP,1),exitTarget=edge(m,exitSide,exitP,1);
   const fromTarget=Geography24.edge(link.from,fromPortal.side,fromPortal.p,1),toTarget=Geography24.edge(link.to,toPortal.side,toPortal.p,1);
   const replacePortal=(list,portal,target,replacement)=>{const out=list.slice(),at=out.findIndex(p=>p.map===target);const next={...portal,...replacement};if(at>=0)out[at]=next;else out.push(next);return out;};
   overrides.set(link.from,replacePortal(fromList,fromPortal,link.to,{...fromPortal,map:index,target:entryTarget,requiredGate:gate||undefined}));
   overrides.set(link.to,replacePortal(toList,toPortal,link.from,{...toPortal,map:index,target:exitTarget}));
   overrides.set(index,[{side:entrySide,p:entryP,map:link.from,target:fromTarget,requiredGate:gate||undefined},{side:exitSide,p:exitP,map:link.to,target:toTarget,requiredGate:gate||undefined}]);
  }
  Geography24.portals=m=>clone(overrides.get(m)||basePortals(m));
  Geography24.transition=(m,x,y)=>{for(const p of Geography24.portals(m)){const [ex,ey]=Geography24.edge(m,p.side,p.p);const hit=(p.side==='W'||p.side==='E')?x===ex&&Math.abs(y-ey)<=1:y===ey&&Math.abs(x-ex)<=1;if(hit)return{map:p.map,x:p.target[0],y:p.target[1],requiredGate:p.requiredGate||null};}return null;};
  Chapter20.transition=(m,x,y)=>Geography24.transition(m,x,y);
  Chapter20.layout=m=>{const custom=customByIndex.get(m);return custom?custom.terrain.map(r=>r.slice()):baseLayout(m);};
  Geography24.hint=m=>customByIndex.has(m)?'Mapa World Creator · '+Chapter20.names[m]:baseHint(m);
  Geography24.habitat=(m,t)=>{const custom=customByIndex.get(m);return custom?!!custom.encounters?.enabled&&custom.encounters.habitatTiles.includes(t):baseHabitat(m,t);};
  const customEncounterArea=(map,habitat)=>{const custom=customByIndex.get(Number(map));if(!custom)return baseEncounterArea(map,habitat);if(!custom.encounters?.enabled||habitat!==custom.name)return null;return {common:custom.encounters.common.slice(),uncommon:custom.encounters.uncommon.slice(),rare:custom.encounters.rare.slice(),levels:custom.encounters.levels.slice()};};
  globalThis.encounterArea=customEncounterArea;
  const getEncounterHabitats=index=>{const custom=customByIndex.get(Number(index));return custom&&custom.encounters?.enabled?[custom.name]:[];};
  globalThis.LacosWorldCreatorRuntime44={registered:maps.length,baseCount,mapIds:maps.map((m,i)=>({id:m.id,index:baseCount+i,name:m.name,encounters:!!m.encounters?.enabled,levels:m.encounters?.levels||null})),getMap:index=>customByIndex.get(index)||null,getEncounterHabitats,encounterArea:customEncounterArea};
  console.info('Pokémon Laços World Creator Map Runtime 4.4: '+maps.length+' mapa(s) registrado(s).');
 }catch(e){
  console.error('World Creator Map Runtime 4.4: mapas novos não foram carregados.',e);
  globalThis.LacosWorldCreatorRuntime44={registered:0,error:String(e)};
 }
})();