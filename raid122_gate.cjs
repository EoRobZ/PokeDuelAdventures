const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert');
const root=path.resolve(process.argv[2]),v=Number(path.basename(root).replace('base',''));
const els=new Map(),timers=new Map(),local=new Map(),listeners={};let timerId=1;
class FakeClassList{add(){}remove(){}toggle(){}contains(){return false}}
class FakeEl{constructor(id=''){this.id=id;this.innerHTML='';this.textContent='';this.dataset={};this.style={setProperty(){}};this.classList=new FakeClassList();this.value='';this.checked=false;this.disabled=false;this.files=[];this.scrollTop=0;this.selectionStart=0;this.selectionEnd=0;}addEventListener(){}focus(){}setSelectionRange(){}click(){}closest(){return null}setAttribute(){}getAttribute(){return null}removeAttribute(){}querySelector(){return null}querySelectorAll(){return []}}
const document={hidden:false,body:new FakeEl('body'),getElementById(id){if(!els.has(id))els.set(id,new FakeEl(id));return els.get(id)},querySelectorAll(){return []},querySelector(){return null},addEventListener(k,f){(listeners[k]??=[]).push(f)},createElement(){return new FakeEl()},};
class Image{set src(v){this._src=v;}get src(){return this._src}}
class Audio{constructor(src){this.src=src;this.paused=true;this.volume=1;}play(){this.paused=false;return Promise.resolve();}pause(){this.paused=true;}addEventListener(){}}
const ctx={console,document,window:{addEventListener(){}},Image,Audio,localStorage:{getItem:k=>local.get(k)||null,setItem:(k,v)=>local.set(k,v),removeItem:k=>local.delete(k)},setTimeout:(fn,delay=0)=>{const id=timerId++;timers.set(id,{fn,delay});return id},clearTimeout:id=>timers.delete(id),setInterval:()=>0,clearInterval:()=>{},Date,Math,JSON,Object,Array,Set,Map,Number,String,Boolean,RegExp,Error,Blob,URL,Intl,performance:{now:()=>0},confirm:()=>true};
ctx.global=ctx;ctx.globalThis=ctx;vm.createContext(ctx);
const scripts=[...fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
for(const f of scripts)vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx,{filename:f});
const run=s=>vm.runInContext(s,ctx);



run('state=blank();state.team=[make(6,55),make(9,55),make(3,55),make(25,55),make(65,55),make(95,55)];state.active=state.team[0].uid;state.money=951;state.items.ball=19;state.battle={kind:"wild",enemy:make(19,5),turn:1,paused:false};tab="training";busy=false;render();save()');
assert(run('training().includes("Arena dos Guardiões")'));
const pre=run('JSON.stringify(state)'),mainTimer=run('timer');
assert(run('raidCreate122(144,state.team.slice(0,5))===null'));
assert(run('raidCreate122(144,[...state.team.slice(0,5),state.team[0]])===null'));
assert(run('action({dataset:{act:"raidPick122",id:"150"}});raidChoice122===150'));
assert(run('action({dataset:{act:"raidStart122"}})'));
assert(run('raid122.party.length===6&&raid122.boss.n===150&&raid122.totalHP>maxhp(raid122.boss)*7&&raidTimer122!==null'));
assert(run('raidPanel122().includes("FASE 1/3")&&raidPanel122().includes("GUARDIÃO")'));
assert.equal(run('JSON.stringify(state)'),pre);assert.equal(run('timer'),mainTimer);
let count=0;while(!run('raid122.result')&&++count<=37){const t=run('raidTimer122'),f=timers.get(t);assert(f,'no simulation timer');timers.delete(t);f.fn()}
assert(run('raid122.result&&raid122.round<=36&&raidTimer122===null&&raid122.logs.length>1'));
assert.equal(run('JSON.stringify(state)'),pre);assert.equal(run('timer'),mainTimer);
run('raidClose122()');assert(run('raid122===null&&raidTimer122===null'));
run('raidStart122()');const job=run('raidTimer122');run('raidClose122()');assert(!timers.has(job));
// Exercise each preset with deterministic seeds; verify phase and multi-target mechanics and bounded HP.
const results=JSON.parse(run(`JSON.stringify(Object.keys(RAID122_PRESETS).map(id=>{let z=1234;const rng=()=>((z=(Math.imul(z,1664525)+1013904223)>>>0)/4294967296);const r=raidCreate122(Number(id),state.team);let pulse=false,damage=false,phase=1;while(!r.result){const before=r.boss.hp;raidStep122(r,rng);damage ||= r.boss.hp<before;phase=Math.max(phase,r.phase);pulse ||= r.flash?.kind==='pulse';if(r.round>36)throw Error('unbounded');if(r.party.some(p=>p.hp<0||p.hp>maxhp(p))||r.boss.hp<0||r.boss.hp>r.totalHP)throw Error('HP');}return {id,result:r.result,round:r.round,phase,pulse,damage}}))`));
assert(results.every(x=>x.damage&&x.round<=36&&x.result));assert(results.some(x=>x.pulse));assert(results.some(x=>x.phase>1));
assert.equal(run('JSON.stringify(state)'),pre);
console.log('PASS raid122: six distinct actual-team clones, boss HP and five presets, battle callbacks, area, phases, finish/cancel timers, no real state mutation:',results);
