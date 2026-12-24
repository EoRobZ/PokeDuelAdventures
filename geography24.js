'use strict';
// Pokémon Laços — geografia autoral. Cada área tem geometria, conexões e bioma próprios.
const Geography24=(()=>{
 const sizes=[[40,24],[38,23],[36,28],[40,29],[40,26],[32,32],[40,26],[42,24],[40,30],[44,26],[44,28],[46,30],[48,32],[48,32],[50,34],[48,32],[50,34],[52,36],[54,38]];
 // Each link describes the outgoing edge of one area and incoming edge of the next.
 // Edge positions are tile centers, not percentages. Arrivals are one tile inside.
 const links=[['E',11,'W',13],['N',30,'S',8],['E',8,'W',18],['N',32,'S',9],['E',7,'W',24],['N',24,'S',10],['E',12,'W',15],['S',34,'N',8],['E',20,'W',9],['N',35,'S',13],['E',14,'W',14],['E',14,'W',14],['E',15,'W',15],['E',16,'W',16],['E',15,'W',15],['E',16,'W',16],['E',17,'W',17],['E',18,'W',18]];
 const dirs={W:[-1,0],E:[1,0],N:[0,-1],S:[0,1]};
 const label={W:'oeste',E:'leste',N:'norte',S:'sul'};
 const blocked=new Set(['tree','house','water','rock','fence']);
 const npcs={1:[[12,13],[31,6]],2:[[8,19],[25,7]],3:[[12,20],[36,18],[6,21]],4:[[9,18],[28,7]],5:[[10,24],[20,9]],7:[[13,15],[33,17]],8:[[9,12],[28,19]],9:[[10,11],[24,15]]};
 const secrets={1:[18,19],2:[29,20],3:[34,23],4:[30,19],5:[8,7],7:[6,5],8:[29,7],9:[40,20]};
 const descriptions=['Praça, jardins e ruas residenciais','Prados e trilhas entre cercas','Clareiras e trilhas entre árvores','Margens, enseadas e travessias','Paredões e caminhos entre rochas','Subida sinuosa entre terraços','Praça de pedra e bairro de mineração','Passagem entre cânions e ponte','Rio sinuoso e duas travessias','Dunas, praias e píeres','Porto, canais e praça litorânea','Cidade portuária, farol e distrito elétrico','Jardins urbanos, estufas e alamedas floridas','Vila envolta em névoa, torre antiga e vielas de pedra','Cidade de observatórios, cristais e laboratórios psíquicos','Ilha vulcânica com falésias, fontes termais e ruínas de lava','Cidade silenciosa, quartel subterrâneo e ginásio de Giovanni','Planalto da Liga com salão cerimonial e quatro câmaras de desafio','Ilha do Silêncio, refúgio natural e laboratório psíquico abandonado'];
 function edge(m,side,p,inset=0){const [w,h]=sizes[m];return side==='W'?[inset,p]:side==='E'?[w-1-inset,p]:side==='N'?[p,inset]:[p,h-1-inset];}
 function portals(m){let out=[];if(m>0){let [a,p,b,q]=links[m-1];out.push({side:b,p:q,map:m-1,target:edge(m-1,a,p,1)});}if(m<links.length){let [a,p,b,q]=links[m];out.push({side:a,p,map:m+1,target:edge(m+1,b,q,1)});}return out;}
 function transition(m,x,y){for(const d of portals(m)){const [xx,yy]=edge(m,d.side,d.p);if((d.side==='E'||d.side==='W')?x===xx&&Math.abs(y-yy)<=1:y===yy&&Math.abs(x-xx)<=1)return{map:d.map,x:d.target[0],y:d.target[1]};}return null;}
 function layout(m,buildings,people){const [w,h]=sizes[m],base=({2:'tree',4:'rock',5:'rock',7:'rock',9:'water'})[m]||'plain';const a=Array.from({length:h},(_,y)=>Array.from({length:w},(_,x)=>x===0||y===0||x===w-1||y===h-1?(m===9?'water':base==='rock'?'rock':'tree'):base));
 const set=(x,y,t)=>{if(x>0&&y>0&&x<w-1&&y<h-1)a[y][x]=t;};
 const rect=(x,y,ww,hh,t)=>{for(let j=y;j<y+hh;j++)for(let i=x;i<x+ww;i++)set(i,j,t);};
 const oval=(x,y,rx,ry,t)=>{for(let j=Math.floor(y-ry);j<=y+ry;j++)for(let i=Math.floor(x-rx);i<=x+rx;i++)if(((i-x)/rx)**2+((j-y)/ry)**2<=1)set(i,j,t);};
 const poly=(pts,t)=>{for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){let inside=false;for(let i=0,j=pts.length-1;i<pts.length;j=i++){const [ax,ay]=pts[i],[bx,by]=pts[j];if((ay>y)!==(by>y)&&x<(bx-ax)*(y-ay)/(by-ay)+ax)inside=!inside;}if(inside)set(x,y,t);}};
 const trail=(pts,t='path',radius=1,clearance=0)=>{const stamp=(x,y)=>{for(let dy=-radius-clearance;dy<=radius+clearance;dy++)for(let dx=-radius-clearance;dx<=radius+clearance;dx++){if(Math.abs(dx)+Math.abs(dy)>radius+clearance+1)continue;let xx=x+dx,yy=y+dy;if(a[yy]?.[xx]&&['tree','rock','fence'].includes(a[yy][xx]))set(xx,yy,'plain');}for(let dy=-radius;dy<=radius;dy++)for(let dx=-radius;dx<=radius;dx++){let xx=x+dx,yy=y+dy;if(a[yy]?.[xx]!==undefined)set(xx,yy,['water','bridge'].includes(a[yy][xx])&&['path','paving'].includes(t)?'bridge':t);}};for(let i=0;i<pts.length;i++){let [x,y]=pts[i];stamp(x,y);if(i){let [u,v]=pts[i-1];while(u!==x||v!==y){if(u!==x)u+=Math.sign(x-u);else v+=Math.sign(y-v);stamp(u,v);}}}};
 const grass=(x,y,rx,ry)=>{for(let j=y-ry;j<=y+ry;j++)for(let i=x-rx;i<=x+rx;i++)if(a[j]?.[i]==='plain'&&((i-x)/rx)**2+((j-y)/ry)**2<=1)set(i,j,'grass');};
 const field=(x,y,rx,ry)=>oval(x,y,rx,ry,'plain');
 const fence=(x,y,ww,hh)=>rect(x,y,ww,hh,'fence');
 switch(m){
 case 0: // Aurora: garden square; keep story building doors unchanged.
  rect(1,1,38,2,'tree');oval(3,8,3,7,'tree');oval(36,6,4,4,'tree');oval(28,5,5,3,'water');oval(34,21,4,2,'tree');rect(1,22,38,1,'tree');
  trail([[5,11],[39,11]],'path',1);trail([[7,10],[7,12],[9,12],[9,21],[23,21]],'path',0);trail([[17,20],[17,12],[21,12],[21,10]],'path',0);trail([[31,11],[31,17],[31,21],[23,21]],'path',0);
  trail([[7,10],[7,9]],'path',0);trail([[21,10],[21,11]],'path',0);trail([[9,20],[9,21]],'path',0);trail([[17,20],[17,21]],'path',0);trail([[23,20],[23,21]],'path',0);rect(12,9,7,5,'paving');rect(13,10,5,3,'paving');oval(15,11,1,1,'water');rect(5,3,10,1,'fence');rect(20,3,6,1,'fence');break;
 case 1: // rolling meadow, north exit after a fork
  oval(9,3,7,3,'tree');oval(24,4,5,4,'tree');oval(35,17,3,5,'tree');oval(9,21,7,3,'tree');oval(22,14,4,3,'tree');oval(29,17,3,2,'water');
  grass(9,8,6,3);grass(19,18,6,3);grass(30,10,5,4);
  fence(4,15,7,1);fence(11,15,1,4);fence(15,4,6,1);
  trail([[0,13],[7,13],[7,11],[16,11],[16,7],[30,7],[30,0]],'path',1);
  trail([[16,11],[16,17],[18,19],[24,19],[25,16],[26,10],[30,10]],'path',0);trail([[7,13],[4,13],[4,18],[11,18]],'path',0);break;
 case 2: // woodland, explicit maze-like loops and clearings
  [[8,23,5,4],[8,16,4,4],[17,14,5,5],[27,20,5,4],[28,8,5,4],[16,5,4,3]].forEach(q=>field(...q));
  trail([[8,27],[8,23],[7,21],[5,20],[5,17],[8,15],[12,15],[12,12],[14,10],[20,10],[21,8],[24,7],[28,7],[29,8],[35,8]],'path',1,1);
  trail([[12,15],[17,15],[17,20],[29,20],[29,13],[28,13],[28,8]],'path',0,1);trail([[20,7],[16,7],[16,4]],'path',0,1);
  grass(8,23,3,2);grass(17,14,3,3);grass(28,20,4,3);grass(29,6,3,2);grass(16,4,3,2);break;
 case 3: // large irregular lake with two short pier approaches
  oval(21,11,13,9,'water');oval(25,17,10,7,'water');oval(18,15,8,8,'water');oval(21,12,3,3,'plain');oval(5,3,6,3,'tree');oval(37,5,5,5,'tree');oval(4,26,5,3,'tree');
  grass(7,11,5,4);grass(11,23,4,3);grass(34,23,4,3);grass(30,4,4,2);
  trail([[0,18],[6,18],[6,22],[10,25],[16,26],[35,26],[37,23],[37,4],[32,3],[32,0]],'path',1);
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++)if(a[y][x]==='bridge')set(x,y,'path');
  trail([[6,18],[8,18],[8,12],[21,12]],'path',0);break;
 case 4: // canyon chambers, rocky walls rather than forests
  // Vale Rochoso: sem "grama alta" clássica. As áreas de encontro são bolsões minerais e o piso do cânion.
  [[9,22,5,3],[10,15,5,4],[23,16,7,4],[30,6,6,4],[30,20,4,4]].forEach(q=>field(...q));
  trail([[9,25],[9,19],[6,19],[6,13],[18,13],[18,17],[25,17],[25,7],[39,7]],'path',1,1);
  trail([[25,17],[30,17],[30,21]],'path',0,1);trail([[18,13],[18,6],[25,6]],'path',0,1);
  // Em vez de grama, bolsões de terra/pedra marcam o território selvagem.
  // The existing clearings and trail are all mineral habitat; keep trail continuity.
  break;
 case 5: // switchbacks on a tall mountain route
  [[8,24,6,3],[23,24,5,3],[23,17,6,3],[9,13,5,3],[8,6,5,3],[24,5,5,3]].forEach(q=>field(...q));
  trail([[0,24],[9,24],[9,21],[24,21],[24,16],[9,16],[9,11],[20,11],[20,6],[24,6],[24,0]],'path',1,1);
  trail([[9,11],[8,11],[8,6]],'path',0,1);trail([[24,21],[25,25]],'path',0,1);
  grass(8,24,4,2);grass(23,24,4,2);grass(23,17,3,2);grass(8,6,4,2);grass(24,5,3,2);break;
 case 6: // stone town; old building interaction coordinates stay intact
  rect(1,1,38,2,'rock');oval(2,5,3,4,'rock');oval(37,5,4,5,'rock');oval(36,21,4,4,'rock');oval(3,21,3,3,'rock');oval(23,5,5,3,'rock');
  rect(4,10,31,4,'paving');rect(8,14,10,5,'paving');rect(26,15,7,5,'paving');rect(19,19,6,2,'paving');
  trail([[10,25],[10,17],[10,12],[39,12]],'paving',1);trail([[7,10],[7,12],[15,12]],'paving',0);trail([[10,22],[15,22],[15,21]],'paving',0);trail([[22,18],[22,19]],'paving',0);trail([[22,12],[22,18],[30,18],[30,15]],'paving',0);oval(12,15,2,1,'water');break;
 case 7: // canyon cut by a river; bridge crossing required
  [[6,15,5,4],[10,7,5,4],[17,12,5,5],[30,13,6,5],[34,20,5,3]].forEach(q=>field(...q));
  poly([[19,1],[23,1],[25,8],[22,13],[24,18],[25,23],[20,23],[19,18],[18,13],[21,8]],'water');
  trail([[0,15],[8,15],[8,11],[16,11],[16,13],[28,13],[28,17],[34,17],[34,23]],'path',1,1);
  trail([[8,11],[8,5],[6,5]],'path',0,1);trail([[28,17],[34,17],[34,20]],'path',0,1);
  grass(6,17,3,2);grass(10,7,4,3);grass(16,15,3,2);grass(30,11,3,2);grass(34,20,4,2);break;
 case 8: // river delta with two bridges and lakeside path
  poly([[16,1],[21,1],[20,6],[25,11],[23,16],[27,21],[25,29],[19,29],[21,22],[17,16],[19,11],[14,6]],'water');
  oval(5,4,5,3,'tree');oval(34,3,5,3,'tree');oval(6,25,5,4,'tree');oval(36,25,4,4,'tree');oval(30,15,4,3,'tree');
  grass(9,10,5,4);grass(10,21,5,3);grass(29,7,5,3);grass(33,20,4,3);
  trail([[8,0],[8,10],[13,10],[13,12],[26,12],[26,18],[34,18],[34,20],[39,20]],'path',1);
  trail([[13,12],[13,21],[29,21],[29,18],[26,18]],'path',0);trail([[26,12],[29,12],[29,7]],'path',0);break;
 case 9: // coastline, sand coves, long beach and pier
  poly([[0,3],[8,1],[18,3],[28,1],[40,2],[43,7],[41,16],[38,22],[30,22],[25,18],[15,23],[7,20],[1,17]],'sand');
  poly([[1,5],[10,4],[17,6],[28,4],[36,5],[38,9],[35,15],[29,15],[23,12],[17,17],[9,15],[3,13]],'plain');
  oval(18,7,4,2,'tree');oval(4,5,3,2,'tree');oval(37,4,3,2,'tree');grass(9,7,4,2);grass(25,8,4,2);grass(31,13,3,2);grass(13,14,3,2);
  trail([[0,9],[8,9],[8,13],[16,13],[16,10],[26,10],[26,6],[35,6],[35,0]],'path',1);
  trail([[16,13],[16,18],[25,18],[25,16],[36,16],[36,21],[40,21],[40,20]],'path',0);trail([[9,13],[9,18],[9,24]],'path',0);break;
 case 10: // waterfront town, canals and plazas
  poly([[1,1],[4,1],[4,8],[2,13],[1,16]],'water');poly([[35,1],[43,1],[43,26],[32,26],[34,21],[36,16],[36,11]],'water');oval(20,5,6,3,'water');oval(11,20,3,4,'water');oval(35,3,3,2,'tree');
  rect(5,10,28,4,'paving');rect(18,15,8,6,'paving');rect(27,15,7,4,'paving');
  trail([[13,27],[13,22],[16,22],[16,12],[30,12],[30,14]],'paving',1);trail([[7,10],[7,12],[26,12],[26,8]],'paving',0);trail([[22,12],[22,18],[22,22],[31,22],[31,20]],'paving',0);trail([[31,22],[39,22]],'paving',0);trail([[30,14],[43,14]],'paving',1);break;
 case 11: // Porto dos Ecos: docks, lighthouse district and electric gym.
  poly([[1,1],[8,1],[8,8],[5,12],[1,12]],'water');
  poly([[37,1],[45,1],[45,28],[39,28],[36,22],[38,16]],'water');
  oval(13,5,5,3,'water');oval(30,24,5,3,'water');
  rect(9,5,27,4,'paving');rect(8,11,30,4,'paving');rect(12,18,23,4,'paving');
  trail([[0,14],[8,14],[8,12],[20,12],[20,8],[34,8],[34,14],[40,14]],'paving',1);
  trail([[20,12],[20,20],[29,20],[29,25]],'paving',0);
  trail([[8,14],[8,23],[14,23]],'paving',0);
  trail([[34,8],[42,8],[42,14],[45,14]],'paving',1);
  rect(4,20,5,2,'fence');rect(37,5,4,1,'fence');break;
 case 12: // Jardins de Celadon: botanical plazas, flower beds and greenhouse paths.
  rect(1,1,46,2,'tree');oval(8,8,5,4,'tree');oval(39,7,5,4,'tree');oval(8,25,5,4,'tree');oval(40,25,5,4,'tree');
  rect(15,5,18,3,'grass');rect(17,6,14,1,'paving');
  rect(5,13,38,5,'paving');rect(16,21,17,5,'paving');
  trail([[0,14],[8,14],[8,10],[16,10],[16,14],[33,14],[33,10],[40,10],[40,14],[47,14]],'paving',1);
  trail([[24,14],[24,21],[24,27]],'paving',0);
  oval(11,23,4,3,'grass');oval(37,23,4,3,'grass');
  rect(3,5,7,1,'fence');rect(37,5,7,1,'fence');break;
 case 13: // Vila das Brumas: old stone lanes, fog pockets and the Echo Tower.
  rect(1,1,46,2,'tree');oval(7,7,5,4,'tree');oval(41,7,5,4,'tree');oval(7,26,5,4,'tree');oval(41,26,5,4,'tree');
  rect(14,4,20,5,'paving');rect(5,13,38,5,'paving');rect(15,22,20,5,'paving');
  trail([[0,15],[9,15],[9,11],[19,11],[19,8],[29,8],[29,15],[38,15],[47,15]],'paving',1);
  trail([[19,15],[19,22],[29,22],[29,29]],'paving',0);
  oval(10,23,4,3,'water');oval(38,23,4,3,'water');
  rect(21,2,6,1,'fence');rect(2,5,5,1,'fence');rect(41,5,5,1,'fence');break;
 case 14: // Cidade Âmbar: observatory plaza and psychic research district.
  rect(1,1,48,2,'tree');oval(8,8,5,4,'tree');oval(43,8,5,4,'tree');oval(8,28,5,4,'tree');oval(43,28,5,4,'tree');
  rect(14,5,22,5,'paving');rect(5,14,40,5,'paving');rect(15,24,20,5,'paving');
  trail([[0,16],[9,16],[9,11],[18,11],[18,16],[32,16],[32,11],[41,11],[41,16],[49,16]],'paving',1);
  trail([[25,16],[25,24],[33,24],[33,31]],'paving',0);
  oval(25,7,5,3,'water');rect(22,5,6,1,'fence');
  rect(3,5,6,1,'fence');rect(41,5,6,1,'fence');break;
 case 15: // Ilha Vulcânica: black-rock terraces, warm springs and a lava mansion.
  poly([[1,1],[12,1],[17,7],[12,12],[1,10]],'water');poly([[35,1],[47,1],[47,11],[39,14],[34,8]],'water');
  rect(10,5,28,4,'rock');rect(5,13,38,5,'paving');rect(13,22,24,5,'rock');
  trail([[0,15],[8,15],[8,10],[19,10],[19,15],[31,15],[31,10],[40,10],[40,15],[47,15]],'paving',1);
  trail([[19,15],[19,22],[29,22],[29,29]],'paving',0);
  oval(8,24,5,3,'water');oval(40,24,5,3,'water');
  rect(22,3,7,1,'fence');rect(2,5,5,1,'fence');rect(41,5,5,1,'fence');break;
 case 16: // Cidade Silenciosa: quiet civic square concealing a Rocket command complex.
  rect(1,1,48,2,'tree');oval(8,8,5,4,'tree');oval(43,8,5,4,'tree');oval(8,28,5,4,'tree');oval(43,28,5,4,'tree');
  rect(13,5,24,5,'paving');rect(5,14,40,5,'paving');rect(14,24,22,5,'paving');
  trail([[0,16],[9,16],[9,11],[20,11],[20,16],[30,16],[30,11],[41,11],[41,16],[49,16]],'paving',1);
  trail([[25,16],[25,24],[33,24],[33,31]],'paving',0);
  rect(21,3,8,3,'rock');rect(23,4,4,1,'fence');
  oval(10,23,4,3,'water');oval(40,23,4,3,'water');break;
 case 17: // Indigo Plateau: formal approach, central plaza and Elite Four hall.
  rect(1,1,50,2,'tree');oval(8,8,5,4,'tree');oval(44,8,5,4,'tree');oval(8,30,5,4,'tree');oval(44,30,5,4,'tree');
  rect(12,5,28,6,'paving');rect(4,15,44,6,'paving');rect(13,26,26,6,'paving');
  trail([[0,18],[10,18],[10,12],[20,12],[20,18],[32,18],[32,12],[42,12],[42,18],[51,18]],'paving',1);
  trail([[26,18],[26,26],[34,26],[34,35]],'paving',0);
  rect(22,3,8,4,'rock');rect(24,4,4,1,'fence');
  rect(3,5,6,1,'fence');rect(44,5,6,1,'fence');break;
 case 18: // Ilha do Silêncio: secluded refuge, forest ring, beach and abandoned research site.
  poly([[1,1],[15,1],[20,7],[15,13],[1,12]],'water');poly([[38,1],[53,1],[53,14],[45,17],[38,10]],'water');
  poly([[1,27],[10,23],[17,27],[14,37],[1,37]],'water');poly([[39,26],[53,24],[53,37],[43,37]],'water');
  oval(25,18,15,12,'tree');rect(19,13,13,10,'plain');trail([[0,18],[9,18],[15,18],[19,18],[25,18],[32,18],[39,18],[53,18]],'paving',1);
  trail([[25,18],[25,12],[33,12],[36,8]],'paving',0);trail([[25,18],[25,25],[33,28],[38,30]],'paving',0);
  rect(34,5,8,5,'rock');rect(36,6,4,1,'fence');oval(8,27,5,3,'water');oval(45,21,4,3,'water');
  rect(21,16,8,1,'fence');break;
 }
 // All door footprints are fixed for save/story compatibility. Clear a small approach to each.
 for(const b of buildings.filter(b=>b.map===m)){rect(...b.box,'house');set(b.x,b.y,'path');if(a[b.y+1]?.[b.x]&&a[b.y+1][b.x]!=='house')set(b.x,b.y+1,'path');}
 // NPCs keep their identity and quest flags, only coordinates change.
 for(const n of people){if(blocked.has(a[n.y]?.[n.x]))set(n.x,n.y,'plain');}
 // Exit gates always three tiles wide, matching transition detection.
 for(const p of portals(m)){const [x,y]=edge(m,p.side,p.p);for(let d=-1;d<=1;d++){const dx=p.side==='N'||p.side==='S'?d:0,dy=p.side==='W'||p.side==='E'?d:0;a[y+dy][x+dx]='path';const [ix,iy]=edge(m,p.side,p.p,1);set(ix+dx,iy+dy,'path');}}
 if([4,5,7].includes(m))for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  if(a[y][x]==='path')a[y][x]='gravel';
  else if(a[y][x]==='grass')a[y][x]='mineral';
  else if(a[y][x]==='plain')a[y][x]='earth';
 }
 if([6,10,11,12,13,14,15,16,17,18].includes(m))for(const b of buildings.filter(b=>b.map===m)){a[b.y][b.x]='paving';if(a[b.y+1]?.[b.x]==='path')a[b.y+1][b.x]='paving';}
 if(m===9)for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(a[y][x]==='path')a[y][x]='shorepath';
 // No disconnected grass/ground pockets that could trap an older save or invisible spawn.
 const first=portals(m)[0],start=edge(m,first.side,first.p,1),q=[start],seen=new Set([start.join(',')]);
 const occupied=new Set(people.map(n=>[n.x,n.y].join(',')));
 for(let i=0;i<q.length;i++){const [x,y]=q[i];for(const [dx,dy] of Object.values(dirs)){const u=x+dx,v=y+dy,k=[u,v].join(',');if(a[v]?.[u]!==undefined&&!blocked.has(a[v][u])&&!occupied.has(k)&&!seen.has(k)){seen.add(k);q.push([u,v]);}}}
 for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++)if(!blocked.has(a[y][x])&&!occupied.has([x,y].join(','))&&!seen.has([x,y].join(',')))a[y][x]=base==='rock'?'rock':m===9?'water':'tree';
 return a;
 }
 function hint(m){return portals(m).map(p=>`${p.map<m?'Retorno':'Avanço'} ${label[p.side]} → ${['Vila Aurora','Rota 01','Rota 02','Rota 03','Rota 04','Rota 05','Cidade Granito','Rota 06','Rota 07','Rota 08','Costa Celeste','Porto dos Ecos','Jardins de Celadon','Vila das Brumas','Cidade Âmbar','Ilha Vulcânica','Cidade Silenciosa','Planalto Índigo','Ilha do Silêncio'][p.map]}`).join(' · ');}
 function habitat(m,t){return m===4?['earth','gravel'].includes(t):[5,7].includes(m)?t==='mineral':[11,12,13,14,15,16,17,18].includes(m)?false:t==='grass';}
 return{sizes,portals,edge,transition,layout,blocked,npcs,secrets,descriptions,hint,habitat};
})();
