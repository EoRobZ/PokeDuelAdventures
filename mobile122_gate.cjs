const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert');
const root=path.resolve(process.argv[2]),v=Number(path.basename(root).replace('base',''));
const els=new Map(),timers=new Map(),local=new Map(),listeners={};let timerId=1;
class FakeClassList{add(){}remove(){}toggle(){}contains(){return false}}
class FakeEl{constructor(id=''){this.id=id;this.innerHTML='';this.textContent='';this.dataset={};this.style={setProperty(){}};this.classList=new FakeClassList();this.value='';this.checked=false;this.disabled=false;this.files=[];this.scrollTop=0;this.selectionStart=0;this.selectionEnd=0;}addEventListener(){}focus(){}setSelectionRange(){}click(){}closest(){return null}setAttribute(){}getAttribute(){return null}removeAttribute(){}querySelector(){return null}querySelectorAll(){return []}}
const document={hidden:false,body:new FakeEl('body'),getElementById(id){if(!els.has(id))els.set(id,new FakeEl(id));return els.get(id)},querySelectorAll(){return []},querySelector(){return null},addEventListener(k,f){(listeners[k]??=[]).push(f)},createElement(){return new FakeEl()},};
class Image{set src(v){this._src=v;}get src(){return this._src}}
class Audio{constructor(src){this.src=src;this.paused=true;this.volume=1;}play(){this.paused=false;return Promise.resolve();}pause(){this.paused=true;}addEventListener(){}}
const ctx={console,document,window:{innerWidth:390,innerHeight:844,addEventListener(){},matchMedia(q){return {matches:this.innerWidth<=900||(this.innerWidth<=1200&&this.innerHeight<=600&&this.innerWidth>this.innerHeight)}}},Image,Audio,localStorage:{getItem:k=>local.get(k)||null,setItem:(k,v)=>local.set(k,v),removeItem:k=>local.delete(k)},setTimeout:(fn,delay=0)=>{const id=timerId++;timers.set(id,{fn,delay});return id},clearTimeout:id=>timers.delete(id),setInterval:()=>0,clearInterval:()=>{},Date,Math,JSON,Object,Array,Set,Map,Number,String,Boolean,RegExp,Error,Blob,URL,Intl,performance:{now:()=>0},confirm:()=>true};
ctx.global=ctx;ctx.globalThis=ctx;vm.createContext(ctx);
const scripts=[...fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
for(const f of scripts)vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx,{filename:f});
const run=s=>vm.runInContext(s,ctx);


run('state=blank();state.team=[make(6,30),make(25,30)];state.active=state.team[0].uid;state.campaign.badges=3;state.journey=freshJourney13(state);state.journey.progress=39;state.route="temple";state.battle={kind:"wild",journeyNode:true,journeyIndex:39,enemy:make(60,44),turn:1,paused:false};tab="adventure";busy=false;render()');
const a=run('arena()');assert(a.includes('class="arena-title">Etapa 40'),a.match(/<span class="arena-title">.{0,100}/)?.[0]);
assert(run('adventure().includes("mobile-repeat122")'));
run('state.battle.enemy.shiny=true');assert(!run('adventure().includes("mobile-repeat122")'));
run('state.battle.enemy.shiny=false;state.battle.events85={kind:"legend"}');assert(!run('adventure().includes("mobile-repeat122")'));
run('delete state.battle.events85;state.captureRules16.awaitingStock={kind:"rare"}');assert(!run('adventure().includes("mobile-repeat122")'));
run('delete state.captureRules16.awaitingStock;state.battle=null');assert(!run('adventure().includes("mobile-repeat122")'));
const css=fs.readFileSync(path.join(root,'mobile120.css'),'utf8');assert(css.includes('.mobile-repeat122 .auto-status-copy')&&css.includes('.duel-strip112.kind-rocket'));
console.log('PASS mobile122: real journey node label, only redundant normal battle copy compacted, shiny/legendary/stock/idle retained.');
