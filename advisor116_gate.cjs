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



const initial=run('JSON.stringify(state)');
run(`resetTransient30();state=blank();state.campaign.badges=2;state.campaign.league=0;state.journey=freshJourney13(state);state.route='port';state.team=[make(8,35),make(18,36),make(22,36),make(130,35),make(55,35),make(12,32)];state.active=state.team[0].uid;state.box=[make(50,31),make(28,31),make(25,31),make(50,32)];state.training=null;state.money=30000;tab='adventure';`);
const row="({n:82,lv:37,route:'port',kind:'trainer',at:Date.now(),turns:9,items:2,balls:0,healthy:0,party:6,stageKey:'gym:2',step:25})";
run('appendField99('+row+',"loss")');assert(!run('window.PokemonLacosAdvisor116.data()'),'one loss not a trend');
run('appendField99('+row+',"loss")');
assert(run('window.PokemonLacosAdvisor116.data().losses===2'));
assert(run('window.PokemonLacosAdvisor116.data().risk.t==="E"'));
assert(run('window.PokemonLacosAdvisor116.data().risk.weak>=4'));
assert(run('window.PokemonLacosAdvisor116.data().suggest.some(s=>s.p.n===50&&s.resist===0)'));
const uids=run('JSON.stringify(state.team.map(p=>p.uid))'),money=run('state.money');
const panel=run('window.PokemonLacosAdvisor116.panel()');
assert(panel.includes('CONSELHO DE CAMPO')&&panel.includes('Reorganizar equipe')&&panel.includes('Diglett')&&panel.includes('Imune'));
assert(run('adventure().includes("advisor116")'));
assert.equal(run('JSON.stringify(state.team.map(p=>p.uid))'),uids);assert.equal(run('state.money'),money);
assert(panel.includes('advisorPick116'));
run('action({dataset:{act:"advisorPick116",uid:window.PokemonLacosAdvisor116.data().suggest[0].p.uid}})');
assert(run('tab==="team"&&selectedMove78?.uid&&location78(selectedMove78.uid).zone==="box"'));
assert.equal(run('JSON.stringify(state.team.map(p=>p.uid))'),uids);
run('navigate77("adventure")');

assert.equal(run('restockChoice105()'),'potion');
run('action({dataset:{act:"aiEarlyStrong116"}})');assert(run('state.aiItems95.earlyStrong===true'));
assert.equal(run('restockChoice105()'),'superPotion');
run('state.money=100');assert.equal(run('restockChoice105()'),'potion');
run('state.money=30000;state.route="forest"');assert.equal(run('restockChoice105()'),'potion');assert(!run('window.PokemonLacosAdvisor116.data()'));
run('state.route="port";state=normalize(JSON.parse(JSON.stringify(state)))');
assert(run('state.field99.rows.at(-1).stageKey==="gym:2"&&state.field99.rows.at(-1).step===25'));
assert.equal(run('restockChoice105()'),'superPotion');
run('state.field99.rows=[{n:82,lv:37,route:"port",kind:"trainer",at:Date.now(),turns:1,items:0,balls:0,healthy:0,party:6,outcome:"loss"}];normalizeField99(state)');
assert(!run('window.PokemonLacosAdvisor116.data()'),'legacy row without chapter cannot be misattributed');
assert(!run('state.field99.rows[0].stageKey'));
assert.equal(run('restockChoice105()'),'potion');
assert.equal(run('runtime77.errors.length'),0);
console.log('PASS 116: evidence of two chapter/route losses, type-specific reserve options, read-only recommendation, persistence, affordable targeted restock, legacy safety.');
