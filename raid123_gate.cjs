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




run('state=blank();state.team=[make(6,100),make(9,100),make(3,100),make(65,100),make(130,100),make(149,100)];state.team.forEach((p,i)=>{p.uid="raidTest"+i;p.ivs=Object.fromEntries(["hp","atk","def","spa","spd","spe"].map(k=>[k,31]));p.nature27="neutral";p.hp=maxhp(p)});state.active=state.team[0].uid;state.money=951;state.items.ball=19;state.battle={kind:"wild",enemy:make(19,5),turn:1,paused:false};tab="training";busy=false;render();save()');
assert(run('raidPanel122().includes("Simular percurso e raid")&&raidPanel122().includes("Passagem glacial")'));
assert(run('legendPanel85().includes("raidGo123")&&!legendPanel85().includes("DOSSIÊ DE CAMPO")'));
run('state.campaign.badges=8;state.campaign.league=5;state.seen=Array.from({length:100},(_,i)=>i+1);legendPanel85()');
assert(run('legendPanel85().includes("DOSSIÊ DE CAMPO")&&legendPanel85().includes("Ensaiar travessia e raid")'));

run('save()');const pre=run('JSON.stringify(state)'),timer=run('timer');
assert(run('action({dataset:{act:"raidTrail123"}})'));
assert(run('raid122.trail123.index===0&&raid122.trail123.enemy.n===87&&raidPanel122().includes("Travessia dos Guardiões")'));
assert.equal(run('JSON.stringify(state)'),pre);
let n=0;while(!run('raid122.result')&&++n<=90){const t=run('raidTimer122'),job=timers.get(t);assert(job);timers.delete(t);job.fn()}
assert(run('raid122.result&&raidTimer122===null'));assert.equal(run('JSON.stringify(state)'),pre);assert.equal(run('timer'),timer);
run('raidClose122()');assert(run('raid122===null'));
const results=JSON.parse(run(`JSON.stringify(Object.keys(RAID122_PRESETS).map(id=>{let z=4321;const rng=()=>((z=(Math.imul(z,1664525)+1013904223)>>>0)/4294967296),r=raidCreate122(Number(id),state.team,true);let i=0,rest=false;while(!r.result&&i++<90){const before=r.trail123.index;if(before===2&&!r.trail123.done){const old=r.party.map(p=>p.hp);raidStep122(r,rng);rest=true;if(r.party.some((p,k)=>old[k]===0&&p.hp>0))throw Error('revived');}else raidStep122(r,rng);if(r.party.some(p=>p.hp<0||p.hp>maxhp(p)))throw Error('PV');}
return {id,done:r.trail123.done,entry:r.trail123.entryHP||[],full:r.party.map(maxhp),rest,result:r.result,round:r.round,steps:r.trail123.progress.length};
}))`));
assert(results.every(x=>x.result));assert(results.some(x=>x.done&&x.rest&&x.steps===4));assert(results.some(x=>x.done&&x.entry.some((v,i)=>v<x.full[i])),'at least one trail must carry damage into raid');
assert.equal(run('JSON.stringify(state)'),pre);assert.equal(run('timer'),timer);
run('raidStart122(true)');const job=run('raidTimer122');run('resetTransient30()');assert(!timers.has(job)&&run('raid122===null'));
console.log('PASS raid123: five themed paths, 3 individual encounters, partial rest without revive, attrition into six-on-one, capped rounds, no state mutation; reset cancels runner.',results.map(x=>({id:x.id,result:x.result,done:x.done,entryPV:x.entry.reduce((a,b)=>a+b,0),fullPV:x.full.reduce((a,b)=>a+b,0)})));
