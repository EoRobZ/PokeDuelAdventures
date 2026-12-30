const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert');
const root=path.resolve(process.argv[2]),v=Number(path.basename(root).replace('base',''));
const els=new Map(),timers=new Map(),local=new Map(),listeners={};let timerId=1;
class FakeClassList{add(){}remove(){}toggle(){}contains(){return false}}
class FakeEl{constructor(id=''){this.id=id;this.innerHTML='';this.textContent='';this.dataset={};this.style={setProperty(){}};this.classList=new FakeClassList();this.value='';this.checked=false;this.disabled=false;this.files=[];this.scrollTop=0;this.selectionStart=0;this.selectionEnd=0;}addEventListener(){}focus(){}setSelectionRange(){}click(){}closest(){return null}setAttribute(){}getAttribute(){return null}removeAttribute(){}querySelector(){return null}querySelectorAll(){return []}}
const document={hidden:false,body:new FakeEl('body'),getElementById(id){if(!els.has(id))els.set(id,new FakeEl(id));return els.get(id)},querySelectorAll(){return []},querySelector(){return null},addEventListener(k,f,capture){(listeners[k]??=[]).push({f,capture:!!capture})},createElement(){return new FakeEl()},};
class Image{set src(v){this._src=v;}get src(){return this._src}}
class Audio{constructor(src){this.src=src;this.paused=true;this.volume=1;}play(){this.paused=false;return Promise.resolve();}pause(){this.paused=true;}addEventListener(){}}
const ctx={console,document,window:{addEventListener(){}},Image,Audio,localStorage:{getItem:k=>local.get(k)||null,setItem:(k,v)=>local.set(k,v),removeItem:k=>local.delete(k)},setTimeout:(fn,delay=0)=>{const id=timerId++;timers.set(id,{fn,delay});return id},clearTimeout:id=>timers.delete(id),setInterval:()=>0,clearInterval:()=>{},Date,Math,JSON,Object,Array,Set,Map,Number,String,Boolean,RegExp,Error,Blob,URL,Intl,performance:{now:()=>0},confirm:()=>true};
ctx.global=ctx;ctx.globalThis=ctx;vm.createContext(ctx);
const scripts=[...fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
for(const f of scripts)vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx,{filename:f});
const run=s=>vm.runInContext(s,ctx);

run(`state=blank();state.team=[make(4,8)];state.box=[make(1,20),make(25,20)];state.active=state.team[0].uid;state.campaign.badges=2;save()`);

run('state=blank();state.team=[make(120,99),make(67,99),make(4,99)];state.box=[make(1,90),make(25,92)];state.active=state.team[0].uid;state.campaign.badges=8;state.campaign.league=4;state.journey=null;ensureJourney13();state.journey.progress=Math.floor(state.journey.total*.8);state.journey.attempts=3;');
const old=run('JSON.stringify(state.team.map(p=>p.uid))');const h=run('journeyTrack13()');assert(h.includes('Rever estratégia')&&h.includes('reviewPlan174'));assert(run('action({dataset:{act:"reviewPlan174"}})'));assert(run('tab==="team"&&VIEW155.open.has("teamtools")&&!VIEW155.closed.has("teamtools")'));assert(run('team().includes("Planejamento de equipe")&&team().includes("Aplicar sugestão")'));assert.equal(run('JSON.stringify(state.team.map(p=>p.uid))'),old);console.log('PASS: challenge coaching opens existing team strategy, no automatic team change.');
