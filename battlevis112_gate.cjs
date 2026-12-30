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

function setup(speed=1){
 run(`resetTransient30();state=blank();state.speed=${speed};tab='adventure';state.team=[make(6,65)];state.active=state.team[0].uid;state.settings.autoCapture=false;state.aiItems95.enabled=false;state.battle={kind:'wild',enemy:make(10,2),turn:0,paused:false,stages:freshBattleStages12(),weather:'Sol'};state.battle.enemy.hp=1;save();render();Math.random=()=>.3;`);
}
setup();
const prior=local.get('pokemon-lacos-hibrido-01-v1'),wins=run('state.stats.wins'),uid=run('state.battle.enemy.uid');
run('attack()');
assert(run('state.battle?.enemy.uid')===uid,'terminal enemy still visible');
assert(run('state.battle?.enemy.hp===0'),'actual knockout');
assert(run('busy&&state.stats.wins===0'));
assert(run('arena().includes("arena-feedback112")&&arena().includes("Adversário nocauteado")'));
assert.equal(timers.get(run('battleActionTimer12')).delay,780);
run('save();watchRuntime77();schedule();');assert.equal(local.get('pokemon-lacos-hibrido-01-v1'),prior,'last complete checkpoint must remain valid during KO frame');
fire('battleActionTimer12');assert.equal(run('state.stats.wins'),wins+1);assert(run('state.battle===null&&!busy'));assert.equal(delay(),250,'route speed remains unchanged');
assert(!run('arena().includes("arena-feedback112")'));
for(const speed of [2,3]){
 setup(speed);run('attack()');assert(run('busy&&state.battle?.enemy.hp===0'));assert.equal(timers.get(run('battleActionTimer12')).delay,Math.round(780/speed));fire('battleActionTimer12');assert.equal(run('state.stats.wins'),1);assert.equal(delay(),130);
}
// A normal two-action turn must visibly report each distinct action, and not
// advance to another fight or consume rewards during the second presentation.
run(`resetTransient30();state=blank();state.speed=1;tab='adventure';state.team=[make(11,20)];state.active=state.team[0].uid;state.settings.autoCapture=false;state.aiItems95.enabled=false;state.battle={kind:'wild',enemy:make(11,20),turn:2,paused:false,stages:freshBattleStages12(),weather:'Sol'};save();render();Math.random=()=>.3;`);
run('attack()');const side1=run('window.PokemonLacosBattleVisual112.frame()?.side');
assert(side1);assert.equal(timers.get(run('battleActionTimer12')).delay,1200);assert(run('arena().includes("arena-feedback112")'));
fire('battleActionTimer12');const side2=run('window.PokemonLacosBattleVisual112.frame()?.side');assert(side2&&side2!==side1);assert.equal(timers.get(run('battleActionTimer12')).delay,640);assert(run('busy&&state.battle&&arena().includes("arena-feedback112")'));fire('battleActionTimer12');assert(run('!busy&&state.battle'));assert.equal(delay(),1800);
setup();run('attack()');const oldTimer=run('battleActionTimer12');const stale=timers.get(oldTimer);run('resetTransient30();state=blank();state.team=[make(25,5)];state.active=state.team[0].uid;');
stale.fn();assert(run('state.stats.wins===0&&state.battle===null&&!busy'),'stale visual callback cannot settle another state');
setup();document.hidden=true;run('attack()');assert(run('state.battle===null&&!busy&&state.stats.wins===1'));document.hidden=false;
assert.equal(run('runtime77.errors.length'),0);
console.log('PASS 112: first-action KO visible 780ms, protected checkpoint & reward once, 2x/3x scale, second action visible 640ms, same route/turn timing, canceled callback safe, no background hold.');
