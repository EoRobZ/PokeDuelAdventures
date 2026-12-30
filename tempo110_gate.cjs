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
run('state=blank();tab="adventure";action({dataset:{act:"storyMode97",id:"journal"}});action({dataset:{act:"starter",n:"1"}});render();schedule();');
assert(run('state.team.length===1&&state.journey.total===48&&!$("main").innerHTML.includes("TRAVESSIA AUTOMÁTICA")'));
assert.equal(delay(),250);
run('state.tempo109={key:"legacy",started:Date.now(),due:Date.now()+300000};schedule()');
assert.equal(delay(),250);assert(run('!state.tempo109'));
run('save()');const raw=JSON.parse(local.get('pokemon-lacos-hibrido-01-v1'));const initialUID=raw.active;raw.tempo109={key:"old",started:simTime106,due:simTime106+300000};ctx.reloaded=raw;
run('state=normalize(reloaded);state.settings.chain=true;schedule();');assert.equal(delay(),250);assert.equal(run('state.active'),initialUID);assert.equal(run('state.journey.progress'),0);
fire();assert(run('!!state.battle||state.journey.progress===1'));assert.equal(run('runtime77.errors.length'),0);
run('state.speed=1;');assert.equal(run('battleDelay109(1800)'),1800);assert.equal(run('battleDelay109(1200)'),1200);
run('state.speed=2;');assert.equal(run('battleDelay109(1800)'),900);assert.equal(run('battleDelay109(1200)'),600);assert.equal(run('journeyWait109()'),130);
run('state.speed=3;');assert.equal(run('battleDelay109(1800)'),600);assert.equal(run('battleDelay109(1200)'),400);assert.equal(run('journeyWait109()'),130);
console.log('PASS 1.0.10: stale 5-minute countdown canceled; resume same route and UID; 250ms at 1x; attack timing retained; 2x/3x work.');
