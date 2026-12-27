'use strict';
(()=>{
 try{
  const clone=v=>JSON.parse(JSON.stringify(v));
  const opposite={W:'E',E:'W',N:'S',S:'N'};
  const total=Chapter20.names.length;
  const basePortals=Geography24.portals.bind(Geography24);
  const sizes=Geography24.sizes;
  const edge=(m,side,p,inset=0)=>side==='W'?[inset,p]:side==='E'?[sizes[m][0]-1-inset,p]:side==='N'?[p,inset]:[p,sizes[m][1]-1-inset];
  const derive=()=>{
   const out=[],seen=new Set();let cur=0,prev=-1;
   while(Number.isInteger(cur)&&cur>=0&&cur<total&&!seen.has(cur)&&out.length<total){
    out.push(cur);seen.add(cur);
    const next=(basePortals(cur)||[]).filter(p=>Number.isInteger(p.map)&&p.map>=0&&p.map<total&&p.map!==prev&&!seen.has(p.map));
    if(next.length!==1)break;prev=cur;cur=next[0].map;
   }
   for(let i=0;i<total;i++)if(!seen.has(i))out.push(i);
   return out;
  };
  const defaultOrder=derive();
  const raw=globalThis.LACOS_WORLD_CREATOR_ROUTE_ORDER45||{};
  let order=Array.isArray(raw.order)?raw.order.slice():defaultOrder.slice();
  const validOrder=order.length<=total&&order.every(n=>Number.isInteger(n)&&n>=0&&n<total)&&new Set(order).size===order.length;
  if(!validOrder)order=defaultOrder.slice();
  // A map added after the last reorder is inserted using its stable from/to IDs.
  const wcMaps=Array.isArray(globalThis.LACOS_MAPAS_WORLDCREATOR44)?globalThis.LACOS_MAPAS_WORLDCREATOR44:[];
  const baseCount=Number(globalThis.LacosWorldCreatorRuntime44?.baseCount??total);
  for(let i=0;i<wcMaps.length;i++){
   const id=baseCount+i;if(id>=total||order.includes(id))continue;
   const link=wcMaps[i]?.insertBetween||{},a=order.indexOf(link.from),b=order.indexOf(link.to);
   if(a>=0&&b===a+1)order.splice(b,0,id);else if(a>=0)order.splice(a+1,0,id);else order.push(id);
  }
  for(let i=0;i<total;i++)if(!order.includes(i))order.push(i);
  const sideData={};
  for(let pos=0;pos<defaultOrder.length;pos++){
   const id=defaultOrder[pos],prev=defaultOrder[pos-1],next=defaultOrder[pos+1],list=basePortals(id)||[];
   const incoming=pos>0?list.find(p=>p.map===prev):null;
   const outgoing=pos<defaultOrder.length-1?list.find(p=>p.map===next):null;
   let inSide=incoming?.side||(outgoing?opposite[outgoing.side]:null);
   let outSide=outgoing?.side||(incoming?opposite[incoming.side]:null);
   if(!inSide)inSide='W';if(!outSide||outSide===inSide)outSide=Object.keys(opposite).find(k=>k!==inSide&&k!==opposite[inSide])||'E';
   const w=sizes[id]?.[0]||32,h=sizes[id]?.[1]||24;
   const center=(side)=>side==='W'||side==='E'?Math.floor(h/2):Math.floor(w/2);
   sideData[String(id)]={
    in:{side:inSide,p:incoming?.p??center(inSide)},
    out:{side:outSide,p:outgoing?.p??center(outSide),requiredGate:outgoing?.requiredGate||null}
   };
  }
  for(const [id,q] of Object.entries(raw.sides||{}))if(Number.isInteger(Number(id))&&q&&typeof q==='object'){
   const old=sideData[id]||{};sideData[id]={in:{...(old.in||{}),...(q.in||{})},out:{...(old.out||{}),...(q.out||{})}};
  }
  // Custom maps carry their own two edge mouths; preserve those even on a first load.
  wcMaps.forEach((m,i)=>{
   const id=baseCount+i,link=m?.insertBetween||{};
   if(id>=total)return;
   if(!sideData[String(id)])sideData[String(id)]={in:{side:link.entrySide||'W',p:link.entryP||12},out:{side:link.exitSide||'E',p:link.exitP||12}};
  });
  const validSide=s=>['W','E','N','S'].includes(s);
  const normalize=(id,which)=>{
   const q=sideData[String(id)]?.[which]||{},w=sizes[id]?.[0]||32,h=sizes[id]?.[1]||24;
   let side=validSide(q.side)?q.side:(which==='in'?'W':'E');
   const limit=side==='W'||side==='E'?h:w;
   let p=Number.isInteger(q.p)?q.p:Math.floor(limit/2);p=Math.max(1,Math.min(limit-2,p));
   return {side,p,requiredGate:q.requiredGate||null};
  };
  const portalOverrides=new Map();
  for(let i=0;i<order.length;i++){
   const id=order[i],prev=i>0?order[i-1]:null,next=i<order.length-1?order[i+1]:null,list=[];
   if(prev!==null){const a=normalize(id,'in'),b=normalize(prev,'out');list.push({side:a.side,p:a.p,map:prev,target:edge(prev,b.side,b.p,1),requiredGate:b.requiredGate||undefined});}
   if(next!==null){const a=normalize(id,'out'),b=normalize(next,'in');list.push({side:a.side,p:a.p,map:next,target:edge(next,b.side,b.p,1),requiredGate:a.requiredGate||undefined});}
   portalOverrides.set(id,list);
  }
  Geography24.portals=m=>clone(portalOverrides.get(m)||basePortals(m));
  Geography24.transition=(m,x,y)=>{for(const p of Geography24.portals(m)){const [ex,ey]=Geography24.edge(m,p.side,p.p);const hit=(p.side==='W'||p.side==='E')?x===ex&&Math.abs(y-ey)<=1:y===ey&&Math.abs(x-ex)<=1;if(hit)return{map:p.map,x:p.target[0],y:p.target[1],requiredGate:p.requiredGate||null};}return null;};
  Chapter20.transition=(m,x,y)=>Geography24.transition(m,x,y);
  const originalNames=globalThis.LacosWorldCreatorRoute45?.originalNames||Chapter20.names.slice();
  const routePattern=/^(?:Cópia\s*[—-]\s*)?Rota\s+\d+\s*(?:[—-]\s*(.*))?$/i;
  let routeNumber=0;
  order.forEach(id=>{
   const original=originalNames[id]||Chapter20.names[id]||('Área '+(id+1)),match=routePattern.exec(original),isCustom=id>=baseCount;
   if(match||isCustom){routeNumber++;let desc=(match?.[1]||original.replace(/^Rota\s+\d+\s*/i,'')).trim();if(!desc||desc==='—')desc='Nova área';Chapter20.names[id]='Rota '+String(routeNumber).padStart(2,'0')+' — '+desc;}
   else Chapter20.names[id]=original;
  });
  globalThis.LacosWorldCreatorRoute45={order:order.slice(),defaultOrder:defaultOrder.slice(),sides:clone(sideData),baseCount,total,originalNames:clone(originalNames)};
  console.info('World Creator Route 4.5: ordem da campanha aplicada ('+order.length+' mapas).');
 }catch(e){console.error('World Creator Route 4.5: não foi possível aplicar a ordem da campanha.',e);globalThis.LacosWorldCreatorRoute45={error:String(e)};}
})();