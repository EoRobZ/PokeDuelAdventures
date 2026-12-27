'use strict';
// Registro de mapas adicionais sem deslocar os IDs originais da campanha.
(()=>{
 const __wc43Snapshot={names:Chapter20.names.length,people:Chapter20.people.length,buildings:Chapter20.buildings.length,sizes:Geography24.sizes.length,portals:Geography24.portals,transition:Geography24.transition,layout:Chapter20.layout,chapterTransition:Chapter20.transition,hint:Geography24.hint,habitat:Geography24.habitat};
 try{
  const pack=Array.isArray(globalThis.LACOS_MAPAS_PERSONALIZADOS43)?globalThis.LACOS_MAPAS_PERSONALIZADOS43:[];
  if(!pack.length){globalThis.LacosMapRuntime43={registered:0,baseCount:Chapter20.names.length};return;}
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
  const sizes=Geography24.sizes;
  const validSide=s=>['W','E','N','S'].includes(s);
  const point=(m,x,y)=>Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&y>=0&&x<m.w&&y<m.h;
  const edge=(m,side,p,inset=0)=>side==='W'?[inset,p]:side==='E'?[m.w-1-inset,p]:side==='N'?[p,inset]:[p,m.h-1-inset];
  const gateFor=(a,b)=>({'6:7':'brock','10:11':'misty','11:12':'trovao','12:13':'arcoiris','13:14':'alma','14:15':'pantano','15:16':'vulcao','16:17':'league','17:18':'champion'})[a+':'+b]||null;
  if(!Array.isArray(pack)||pack.length>100)throw Error('Quantidade de mapas personalizados inválida.');
  const maps=pack.map((m,i)=>{
   if(!m||typeof m!=='object'||typeof m.name!=='string'||!m.name.trim()||!Number.isInteger(m.w)||!Number.isInteger(m.h)||m.w<10||m.h<10||m.w>120||m.h>120||!Array.isArray(m.terrain)||m.terrain.length!==m.h||m.terrain.some(r=>!Array.isArray(r)||r.length!==m.w||r.some(t=>!tileTypes.has(t)))||!Array.isArray(m.people)||!Array.isArray(m.buildings)||!m.insertBetween)throw Error('Estrutura inválida no mapa personalizado '+(i+1)+'.');
   if(m.people.length>100||m.buildings.length>80)throw Error('Excesso de NPCs ou construções no mapa '+m.name+'.');
   for(const n of m.people){if(!point(m,n.x,n.y)||typeof n.name!=='string'||!n.name.trim()||!Number.isInteger(n.actor)||n.actor<0||!allowedKinds.has(n.kind))throw Error('NPC inválido em '+m.name+'.');}
   for(const b of m.buildings){if(!point(m,b.x,b.y)||!Array.isArray(b.box)||b.box.length!==4||b.box.some(v=>!Number.isInteger(v))||b.box[2]<1||b.box[3]<1||!point(m,b.box[0],b.box[1])||!point(m,b.box[0]+b.box[2]-1,b.box[1]+b.box[3]-1)||!['heal','shop','gym','home'].includes(b.art))throw Error('Construção inválida em '+m.name+'.');}
   return clone(m);
  });
  const indexes=new Map(),customByIndex=new Map();
  maps.forEach((m,i)=>{const index=baseCount+i;indexes.set(m.id,index);customByIndex.set(index,m);});
  // Add all dimensions and public campaign arrays before the game reads S.map.
  maps.forEach((m,i)=>{const index=baseCount+i;Chapter20.names.push(m.name);Chapter20.people.push(clone(m.people));sizes.push([m.w,m.h]);for(const b of m.buildings)Chapter20.buildings.push({...clone(b),map:index});});
  const overrides=new Map();
  const getPortals=m=>clone(overrides.get(m)||basePortals(m));
  for(let i=0;i<maps.length;i++){
   const m=maps[i],index=baseCount+i,link=m.insertBetween;
   if(!Number.isInteger(link.from)||!Number.isInteger(link.to)||link.from===link.to||link.from<0||link.to<0||link.from>=index||link.to>=index)throw Error('Conexão inválida no mapa '+m.name+'.');
   const fromList=getPortals(link.from),toList=getPortals(link.to);
   const fromPortal=fromList.find(p=>p.map===link.to),toPortal=toList.find(p=>p.map===link.from);
   if(!fromPortal||!toPortal)throw Error('Os destinos escolhidos não estão mais conectados: '+m.name+'.');
   const entrySide=link.entrySide||opposite[fromPortal.side],exitSide=link.exitSide||opposite[toPortal.side];
   if(!validSide(entrySide)||!validSide(exitSide))throw Error('Lado de entrada/saída inválido em '+m.name+'.');
   const entryLimit=entrySide==='W'||entrySide==='E'?m.h:m.w,exitLimit=exitSide==='W'||exitSide==='E'?m.h:m.w;
   const entryP=Number.isInteger(link.entryP)?link.entryP:Math.floor(entryLimit/2),exitP=Number.isInteger(link.exitP)?link.exitP:Math.floor(exitLimit/2);
   if(entryP<1||entryP>=entryLimit-1||exitP<1||exitP>=exitLimit-1)throw Error('Saída muito próxima do canto em '+m.name+'.');
   const gate=fromPortal.requiredGate||gateFor(link.from,link.to);
   const entryTarget=edge(m,entrySide,entryP,1),exitTarget=edge(m,exitSide,exitP,1);
   const fromTarget=Geography24.edge(link.from,fromPortal.side,fromPortal.p,1),toTarget=Geography24.edge(link.to,toPortal.side,toPortal.p,1);
   overrides.set(link.from,fromList.map(p=>p===fromPortal?{...p,map:index,target:entryTarget,requiredGate:gate||undefined}:p));
   overrides.set(link.to,toList.map(p=>p===toPortal?{...p,map:index,target:exitTarget}:p));
   overrides.set(index,[{side:entrySide,p:entryP,map:link.from,target:fromTarget},{side:exitSide,p:exitP,map:link.to,target:toTarget,requiredGate:gate||undefined}]);
   m._runtimeIndex=index;
  }
  Geography24.portals=m=>getPortals(m);
  Geography24.transition=(m,x,y)=>{for(const p of Geography24.portals(m)){const [ex,ey]=Geography24.edge(m,p.side,p.p);const hit=(p.side==='W'||p.side==='E')?x===ex&&Math.abs(y-ey)<=1:y===ey&&Math.abs(x-ex)<=1;if(hit)return{map:p.map,x:p.target[0],y:p.target[1],requiredGate:p.requiredGate||null};}return null;};
  Chapter20.transition=(m,x,y)=>Geography24.transition(m,x,y);
  Chapter20.layout=m=>{const custom=customByIndex.get(m);return custom?custom.terrain.map(r=>r.slice()):baseLayout(m);};
  Geography24.hint=m=>customByIndex.has(m)?'Mapa personalizado · '+Chapter20.names[m]:baseHint(m);
  Geography24.habitat=(m,t)=>customByIndex.has(m)?false:baseHabitat(m,t);
  globalThis.LacosMapRuntime43={registered:maps.length,baseCount,mapIds:maps.map((m,i)=>({id:m.id,index:baseCount+i,name:m.name})),getMap:index=>customByIndex.get(index)||null};
  console.info('Pokémon Laços Map Library 4.3: '+maps.length+' mapa(s) personalizado(s) registrado(s).');
 }catch(e){
  // WORLD_CREATOR_44_ATOMIC_ROLLBACK: restore state if any stale map link failed validation.
  try{Chapter20.names.length=__wc43Snapshot.names;Chapter20.people.length=__wc43Snapshot.people;Chapter20.buildings.length=__wc43Snapshot.buildings;Geography24.sizes.length=__wc43Snapshot.sizes;Geography24.portals=__wc43Snapshot.portals;Geography24.transition=__wc43Snapshot.transition;Chapter20.layout=__wc43Snapshot.layout;Chapter20.transition=__wc43Snapshot.chapterTransition;Geography24.hint=__wc43Snapshot.hint;Geography24.habitat=__wc43Snapshot.habitat;}catch(rollbackError){console.error('Falha ao restaurar estado anterior da Map Library 4.3.',rollbackError);}
  console.error('Map Library 4.3: mapas personalizados não foram carregados. A campanha original foi preservada.',e);
  globalThis.LacosMapRuntime43={registered:0,error:String(e)};
 }
})();
