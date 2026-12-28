'use strict';
const $=id=>document.getElementById(id), C=$('map'), ctx=C.getContext('2d'), T=32;let W=30,H=18;const WALK203=140,FREE_SPEED_0504=3.94,FREE_RADIUS_0504=.22;
const pilot20=new URLSearchParams(location.search).get('inicio')==='1';const key=pilot20?'pokemon-lacos-piloto-020':'vale-dos-ecos-v03';function make(id,lv=1){let d=species[id];return syncHP(prepareMonster08({id,lv,xp:0,shiny:false,size23:PokemonScale231.randomSize()},true),false)}function fresh(){return {map:0,mode:null,x:7,y:10,dir:1,team:[],reserve:[],active:0,balls:0,potions:0,coins:100,seen:[],wins:0,captures:0,trainer:false,leader:false,steps:0,items:{},caught:[],ranger:false,chapterVersion:20,story:Story20.initial()}}let S=fresh();try{let v=JSON.parse(localStorage.getItem(key));if(v&&Array.isArray(v.team)&&v.team.every(m=>species[m.id])&&(v.team.length||v.chapterVersion===20&&Story20.normalize(v.story))){S={...S,...v};if(v.chapterVersion!==20){S.chapterVersion=20;S.story={...Story20.initial(),stage:'journey',room:null,pos:null,news:true,mother:true,trainers:{lia:!!v.trainer,ravi:!!v.ranger}};S.map=v.map===1?2:0;S.x=S.map===0?7:1;S.y=S.map===0?11:8;}else S.story=Story20.normalize(v.story)||{...Story20.initial(),stage:v.team.length?'journey':'home',room:v.team.length?null:'bedroom'};}}catch{};Campaign35.ensure(S);S.items=S.items||{};S.caught=Array.isArray(S.caught)?S.caught:[];S.reserve=Array.isArray(S.reserve)?S.reserve.filter(m=>species[m.id]):[];migrateXP236(S);for(const m of [...S.team,...S.reserve]){m.lv=Math.max(1,Math.min(MAX_LEVEL,Math.floor(Number(m.lv)||1)));m.xp=m.lv===MAX_LEVEL?0:Math.max(0,Math.min(xpNeeded(m.lv)-1,Math.floor(Number(m.xp)||0)))}if(S.team.length>TEAM_LIMIT)S.reserve.push(...S.team.splice(TEAM_LIMIT));S.active=Math.max(0,Math.min(S.team.length-1,S.active||0));S.map=Number.isInteger(S.map)&&S.map>=0&&S.map<Chapter20.names.length?S.map:0;S.mode=['classic','free'].includes(S.mode)?S.mode:null;for(const m of [...S.team,...S.reserve]){syncHP(m);if(!S.caught.includes(m.id))S.caught.push(m.id);}let B=null,busy=false,step=0,lastMove=0;let npcs=[],terrain;function buildTerrain(){[W,H]=Chapter20.dimensions(S.map);C.width=W*T;C.height=H*T;terrain=Chapter20.layout(S.map);npcs=Chapter20.people[S.map];}buildTerrain();
// Recuperação segura de posição: corrige saves com X/Y fora do mapa ou sobre terreno bloqueado.
let __lacosSpawnRecovered2933=false;
function __lacosNearestSafeCell2933(preferredX,preferredY){
 const px=Number.isFinite(Number(preferredX))?Number(preferredX):Math.floor(W/2)+.5;
 const py=Number.isFinite(Number(preferredY))?Number(preferredY):Math.floor(H/2)+.5;
 const cells=[];
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(canOccupyFree0504(x+.5,y+.5))cells.push({x,y,d:(x+.5-px)**2+(y+.5-py)**2});
 cells.sort((a,b)=>a.d-b.d||a.y-b.y||a.x-b.x);
 return cells[0]||null;
}
const __lacosOldWX2933=(S.wx!==null&&S.wx!==''&&Number.isFinite(Number(S.wx)))?Number(S.wx):((Number.isFinite(Number(S.x))?Number(S.x):7)+.5);
const __lacosOldWY2933=(S.wy!==null&&S.wy!==''&&Number.isFinite(Number(S.wy)))?Number(S.wy):((Number.isFinite(Number(S.y))?Number(S.y):10)+.5);
let __lacosCandidateWX2933=Math.max(.5,Math.min(W-.5,__lacosOldWX2933));
let __lacosCandidateWY2933=Math.max(.5,Math.min(H-.5,__lacosOldWY2933));
if(!canOccupyFree0504(__lacosCandidateWX2933,__lacosCandidateWY2933)){
 const __lacosSafe2933=__lacosNearestSafeCell2933(__lacosOldWX2933,__lacosOldWY2933);
 if(__lacosSafe2933){__lacosCandidateWX2933=__lacosSafe2933.x+.5;__lacosCandidateWY2933=__lacosSafe2933.y+.5;}
 __lacosSpawnRecovered2933=true;
}
if(__lacosCandidateWX2933!==__lacosOldWX2933||__lacosCandidateWY2933!==__lacosOldWY2933)__lacosSpawnRecovered2933=true;
S.wx=__lacosCandidateWX2933;S.wy=__lacosCandidateWY2933;S.x=Math.floor(S.wx);S.y=Math.floor(S.wy);
if(!canOccupyFree0504(S.wx,S.wy)){
 const __lacosSafe2933=__lacosNearestSafeCell2933(S.x,S.y);
 if(__lacosSafe2933){S.wx=__lacosSafe2933.x+.5;S.wy=__lacosSafe2933.y+.5;S.x=__lacosSafe2933.x;S.y=__lacosSafe2933.y;__lacosSpawnRecovered2933=true;}
}
function rnd(x,y,k=0){return ((Math.sin(x*127.1+y*311.7+k*79.3)*43758.5453)%1+1)%1}function ellipse(c,x,y,rx,ry,col){c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill()}function round(c,x,y,w,h,r,col){c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}function tree(c,x,y,i,j){const v=rnd(i,j,5),a=x+16,b=y+15;ellipse(c,a+2,b+13,16,6,'#234e3566');round(c,a-3,b+2,7,13,2,'#725136');c.fillStyle='#a38354';c.fillRect(a-2,b+4,2,10);const dark=v>.5?'#235c45':'#286346',mid=v>.5?'#347b54':'#3c8150',light=v>.5?'#55a265':'#70a85b';ellipse(c,a,b-1,16,14,dark);ellipse(c,a-8,b-5,9,10,mid);ellipse(c,a+8,b-5,10,11,mid);ellipse(c,a,b-10,11,10,mid);ellipse(c,a-4,b-12,7,5,light);ellipse(c,a-9,b-7,4,3,light);if(v>.86){ellipse(c,a+6,b-5,2,2,'#e3bd6d');ellipse(c,a-7,b+1,2,2,'#e3bd6d');}}

const bg=document.createElement('canvas');bg.width=C.width;bg.height=C.height;const g=bg.getContext('2d');function paintMap(){if(!RomArt14.enabled())return false;if(bg.width!==C.width||bg.height!==C.height){bg.width=C.width;bg.height=C.height;}WorldArt.paint(g,terrain,S.map);return true;}
let visualMove=null;let facing=S.facing||'down',playerWalkingFree=false,lastFootstepFree=0,lastHudFree=0,freeDirection={x:0,y:0};
function person(x,y,col,player=false,direction='down',walking=false,id=0){
 if(RomArt14.actor(ctx,id,x*T+16,y*T+30,direction,walking))return;
 const a=Math.round(x*T+16),b=Math.round(y*T+13),stride=walking?Math.round(Math.sin(performance.now()/35)*2):0;
 ellipse(ctx,a,b+15,11,4,'#16372d77');const q=(dx,dy,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(a+dx,b+dy,w,h)};
 const cap=player?'#b64143':col,capLight=player?'#e9745d':col;
 q(-6,8,5,7+stride,'#263844');q(1,8,5,7-stride,'#263844');q(-7,14+stride,6,3,'#372f2b');q(1,14-stride,6,3,'#372f2b');q(-6,14+stride,5,1,'#eee3cb');q(1,14-stride,5,1,'#eee3cb');
 q(-8,2,16,10,'#263d40');q(-6,3,12,8,player?'#d4ab61':col);q(-4,4,8,7,player?'#f4e0ac':col);q(-10,4,3,6,'#e8b48a');q(7,4,3,6,'#e8b48a');
 q(-8,-10,16,14,'#393836');q(-7,-9,14,11,'#d39a73');q(-6,-8,12,10,'#f2c59b');
 if(direction==='up'){q(-7,-6,14,9,'#604a38');q(-6,-6,12,3,'#805a40');q(-6,4,12,7,'#9e693a');q(-4,5,8,4,'#d6ab64')}
 else if(direction==='left'||direction==='right'){let sign=direction==='left'?-1:1;q(sign===1?1:-5,-2,2,3,'#243640');q(sign===1?3:-6,1,3,1,'#d88e75');q(sign===1?-8:5,4,3,7,'#a37242')}
 else{q(-4,-2,2,3,'#29363e');q(2,-2,2,3,'#29363e');q(-4,-2,1,1,'#fff3db');q(2,-2,1,1,'#fff3db');q(-1,2,2,1,'#c77f68')}
 q(-9,-12,18,7,'#633e3a');q(-7,-14,14,3,capLight);q(-8,-11,16,5,cap);q(-6,-13,10,2,capLight);
 if(direction==='down'){q(-10,-6,20,3,'#eee5cb');if(player){q(-3,-10,6,3,'#f8e6c8');q(-1,-10,2,2,'#b84042')}}else if(direction==='left')q(-12,-6,12,3,'#eee5cb');else if(direction==='right')q(0,-6,12,3,'#eee5cb');
}
function draw(){if(!RomArt14.enabled()){requestAnimationFrame(draw);return;}const now=performance.now();Companion16.frame(now);ctx.imageSmoothingEnabled=false;ctx.drawImage(bg,0,0);
 const px=(Number.isFinite(S.wx)?S.wx:S.x+.5)-.5,py=(Number.isFinite(S.wy)?S.wy:S.y+.5)-.5,walking=playerWalkingFree;
 Camera202.frame(px,py,W,H);if(!B&&!document.hidden&&$('interior').hidden)WorldArt.animate(ctx,now,S.map,Camera202.visibleBounds());
 const people=[...npcs.map(n=>({...n,player:false})),{x:px,y:py,color:'#e5cf83',player:true}].sort((a,b)=>a.y-b.y);
 // Compact signs appear near the actual portals; their position does not affect collision.
 for(const gate of Geography24.portals(S.map)){
  const [gx,gy]=Geography24.edge(S.map,gate.side,gate.p,2);
  if(Math.abs(gx-S.x)+Math.abs(gy-S.y)>7)continue;
  const dir={W:'←',E:'→',N:'↑',S:'↓'}[gate.side],destLabels={0:'VILA AURORA',6:'CIDADE GRANITO',8:'COSTA SERENA',9:'ROTA 09',10:'COSTA CELESTE',11:'PORTO DOS ECOS',12:'JARDINS DE CELADON',13:'VILA DAS BRUMAS',14:'CIDADE ÂMBAR',15:'ILHA VULCÂNICA',16:'CIDADE SILENCIOSA',17:'PLANALTO ÍNDIGO',18:'ILHA DO SILÊNCIO'},label=dir+' '+(destLabels[gate.map]||'ROTA '+String(gate.map).padStart(2,'0'));
  ctx.save();ctx.font='bold 13px system-ui';ctx.textAlign='center';const ww=Math.ceil(ctx.measureText(label).width)+20,xx=Math.max(ww/2+4,Math.min(W*T-ww/2-4,gx*T+16)),yy=Math.max(4,gy*T-13);
  round(ctx,xx-ww/2,yy,ww,25,6,'#18352ef2');ctx.strokeStyle='#d2b06b';ctx.lineWidth=1.5;ctx.stroke();ctx.fillStyle='#fff0ce';ctx.fillText(label,xx,yy+17);ctx.restore();
 }
 for(const n of people)person(n.x,n.y,n.color,n.player,n.player?facing:'down',n.player&&walking,n.player?(S.avatar===7?7:0):(n.actor??25));
 Environment232.draw(ctx,now,S.map);
 for(const n of npcs){if(Math.abs(n.x-S.x)+Math.abs(n.y-S.y)>4)continue;ctx.font='bold 11px system-ui';ctx.textAlign='center';const label=n.name,w=ctx.measureText(label).width;round(ctx,n.x*T+16-w/2-6,n.y*T-17,w+12,16,5,'#142f32ef');ctx.fillStyle='#fff5dd';ctx.fillText(label,n.x*T+16,n.y*T-5)}
 requestAnimationFrame(draw);
}requestAnimationFrame(draw);
let movementSaveTimer34=null;
function flushMovementSave34(){if(movementSaveTimer34!==null){clearTimeout(movementSaveTimer34);movementSaveTimer34=null;save();}}
function scheduleMovementSave34(){if(movementSaveTimer34!==null)return;movementSaveTimer34=setTimeout(()=>{movementSaveTimer34=null;save();},400);}
function save(){if(movementSaveTimer34!==null){clearTimeout(movementSaveTimer34);movementSaveTimer34=null;}if(B)return false;try{Campaign35.ensure(S);localStorage.setItem(key,JSON.stringify(S));return true}catch{return false}}
if(__lacosSpawnRecovered2933){try{save();console.info('[Pokémon Laços] Posição inválida recuperada para um piso caminhável.');}catch(_){}}
window.addEventListener('pagehide',flushMovementSave34);
document.addEventListener('visibilitychange',()=>{if(document.hidden)flushMovementSave34();});function msg(t){$('message').textContent=t}function zone(x=S.x,y=S.y){return Chapter20.names[S.map]} function encounterHabitatName(map=S.map){const runtime=globalThis.LacosWorldCreatorRuntime44,custom=runtime&&typeof runtime.getEncounterHabitats==='function'?runtime.getEncounterHabitats(map):[];if(Array.isArray(custom)&&custom.length)return custom[0];const base=Object.keys(encounterAreas[map]||{});return base[0]||Chapter20.names[map]||'';} function near(){const px=Number.isFinite(S.wx)?S.wx:S.x+.5,py=Number.isFinite(S.wy)?S.wy:S.y+.5;return npcs.map(n=>({n,d:Math.hypot(n.x+.5-px,n.y+.5-py)})).filter(q=>q.d<=1.28).sort((a,b)=>a.d-b.d)[0]?.n||null}function hp(m){return `<div class="hp"><span style="width:${Math.max(0,m.hp/m.max*100)}%"></span></div><small>${m.hp} / ${m.max} HP</small>`}function xpBar(m){let need=xpNeeded(m.lv),pct=need?100*m.xp/need:100;return `<div class="xp-label"><span>XP</span><span>${need?`${m.xp} / ${need}`:'Nível máximo'}</span></div><div class="xp-bar" role="progressbar" aria-label="Experiência" aria-valuemin="0" aria-valuemax="${need||100}" aria-valuenow="${need?m.xp:100}"><span style="width:${pct}%"></span></div>`}function updateReserve(){const sel=$('reserve-select'),previous=sel.value;const markup=S.reserve.map((m,i)=>`<option value="${i}">${m.shiny?"✦ ":""}${species[m.id].name} · Nv. ${m.lv}</option>`).join('');if(sel.dataset.markup!==markup){sel.innerHTML=markup;sel.dataset.markup=markup;if([...sel.options].some(o=>o.value===previous))sel.value=previous}$('reserve-count').textContent=S.reserve.length;$('reserve-inspect224').disabled=!!B||!S.reserve.length;$('reserve-swap').disabled=!!B||!S.reserve.length||!S.team.length;$('reserve-swap').textContent=S.team.length<TEAM_LIMIT?'Adicionar à equipe':'Escolher Pokémon para substituir';sel.disabled=!!B||!S.reserve.length}let miniTerrain203=null;const miniBase203=document.createElement('canvas');function updateMini(){const mini=$('map-mini');if(!mini)return;if(mini.width!==W*5||mini.height!==H*5){mini.width=W*5;mini.height=H*5;}if(miniTerrain203!==terrain){miniTerrain203=terrain;miniBase203.width=W*5;miniBase203.height=H*5;const m=miniBase203.getContext('2d'),colors={tree:'#285a43',plain:'#9bc46e',grass:'#59963f',water:'#4299c3',path:'#d7b77f',bridge:'#ac7b49',house:'#d36d59',rock:'#8e8275',fence:'#9d7447',paving:'#b6b5a7',sand:'#e8cc8d',gravel:'#c5aa8d',earth:'#9e947d',mineral:'#867b70',shorepath:'#cfb58a'};for(let y=0;y<H;y++)for(let x=0;x<W;x++){m.fillStyle=colors[terrain[y][x]]||'#9bc46e';m.fillRect(x*5,y*5,5,5)}for(const n of npcs){m.fillStyle='#f4d89a';m.fillRect(n.x*5+1,n.y*5+1,3,3)}for(const p of Geography24.portals(S.map)){const [x,y]=Geography24.edge(S.map,p.side,p.p);m.fillStyle='#fff0b0';m.fillRect(x*5-1,y*5-1,7,7);}}const m=mini.getContext('2d');m.drawImage(miniBase203,0,0);m.fillStyle='#fff8e5';m.fillRect(Math.round((S.wx||S.x+.5)*5-3),Math.round((S.wy||S.y+.5)*5-3),7,7);m.fillStyle='#d8454b';m.fillRect(Math.round((S.wx||S.x+.5)*5-2),Math.round((S.wy||S.y+.5)*5-2),5,5)}function update(){if(brokenBondsInvestigationActive())updateBrokenBondsObjectives();Companion16.update();updateMini();if(typeof updateInteriorEntry==='function')updateInteriorEntry();for(const k of ['balls','potions','coins'])$(k).textContent=S[k];$('zone').textContent=zone();$('region').textContent='VALE DOS ECOS · CAPÍTULO '+(S.map>=7?'II':'I');if(!B)$('mode').textContent=S.mode==='classic'?'CLÁSSICO':'EXPLORAÇÃO LIVRE';$('guide-grass').textContent=S.map>=19?'Mapa personalizado · encontros ainda nao configurados':S.map===0||S.map===6||S.map===10||S.map===11||S.map===12||S.map===13||S.map===14||S.map===15||S.map===16||S.map===17||S.map===18?'Cidade segura · sem encontros selvagens':[4,5,7].includes(S.map)?(S.mode==='classic'?'Terreno rochoso · encontros surpresa':'Terreno rochoso · encoste nos Pokémon visíveis'):S.mode==='classic'?'Grama alta · encontros surpresa':'Grama alta · encoste nos Pokémon visíveis';const legend242=$('guide-grass').previousElementSibling;if(legend242)legend242.style.background=[4,5,7].includes(S.map)?'#a99a84':'#a4c975';const area17=encounterArea(S.map,encounterHabitatName(S.map));$('encounter-levels17').textContent=area17?`Encontros da área · Nv. ${area17.levels[0]}–${area17.levels[1]}`:'Área sem encontros configurados';$('map-destination').textContent=S.map===18?'Ilha do Silêncio · Refúgio Pokémon e laboratório abandonado.':S.map===17?'Planalto Índigo · Liga Pokémon e Elite Four.':S.map===16?'Cidade Silenciosa · Quartel Rocket e Ginásio de Giovanni.':S.map===15?'Ilha Vulcânica · Mansão e Ginásio de Blaine.':S.map===14?'Cidade Âmbar · Instituto Psíquico e Ginásio de Sabrina.':S.map===13?'Vila das Brumas · Torre dos Ecos e Ginásio de Koga.':S.map===12?'Jardins de Celadon · Estufa e Ginásio de Erika.':S.map===11?'Porto dos Ecos · Ginásio de Lt. Surge e Farol dos Ecos. Saída leste → Jardins de Celadon (após a Insígnia Trovão).':S.map===10?'Costa Celeste · Ginásio da Misty. Saída leste → Porto dos Ecos (após a Insígnia Cascata).':S.map===6?(S.leader?'Saída leste → Rota 06.':'Derrote Brock para liberar a Rota 06.'):S.map===0?(S.story.stage==='journey'?'Saída leste → Rota 01 (caminho central).':S.story.stage==='depart'?'Siga à saída leste → sua mãe se despedirá lá.':'Saída leste → conclua o objetivo antes de partir.'):Geography24.hint(S.map);$('count').textContent=S.team.length+' / '+TEAM_LIMIT;const teamMarkup=S.team.map((m,i)=>`<button class="member ${i===S.active?'active':''}" data-member="${i}" ${B?'disabled':''} aria-label="Ver ficha de ${species[m.id].name}, nível ${m.lv}"><img class="${m.shiny?'shiny-sprite':''}" data-pokemon="${m.id}" alt="${species[m.id].name}"><div class="info"><strong>${m.shiny?"✦ ":""}${species[m.id].name} · Nv. ${m.lv}</strong><small style="color:${species[m.id].color}">${species[m.id].type}</small>${hp(m)}${xpBar(m)}<small class="friend-team16">${Companion16.isPartner(m)?"♥ Parceiro · ":"Amizade · "}${Companion16.points(m).toLocaleString('pt-BR')} pts</small><small class="profile-team-link224">Ver ficha · CP ${Profile224.values(m).cp}</small></div></button>`).join('');if($('team').dataset.markup!==teamMarkup){$('team').innerHTML=teamMarkup;$('team').dataset.markup=teamMarkup;refreshSprites();document.querySelectorAll('[data-member]').forEach(b=>b.onclick=()=>{if(B)return;Profile224.open(S.team[+b.dataset.member])});}updateReserve();const quests203=[['Assistir ao jornal',S.story.news],['Receber o primeiro Pokémon',S.team.length],['Primeiro duelo com o rival',S.story.rivalResult||S.story.stage==='journey'],['Capturar um Pokémon',S.captures>0],['Conquistar a primeira insígnia',S.leader],['Conquistar a segunda insígnia',S.misty23]].map(([t,d])=>`<div class="quest ${d?'done':''}">${d?'✓':'○'} ${t}</div>`).join('');if($('quests').dataset.markup!==quests203){$('quests').innerHTML=quests203;$('quests').dataset.markup=quests203;}const cp=$('campaign35-panel');if(cp){const sig=JSON.stringify([S.map,S.team.length,S.leader,S.misty23,S.story?.stage,S.story?.rivalResult,S.campaign35||null]);if(cp.dataset.sig34!==sig){cp.innerHTML=Campaign35.render(S);cp.dataset.sig34=JSON.stringify([S.map,S.team.length,S.leader,S.misty23,S.story?.stage,S.story?.rivalResult,S.campaign35||null]);}}$('objective').textContent=Story20.objective();$('tip').textContent=near()?`E · Falar com ${near().name}`:'Movimento livre · WASD/setas ou analógico · E para interagir';}function updateMovement34(){
 updateMini();
 if(typeof updateInteriorEntry==='function')updateInteriorEntry();
 const n=near(),tip=$('tip');
 if(tip){const text=n?`E · Falar com ${n.name}`:'Movimento livre · WASD/setas ou analógico · E para interagir';if(tip.textContent!==text)tip.textContent=text;}
}
function pass(x,y){return x>=0&&x<W&&y>=0&&y<H&&!(globalThis.LacosCollision42 ? globalThis.LacosCollision42(S.map,x,y,terrain[y][x]) : Geography24.blocked.has(terrain[y][x]))&&!npcs.some(n=>n.x===x&&n.y===y)}
function tileBlockedFree0504(x,y){if(x<0||y<0||x>=W||y>=H)return true;return !!(globalThis.LacosCollision42?globalThis.LacosCollision42(S.map,x,y,terrain[y]?.[x]):Geography24.blocked.has(terrain[y]?.[x]));}
function canOccupyFree0504(wx,wy,r=FREE_RADIUS_0504,checkNPC=true){
 if(!Number.isFinite(wx)||!Number.isFinite(wy)||wx<r||wy<r||wx>W-r||wy>H-r)return false;
 const minX=Math.floor(wx-r),maxX=Math.floor(wx+r),minY=Math.floor(wy-r),maxY=Math.floor(wy+r),rr=r*r;
 for(let ty=minY;ty<=maxY;ty++)for(let tx=minX;tx<=maxX;tx++)if(tileBlockedFree0504(tx,ty)){const cx=Math.max(tx,Math.min(tx+1,wx)),cy=Math.max(ty,Math.min(ty+1,wy)),dx=wx-cx,dy=wy-cy;if(dx*dx+dy*dy<rr-1e-8)return false;}
 if(checkNPC)for(const n of npcs){const dx=wx-(n.x+.5),dy=wy-(n.y+.5),limit=r+.22;if(dx*dx+dy*dy<limit*limit)return false;}
 return true;
}
function syncWorldCellFree0504(){S.x=Math.max(0,Math.min(W-1,Math.floor(S.wx)));S.y=Math.max(0,Math.min(H-1,Math.floor(S.wy)));}
function encounterTerrainAt(map,x,y){return Geography24.habitat(map,terrain[y]?.[x]);}
function worldGateMessage0504(dest){
 if(dest.requiredGate==='brock'&&!S.leader)return 'Derrote Brock para seguir.';
 if(dest.requiredGate==='misty'&&!S.misty23)return 'Derrote Misty para seguir até o Porto dos Ecos.';
 if(dest.requiredGate==='trovao'&&!Campaign35.hasBadge(S,'trovao'))return 'Conquiste a Insígnia Trovão para seguir.';
 if(dest.requiredGate==='arcoiris'&&!Campaign35.hasBadge(S,'arcoiris'))return 'Conquiste a Insígnia Arco-íris para seguir.';
 if(dest.requiredGate==='alma'&&!Campaign35.hasBadge(S,'alma'))return 'Conquiste a Insígnia Alma para seguir.';
 if(dest.requiredGate==='pantano'&&!Campaign35.hasBadge(S,'pantano'))return 'Conquiste a Insígnia Pântano para seguir.';
 if(dest.requiredGate==='vulcao'&&!Campaign35.hasBadge(S,'vulcao'))return 'Conquiste a Insígnia Vulcão para seguir.';
 if(dest.requiredGate==='league'&&!Campaign35.leagueUnlocked(S))return 'Conquiste as oito insígnias para entrar no Planalto Índigo.';
 if(dest.requiredGate==='champion'&&!Campaign35.ensure(S).league.completed)return 'Conclua a Liga antes de seguir para a Ilha do Silêncio.';
 if(S.map===6&&dest.map===7&&!S.leader)return 'Conquiste a Insígnia da Rocha para seguir.';
 if(S.map===10&&dest.map===11&&!Campaign35.hasBadge(S,'cascata'))return 'Conquiste a Insígnia da Cascata para seguir até Porto dos Ecos.';
 if(S.map===11&&dest.map===12&&!Campaign35.hasBadge(S,'trovao'))return 'Conquiste a Insígnia Trovão para seguir até Jardins de Celadon.';
 if(S.map===12&&dest.map===13&&!Campaign35.hasBadge(S,'arcoiris'))return 'Conquiste a Insígnia Arco-íris para seguir até Vila das Brumas.';
 if(S.map===13&&dest.map===14&&!Campaign35.hasBadge(S,'alma'))return 'Conquiste a Insígnia Alma para seguir até Cidade Âmbar.';
 if(S.map===14&&dest.map===15&&!Campaign35.hasBadge(S,'pantano'))return 'Conquiste a Insígnia Pântano para seguir até a Ilha Vulcânica.';
 if(S.map===15&&dest.map===16&&!Campaign35.hasBadge(S,'vulcao'))return 'Conquiste a Insígnia Vulcão para seguir até Cidade Silenciosa.';
 if(S.map===16&&dest.map===17&&!Campaign35.leagueUnlocked(S))return 'Conquiste as oito insígnias para entrar no Planalto Índigo.';
 if(S.map===17&&dest.map===18&&!Campaign35.ensure(S).league.completed)return 'Conquiste o título da Liga e entre no Hall da Fama antes de seguir para a ilha.';
 return '';
}
function __lacosResolveMapArrival2933(map,requestedX,requestedY){
 const dimensions=Chapter20.dimensions(map);if(!Array.isArray(dimensions)||dimensions.length<2)return null;
 const width=Number(dimensions[0]),height=Number(dimensions[1]);if(!Number.isInteger(width)||!Number.isInteger(height)||width<1||height<1)return null;
 let tiles;try{tiles=Chapter20.layout(map);}catch(_){return null;}
 const people=Array.isArray(Chapter20.people?.[map])?Chapter20.people[map]:[];
 const px=Number.isFinite(Number(requestedX))?Math.floor(Number(requestedX)):Math.floor(width/2);
 const py=Number.isFinite(Number(requestedY))?Math.floor(Number(requestedY)):Math.floor(height/2);
 const isOpen=(x,y)=>{
  if(x<0||y<0||x>=width||y>=height)return false;
  const tile=tiles?.[y]?.[x];if(tile==null)return false;
  let blocked=Geography24.blocked.has(tile);
  try{if(typeof globalThis.LacosCollision42==='function')blocked=!!globalThis.LacosCollision42(map,x,y,tile);}catch(_){return false;}
  if(blocked)return false;
  return !people.some(n=>Number(n.x)===x&&Number(n.y)===y);
 };
 if(isOpen(px,py))return{x:px,y:py,adjusted:false};
 const candidates=[];
 for(let y=0;y<height;y++)for(let x=0;x<width;x++)if(isOpen(x,y))candidates.push({x,y,d:(x-px)**2+(y-py)**2});
 candidates.sort((a,b)=>a.d-b.d||a.y-b.y||a.x-b.x);
 return candidates.length?{x:candidates[0].x,y:candidates[0].y,adjusted:true}:null;
}
function changeMap(dest){
 const request=Number.isInteger(dest)?{map:dest}:(dest&&typeof dest==='object'?dest:{});
 const map=Number(request.map);
 if(!Number.isInteger(map)||map<0||map>=Chapter20.names.length){msg('Destino inválido: o mapa selecionado não existe nesta campanha.');return false;}
 const arrival=__lacosResolveMapArrival2933(map,request.x,request.y);
 if(!arrival){msg('Não foi encontrado um ponto livre no mapa de destino. Você permaneceu no local atual.');return false;}
 const previous={map:S.map,x:S.x,y:S.y,wx:S.wx,wy:S.wy,facing:S.facing,visited:Array.isArray(S.visited23)?S.visited23.slice():[]};
 try{
  if(map===11)Campaign35.ensure(S).currentChapter='power';if(map===12)Campaign35.ensure(S).currentChapter='garden';if(map===13)Campaign35.ensure(S).currentChapter='tower';if(map===14)Campaign35.ensure(S).currentChapter='psychic';if(map===15)Campaign35.ensure(S).currentChapter='flame';if(map===16)Campaign35.ensure(S).currentChapter='silence';if(map===17)Campaign35.ensure(S).currentChapter='league';if(map===18)Campaign35.ensure(S).currentChapter='silence-island';
  Audio222.play('route');Companion16.cross();visualMove=null;playerWalkingFree=false;S.map=map;S.visited23=[...new Set([...(S.visited23||[]),map])];S.x=arrival.x;S.y=arrival.y;S.wx=arrival.x+.5;S.wy=arrival.y+.5;S.facing='down';
  buildTerrain();paintMap();resetWildMap();lastMove=performance.now();update();save();msg(arrival.adjusted?'A chegada foi ajustada para o piso livre mais próximo em '+zone()+'.':'Você chegou a '+zone()+'.');return true;
 }catch(error){
  console.error('[Pokémon Laços] Falha ao concluir transição de mapa.',error);
  S.map=previous.map;S.x=previous.x;S.y=previous.y;S.wx=previous.wx;S.wy=previous.wy;S.facing=previous.facing;S.visited23=previous.visited;
  try{buildTerrain();paintMap();resetWildMap();update();save();}catch(rollbackError){console.error('[Pokémon Laços] Falha ao restaurar mapa anterior.',rollbackError);}
  msg('A passagem falhou e o personagem foi mantido no mapa anterior.');return false;
 }
}
function handleWorldTransitionFree0504(dest){const gate=worldGateMessage0504(dest);if(gate){msg(gate);return true;}if(S.map===0){playerWalkingFree=false;Story20.leaveTown(dest);return true;}changeMap(dest);return true;}
function worldCellEventFree0504(x,y,dx,dy){if(x<0||y<0||x>=W||y>=H)return;S.steps++;const tile=terrain[y]?.[x],habitat=encounterTerrainAt(S.map,x,y);if(tile==='grass')Environment232.rustle(x,y,dx,dy,S.map,T);if(performance.now()-lastFootstepFree>245){Audio222.play(tile==='grass'?'grass':'step');lastFootstepFree=performance.now();}if(habitat){const chance=S.map===4?.09:.12;if(S.mode==='classic'&&Math.random()<chance){const e=rollWild(S.map,encounterHabitatName(S.map),Math.random,typeof World23!=='undefined'&&World23.night());if(e)start(e.id,e.lv,'wild',Math.random()<shinyChance(S.mode));}else if(S.mode==='free')touchWild(x,y);}}
function moveFree(dx,dy,dt){
 if(TeamChoice227.visible()||document.documentElement.classList.contains('boot192')||Story20.blocked()||B||!$('interior').hidden||!$('rpg-overlay').hidden||!$('evolution').hidden||!$('starter').hidden||!S.mode)return false;
 let vx=Number(dx)||0,vy=Number(dy)||0,mag=Math.hypot(vx,vy);if(mag<.015){playerWalkingFree=false;return false;}if(mag>1){vx/=mag;vy/=mag;mag=1;}
 const seconds=Math.max(0,Math.min(.25,Number(dt)||0));if(!seconds)return false;const distance=FREE_SPEED_0504*seconds*mag;if(distance<.0005)return false;
 facing=Math.abs(vx)>=Math.abs(vy)?(vx<0?'left':'right'):vy<0?'up':'down';S.facing=facing;freeDirection={x:vx,y:vy};
 const startX=S.wx,startY=S.wy,parts=Math.max(1,Math.ceil(distance/.055)),sx=vx*distance/parts,sy=vy*distance/parts;let lastCellX=S.x,lastCellY=S.y,changedCell=false;
 const attempt=(nx,ny)=>{
  const tx=Math.floor(nx),ty=Math.floor(ny),cx=Math.floor(S.wx),cy=Math.floor(S.wy);
  if(tx!==cx||ty!==cy){const dest=Chapter20.transition(S.map,tx,ty);if(dest){handleWorldTransitionFree0504(dest);return 'transition';}}
  if(!canOccupyFree0504(nx,ny))return false;
  S.wx=nx;S.wy=ny;syncWorldCellFree0504();return true;
 };
 for(let i=0;i<parts;i++){
  let nx=S.wx+sx,ny=S.wy+sy,result=attempt(nx,ny);
  if(result==='transition')return true;
  if(!result){let ax=attempt(S.wx+sx,S.wy);if(ax==='transition')return true;if(ax){result=true;}else{let ay=attempt(S.wx,S.wy+sy);if(ay==='transition')return true;if(ay)result=true;}}
  if(result&&(S.x!==lastCellX||S.y!==lastCellY)){lastCellX=S.x;lastCellY=S.y;changedCell=true;worldCellEventFree0504(S.x,S.y,vx,vy);if(B||Story20.blocked())break;}
 }
 const actual=Math.hypot(S.wx-startX,S.wy-startY);playerWalkingFree=actual>.001;
 if(actual>.001){if(typeof Companion16.distance==='function')Companion16.distance(actual);if(changedCell)updateMovement34();else if(performance.now()-lastHudFree>120){lastHudFree=performance.now();updateMini();}scheduleMovementSave34();}
 return actual>.001;
}
function move(dx,dy){const m=Math.hypot(dx,dy)||1;return moveFree(dx/m,dy/m,.22);}


function ensureBrokenBondsInvestigation(){
 S.brokenBondsInvestigation=S.brokenBondsInvestigation||{porto:false,costa:false,rocket:false,reportReady:false,reported:false};
 return S.brokenBondsInvestigation;
}
function brokenBondsInvestigationActive(){
 return !!S.professorInvestigationBriefing&&S.mainQuest&&S.mainQuest.id==='broken-bonds'&&['investigation','report'].includes(S.mainQuest.stage||'investigation');
}
function updateBrokenBondsObjectives(){
 if(!S.mainQuest||S.mainQuest.id!=='broken-bonds')return;
 const inv=ensureBrokenBondsInvestigation();
 if(inv.porto&&inv.costa&&inv.rocket){
  S.mainQuest.stage='report';
  S.mainQuest.objectives=[
   '✓ Investigar relatos no Porto dos Ecos',
   '✓ Investigar relatos na Costa Celeste',
   '✓ Procurar movimentos suspeitos da Equipe Rocket',
   '◇ Voltar ao Professor Carvalho com as pistas encontradas'
  ];
  return;
 }
 S.mainQuest.stage='investigation';
 S.mainQuest.objectives=[
  `${inv.porto?'✓':'◇'} Investigar relatos no Porto dos Ecos`,
  `${inv.costa?'✓':'◇'} Investigar relatos na Costa Celeste`,
  `${inv.rocket?'✓':'◇'} Procurar movimentos suspeitos da Equipe Rocket`,
  '◇ Voltar a Carvalho quando encontrar novas pistas'
 ];
}
function registerBrokenBondsClue(key,label){
 const inv=ensureBrokenBondsInvestigation();
 if(inv[key])return false;
 inv[key]=true;
 updateBrokenBondsObjectives();
 save();update();
 msg(`Pista registrada: ${label}.`);
 if(inv.porto&&inv.costa&&inv.rocket&&!inv.reportReady){
  inv.reportReady=true;
  updateBrokenBondsObjectives();
  save();update();
  msg('Todas as frentes foram investigadas. Volte ao Professor Carvalho.');
 }
 return true;
}
function handleBrokenBondsInvestigation(n){
 if(!brokenBondsInvestigationActive())return false;
 const inv=ensureBrokenBondsInvestigation();
 // Costa Celeste
 if(S.map===10&&n.kind==='talk'&&n.name==='Moradora'){
  if(!inv.costa){
   Story20.dialogue([
    ['Moradora','Você está investigando os desaparecimentos, não está? Eu vi uma cena estranha perto da costa.'],
    ['Moradora','Ao amanhecer, um Pokémon caminhou sozinho em direção ao mar. Ele não parecia assustado... parecia estar seguindo alguma coisa.'],
    ['Moradora','Por alguns segundos, uma luz azulada apareceu sobre as ondas. Logo depois, tudo ficou silencioso de novo.']
   ],()=>{registerBrokenBondsClue('costa','movimento estranho na Costa Celeste');});
  }else{
   Story20.dialogue([
    ['Moradora','Foi naquela direção, perto do mar. Se outros Pokémon também estiverem ouvindo esse chamado, a costa pode esconder novas pistas.']
   ]);
  }
  return true;
 }
 // Porto dos Ecos
 if(S.map===11&&n.kind==='talk'&&n.name==='Técnica'){
  if(!inv.porto){
   Story20.dialogue([
    ['Técnica','Fiquei revisando o sistema do porto e encontrei algo errado. A energia não está sumindo por falha técnica.'],
    ['Técnica','Alguém desviou baterias e peças do cais para o Farol dos Ecos. O registro foi alterado à força durante a madrugada.'],
    ['Técnica','Se você estiver investigando os desaparecimentos, comece pelo farol e por quem circula com caixas fechadas à noite.']
   ],()=>{registerBrokenBondsClue('porto','desvio de energia no Porto dos Ecos');});
  }else{
   Story20.dialogue([
    ['Técnica','O rastro continua o mesmo: baterias, cabos e caixas indo para o farol. Alguém está alimentando alguma coisa por lá.']
   ]);
  }
  return true;
 }
 // Rocket activity - after defeating suspicious grunts
 if(n.key&&['rocket-port-01','rocket-garden-01','rocket-garden-02'].includes(n.key)&&S.story&&S.story.trainers&&S.story.trainers[n.key]){
  if(!inv.rocket){
   Story20.dialogue([
    [n.name,'Droga... eu falei demais naquela luta.'],
    [n.name,'Só vou dizer uma coisa: não somos os únicos procurando por Pokémon que andam sozinhos. Há gente coletando energia e amostras para um projeto maior.'],
    [n.name,'Se quer respostas, siga as movimentações da Equipe Rocket. Sempre que aparecerem caixas, baterias ou pesquisadores escondidos, existe algo pior por trás.']
   ],()=>{registerBrokenBondsClue('rocket','atividade suspeita da Equipe Rocket');});
  }else{
   Story20.dialogue([
    [n.name,'Já falei o suficiente. Se continuar mexendo nos planos da Rocket, vai acabar encontrando algo que talvez preferisse não ver.']
   ]);
  }
  return true;
 }
 return false;
}
// Dialogues now precede trainer battles; rewards and trainer keys are unchanged.
function interact(){if(document.documentElement.classList.contains('boot192')||Story20.blocked()||B||!$('interior').hidden||!$('rpg-overlay').hidden||!S.mode||!$('starter').hidden||!$('evolution').hidden)return;let n=near();if(!n){if(buildingNear10())openRoom10();else msg('Aproxime-se de um personagem ou de uma entrada.');return;}if(handleBrokenBondsInvestigation(n))return;if(n.kind==='talk'){const custom=Array.isArray(n.dialogue_lines)?n.dialogue_lines.filter(line=>line&&typeof line.text==='string'&&line.text.trim()).map(line=>[line.speaker||n.name,line.text,line.portrait||undefined]):[];Story20.dialogue(custom.length?custom:[[n.name,n.text,n.portrait||undefined]]);return;}if(n.kind==='heal'){if(!S.team.length){Story20.dialogue([[n.name,'Visite o Professor Carvalho para receber seu primeiro Pokémon.']]);return;}S.team.forEach(restore08);Audio222.play('heal');update();save();Story20.dialogue([[n.name,'Pronto! Seus Pokémon estão recuperados. Boa jornada!']]);return;}if(n.kind==='shop'){Story20.dialogue([['Mercador','Bem-vindo! Veja os itens disponíveis para sua jornada.']],()=>openRpg08('shop'));return;}if(n.kind==='trainer'||n.kind==='ranger'){if(S.story.trainers[n.key]){Story20.dialogue([[n.name,trainerReturnLine16(n.key,n.name)]]);return;}const introductions={lia:'Vamos testar a força dos nossos companheiros?',caio:'Os Pokémon do bosque são incríveis! Vamos batalhar?',ravi:'Conhecer a natureza também exige aprender a batalhar. Pronto?',marina:'Vamos ver como sua equipe se sai contra meus Pokémon de água!',davi:'Neste vale, até as pedras guardam surpresas. Que tal uma batalha?',nina:'Treino todos os dias nesta montanha. Vamos testar nossas forças!',teo:'Chegar ao topo exige determinação. Aceita meu desafio?',rocket23:'Você não devia estar bisbilhotando por aqui. Prepare-se!','rocket-garden-01':'A Rocket não vai deixar você atrapalhar a coleta!','rocket-garden-02':'Essas amostras vão direto para nosso laboratório. Saia do caminho!','rocket-mist-01':'A torre está emitindo um sinal. A Rocket vai descobrir de onde vem!','rocket-mist-02':'Você não vai encontrar os registros que escondemos aqui!','rocket-jessie-amber':'Jessie: A equipe Rocket nunca desiste!','rocket-james-amber':'James: Este plano é infalível... provavelmente!','rocket-commander-amber':'O Projeto Mew será concluído. Você não vai interferir!','rocket-jessie-island':'Jessie: O transmissor será nosso, custe o que custar!','rocket-james-island':'James: Este calor vai deixar nosso plano ainda mais brilhante!','rocket-scientist-island':'O sinal precisa de energia térmica estável. Não vou deixar você destruir os dados!','rocket-jessie-silent':'Jessie: O chefe Giovanni não será interrompido!','rocket-james-silent':'James: Você terá que passar por nós antes de chegar ao chefe!','rocket-commander-silent':'Giovanni ordenou que o quartel permaneça protegido. Você não sairá daqui com esses dados!','rival-silent-01':'Chegamos ao fim da estrada. Quero enfrentar Giovanni ao seu lado, mas primeiro preciso saber que você está pronto.','rival-island-01':'Estamos cada vez mais perto da verdade. Não vou deixar você enfrentar tudo isso sozinho.','rival-amber-01':'Você está mudando, mas ainda preciso saber se está pronto para o que vem pela frente.',rival23:'Nos encontramos de novo! Vamos descobrir quem ficou mais forte.',nadia23:'A brisa do mar me dá energia! Vamos batalhar?'};const map=S.map;const rocket=n.key&&n.key.toLowerCase().includes('rocket');
 const extraIntroductions={
  'bia-route01':'Sou rápida e meus Pokémon também! Vamos ver se você consegue acompanhar!',
  'leo-route01':'Acabei de chegar à rota, mas já estou pronto para uma batalha!',
  'mila-route01':'Meus Pokémon são pequenos, mas não subestime o treinamento que receberam!',
  'ivo-route02':'O Bosque Verde é meu campo de treino. Quero ver sua estratégia!',
  'trilheira-route02':'Conheço cada curva desta trilha. Meus Pokémon estão prontos!',
  'breno-route02':'Treinei com Pokémon velozes. Tente acompanhar nosso ritmo!',
  'taina-route02':'Não vou facilitar só porque estamos no começo da jornada!',
  'luma-route03':'As águas escondem surpresas. Vamos descobrir quem tem a melhor estratégia!',
  'nico-route03':'Treino perto do lago todos os dias. Prepare-se para uma batalha molhada!',
  'bela-route03':'Meus Pokémon aquáticos trabalham em equipe. Quero ver os seus!',
  'otavio-route04':'O terreno rochoso favorece quem sabe resistir. Vamos batalhar!',
  'cecilia-route04':'Não é preciso ser grande para ser forte. Meus Pokémon vão provar!',
  'heitor-route05':'A montanha não perdoa distrações. Mostre sua força!',
  'luna-route05':'Meus Pokémon conhecem a floresta melhor do que ninguém!',
  'raul-route06':'Sou mecânico, mas também sei montar uma equipe difícil de vencer!',
  'marcos-route07':'Treinei meus voadores para enfrentar qualquer adversário!',
  'yasmin-route07':'Minha equipe aquática está pronta. Não espere uma vitória fácil!',
  'dora-route08':'Conheço os perigos desta costa. Quero testar sua experiência!',
  'caetano-route08':'Meus Pokémon voadores dominam os céus desta rota. Vamos ver os seus!'
 };
 let pre=introductions[n.key]||extraIntroductions[n.key]||(rocket?'Hah! Você acha mesmo que pode atrapalhar a Equipe Rocket? Saia da frente ou enfrente meus Pokémon!':n.kind==='ranger'?'Conheço bem esta região e meus Pokémon estão preparados. Vamos testar sua habilidade?':`Treinei bastante por aqui. Quero ver como sua equipe se sai contra a minha!`);
 const badgeCount=trainerBadgeCount16();
 if(rocket&&badgeCount>=3)pre+=` Já ouvimos falar de você e das suas ${badgeCount} insígnias. Isso não vai nos intimidar!`;
 else if(!rocket&&badgeCount>=3)pre+=` Soube que você já conquistou ${badgeCount} insígnias. Quero ver se merece essa fama!`;
 Story20.dialogue([[n.name,pre+(Array.isArray(n.team)&&n.team.length>1?` Não vou facilitar: trouxe ${n.team.length} Pokémon para esta batalha!`:'')]],()=>{if(B||S.map!==map||S.story.trainers[n.key])return;start(n.id,n.lv,n.kind,false,null,n);});return;}if(n.kind==='leader'){challengeBrock20();return;}if(n.kind==='surge'){challengeSurge35();return;}if(n.kind==='erika'){challengeErika35();return;}if(n.kind==='koga'){challengeKoga35();return;}if(n.kind==='sabrina'){challengeSabrina35();return;}if(n.kind==='blaine'){challengeBlaine35();return;}if(n.kind==='giovanni'){challengeGiovanni35();return;}if(n.kind==='elite'){challengeElite35(n);return;}if(n.kind==='champion'){challengeChampion35(n);return;}if(n.kind==='mewtwo'){challengeMewtwo35(n);return;}update();save();}
function challengeMewtwo35(n){
 if(S.map!==18||!S.team.length||B||Story20.blocked())return;
 const c=Campaign35.ensure(S);
 if(c.flags.mewtwoEncountered){Story20.dialogue([[n.name,'Você já ouviu minha resposta. Os Pokémon não são propriedade de ninguém. O caminho deles deve ser uma escolha.']]);return;}
 const cleared=['rocket-refuge-01','rocket-refuge-02','rocket-refuge-researcher'].every(k=>S.story.trainers[k]);
 if(!cleared){Story20.dialogue([[n.name,'A Rocket voltou a perseguir este refúgio. Afaste os invasores e descubra o que eles estão tentando fazer com o sinal.']]);return;}
 Story20.dialogue([[n.name,n.text||'O chamado não é uma ordem. É um pedido de ajuda.']],()=>{
  if(B||S.map!==18||Campaign35.ensure(S).flags.mewtwoEncountered)return;
  start('p150',72,'mewtwo');if(B){B.mewtwoTrial=true;$('encounter').textContent='ENCONTRO · MEWTWO';}
 });
}
function challengeChampion35(n){
 if(S.map!==17||!S.team.length||B||Story20.blocked())return;
 const c=Campaign35.ensure(S),order=['lorelei','bruno','agatha','lance'];
 if(Campaign35.badgeCount(S)!==8||!order.every(k=>c.league.elite[k]?.defeated)){
  Story20.dialogue([[n.name,'Somente quem conquistou as oito insígnias e venceu toda a Elite Four pode disputar o título.']]);return;
 }
 if(c.league.championDefeated){Story20.dialogue([[n.name,'O título já tem seu nome. Sua jornada, porém, ainda guarda mistérios.']]);return;}
 const team=[['p053',62],['p068',63],['p130',64],['p065',65],['p142',66],['p149',68]];
 Story20.dialogue([[n.name,n.text||'A batalha pelo título começa agora.']],()=>{
  if(B||S.map!==17||Campaign35.ensure(S).league.championDefeated)return;
  start(team[0][0],team[0][1],'champion');if(B){B.championIndex=0;B.championTeam=team;}
 });
}
function challengeElite35(n){
 const id=n.elite;if(!['lorelei','bruno','agatha','lance'].includes(id)||S.map!==17||!S.team.length||B||Story20.blocked())return;
 const c=Campaign35.ensure(S),order=['lorelei','bruno','agatha','lance'],idx=order.indexOf(id);
 if(Campaign35.badgeCount(S)!==8){Story20.dialogue([[n.name,'A Liga só recebe treinadores que conquistaram as oito insígnias.']]);return;}
 if(c.league.elite[id]?.defeated){Story20.dialogue([[n.name,'Você já superou meu desafio. A Liga reconhece sua vitória.']]);return;}
 const previous=order.slice(0,idx);
 if(!previous.every(k=>c.league.elite[k]?.defeated)){Story20.dialogue([[n.name,idx===0?'A Liga começa por Lorelei. Siga a ordem dos desafios.':`Antes de me enfrentar, você precisa vencer ${order[previous.findIndex(k=>!c.league.elite[k]?.defeated)]}.`]]);return;}
 const teams={
  lorelei:[['p087',54],['p124',54],['p080',55],['p131',56],['p121',57]],
  bruno:[['p068',56],['p106',56],['p107',57],['p095',58],['p112',59]],
  agatha:[['p094',56],['p093',56],['p089',57],['p094',58],['p110',59]],
  lance:[['p148',58],['p130',58],['p142',59],['p149',60],['p149',62]]
 };
 const first=teams[id][0];
 Story20.dialogue([[n.name,n.text||'A Elite Four está pronta para seu desafio.']],()=>{
  if(B||S.map!==17||Campaign35.ensure(S).league.elite[id]?.defeated)return;
  start(first[0],first[1],'elite');if(B){B.eliteId=id;B.eliteIndex=0;}
 });
}
function challengeGiovanni35(){
 const map=S.map;if(map!==16||!S.team.length||B||Story20.blocked())return;
 if(Campaign35.hasBadge(S,'terra')){Story20.dialogue([['Giovanni','Você venceu esta batalha. A Insígnia Terra é sua, mas a história da Rocket ainda não terminou.']]);return;}
 if(!Campaign35.hasBadge(S,'vulcao')){Story20.dialogue([['Giovanni','Você ainda não conquistou todas as forças necessárias. Traga a Insígnia Vulcão.']]);return;}
 if(!Campaign35.ensure(S).rocket.chapters['silent-command']){Story20.dialogue([['Giovanni','Jessie, James e meu comandante ainda estão protegendo o quartel. Não chegará até mim sem enfrentá-los.']]);return;}
 Story20.dialogue([['Giovanni','Você insiste em falar de laços. Então vou mostrar o que o poder absoluto pode fazer.']],()=>{
  if(B||S.map!==16||Campaign35.hasBadge(S,'terra'))return;
  start('p034',52,'giovanni');if(B)B.gymIndex=0;
 });
}
function challengeBlaine35(){
 const map=S.map;if(map!==15||!S.team.length||B||Story20.blocked())return;
 if(Campaign35.hasBadge(S,'vulcao')){Story20.dialogue([['Blaine','Você dominou o calor sem perder a calma. A Insígnia Vulcão já é sua.']]);return;}
 if(!Campaign35.hasBadge(S,'pantano')){Story20.dialogue([['Blaine','A Ilha Vulcânica não é lugar para treinadores despreparados. Conquiste a Insígnia Pântano antes de vir.']]);return;}
 if(!Campaign35.ensure(S).rocket.chapters['island-transmitter']){Story20.dialogue([['Blaine','A Mansão Vulcânica esconde um transmissor clandestino. Interrompa a operação Rocket antes do nosso desafio.']]);return;}
 Story20.dialogue([['Blaine','Você impediu que usassem o calor da ilha para alimentar o sinal. Agora, vamos à batalha!']],()=>{
  if(B||S.map!==15||Campaign35.hasBadge(S,'vulcao'))return;
  start('p077',46,'blaine');if(B)B.gymIndex=0;
 });
}
function challengeSabrina35(){
 const map=S.map;if(map!==14||!S.team.length||B||Story20.blocked())return;
 if(Campaign35.hasBadge(S,'pantano')){Story20.dialogue([['Sabrina','Você aprendeu a ouvir sem tentar controlar. A Insígnia Pântano já é sua.']]);return;}
 if(!Campaign35.hasBadge(S,'alma')){Story20.dialogue([['Sabrina','A névoa de Koga ainda guarda lições. Conquiste a Insígnia Alma antes de seguir.']]);return;}
 if(!Campaign35.ensure(S).rocket.chapters['amber-investigation']){Story20.dialogue([['Sabrina','A Rocket está tentando transformar o chamado em um instrumento de localização. Encontre Jessie, James e o comandante.']]);return;}
 Story20.dialogue([['Sabrina','O chamado não é uma ordem. É um pedido de socorro. Mostre-me que você compreende a diferença.']],()=>{
  if(B||S.map!==14||Campaign35.hasBadge(S,'pantano'))return;
  start('p063',40,'sabrina');if(B)B.gymIndex=0;
 });
}
function challengeKoga35(){
 const map=S.map;if(map!==13||!S.team.length||B||Story20.blocked())return;
 if(Campaign35.hasBadge(S,'alma')){Story20.dialogue([['Koga','Você aprendeu a enxergar além da névoa. A Insígnia Alma já pertence a você.']]);return;}
 if(!Campaign35.hasBadge(S,'arcoiris')){Story20.dialogue([['Koga','A trilha até esta vila exige a Insígnia Arco-íris. Volte quando tiver conquistado a confiança de Erika.']]);return;}
 if(!Campaign35.ensure(S).rocket.chapters['mist-evidence']){Story20.dialogue([['Koga','Há agentes clandestinos rondando a Torre dos Ecos. Descubra o que procuram antes de desafiar meu ginásio.']]);return;}
 Story20.dialogue([['Koga','Você enfrentou a névoa sem abandonar seus companheiros. Agora, mostre sua disciplina em batalha.']],()=>{
  if(B||S.map!==13||Campaign35.hasBadge(S,'alma'))return;
  start('p023',31,'koga');if(B)B.gymIndex=0;
 });
}
function challengeErika35(){
 const map=S.map;if(map!==12||!S.team.length||B||Story20.blocked())return;
 if(Campaign35.hasBadge(S,'arcoiris')){Story20.dialogue([['Erika','Seu vínculo com sua equipe floresceu. A Insígnia Arco-íris já é sua.']]);return;}
 if(!Campaign35.hasBadge(S,'trovao')){Story20.dialogue([['Erika','A estrada até aqui exige preparo. Conquiste a Insígnia Trovão antes de desafiar meu ginásio.']]);return;}
 if(!Campaign35.ensure(S).rocket.chapters['garden-evidence']){Story20.dialogue([['Erika','Há intrusos na estufa recolhendo amostras. Ajude a proteger o jardim e depois conversaremos sobre o desafio.']]);return;}
 Story20.dialogue([['Erika','Você protegeu este jardim sem esquecer que cada Pokémon tem vontade própria. Agora vamos batalhar. Quero ver a harmonia da sua equipe!']],()=>{
  if(B||S.map!==12||Campaign35.hasBadge(S,'arcoiris'))return;
  start('p043',28,'erika');if(B)B.gymIndex=0;
 });
}
function challengeSurge35(){
 const map=S.map;if(map!==11||!S.team.length||B||Story20.blocked())return;
 const won=Campaign35.hasBadge(S,'trovao');
 if(won){Story20.dialogue([['Lt. Surge','Você já conquistou a Insígnia Trovão. Continue avançando com coragem e estratégia!']]);return;}
 if(!Campaign35.hasBadge(S,'rocha')||!Campaign35.hasBadge(S,'cascata')){Story20.dialogue([['Lt. Surge','Antes de desafiar meu ginásio, conquiste as insígnias de Brock e Misty. Um treinador precisa construir sua jornada etapa por etapa.']]);return;}
 if(!Campaign35.ensure(S).rocket.chapters['power-intro']){Story20.dialogue([['Lt. Surge','Antes do ginásio, ajude o porto. Há recrutas roubando baterias e colocando moradores em risco. Quero saber que você protege as pessoas, não apenas vence batalhas.']]);return;}
 Story20.dialogue([['Lt. Surge','Então você é quem ajudou a restaurar a energia do porto. Aqui testamos coragem, disciplina e confiança na equipe. Vamos começar!']],()=>{
  if(B||S.map!==11||Campaign35.hasBadge(S,'trovao'))return;
  start('p025',22,'surge');if(B)B.gymIndex=0;
 });
}
function challengeBrock20(){const map=S.map;if(![6,10].includes(map)||!S.team.length||B||Story20.blocked())return;const misty=map===10,name=misty?'Misty':'Brock',won=misty?S.misty23:S.leader;if(won){Story20.dialogue([[name,'Parabéns pela insígnia! Continue fortalecendo os laços com sua equipe.']]);return;}Story20.dialogue([[name,misty?'Bem-vindo ao meu ginásio! A água exige equilíbrio, força e estratégia. Está pronto?':'Bem-vindo ao meu ginásio! A força de um treinador é tão firme quanto seus laços. Mostre o que aprendeu!']],()=>{if(B||S.map!==map||(misty?S.misty23:S.leader))return;start(misty?'p120':'p074',misty?18:12,misty?'misty':'leader');if(B)B.gymIndex=0;});}
function markMainCompanion(){
 if(S.companionDepartureDone||S.companionMissing)return;
 if(S.team.some(m=>m.companionMain))return;
 const starterMemory=S.team.find(m=>m.memories25?.events?.some(e=>e.kind==='origin'&&e.title==='O início de um laço'));
 const starterMatch=S.team.find(m=>m.id===S.story?.starter);
 const candidate=starterMemory||starterMatch||S.team[0];
 if(candidate)candidate.companionMain=true;
}
markMainCompanion();
function active(){return S.team[S.active]}function trainerRoster38(n){
 const aliases={p010:'cat',p027:'sand',p052:'meow',p111:'rhy'};
 return (Array.isArray(n.team)&&n.team.length?n.team:[[n.id,n.lv]]).map(([id,lv])=>[aliases[id]||id,lv]);
}
function start(id,lv,kind,shiny=false,individualSize=null,trainer=null){
 let roster=null;
 if(kind==='trainer'||kind==='ranger'){
  if(!trainer?.key){console.error('[Laços 3.8] Treinador sem identidade');msg('Não foi possível iniciar o desafio.');return;}
  roster=trainerRoster38(trainer);
  if(!roster.length||roster.some(([p,l])=>!species[p]||!Number.isFinite(l)||l<1)){console.error('[Laços 3.8] Equipe inválida',trainer.key,roster);msg('Equipe do treinador indisponível.');return;}
  [id,lv]=roster[0];
 }
 if(!species[id]||!S.mode)return;if(kind==='wild'&&!validWildEncounter(S.map,encounterHabitatName(S.map),id,lv))return;if(!active()||active().hp<=0){let i=S.team.findIndex(m=>m.hp>0);if(i<0){msg('Recupere sua equipe em um Centro Pokémon.');return}S.active=i}B={enemy:make(id,lv),kind,turn:1,guard:false,participants:new Set([active()])};if(roster)Object.assign(B,{trainerKey:trainer.key,trainerName:trainer.name,trainerTeam:roster,trainerIndex:0});B.enemy.shiny=shiny;if(['Pequeno','Normal','Grande'].includes(individualSize))B.enemy.size23=individualSize;for(const m of S.team){clearStages23(m);m.acc=0;m.evasion=0;m.confusion=0;}if(!S.seen.includes(id))S.seen.push(id);$('battle').dataset.biome=(kind==='leader'?'gym-brock':kind==='misty'?'gym-misty':kind==='surge'?'gym-surge':kind==='erika'?'gym-erika':kind==='koga'?'gym-koga':kind==='sabrina'?'gym-sabrina':kind==='blaine'?'gym-blaine':kind==='giovanni'?'gym-giovanni':(kind==='elite'||kind==='champion')?'arena':kind==='rival'?'lab':kind==='trainer'||kind==='ranger'?(S.map===3||S.map===8||S.map===9?'lake':S.map===4||S.map===5||S.map===7?'rock':S.map===2?'forest':'field'):S.map===3||S.map===8||S.map===9?'lake':S.map===4||S.map===5||S.map===7?'rock':S.map===2?'forest':(typeof World23!=='undefined'&&World23.night()?'night':'field'));$('battle').hidden=false;Audio222.play('battle');$('mode').textContent='BATALHA';$('tip').hidden=true;$('encounter').textContent=roster?'TREINADOR · '+trainer.name.toUpperCase()+' · 1/'+roster.length:kind==='wild'?'ENCONTRO SELVAGEM':kind==='trainer'?'TREINADOR':kind==='ranger'?'TREINADOR RANGER':kind==='rival'?'RIVAL · PRIMEIRO DUELO':kind==='misty'?'LÍDER MISTY':kind==='surge'?'LÍDER LT. SURGE':kind==='erika'?'LÍDER ERIKA':kind==='koga'?'LÍDER KOGA':kind==='sabrina'?'LÍDER SABRINA':kind==='blaine'?'LÍDER BLAINE':kind==='giovanni'?'LÍDER GIOVANNI':kind==='elite'?'ELITE FOUR':kind==='champion'?'CAMPEÃO DA LIGA':'LÍDER BROCK';renderBattle(`${shiny?'✦ SHINY! ':''}${species[id].name} ${kind==='wild'?'selvagem apareceu!':'entrou na arena!'}`);update()}
function stats(m,own=false){const d=species[m.id],pct=Math.max(0,Math.min(100,m.hp/m.max*100)),need=own?xpNeeded(m.lv):0,xp=need?Math.max(0,Math.min(100,100*m.xp/need)):100;return `<div class="hud-title221"><strong>${m.shiny?'✦ ':''}${d.name}</strong><span class="hud-level221">Nv. ${m.lv}</span></div><div class="types hud-type221" style="color:${d.color}">${d.type}${m.shiny?' · SHINY':''}${m.status?' · '+statusLabel[m.status]:''}</div><div class="hud-line221"><span class="hud-label221">HP</span><div class="hp" role="progressbar" aria-label="Pontos de vida" aria-valuemin="0" aria-valuemax="${m.max}" aria-valuenow="${m.hp}"><span style="width:${pct}%"></span></div><small>${m.hp}/${m.max}</small></div>${own?`<div class="hud-line221 hud-xp221"><span class="hud-label221">XP</span><div class="xp-bar" role="progressbar" aria-label="Experiência" aria-valuemin="0" aria-valuemax="${need||100}" aria-valuenow="${need?m.xp:100}"><span style="width:${xp}%"></span></div><small>${need?`${m.xp}/${need}`:'Máx.'}</small></div>`:''}`}function renderBattle(log){if(!B)return;$('ownstats').innerHTML=stats(active(),true);$('enemystats').innerHTML=stats(B.enemy);$('ownimg').dataset.pokemon=active().id;$('enemyimg').dataset.pokemon=B.enemy.id;PokemonScale231.battle($('ownimg'),active());PokemonScale231.battle($('enemyimg'),B.enemy);$('ownimg').classList.toggle('shiny-sprite',!!active().shiny);$('enemyimg').classList.toggle('shiny-sprite',!!B.enemy.shiny);refreshSprites();$('turn').textContent='TURNO '+B.turn;$('combatlog').textContent=log;const m=active(),known=knownMoves08(m),usable=known.filter(q=>m.pp[q.id]>0);let list=(usable.length?known:[moves08.struggle]).map(q=>['move:'+q.id,q.name,q]);list.push(['guard','Defender'],['dodge','Evasão'],['potion',`Poção (${S.potions})`],['capture',`Capturar (${S.balls})`],...(S.items.greatball?[['capture:greatball',`Great Ball (${S.items.greatball})`]]:[]),...(S.items.ultraball?[['capture:ultraball',`Ultra Ball (${S.items.ultraball})`]]:[]),['run','Fugir'],['switch','Trocar Pokémon']);const actionMarkup22=([a,t,q])=>`<button class="${q?'move08':''}" data-action="${a}" ${q?`style="--move-color:${colors[q.type]}"`:''} ${busy||(q&&q.id!=='struggle'&&!m.pp[q.id])||(a.startsWith('capture')&&(B.kind!=='wild'||!(a==='capture'?S.balls:S.items[a.slice(8)])))||(a==='potion'&&!S.potions)||(a==='run'&&B.kind!=='wild')||(a==='switch'&&!S.team.some((p,i)=>i!==S.active&&p.hp>0))?'disabled':''}>${a.startsWith('capture')||a==='potion'?`<img class="action-icon22" src="${itemIcon18(a==='capture'?'ball':a==='potion'?'potion':a.slice(8))}" alt="">`:""}<strong>${t}</strong>${q?`<small>${types[q.type]} · ${q.power?'Poder '+q.power:'Status'} · ${q.accuracy}%</small><small>${q.id==='struggle'?'Sem PP disponíveis':`PP ${m.pp[q.id]}/${q.pp}`}${q.priority?' · Prioridade +'+q.priority:''}</small>`:''}</button>`;const group22=(title,arr,extra='')=>`<div class="action-section22 ${extra}" role="group" aria-label="${title}"><div class="action-label22">${title}</div>${arr.map(actionMarkup22).join('')}</div>`;$('actions').innerHTML=group22('Golpes',list.filter(x=>x[2]))+group22('Comandos',list.filter(x=>!x[2]),'commands22');BattleFX22.colorHP();document.querySelectorAll('[data-action]').forEach(b=>b.onclick=()=>action(b.dataset.action));try{update()}catch(error){console.error('[Laços 3.7] Interface externa durante batalha',error)}}
function damage(a,b){let A=species[a.id],D=species[b.id],mult=effectiveness(a.id,b.id);return mult===0?0:Math.max(1,Math.round((A.atk+a.lv*2-D.def*.65)*(0.85+Math.random()*.3)*mult))}function effectText(a,b){let mult=effectiveness(a.id,b.id);return mult===0?' Sem efeito!':mult>1?' Super eficaz!':mult<1?' Pouco eficaz.':''}function fx(id,amount,type,crit){let e=$(id);e.animate([{filter:'brightness(1)'},{filter:'brightness(2.1)',translate:'8px 0'},{filter:'brightness(1)'}],{duration:320});if(!amount)return;let hit=document.createElement('span');hit.className='damage-float';hit.textContent=(crit?'✦ ':'')+'−'+amount;hit.style.setProperty('--hit-color',colors[type]||'#fff4ce');e.parentElement.append(hit);setTimeout(()=>hit.remove(),720)}const delay=ms=>new Promise(r=>setTimeout(r,ms));function end(text){S.team.forEach(clearStages23);BattleFX22.clear();B=null;busy=false;$('battle').hidden=true;$('mode').textContent=S.mode==='classic'?'CLÁSSICO':'EXPLORAÇÃO LIVRE';$('tip').hidden=false;msg(text);save();try{update()}catch(error){console.error('[Laços 3.8] Interface após combate',error)}}// XP shared per defeated opponent, not per team or species. Object identity distinguishes duplicates.
function rewardParticipants223(b){
 const present=S.team.filter(m=>b.participants.has(m)&&m.hp>0), eligible=present.filter(m=>m.lv<MAX_LEVEL);
 const pool=Math.max(0,Math.floor(b.enemy.lv*12)), base=eligible.length?Math.floor(pool/eligible.length):0, remainder=eligible.length?pool%eligible.length:0;
 const results=[];
 for(const m of present){
  const idx=eligible.indexOf(m),beforeName=species[m.id].name,oldLv=m.lv,oldMoves=eligibleMoves23(m);
  evReward08(m,b.enemy);syncHP(m);
  const share=idx<0?0:base+(idx<remainder?1:0);const {earned,levels}=gainXP(m,xpReward236(share,b.enemy.lv,m.lv,m.held23==='heldEgg'));
  prepareMonster08(m);const evolutions=evolveLevel(m);
  Memories25.victory(m,b.enemy,levels,oldLv);const learned=eligibleMoves23(m).filter(k=>!oldMoves.includes(k)).map(k=>moves08[k].name);
  if(!S.caught.includes(m.id))S.caught.push(m.id);
  results.push({m,earned,levels,evolutions,learned,text:`${beforeName}: ${earned?`+${earned} XP`:idx<0?'nível máximo':'+0 XP'}${levels?` · Nível ${m.lv}!`:''}${learned.length?' · Golpes disponíveis na ficha: '+learned.join(', '):''}${evolutions.length?' · '+evolutions.join(' '):''}`});
 }
 if(results.some(r=>r.levels))setTimeout(()=>Audio222.play('level'),520);
 return results;
}
function trainerBadgeCount16(){try{return Campaign35.badgeCount(S);}catch(_){return (S.leader?1:0)+(S.misty23?1:0);}}
function trainerReturnLine16(key,name){
 const badges=trainerBadgeCount16(),wins=S.wins||0;
 if(String(key||'').startsWith('rival')){
  if(S.story?.rivalResult==='loss')return badges>=4?'Ainda lembro da nossa última batalha. Você está conquistando insígnias, mas eu não vou ficar para trás!':'Da última vez eu levei a melhor. Está treinando para a revanche?';
  return badges>=6?'Ouvi falar das suas conquistas na Liga. Nossa próxima batalha vai ser histórica!':badges>=3?'Três ou mais insígnias... você está evoluindo rápido. Não pense que vou facilitar!':'Você está mais forte desde nosso último encontro. Continue assim — nossa rivalidade está só começando!';
 }
 if(String(key||'').toLowerCase().includes('rocket'))return badges>=4?'Olha só quem apareceu... o treinador que vive atrapalhando os planos da Rocket! Desta vez estamos de olho em você.':'Você de novo?! A Equipe Rocket não esquece quem cruza nosso caminho!';
 if(badges>=7)return `Parabéns pelas ${badges} insígnias! Até aqui chegou sua fama, ${name}.`;
 if(badges>=4)return `Soube que você já conquistou ${badges} insígnias. O Vale dos Ecos inteiro está comentando!`;
 if(badges>=2)return `Vejo que já conquistou ${badges} insígnias. Sua jornada está avançando!`;
 if(wins>=5)return 'Ouvi dizer que você já venceu vários treinadores. Continue respeitando seus Pokémon!';
 return 'Que bom ver você novamente! Como estão seus companheiros?';
}
function rivalBattleComment16(key,won){
 const badges=trainerBadgeCount16(),wins=S.wins||0;
 if(!won)return badges>=4?'Desta vez eu venci! Você já tem várias insígnias, mas ainda precisa aprender a lidar com pressão. Vamos ver quem chega mais longe!':'Consegui vencer! Não desanime — treine sua equipe e me encontre novamente. Da próxima vez pode ser diferente!';
 if(badges>=6)return 'Você já está perto do topo, e eu também não parei de treinar. Nosso próximo duelo pode decidir quem merece ser Campeão!';
 if(badges>=3)return 'Mais uma vitória sua... e mais uma razão para eu treinar. Não vou deixar você disparar na frente!';
 return 'Você venceu desta vez! Estou acompanhando suas conquistas. Na próxima batalha, vou trazer uma equipe ainda melhor!';
}
function trainerAfterLine15(key,name,won){
 const rocket=String(key||'').toLowerCase().includes('rocket')||['rocket-jessie-amber','rocket-james-amber','rocket-commander-amber','rocket-jessie-island','rocket-james-island','rocket-scientist-island','rocket-jessie-silent','rocket-james-silent','rocket-commander-silent'].includes(key);
 if(rocket){
  if(!won)return 'Ha! Eu avisei! A Equipe Rocket não perde tempo com amadores. Saia do nosso caminho!';
  const rocketLines={
   'rocket23':'Isso não acabou! A Equipe Rocket sempre volta... e da próxima vez você vai se arrepender!',
   'rocket-route06-02':'Maldição! Você estragou nossa operação. O chefe vai querer explicações!',
   'rocket-route06-03':'Você teve sorte! A Equipe Rocket ainda vai colocar as mãos nesse carregamento!',
   'rocket-port-01':'Não comemore! Este porto ainda vai ficar sob controle da Rocket!',
   'rocket-garden-01':'Argh! As amostras... Giovanni não vai gostar nada disso!',
   'rocket-garden-02':'Você venceu esta batalha, mas não descobriu nosso verdadeiro objetivo!',
   'rocket-mist-01':'O sinal continuará ativo! Você não entende o que está acontecendo!',
   'rocket-mist-02':'Droga! Os registros estão seguros... por enquanto!',
   'rocket-jessie-amber':'Isto é humilhante! James, diga alguma coisa! Nós vamos voltar!',
   'rocket-james-amber':'Eu tinha um plano B... só esqueci qual era. Vamos, Jessie!',
   'rocket-commander-amber':'Você interrompeu uma operação importante. Giovanni ficará sabendo!',
   'rocket-jessie-island':'Não acredito que perdemos de novo! Isto não termina aqui!',
   'rocket-james-island':'Eu avisei que o calor atrapalharia! Quer dizer... não foi isso!',
   'rocket-scientist-island':'Meus dados! Você não faz ideia do valor desta pesquisa!',
   'rocket-jessie-silent':'O chefe Giovanni vai ouvir sobre isso. Você ainda vai se arrepender!',
   'rocket-james-silent':'Retirada estratégica! É... definitivamente estratégica!',
   'rocket-commander-silent':'Você venceu meus Pokémon, mas não compreende a dimensão dos planos de Giovanni!',
   'rocket-refuge-01':'A Rocket não vai abandonar este projeto! Ainda vamos recuperar o que viemos buscar!',
   'rocket-refuge-02':'Você destruiu meses de pesquisa! Giovanni vai mandar reforços!',
   'rocket-refuge-researcher':'Vocês não entendem! O poder do sinal poderia mudar tudo...'
  };
  return rocketLines[key]||'Tsc! Você vai se arrepender de ter cruzado o caminho da Equipe Rocket!';
 }
 if(String(key||'').startsWith('rival'))return rivalBattleComment16(key,won);
 const lines={
  'bia-route01':'Você venceu! Vou continuar treinando com meus parceiros.',
  'leo-route01':'Boa batalha! Espero cruzar seu caminho novamente.',
  'mila-route01':'Uau, você é melhor do que eu imaginava. Vou treinar mais!',
  'ivo-route02':'Você conhece boas estratégias. Preciso aprender algumas delas!',
  'trilheira-route02':'A trilha ainda guarda muitos desafios. Parabéns pela vitória!',
  'breno-route02':'Seus Pokémon são rápidos! Na próxima, vou estar preparado.',
  'taina-route02':'Não acredito que perdi! Vou rever minha estratégia.',
  'luma-route03':'Foi uma batalha incrível. O lago vai ouvir falar de você!',
  'nico-route03':'Preciso treinar minhas combinações aquáticas. Até a próxima!',
  'bela-route03':'Você respeita seus Pokémon. Isso fez a diferença!',
  'otavio-route04':'Você superou a resistência das rochas. Muito bem!',
  'cecilia-route04':'Aprendi bastante com essa derrota. Obrigada pela batalha!',
  'heitor-route05':'Você venceu hoje, mas a montanha me espera para outro treino!',
  'luna-route05':'Seus laços com a equipe são fortes. Vou fortalecer os meus!',
  'raul-route06':'Acho que preciso revisar meus equipamentos... e meu treinamento!',
  'marcos-route07':'Seus Pokémon têm ótimos movimentos. Boa batalha!',
  'yasmin-route07':'Foi emocionante! Quero uma revanche quando voltar à costa!',
  'dora-route08':'Você atravessou esta costa com habilidade. Parabéns!',
  'caetano-route08':'Você tem uma equipe muito bem treinada. Boa batalha!',
  lia:'Muito bem! Seus Pokémon lutaram com coragem. Vou treinar mais para a próxima!',
  caio:'Uau! Você conhece bem sua equipe. Preciso rever meu treinamento!',
  ravi:'A natureza ensina a respeitar cada criatura. Hoje aprendi mais uma lição com você.',
  marina:'Que batalha refrescante! Sua equipe foi incrível. Quero uma revanche qualquer dia!',
  davi:'Você superou a resistência do vale. Continue firme na jornada!',
  nina:'Perdi, mas não vou desistir! O próximo treino será ainda melhor.',
  teo:'Você chegou mais longe desta vez. Vou continuar treinando para alcançar você!',
  nadia23:'Que batalha animada! O mar ainda vai nos trazer outro desafio!',
  'rival23':'Você está mais forte do que eu esperava. Não vou deixar essa diferença aumentar!',
  'rival-amber-01':'Boa batalha! Ainda vamos decidir quem é o melhor treinador desta região.',
  'rival-island-01':'Você está pronto para desafios maiores. Fico feliz de estar ao seu lado.',
  'rival-silent-01':'Sua força será importante no que vem pela frente. Vamos terminar isso juntos.',
  'rival-silence-island':'Hoje você provou que entende o verdadeiro significado dos laços.'
 };
 return lines[key]||(won?'Você venceu esta batalha. Vou treinar mais e tentar novamente!':'Foi por pouco! Na próxima batalha, estarei mais preparado.');
}
function win(capture=false,toReserve=false){
 const e=B.enemy,k=B.kind;
 if((k==='trainer'||k==='ranger')&&(!B.trainerKey||!Array.isArray(B.trainerTeam)||!Number.isInteger(B.trainerIndex)))throw new Error('Equipe do treinador ausente; vitória não registrada.');
 if(capture){end(`Captura bem-sucedida! ${species[e.id].name}${toReserve?' foi enviado à reserva.':' entrou na equipe.'}`);return;}
 const results=rewardParticipants223(B),summary=results.map(r=>r.text).join(' | '), evolutions=results.flatMap(r=>r.evolutions);
 if(B.trainerTeam&&B.trainerIndex+1<B.trainerTeam.length){
  B.trainerPendingResults=[...(B.trainerPendingResults||[]),...results];
  B.trainerPendingEvolutions=[...(B.trainerPendingEvolutions||[]),...evolutions];
  const nextIndex=B.trainerIndex+1,[nextId,nextLv]=B.trainerTeam[nextIndex];
  if(!species[nextId]){throw new Error('Pokémon inválido na equipe do treinador: '+nextId);}
  else{
   for(const mon of S.team){clearStages23(mon);mon.acc=0;mon.evasion=0;mon.confusion=0;}
   const nextEnemy=make(nextId,nextLv);B.trainerIndex=nextIndex;B.enemy=nextEnemy;$('encounter').textContent='TREINADOR · '+B.trainerName.toUpperCase()+' · '+(nextIndex+1)+'/'+B.trainerTeam.length;B.participants=new Set([active()]);B.turn=1;B.guard=false;busy=false;
   if(!S.seen.includes(nextId))S.seen.push(nextId);
   renderBattle(`${summary}${summary?' | ':''}${B.trainerName||'O treinador'} enviou ${species[nextId].name} (${nextIndex+1}/${B.trainerTeam.length})!`);
   return;
  }
 }
 if(B.trainerPendingResults?.length)results.unshift(...B.trainerPendingResults);
 if(B.trainerPendingEvolutions?.length)evolutions.unshift(...B.trainerPendingEvolutions);
 const evolved=results.filter(r=>r.evolutions.length);

 if(k==='leader'||k==='misty'||k==='surge'||k==='erika'||k==='koga'||k==='sabrina'||k==='blaine'||k==='giovanni'){B.memGym25=B.memGym25||new Set();for(const r of results)B.memGym25.add(r.m);}
 if(k==='rival'){Story20.finishRival(true,summary);return;}
 Audio222.play('victory');S.wins++;for(const m of results.map(r=>r.m))m.victories23=(m.victories23||0)+1;
 if(k==='mewtwo'){
  const c=Campaign35.ensure(S);c.flags.mewtwoEncountered=true;c.flags.refugeProtected=true;S.story.mewtwoEncountered=true;
  end(`Mewtwo interrompe a batalha. Não houve captura nem submissão. ${summary}`);
  save();
  Story20.dialogue([['Mewtwo','Você poderia ter tentado me dominar. Em vez disso, ouviu. Os Pokémon vieram porque precisavam de um lugar onde pudessem escolher.'],['Pesquisadora Helena','Os registros mostram que o sinal não controlava os Pokémon. Ele os guiava até um refúgio seguro. A Rocket queria transformar essa conexão em uma ferramenta.'],['Rival','Talvez a maior vitória não seja capturar todos os Pokémon... mas entender quando devemos deixá-los seguir o próprio caminho.'],['Narrador','Mewtwo observa o horizonte. O mistério do chamado foi revelado, mas a confiança entre humanos e Pokémon ainda precisará ser construída.']],()=>{S.story.seasonTwoPrologue=true;save();update();});
  return;
 }
 if(k==='champion'){
  const team=B.championTeam||[['p053',62],['p068',63],['p130',64],['p065',65],['p142',66],['p149',68]];
  const idx=B.championIndex||0,next=team[idx+1];
  if(next){
   for(const m of S.team){clearStages23(m);m.acc=0;m.evasion=0;m.confusion=0;}
   B.championIndex=idx+1;B.enemy=make(next[0],next[1]);B.participants=new Set([active()]);B.turn=1;B.guard=false;busy=false;
   if(!S.seen.includes(next[0]))S.seen.push(next[0]);
   renderBattle(`${summary}${summary?' | ':''}O Campeão enviou ${species[next[0]].name}!`);return;
  }
  Campaign35.recordChampion(S,S.team);S.story.championDefeated=true;S.coins+=5000;
  end(`Você venceu o Campeão e conquistou a Liga Pokémon! ${summary}`);
  save();
  Story20.dialogue([['Narrador','O salão explode em aplausos. Seu nome entra para o Hall da Fama. Os laços construídos durante a jornada provaram ser mais fortes que qualquer troféu.'],['Professor Carvalho','Parabéns! Mas os registros recuperados da Equipe Rocket apontam para uma ilha distante. O sinal psíquico continua ativo...'],['Narrador','Ao longe, uma presença observa em silêncio. A história de Pokémon Laços está apenas começando.']],()=>{S.story.seasonOneComplete=true;save();update();});
  return;
 }
 if(k==='elite'){
  const teams={
   lorelei:[['p087',54],['p124',54],['p080',55],['p131',56],['p121',57]],
   bruno:[['p068',56],['p106',56],['p107',57],['p095',58],['p112',59]],
   agatha:[['p094',56],['p093',56],['p089',57],['p094',58],['p110',59]],
   lance:[['p148',58],['p130',58],['p142',59],['p149',60],['p149',62]]
  };
  const id=B.eliteId,idx=B.eliteIndex||0,next=teams[id]?.[idx+1];
  if(next){
   for(const m of S.team){clearStages23(m);m.acc=0;m.evasion=0;m.confusion=0;}
   B.eliteIndex=idx+1;B.enemy=make(next[0],next[1]);B.participants=new Set([active()]);B.turn=1;B.guard=false;busy=false;
   if(!S.seen.includes(next[0]))S.seen.push(next[0]);
   const names={lorelei:'Lorelei',bruno:'Bruno',agatha:'Agatha',lance:'Lance'};
   renderBattle(`${summary}${summary?' | ':''}${names[id]} enviou ${species[next[0]].name}!`);return;
  }
  Campaign35.recordElite(S,id);S.story.trainers['elite-'+id]=true;S.coins+=2500;
  end(`${({lorelei:'Lorelei',bruno:'Bruno',agatha:'Agatha',lance:'Lance'})[id]} derrotado! Você venceu os cinco Pokémon deste desafio. ${summary}`);
  return;
 }
 if((k==='leader'||k==='misty'||k==='surge'||k==='erika'||k==='koga'||k==='sabrina'||k==='blaine'||k==='giovanni')&&(B.gymIndex??0)<(k==='leader'?3:k==='giovanni'?5:4)){
  // Cada líder tem uma equipe completa e uma assinatura tática própria.
  // O primeiro Pokémon é enviado no início do desafio; este bloco continua a sequência.
  const roster={
   leader:[['p074',12],['sand',13],['p095',14],['rhy',15]],
   misty:[['p120',18],['p054',19],['p118',20],['p055',21],['p121',23]],
   surge:[['p025',22],['p100',23],['p081',24],['p026',25],['p125',27]],
   erika:[['p043',28],['p069',29],['p044',30],['p114',31],['p045',33]],
   koga:[['p023',31],['p041',32],['p109',33],['p089',35],['p110',37]],
   sabrina:[['p063',40],['p096',41],['p064',42],['p097',43],['p065',46]],
   blaine:[['p077',46],['p058',47],['p078',48],['p126',50],['p059',52]],
   giovanni:[['p034',52],['p050',53],['p031',54],['p051',55],['p053',56],['p112',58]]
  };
  const next=roster[k][B.gymIndex=(B.gymIndex??0)+1];
  for(const m of S.team){clearStages23(m);m.acc=0;m.evasion=0;m.confusion=0;}B.enemy=make(next[0],next[1]);B.participants=new Set([active()]);B.turn=1;B.guard=false;busy=false;
  if(!S.seen.includes(next[0]))S.seen.push(next[0]);
  renderBattle(`${summary}${summary?' | ':''}${k==='misty'?'Misty':k==='surge'?'Lt. Surge':k==='erika'?'Erika':k==='koga'?'Koga':k==='sabrina'?'Sabrina':k==='blaine'?'Blaine':k==='giovanni'?'Giovanni':'Brock'} enviou ${species[next[0]].name}!`);return;
 }
 S.coins+=k==='wild'?12:k==='leader'?500:k==='misty'?650:k==='surge'?800:k==='erika'?950:k==='koga'?1100:k==='sabrina'?1300:k==='blaine'?1500:k==='giovanni'?2000:50;if(B.trainerKey){S.story.trainers[B.trainerKey]=true;if(B.trainerKey==='rival-amber-01')Campaign35.markRival(S,'amber-01','win');if(B.trainerKey==='rival-island-01')Campaign35.markRival(S,'island-01','win');if(B.trainerKey==='rival-silent-01')Campaign35.markRival(S,'silent-01','win');if(B.trainerKey==='rival-silence-island')Campaign35.markRival(S,'silence-island','win');if(B.trainerKey==='rocket-refuge-researcher'){const t=S.story.trainers;if(t['rocket-refuge-01']&&t['rocket-refuge-02'])Campaign35.ensure(S).flags.refugeEvidence=true;}if(B.trainerKey==='rocket-port-01')Campaign35.markRocket(S,'power-intro');if(B.trainerKey==='rocket-garden-01'||B.trainerKey==='rocket-garden-02'){const t=S.story.trainers; if(t['rocket-garden-01']&&t['rocket-garden-02'])Campaign35.markRocket(S,'garden-evidence');}if(B.trainerKey==='rocket-mist-01'||B.trainerKey==='rocket-mist-02'){const t=S.story.trainers; if(t['rocket-mist-01']&&t['rocket-mist-02'])Campaign35.markRocket(S,'mist-evidence');}if(B.trainerKey==='rocket-commander-amber'){const t=S.story.trainers;if(t['rocket-jessie-amber']&&t['rocket-james-amber'])Campaign35.markRocket(S,'amber-investigation');}if(B.trainerKey==='rocket-scientist-island'){const t=S.story.trainers;if(t['rocket-jessie-island']&&t['rocket-james-island'])Campaign35.markRocket(S,'island-transmitter');}if(B.trainerKey==='rocket-commander-silent'){const t=S.story.trainers;if(t['rocket-jessie-silent']&&t['rocket-james-silent'])Campaign35.markRocket(S,'silent-command');}}
 if((k==='leader'||k==='misty')&&B.memGym25)for(const m of B.memGym25)Memories25.gym(m,k);if(k==='trainer')S.trainer=true;if(k==='leader'){S.leader=true;Campaign35.awardBadge(S,'rocha',{source:'gym-brock'});}if(k==='misty'){S.misty23=true;Campaign35.awardBadge(S,'cascata',{source:'gym-misty'});}if(k==='surge')Campaign35.awardBadge(S,'trovao',{source:'gym-surge'});if(k==='erika')Campaign35.awardBadge(S,'arcoiris',{source:'gym-erika'});if(k==='koga')Campaign35.awardBadge(S,'alma',{source:'gym-koga'});if(k==='sabrina')Campaign35.awardBadge(S,'pantano',{source:'gym-sabrina'});if(k==='blaine')Campaign35.awardBadge(S,'vulcao',{source:'gym-blaine'});if(k==='giovanni')Campaign35.awardBadge(S,'terra',{source:'gym-giovanni'});if(k==='ranger')S.ranger=true;
 const postBattle=B.trainerKey?{name:B.trainerName||'Treinador',text:trainerAfterLine15(B.trainerKey,B.trainerName,true)}:null;
 end(`${k==='leader'?'Brock derrotado! Você conquistou a Insígnia da Rocha.':k==='misty'?'Misty derrotada! Você conquistou a Insígnia da Cascata.':k==='surge'?'Lt. Surge derrotado! Você conquistou a Insígnia Trovão.':k==='erika'?'Erika derrotada! Você conquistou a Insígnia Arco-íris.':k==='koga'?'Koga derrotado! Você conquistou a Insígnia Alma.':k==='sabrina'?'Sabrina derrotada! Você conquistou a Insígnia Pântano.':k==='blaine'?'Blaine derrotado! Você conquistou a Insígnia Vulcão.':k==='giovanni'?'Giovanni derrotado! Você conquistou a Insígnia Terra.':'Vitória!'} ${summary}`);
 const showEvolution=()=>{if(evolved.length){save();$('evolution-text').textContent=evolutions.join(' ');$('evolution').hidden=false;Audio222.play('evolution');$('evolution-img').dataset.pokemon=evolved[0].m.id;$('evolution-img').classList.toggle('shiny-sprite',!!evolved[0].m.shiny);refreshSprites();}};
 if(postBattle)Story20.dialogue([[postBattle.name,postBattle.text]],showEvolution);else showEvolution();
}

function strike(a,b,move,img){return battleStrike23(a,b,move,img);}
function enemyMove(e,m){return enemyChoice23(e,m,B.kind);}
async function faintCheck(log){let m=active();if(!m.hp){Audio222.play('faint');const available=S.team.some(p=>p.hp>0);if(!available){if(B.kind==='rival'){Story20.finishRival(false);return true;}Companion16.resetTrail();visualMove=null;S.map=S.map>=7?10:S.map===6?6:0;S.x=S.map===6||S.map===10?7:17;S.y=S.map===6||S.map===10?11:20;S.wx=S.x+.5;S.wy=S.y+.5;buildTerrain();paintMap();resetWildMap();S.team.forEach(restore08);S.coins=Math.max(0,S.coins-10);const defeatedBy=B.trainerKey?{name:B.trainerName||'Treinador',text:trainerAfterLine15(B.trainerKey,B.trainerName,false)}:null;
 end('Sua equipe desmaiou. O Centro Pokémon recuperou sua equipe.');
 if(defeatedBy)Story20.dialogue([[defeatedBy.name,defeatedBy.text]]);
 return true;}renderBattle(log+` ${species[m.id].name} desmaiou.`);const i=await TeamChoice227.open('faint');clearStages23(m);S.active=i;clearStages23(active());active().acc=0;active().evasion=0;active().confusion=0;if(B.enemy.hp>0)B.participants.add(active());return log+` ${species[m.id].name} desmaiou. ${species[active().id].name} entrou!`;}return log;}

function companionDepartureReady(){
 if(!B||!['trainer','wild','ranger'].includes(B.kind))return false;
 if(S.companionDepartureDone||S.companionMissing)return false;
 if(!S.leader||!S.misty23||S.team.length<2)return false;
 const companion=S.team.find(m=>m.companionMain);
 return !!companion&&companion.lv>=20&&active()===companion&&companion.hp>0;
}
async function companionDepartureCutscene(){
 const companion=active(), companionName=species[companion.id]?.name||'seu companheiro';
 let mapShot='';
 try{mapShot=C.toDataURL('image/png')}catch(e){}
 const overlay=document.createElement('div');
 overlay.id='companion-departure-scene';
 overlay.innerHTML=`<div class="departure-backdrop departure-illustrated" data-scene="battle1">
   <div class="departure-kicker">POKÉMON LAÇOS · EVENTO DA HISTÓRIA</div>
   <div class="departure-stage">
     <div class="departure-artbox">
       <div class="departure-scene-image"></div>
       <div class="departure-scene-tint"></div>
       <div class="departure-scene-caption">Seu companheiro hesita no momento da batalha.</div>
       <div class="departure-scene-partner"><img data-pokemon="${companion.id}" alt="${companionName}"></div>
     </div>
     <div class="departure-dialogue">
       <div class="departure-speaker">PROTAGONISTA</div>
       <div class="departure-line"></div>
       <button class="departure-next">Continuar <span>▶</span></button>
     </div>
   </div>
 </div>`;
 document.body.appendChild(overlay);
 refreshSprites();
 const backdrop=overlay.querySelector('.departure-backdrop');
 const caption=overlay.querySelector('.departure-scene-caption');
 const partner=overlay.querySelector('.departure-scene-partner');
 const line=overlay.querySelector('.departure-line');
 const speaker=overlay.querySelector('.departure-speaker');
 const next=overlay.querySelector('.departure-next');

 const setScene=(scene, text='')=>{
  backdrop.dataset.scene=scene;
  caption.textContent=text;
  if(mapShot)backdrop.style.setProperty('--route-shot', `url("${mapShot}")`);
 };
 const setLine=(who,txt)=>{speaker.textContent=who.toUpperCase();line.textContent=txt;};
 const waitButton=btn=>new Promise(resolve=>{
   let done=false;
   const finish=()=>{if(done)return;done=true;btn.removeEventListener('click',finish);document.removeEventListener('keydown',key);resolve();};
   const key=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();finish();}};
   btn.addEventListener('click',finish);document.addEventListener('keydown',key);
 });

 setScene('battle1', 'Seu companheiro hesita no momento da batalha.');
 setLine('Protagonista',`Vamos lá, ${companionName}! Mostre o que aprendemos juntos!`);
 next.textContent='...';
 await waitButton(next);

 setScene('battle2', 'O silêncio toma conta da arena.');
 setLine('Protagonista',`${companionName}? Por que você não está atacando?`);
 next.textContent='Continuar ▶';
 await waitButton(next);

 setScene('battle2', 'Algo está errado, mas ninguém entende o motivo.');
 setLine('Protagonista','Ei... você está me ouvindo? O que está acontecendo?');
 await waitButton(next);

 setScene('battle2', 'Sem responder, ele apenas permanece ali.');
 setLine(companionName,'...');
 await waitButton(next);

 setScene('battle2', 'A distância entre vocês começa a nascer.');
 setLine('Protagonista',`${companionName}... fale comigo, por favor.`);
 await waitButton(next);

 end('');

 setScene('route1', 'Em silêncio, ele começa a se afastar pela rota.');
 setLine('Protagonista',`${companionName}?`);
 await waitButton(next);

 setScene('route1', 'Você tenta alcançá-lo, mas algo o puxa para longe.');
 setLine('Protagonista',`Espera! ${companionName}, pra onde você está indo?`);
 partner.classList.add('departure-walk');
 await waitButton(next);

 setScene('route2', 'Sem conseguir segurá-lo, resta apenas a dor da separação.');
 setLine('Protagonista','Por que você está me deixando? O que está acontecendo?');
 await waitButton(next);

 setScene('route2', 'Uma última resposta baixa... e então a despedida.');
 setLine(companionName,`${companionName}...`);
 await waitButton(next);

 partner.classList.add('departure-fade');
 await new Promise(resolve=>setTimeout(resolve,650));

 setScene('route2', 'O vazio da rota agora se torna uma promessa.');
 setLine('Protagonista',`${companionName}! Volta aqui!`);
 await waitButton(next);

 setScene('promise', 'A dor se transforma em determinação.');
 setLine('Protagonista','... Eu não vou desistir de você, meu amigo.');
 await waitButton(next);

 setScene('promise', 'Nasce um novo objetivo para a aventura.');
 setLine('Protagonista','Eu vou encontrar você novamente. E vou descobrir o que aconteceu. Eu prometo.');
 await waitButton(next);

 const idx=S.team.indexOf(companion);
 if(idx>=0)S.team.splice(idx,1);
 S.missingCompanion={...companion};
 S.companionMissing=true;
 S.companionDepartureDone=true;
 S.mainQuest={id:'broken-bonds',title:'Laços Interrompidos',description:'Encontre seu companheiro desaparecido e descubra o que aconteceu.',status:'active',objectives:['Investigue os relatos de Pokémon desaparecidos','Procure pistas sobre o paradeiro do seu companheiro','Descubra a origem do chamado misterioso']};
 S.active=Math.max(0,Math.min(S.active,S.team.length-1));
 save();update();

 backdrop.dataset.scene='quest';
 backdrop.className='departure-backdrop departure-quest';
 backdrop.innerHTML=`<div class="departure-kicker">POKÉMON LAÇOS · MISSÃO PRINCIPAL</div>
   <div class="departure-quest-hero"></div>
   <div class="departure-quest-card">
     <div class="departure-quest-symbol">✦</div>
     <div class="departure-quest-eyebrow">NOVA MISSÃO PRINCIPAL</div>
     <h2>LAÇOS<br>INTERROMPIDOS</h2>
     <p>Seu companheiro desapareceu sem explicação.</p>
     <p>Encontre seu amigo e descubra o que está acontecendo com os Pokémon do Vale dos Ecos.</p>
     <div class="departure-objectives">
       <strong>PRIMEIROS OBJETIVOS</strong>
       <span>◇ Investigue os relatos de Pokémon desaparecidos</span>
       <span>◇ Procure pistas sobre o paradeiro do seu companheiro</span>
       <span>◇ Descubra a origem do chamado misterioso</span>
     </div>
     <button class="departure-next departure-finish">Começar investigação ▶</button>
   </div>`;
 overlay.querySelector('.departure-finish').onclick=async()=>{
  backdrop.className='departure-backdrop departure-investigation';
  backdrop.dataset.scene='lab1';
  backdrop.innerHTML=`<div class="departure-kicker">LABORATÓRIO CARVALHO · INVESTIGAÇÃO</div>
    <div class="departure-stage">
      <div class="departure-artbox departure-lab-artbox">
        <div class="departure-scene-image"></div>
        <div class="departure-scene-tint"></div>
        <div class="departure-scene-caption">De volta ao laboratório, você finalmente conta a verdade a Carvalho.</div>
      </div>
      <div class="departure-dialogue">
        <div class="departure-speaker">PROFESSOR CARVALHO</div>
        <div class="departure-line"></div>
        <button class="departure-next">Continuar <span>▶</span></button>
      </div>
    </div>`;
  const iLine=backdrop.querySelector('.departure-line');
  const iSpeaker=backdrop.querySelector('.departure-speaker');
  const iNext=backdrop.querySelector('.departure-next');
  const iCaption=backdrop.querySelector('.departure-scene-caption');
  const setInvestigation=(scene,who,txt,cap)=>{
    backdrop.dataset.scene=scene;
    iSpeaker.textContent=who.toUpperCase();
    iLine.textContent=txt;
    iCaption.textContent=cap;
  };

  setInvestigation('lab1','Professor Carvalho','Então é verdade... seu companheiro também desapareceu.','De volta ao laboratório, você finalmente conta a verdade a Carvalho.');
  await waitButton(iNext);

  setInvestigation('lab1','Protagonista','Ele simplesmente me ignorou... e foi embora. Eu tentei chamar, mas ele não me ouviu.','A dor ainda está fresca, mas agora ela vira relato.');
  await waitButton(iNext);

  setInvestigation('lab2','Professor Carvalho','Você não é o único. Outros treinadores do Vale dos Ecos relataram desaparecimentos parecidos.','Carvalho revela que o seu caso faz parte de algo maior.');
  await waitButton(iNext);

  setInvestigation('lab2','Professor Carvalho','Há padrões estranhos surgindo no Porto dos Ecos, na Costa Celeste e em movimentos suspeitos da Equipe Rocket.','As primeiras pistas da investigação começam a se conectar.');
  await waitButton(iNext);

  setInvestigation('lab2','Professor Carvalho','Quero que você investigue essas três frentes. Se encontrar qualquer sinal do seu amigo, registre tudo e volte para mim.','Agora a busca ganha direção e propósito.');
  await waitButton(iNext);

  setInvestigation('lab3','Protagonista','Eu vou encontrá-lo. Não importa onde ele esteja. E vou descobrir o que está fazendo os Pokémon partirem.','A promessa se transforma em missão.');
  await waitButton(iNext);

  if(!S.items)S.items={};
  S.items.potions=(S.items.potions||0)+3;
  S.items.balls=(S.items.balls||0)+2;
  S.professorInvestigationBriefing=true;
  S.mainQuest={id:'broken-bonds',title:'Laços Interrompidos',description:'Encontre seu companheiro desaparecido e descubra a origem do chamado misterioso.',status:'active',stage:'investigation',objectives:['Volte ao Professor Carvalho quando encontrar novas pistas','Investigue relatos no Porto dos Ecos','Investigue relatos na Costa Celeste','Procure atividades suspeitas da Equipe Rocket']};
  save();

  backdrop.className='departure-backdrop departure-investigation-complete';
  backdrop.innerHTML=`<div class="departure-kicker">INVESTIGAÇÃO INICIADA</div>
    <div class="departure-quest-hero"></div>
    <div class="departure-quest-card">
      <div class="departure-quest-symbol">✦</div>
      <div class="departure-quest-eyebrow">MISSÃO ATUALIZADA</div>
      <h2>LAÇOS<br>INTERROMPIDOS</h2>
      <p>Professor Carvalho confirmou que outros desaparecimentos estão ocorrendo pelo Vale dos Ecos.</p>
      <p>Agora sua busca tem três frentes principais de investigação.</p>
      <div class="departure-objectives">
        <strong>NOVOS OBJETIVOS</strong>
        <span>◇ Investigar relatos no Porto dos Ecos</span>
        <span>◇ Investigar relatos na Costa Celeste</span>
        <span>◇ Procurar movimentos suspeitos da Equipe Rocket</span>
        <span>◇ Retornar a Carvalho com qualquer pista importante</span>
      </div>
      <div class="departure-objectives">
        <strong>APOIO DE CARVALHO</strong>
        <span>◇ +3 Poções</span>
        <span>◇ +2 Poké Bolas</span>
      </div>
      <button class="departure-next departure-finish">Continuar jornada ▶</button>
    </div>`;
  overlay.querySelector('.departure-finish').onclick=()=>{overlay.remove();busy=false;msg('Investigação iniciada: procure pistas no Porto dos Ecos, na Costa Celeste e em atividades da Equipe Rocket.');update();save();};
};
}

async function action(a){
 if(!B||busy)return;
 const battle=B;
 try{return await actionTurn37(a);}
 catch(error){
  console.error('[Laços 3.7] Falha no turno', {action:a,turn:battle.turn,own:active()?.id,enemy:battle.enemy?.id},error);
  if(B!==battle)return;
  busy=false;
  if(active()?.hp>0&&B.enemy?.hp>0){
   B.guard=false;
   delete active().flinch23;delete B.enemy.flinch23;
   delete active().protect23;delete B.enemy.protect23;
   try{renderBattle('O turno foi interrompido por um erro. Escolha outra ação.');return;}
   catch(renderError){console.error('[Laços 3.7] Falha ao restaurar comandos',renderError);}
  }
  // Do not resume an incomplete knockout or award victory twice.
  if(confirm('O combate encontrou um erro. Recarregar a última jornada salva?'))location.reload();
  else {const log=document.getElementById('combatlog');if(log)log.textContent='Combate interrompido. Recarregue a página para retomar o último salvamento.';}
 }
}
async function actionTurn37(a){if(!B||busy)return;if((a.startsWith('move:')||a==='attack'||a==='basic')&&companionDepartureReady()){busy=true;await companionDepartureCutscene();return;}busy=true;let m=active(),e=B.enemy,log='',enemyAct=true;const logs=[];let chosenEnemy=null;if(a.startsWith('move:')||a==='attack'||a==='basic'){const move=a.startsWith('move:')?moves08[a.slice(5)]:knownMoves08(m)[a==='basic'?0:knownMoves08(m).length-1],em=enemyMove(e,m);if(!move||move.id!=='struggle'&&(!knownMoves08(m).includes(move)||!m.pp[move.id])){busy=false;return}chosenEnemy=em;const pd=(move.priority||0)-(em.priority||0),first=pd>0||pd===0&&(speed(m)>speed(e)||speed(m)===speed(e)&&Math.random()<.5);if(!first){logs.push(strike(e,m,em,'ownimg'));enemyAct=false;renderBattle(logs.join(' '));await delay(540);}if(m.hp&&e.hp){logs.push(strike(m,e,move,'enemyimg'));renderBattle(logs.join(' '));await delay(540);}}else if(a==='guard'){B.guard=true;Audio222.play('guard');logs.push('Seu Pokémon está em posição defensiva.');}else if(a==='dodge'){m.evasion=Math.min(6,(m.evasion||0)+1);logs.push('Evasão aumentada!');}else if(a==='potion'){if(!S.potions){busy=false;return}S.potions--;m.hp=Math.min(m.max,m.hp+25);Audio222.play('heal');logs.push('Poção: até 25 HP recuperados.');}else if(a==='capture'||a==='capture:greatball'||a==='capture:ultraball'){const ballType=a==='capture'?'ball':a.slice(8);if(B.kind!=='wild'||!(ballType==='ball'?S.balls:S.items[ballType])){busy=false;return}if(ballType==='ball')S.balls--;else S.items[ballType]--;let chance=Math.min(1,captureChance08(e)*(ballType==='greatball'?1.5:ballType==='ultraball'?2:1)),roll=Math.random(),capturedOk=roll<chance;renderBattle('Pokébola lançada...');await Capture19.play(capturedOk,roll,chance, species[e.id].name,ballType);if(capturedOk){const captured={...e,captureInfo23:{map:S.map,date:new Date().toISOString()},hp:Math.max(1,e.hp),acc:0,evasion:0,confusion:0};Memories25.origin(captured);clearStages23(captured);const toReserve=S.team.length>=TEAM_LIMIT;(toReserve?S.reserve:S.team).push(captured);S.captures++;if(captured.shiny)S.shinyCaptures23=(S.shinyCaptures23||0)+1;if(!S.caught.includes(e.id))S.caught.push(e.id);win(true,toReserve);Profile224.open(captured,{capture:true});return}logs.push('O Pokémon escapou da Pokébola!');}else if(a==='run'){if(B.kind!=='wild'){busy=false;return}if(Math.random()<Math.min(.95,.45+speed(m)/Math.max(1,speed(e))*.35)){end('Você voltou à exploração.');return}logs.push('Não conseguiu fugir!');}else if(a==='switch'){const battle=B;renderBattle('Escolha o Pokémon que entrará em combate.');const i=await TeamChoice227.open('battle');if(B!==battle)return;if(i===null||i===S.active||!S.team[i]||S.team[i].hp<=0){busy=false;renderBattle('Troca cancelada. Escolha sua ação.');return;}clearStages23(m);S.active=i;m=active();clearStages23(m);B.participants.add(m);m.acc=0;m.evasion=0;m.confusion=0;logs.push(`${species[m.id].name} entrou na arena.`);}if(!e.hp){if(!m.hp){const check=await faintCheck(logs.join(' '));if(check===true)return;}win();return;}if(enemyAct&&m.hp){renderBattle(logs.join(' '));await delay(300);logs.push(strike(e,m,chosenEnemy||enemyMove(e,m),'ownimg'));renderBattle(logs.join(' '));await delay(540);}logs.push(residual(m),residual(e),residualPair23(m,e));if(!m.hp){const check=await faintCheck(logs.join(' '));if(check===true)return;log=check;}else log=logs.join(' ');if(!e.hp){win();return;}B.guard=false;B.turn++;busy=false;renderBattle(log);}
$('choices').innerHTML=['p001','p004','p007'].map(id=>`<button class="starter-choice" style="--element:${species[id].color}" data-starter="${id}"><span class="starter-art"><img data-pokemon="${id}" alt="${species[id].name}"></span><strong>${species[id].name}</strong><span class="element-label">${species[id].type}</span><small>${species[id].move}</small><span class="choose-label">Escolher</span></button>`).join('');refreshSprites();spriteStatus();document.querySelectorAll('.link-sprites').forEach(b=>b.onclick=()=>$('sprite-folder').click());$('sprite-folder').onchange=e=>{const ok=importSprites(e.target.files);e.target.value='';if(ok&&S.team.length)msg('Biblioteca atualizada. Os Pokémon visíveis usam os sprites da biblioteca.')};document.querySelectorAll('[data-starter]').forEach(b=>b.onclick=()=>Story20.choose(b.dataset.starter));function showSetup(){const needs=!S.mode;$('mode-select').hidden=!needs;$('starter-select').hidden=true;$('starter').hidden=!needs;}showSetup();document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{if(S.mode)return;const mode=b.dataset.mode;if(!confirm('Esta escolha será permanente durante toda a campanha. Confirmar '+(mode==='classic'?'Modo Clássico':'Exploração Livre')+'?'))return;S.mode=mode;showSetup();save();update();resetWildMap();Story20.resume();});$('evolution-close').onclick=()=>$('evolution').hidden=true;$('reserve-swap').onclick=async()=>{if(B||!S.reserve.length||TeamChoice227.visible())return;const i=Number($('reserve-select').value),p=S.reserve[i];if(!p)return;const slot=S.team.length<TEAM_LIMIT?null:await TeamChoice227.open('reserve');if(slot===null&&S.team.length>=TEAM_LIMIT)return;if(B||!S.reserve.includes(p))return;if(slot!==null&&(!S.team[slot]||S.team[slot]===p))return;S.reserve.splice(S.reserve.indexOf(p),1);if(slot===null){S.team.push(p);S.active=S.team.length-1}else{S.reserve.push(S.team[slot]);S.team[slot]=p;if(S.team[S.active]?.hp<=0){const living=S.team.findIndex(m=>m.hp>0);if(living>=0)S.active=living;}}msg(`${species[p.id].name} agora está na equipe.`);update();save()};$('interact').onclick=interact;$('save').onclick=()=>msg(B?'Finalize a batalha antes de salvar.':save()?'Jornada salva neste navegador.':'Não foi possível salvar neste navegador.');function resetJourney(){if(!confirm('Reiniciar a jornada? Todo o progresso deste slot será apagado. A pasta de sprites será preservada.'))return;try{localStorage.removeItem(key);if(!pilot20)localStorage.removeItem('vale-dos-ecos-v01')}catch(error){msg('Não foi possível limpar o save deste navegador: '+error.message);return;}location.reload()}window.resetJourney=resetJourney;$('reset').onclick=resetJourney;$('reset-top').onclick=resetJourney;const pilotButton20=$('pilot20');pilotButton20.textContent=pilot20?'Voltar à campanha':'Testar início';pilotButton20.onclick=()=>{if(B||Story20.blocked()){msg('Finalize a cena ou batalha antes de trocar de campanha.');return;}save();const u=new URL(location.href);if(pilot20)u.searchParams.delete('inicio');else u.searchParams.set('inicio','1');location.href=u.href;};update();initWildMap();if(S.team.length)msg('Bem-vindo de volta a Pokémon Laços!');
