'use strict';
// Patch 3.6 — ecologia independente do jogador. O relógio corre apenas na exploração.
const WILD_MAP={minPopulation:2,maxPopulation:4,minLife:24000,maxLife:38000,rareMinLife:38000,rareMaxLife:55000,shinyMinLife:65000,shinyMaxLife:95000,respawnMin:2200,respawnMax:4500,fade:1500,moveMin:1800,moveMax:3900,moveDuration:360};
const wildSpawns=new Map(),wildSlots=[],wildTiles=new Map();
let wildClock=0,wildLast=0,wildTimer=null;
function wildRange(min,max){return min+Math.random()*(max-min)}
function wildExploring(){return !document.documentElement.classList.contains('boot192')&&!Story20.blocked()&&S.mode==='free'&&!B&&$('starter').hidden&&$('evolution').hidden&&S.team.length>0&&$('rpg-overlay').hidden&&$('interior').hidden&&!document.hidden}
function resetWildMap(){
 wildSpawns.clear();wildSlots.length=0;wildTiles.clear();$('wild-layer').replaceChildren();wildClock=0;
 const runtimeHabitats=(globalThis.LacosWorldCreatorRuntime44&&typeof globalThis.LacosWorldCreatorRuntime44.getEncounterHabitats==='function')?globalThis.LacosWorldCreatorRuntime44.getEncounterHabitats(S.map):[];
 // Base maps are not returned by the custom-map runtime. Keep their stable encounter IDs;
 // route labels may be renumbered when a user inserts a custom map between campaign routes.
 const habitats=Array.isArray(runtimeHabitats)&&runtimeHabitats.length?runtimeHabitats:Object.keys(encounterAreas[S.map]||{});/* LACOS_WORLD_CREATOR_ENCOUNTER_HABITATS44 */
 for(const habitat of habitats){
  const cells=[];
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(Geography24.habitat(S.map,terrain[y][x])&&pass(x,y)&&!Geography24.transition(S.map,x,y)&&(habitats.length===1||zone(x,y)===habitat))cells.push({x,y});
  wildTiles.set(habitat,cells);
 }
 // Um orçamento por rota, não por habitat. Distribui vagas somente em habitats válidos.
 const available=habitats.filter(h=>wildTiles.get(h).length>0);
 const count=WILD_MAP.minPopulation+Math.floor(Math.random()*(WILD_MAP.maxPopulation-WILD_MAP.minPopulation+1));
 for(let i=0;available.length&&i<count;i++){
  const habitat=available[i%available.length];
  wildSlots.push({habitat,readyAt:i===0?0:i*wildRange(450,850),spawn:null});
 }
 wildLast=performance.now();
 tickWildMap(wildLast);
}
function initWildMap(){resetWildMap();if(wildTimer===null)wildTimer=setInterval(()=>tickWildMap(performance.now()),200);}
function positionWild(spawn){
 spawn.el.style.left=`${(spawn.x+.5)/W*100}%`;spawn.el.style.top=`${(spawn.y+.92)/H*100}%`;spawn.el.dataset.tile=spawn.key;
}
function occupiedWild(x,y){return wildSpawns.has(`${x},${y}`)||[...wildSpawns.values()].some(s=>s.previous&&s.previous.x===x&&s.previous.y===y&&wildClock-s.movedAt<WILD_MAP.moveDuration)}
function createWild(slot){
 const cells=(wildTiles.get(slot.habitat)||[]).filter(({x,y})=>!(x===S.x&&y===S.y)&&!occupiedWild(x,y));
 if(!cells.length){slot.readyAt=wildClock+1000;return}
 // Sorteio pelo habitat inteiro, nunca por distância ao jogador.
 // Favorece distribuição entre criaturas, sem obrigar proximidade com o jogador.
 const dispersed=cells.filter(c=>[...wildSpawns.values()].every(p=>Math.abs(c.x-p.x)+Math.abs(c.y-p.y)>=3));
 const pool=dispersed.length?dispersed:cells;
 const {x,y}=pool[Math.floor(Math.random()*pool.length)],enc=rollWild(S.map,slot.habitat,Math.random,typeof World23!=='undefined'&&World23.night()),key=`${x},${y}`;
 if(!enc){slot.readyAt=wildClock+1000;return;}
 const el=document.createElement('div');el.className='wild-pokemon';el.style.left=`${(x+.5)/W*100}%`;el.style.top=`${(y+.92)/H*100}%`;el.dataset.id=enc.id;el.dataset.tile=key;
 const image=document.createElement('img');image.dataset.pokemon=enc.id;image.alt=species[enc.id].name;image.draggable=false;
 const name=document.createElement('span');name.className='wild-name';name.textContent=species[enc.id].name;
 el.append(image,name);$('wild-layer').append(el);facePokemon(image,x<S.x?'right':'left');setSprite(image,enc.id);
 const spawn={...enc,size23:PokemonScale231.randomSize(),shiny:Math.random()<shinyChance(S.mode),x,y,key,el,slot,expires:wildClock+(enc.tier==='rare'?wildRange(WILD_MAP.rareMinLife,WILD_MAP.rareMaxLife):wildRange(WILD_MAP.minLife,WILD_MAP.maxLife)),nextMove:wildClock+wildRange(WILD_MAP.moveMin,WILD_MAP.moveMax),previous:null,movedAt:0};
 PokemonScale231.wild(el,spawn,W,H);if(spawn.shiny){spawn.expires=wildClock+wildRange(WILD_MAP.shinyMinLife,WILD_MAP.shinyMaxLife);el.classList.add('shiny-sprite');name.textContent='✦ '+name.textContent;const mark=document.createElement('span');mark.className='shiny-mark246';mark.setAttribute('aria-hidden','true');mark.textContent='✦';const sparks=document.createElement('span');sparks.className='shiny-sparks246';sparks.setAttribute('aria-hidden','true');sparks.innerHTML='<i>✧</i><i>✦</i><i>✧</i>';el.append(mark,sparks);setSprite(image,enc.id);}slot.spawn=spawn;wildSpawns.set(key,spawn);
}
function removeWild(spawn){
 if(wildSpawns.get(spawn.key)!==spawn)return;
 wildSpawns.delete(spawn.key);spawn.el.remove();spawn.slot.spawn=null;spawn.slot.readyAt=wildClock+wildRange(WILD_MAP.respawnMin,WILD_MAP.respawnMax);
}
// Passos curtos entre células do mesmo habitat; nunca atravessa obstáculos ou o jogador.
function wanderWild(spawn){
 spawn.nextMove=wildClock+wildRange(WILD_MAP.moveMin,WILD_MAP.moveMax);
 if(spawn.expires-wildClock<=WILD_MAP.fade+WILD_MAP.moveDuration)return;
 if(Math.random()<.20)return; // pausa natural
 const options=[[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dy])=>({x:spawn.x+dx,y:spawn.y+dy})).filter(({x,y})=>x>=0&&y>=0&&x<W&&y<H&&pass(x,y)&&!Geography24.transition(S.map,x,y)&&Geography24.habitat(S.map,terrain[y][x])&&zone(x,y)===spawn.slot.habitat&&!(x===S.x&&y===S.y)&&!occupiedWild(x,y));
 if(!options.length)return;
 const {x,y}=options[Math.floor(Math.random()*options.length)];
 wildSpawns.delete(spawn.key);spawn.previous={x:spawn.x,y:spawn.y};spawn.movedAt=wildClock;
 if(x!==spawn.x)facePokemon(spawn.el.querySelector('img'),x>spawn.x?'right':'left');
 spawn.x=x;spawn.y=y;spawn.key=`${x},${y}`;wildSpawns.set(spawn.key,spawn);positionWild(spawn);
}
function tickWildMap(now){
 const dt=Math.max(0,Math.min(500,now-wildLast));wildLast=now;
 const enabled=wildExploring();$('wild-layer').hidden=!enabled;
 if(!enabled)return;
 wildClock+=dt;
 for(const spawn of [...wildSpawns.values()]){
  if(spawn.expires<=wildClock){removeWild(spawn);continue}
  spawn.el.classList.toggle('leaving',spawn.expires-wildClock<=WILD_MAP.fade);
  if(wildClock>=spawn.nextMove)wanderWild(spawn);
 }
 for(const slot of wildSlots)if(!slot.spawn&&slot.readyAt<=wildClock)createWild(slot);
}
function touchWild(x,y){
 const spawn=wildSpawns.get(`${x},${y}`)||[...wildSpawns.values()].find(s=>s.previous?.x===x&&s.previous?.y===y&&wildClock-s.movedAt<WILD_MAP.moveDuration);if(!spawn||spawn.expires<=wildClock)return false;
 if(!validWildEncounter(S.map,spawn.slot.habitat,spawn.id,spawn.lv)){removeWild(spawn);return false;}
 start(spawn.id,spawn.lv,'wild',spawn.shiny,spawn.size23);
 if(!B)return false;
 removeWild(spawn);$('wild-layer').hidden=true;return true;
}
