const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert');
const root=path.resolve(process.argv[2]),v=Number(path.basename(root).replace('base',''));
let simTime106=Date.now(),random106=337;
class MockDate106 extends Date {constructor(...args){super(...(args.length?args:[simTime106]));}static now(){return simTime106;}}
const mockMath106=Object.create(Math);mockMath106.random=()=>{random106=(Math.imul(random106,1664525)+1013904223)>>>0;return random106/4294967296;};
const els=new Map(),timers=new Map(),local=new Map(),listeners={};let timerId=1;
class FakeClassList{add(){}remove(){}toggle(){}contains(){return false}}
class FakeEl{constructor(id=''){this.id=id;this.innerHTML='';this.textContent='';this.dataset={};this.style={setProperty(){}};this.classList=new FakeClassList();this.value='';this.checked=false;this.disabled=false;this.files=[];this.scrollTop=0;this.selectionStart=0;this.selectionEnd=0;}addEventListener(){}focus(){}setSelectionRange(){}click(){}closest(){return null}setAttribute(){}getAttribute(){return null}removeAttribute(){}querySelector(){return null}querySelectorAll(){return []}}
const document={hidden:false,body:new FakeEl('body'),getElementById(id){if(!els.has(id))els.set(id,new FakeEl(id));return els.get(id)},querySelectorAll(){return []},querySelector(){return null},addEventListener(k,f){(listeners[k]??=[]).push(f)},createElement(){return new FakeEl()},};
class Image{set src(v){this._src=v;}get src(){return this._src}}
class Audio{constructor(src){this.src=src;this.paused=true;this.volume=1;}play(){this.paused=false;return Promise.resolve();}pause(){this.paused=true;}addEventListener(){}}
const ctx={console,document,window:{addEventListener(){}},Image,Audio,localStorage:{getItem:k=>local.get(k)||null,setItem:(k,v)=>local.set(k,v),removeItem:k=>local.delete(k)},setTimeout:(fn,delay=0)=>{const id=timerId++;timers.set(id,{fn,delay,due:simTime106+delay});return id},clearTimeout:id=>timers.delete(id),setInterval:()=>0,clearInterval:()=>{},Date:MockDate106,Math:mockMath106,JSON,Object,Array,Set,Map,Number,String,Boolean,RegExp,Error,Blob,URL,Intl,performance:{now:()=>0},confirm:()=>true};
ctx.global=ctx;ctx.globalThis=ctx;vm.createContext(ctx);
const patches=path.resolve(__dirname,'../patch');
const scripts=[...fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
if(!scripts.includes('tempo109.js'))scripts.splice(scripts.indexOf('resilience77.js'),0,'tempo109.js');
for(const f of scripts){const replacement=path.join(patches,f);vm.runInContext(fs.readFileSync(fs.existsSync(replacement)?replacement:path.join(root,f),'utf8'),ctx,{filename:f});}
const run=s=>vm.runInContext(s,ctx);
const delay=()=>timers.get(run('timer'))?.delay;
function fire(key='timer'){const id=run(key),t=timers.get(id);assert(t,'pending '+key);timers.delete(id);simTime106=Math.max(simTime106,t.due);t.fn();}


// All live move records, 18 types, and the pair of orientations use valid, bounded visual families.
const moves=run('Object.values(MOVE_DB_12).map(m=>({id:m.id,type:m.t,category:m.category,drain:m.drain||0,name:m.name}))');
const types=new Set(moves.map(m=>m.type)),kinds=new Set();
assert.equal(types.size,18);
for(const [i,m] of moves.entries()){
 const f={seq:i+1,source:i%2?'ally':'enemy',target:i%2?'enemy':'ally',type:m.type,moveId:m.id,typeName:m.name,m:1,tactical:m.category==='status',drain:m.drain,speed:1};
 const k=ctx.BattleFX115||run('BattleFX115');const kind=k.kind(f);kinds.add(kind);
 const h=k.art(f);
 assert(h.includes('data-kind115="'+kind+'"')&&h.includes('<svg')&&h.includes('data-fx45="cine67-'+(i+1)+'"'));
 assert(!/NaN|undefined|<script|onerror=/.test(h));
 assert(h.length<17000);
}
assert(kinds.size>=23,'diverse active choreographies '+kinds.size);
const api=run('BattleFX115');
for(const [id,t,k] of [['ember','F','embers'],['flamethrower','F','inferno'],['flame-wheel','F','firewheel'],['fire-blast','F','firestar'],['water-gun','W','jet'],['surf','W','flood'],['hydro-pump','W','cannon'],['thunderbolt','E','shock'],['thunder','E','thunder'],['earthquake','T','quake'],['shadow-ball','H','orb'],['slash','N','slash']]){
 assert.equal(api.kind({moveId:id,type:t,m:1}),k);
}
assert.equal(api.kind({type:'E',m:0}),'immune');
assert.equal(api.kind({type:'N',moveId:'recover',m:1,tactical:true,drain:-1}),'heal');
assert.equal(api.kind({type:'G',moveId:'giga-drain',m:1,drain:.5}),'drain');
for(const speed of [1,2,3])assert(api.art({seq:1,type:'F',typeName:'Brasa',moveId:'ember',source:'ally',target:'enemy',m:1,speed}).includes('--time115:'+Math.round(510/speed)+'ms'));
// Exercise exact actor coordinates including reversed direction and heights.
function geom(a,b){const nodes=new Map();function node(k){if(!nodes.has(k))nodes.set(k,{attr:{},setAttribute(k,v){this.attr[k]=v}});return nodes.get(k);}
 const style={props:{},setProperty(k,v){this.props[k]=v}};
 const o={style,dataset:{kind115:'inferno'}},svg={querySelector:node,querySelectorAll:k=>[node(k),node(k+'2')]};
 api.position(o,svg,a,b);
 assert.equal(node('.fx-target115').attr.transform,'translate('+b.x+' '+b.y+') scale('+Math.max(.66,Math.min(1.35,Math.max(b.w,b.h)/115))+')');
 assert(node('.fx-beam-shape115').attr.d.includes('Q'));assert(!node('.fx-zig115').attr.d.includes('NaN'));
 assert.equal(parseFloat(style.props['--dist115']),Math.hypot(b.x-a.x,b.y-a.y));
 return node('.fx-direction115').attr.transform;
}
assert(geom({x:180,y:260,w:80,h:80},{x:710,y:210,w:145,h:145}).startsWith('translate(180 260) rotate(-'));
assert(geom({x:710,y:210,w:145,h:145},{x:180,y:260,w:80,h:80}).startsWith('translate(710 210) rotate(17'));
// Actual hit goes through the live state/arena. Disabled and economy settings leave the existing text.
run(`resetTransient30();state=blank();state.speed=1;tab='adventure';state.team=[make(6,40)];state.active=state.team[0].uid;state.battle={kind:'wild',enemy:make(1,30),turn:1,stages:freshBattleStages12(),weather:'Sol'};state.settings.autoCapture=false;Math.random=()=>.3;hit(current(),state.battle.enemy,'F',MOVE_DB_12.ember.power,'Brasa',MOVE_DB_12.ember);`);
assert(run(`arena().includes('data-kind115="embers"')`), "actual hit renders new effect");
const hp=run('state.battle.enemy.hp'),timersBefore=run('[timer,battleActionTimer12]');
run('arena();arena();render();');assert.equal(run('state.battle.enemy.hp'),hp);assert.deepEqual([...run("[timer,battleActionTimer12]")],[...timersBefore]);
run('state.presentation33.moveFx=false');assert(!run('arena().includes("data-kind115")'));
run('state.presentation33.moveFx=true;state.visual45.mode="economy"');assert(!run('arena().includes("data-kind115")'));
run('state.visual45.mode="compact";state.polish30.reduced=true');assert(!run('arena().includes("data-kind115")'));
run('state.polish30.reduced=false;state.battle.enemy=make(2,30)');assert(!run('arena().includes("data-kind115")'));
assert.equal(run('runtime77.errors.length'),0);
console.log('PASS 115: '+moves.length+' moves / '+types.size+' types / '+kinds.size+' used effect families; direction, scale, speed, actual hit and noninterference, toggles, stale enemy exclusion.');
