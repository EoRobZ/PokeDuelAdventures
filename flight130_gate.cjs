const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert');
const root=path.resolve(process.argv[2]);
const files=[...fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]); const version=JSON.parse(fs.readFileSync(path.join(root,'version.json'),'utf8')).version;
const els=new Map(), timers=new Map();let timerId=1;
class FakeClassList{add(){}remove(){}toggle(){}contains(){return false}}
class FakeEl{constructor(id=''){this.id=id;this.innerHTML='';this.textContent='';this.dataset={};this.style={setProperty(){}};this.classList=new FakeClassList();this.value='';this.checked=false;this.disabled=false;this.files=[];this.scrollTop=0;this.selectionStart=0;this.selectionEnd=0;}addEventListener(){}focus(){}setSelectionRange(){}click(){}closest(){return null}setAttribute(){}getAttribute(){return null}querySelector(){return null}querySelectorAll(){return []}removeAttribute(){}}
const document={hidden:false,body:new FakeEl('body'),getElementById(id){if(!els.has(id))els.set(id,new FakeEl(id));return els.get(id)},querySelectorAll(){return []},querySelector(){return null},addEventListener(){},createElement(){return new FakeEl()},};
const localStore=new Map();
const documentEvents={},windowEvents={},frames=new Map(),overlays=[];
const graphics={rects:[],y:220,clearRect(){this.rects=[];},createLinearGradient(){return {addColorStop(){}}},fillRect(){},strokeRect(...a){this.rects.push(a)},save(){},restore(){},beginPath(){},rect(){},clip(){},moveTo(){},lineTo(){},stroke(){},ellipse(){},fill(){},translate(x,y){this.y=y},rotate(){},scale(){},drawImage(){},arc(){}};
class FlightMock extends FakeEl{
 constructor(){super('');this.isConnected=false;this.nodes=new Map();this.handlers={};this.hidden=false;this.tagName='DIV';}
 setAttribute(){} addEventListener(k,fn){this.handlers[k]=fn}
 querySelector(sel){if(!this.nodes.has(sel)){const n=new FlightMock();n.isConnected=this.isConnected;n.tagName=sel==='canvas'?'CANVAS':sel.includes('search')?'INPUT':sel.includes('select')?'SELECT':sel.includes('="')?'BUTTON':'DIV';if(sel==='canvas')n.getContext=()=>graphics;this.nodes.set(sel,n);}return this.nodes.get(sel)}
 querySelectorAll(){return []}
 remove(){this.isConnected=false;const i=overlays.indexOf(this);if(i>=0)overlays.splice(i,1)}
 focus(){document.activeElement=this}
}
document.addEventListener=(k,f)=>{(documentEvents[k]??=[]).push(f)};
const baseCreate=document.createElement;document.createElement=function(tag){return tag==='div'?new FlightMock():baseCreate(tag)};
document.body.appendChild=o=>{o.isConnected=true;overlays.push(o);return o;};
const window={addEventListener(k,f){(windowEvents[k]??=[]).push(f)}};

const ctx={console,document,window,Image:class{set src(x){}},Audio:class{addEventListener(){}play(){return Promise.resolve()}pause(){}},localStorage:{getItem:k=>localStore.get(k)||null,setItem:(k,v)=>localStore.set(k,v),removeItem:k=>localStore.delete(k)},setTimeout:(fn,delay=0)=>{const id=timerId++;timers.set(id,{fn,delay});return id},clearTimeout:id=>timers.delete(id),setInterval:()=>0,clearInterval:()=>{},Date,Math,JSON,Object,Array,Set,Map,Number,String,Boolean,RegExp,Error,Blob,URL,Intl,performance:{now:()=>0},confirm:()=>true};
ctx.requestAnimationFrame=fn=>{const id=timerId++;frames.set(id,fn);return id};ctx.cancelAnimationFrame=id=>frames.delete(id);
ctx.global=ctx;ctx.globalThis=ctx;vm.createContext(ctx);
localStore.set("pokemon-lacos-hibrido-01-v1-flight130",JSON.stringify({version:1,score:999,n:76,shiny:false}));
for(const f of files){
  vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx,{filename:f});
}

const run=s=>vm.runInContext(s,ctx);
let clock=Date.now();Date.now=()=>clock;
// Historical selectable flight remains the fallback. Actual 1.0.34 UI is covered by arcade134 gate.
run('window.arcadeMiniGames132=window.arcadeMiniGames132.filter(k=>k!=="flight")');
const physics=window.flightPhysics130;
assert(physics&&typeof window.flightPanel130==='function'&&typeof window.flightAction130==='function'&&typeof window.flightLeave130==='function');
assert.equal(physics.record().score,0,"legacy non-flying score does not count");
let a=physics.createRun(337),b=physics.createRun(337);
assert.deepEqual(a,b);assert(!a.dead);physics.flap(a);assert(a.vy<0);
for(let i=0;i<500&&!a.dead;i++)physics.step(a,1/120);
assert(a.dead,'gravity must end an uncontrolled flight');
let collision=physics.createRun(5);collision.y=10;physics.step(collision,.01);assert(collision.dead);
let pass=physics.createRun(5);pass.y=230;pass.pipes=[{x:physics.playerX-physics.radius-physics.pipeWidth+.1,center:230,gap:180,passed:false}];
physics.step(pass,.01);assert.equal(pass.score,1);physics.step(pass,.01);assert.equal(pass.score,1,'one point per arch');
run('state=blank();const lead130=make(4,20),reserve130=make(41,18,true),bird131=make(16,14),rock131=make(76,50),dragon131=make(6,40),fish131=make(129,10);lead130.uid="lead130";reserve130.uid="reserve130";state.team=[lead130];state.box=[reserve130,bird131,rock131,dragon131,fish131];state.active=lead130.uid;state.money=5000;state.settings.chain=true;state.journey=freshJourney13(state);state.battle=null;busy=false;tab="minigames";ensureProfile();save();');
assert(run('navigate77("minigames")'));run('action({dataset:{act:"arcadeSection130",id:"flight"}})');
assert(run('minigamesPage130().includes("Voo dos Ecos")&&minigamesPage130().includes("flightOpen130")'));
const before=run('JSON.stringify({team:state.team,box:state.box,battle:state.battle,journey:state.journey,stats:state.stats,settings:state.settings})');
assert(run('action({dataset:{act:"flightOpen130"}})'));assert.equal(overlays.length,1);
let o=overlays[0],select=o.querySelector('[data-flight-select]');
assert(select.innerHTML.includes('Zubat')&&select.innerHTML.includes('Pidgey')&&select.innerHTML.includes('Charizard')&&select.innerHTML.includes('✧'));
assert(!select.innerHTML.includes('Charmander')&&!select.innerHTML.includes('Golem')&&!select.innerHTML.includes('Magikarp'));
assert.equal(select.value,'reserve130','non-flying leader must fall back to eligible reserve');
select.handlers.change({target:{value:run('rock131.uid')}});
assert(o.querySelector('[data-flight="start"]').disabled,"direct non-flying selection rejected");
select.handlers.change({target:{value:'reserve130'}});
assert(!o.querySelector('[data-flight="start"]').disabled);
const click=(a)=>o.handlers.click({target:{closest:()=>({dataset:{flight:a}})},stopPropagation(){}});
const status=()=>window.flightPhysics130.status();const flightFrames=()=>[...frames].filter(([id,fn])=>fn.name==='tick');
assert.equal(status().mode,'ready');assert.equal(flightFrames().length,0);
click('start');assert.equal(status().mode,'playing');assert.equal(flightFrames().length,1);
renderStress();
function renderStress(){for(let i=0;i<5;i++)run('render()');assert.equal(overlays.length,1);assert.equal(flightFrames().length,1);}
run('action({dataset:{act:"flightOpen130"}})');assert.equal(overlays.length,1);assert.equal(flightFrames().length,1);
document.hidden=true;for(const f of documentEvents.visibilitychange||[])f();assert.equal(status().mode,'paused');assert.equal(flightFrames().length,0);
document.hidden=false;click('start');assert.equal(status().mode,'playing');assert.equal(flightFrames().length,1);
const raw=run('localStorage.getItem(KEY)');
// Drive actual RAF and pointer input based on observed canvas geometry; no test injects points.
let ticks=0,t=20,prevY=graphics.y;
const pointer=()=>o.querySelector('canvas').handlers.pointerdown({preventDefault(){},stopPropagation(){}});
for(;ticks<1800&&status().mode==='playing';ticks++){
 const [id,fn]=flightFrames()[0];frames.delete(id);fn(t+=1000/60);
 const topRects=graphics.rects.filter(x=>x[1]===1&&x[0]+x[2]>=physics.playerX-physics.radius);
 const top=topRects.sort((a,b)=>a[0]-b[0])[0],bottom=top&&graphics.rects.find(x=>Math.abs(x[0]-top[0])<.01&&x[1]>1);
 const target=top&&bottom?(top[3]+2+bottom[1]-1)/2:230;
 const vel=graphics.y-prevY;
 if(graphics.y>Math.min(360,target+28)&&vel>=0)pointer();
 prevY=graphics.y;
 if(window.flightPhysics130.record().score>=2)break;
}
assert(window.flightPhysics130.record().score>=1,'actual flight with pointer/RAF should cross a gate');
assert(run('JSON.parse(localStorage.getItem(KEY+"-flight130")).score>=1'));
assert.equal(run('JSON.stringify({team:state.team,box:state.box,battle:state.battle,journey:state.journey,stats:state.stats,settings:state.settings})'),before,'flight must not mutate campaign');
assert.equal(run('state.money'),4000,'first paid start exactly once; pause/resume not charged');
assert(run('state.arcade130.tickets.length===1'));
run('navigate77("quests")');
assert.equal(overlays.length,0);assert.equal(flightFrames().length,0);assert.equal(status().mode,'closed');
run('navigate77("minigames");action({dataset:{act:"arcadeSection130",id:"flight"}});action({dataset:{act:"flightOpen130"}});');assert.equal(overlays.length,1);
clock+=13000;o=overlays[0];click('start');assert.equal(flightFrames().length,1);assert.equal(run('state.money'),3000);
const tokensBefore=run('state.arcade130.tokens');let steps=0;while(status().mode==='playing'&&steps++<600){const [id,fn]=flightFrames()[0];frames.delete(id);fn(t+=1000/60);}
assert.equal(status().mode,'over');assert.equal(run('state.arcade130.tokens'),tokensBefore+1);assert.equal(run('state.arcade130.flights'),1);
for(const f of windowEvents.pagehide||[])f();
assert.equal(overlays.length,0);assert.equal(flightFrames().length,0);
// Empty eligible pool is explicit and cannot open the overlay.
run('state.box=[make(76,50),make(25,18)];arcadeSection130="flight";render()');
assert(run('minigamesPage130().includes("Capture um Pokémon do tipo Voador")'));
run('window.flightAction130({dataset:{act:"flightOpen130"}})');
assert.equal(overlays.length,0);
console.log('131 PASS: real index/navigation/CTA, selectable owned Shiny/nonshiny, deterministic physics, real RAF input scored '+window.flightPhysics130.record().score+', independent local record, no campaign mutations, re-render isolation, visibility pause, close/navigation/pagehide clean-up.');
run('state.box=[make(16,20)];state.money=10000;save();window.flightAction130({dataset:{act:"flightOpen130"}})');
assert(overlays.length===1);o=overlays[0];assert(o.innerHTML.includes('flight133-intro')&&o.innerHTML.includes('assets/ui/arcade132/ia.webp'));
assert(!o.querySelector('[data-flight-intro133]').hidden);clock+=13000;click('start');assert(o.querySelector('[data-flight-intro133]').hidden);
window.flightLeave130(false);console.log('133 PASS: IA embedded in ready flight stage and hidden on launch.');
