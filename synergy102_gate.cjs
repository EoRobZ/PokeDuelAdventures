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

run('action({dataset:{act:"storyMode97",id:"journal"}});action({dataset:{act:"starter",n:"4"}});state.team=[make(6,40),make(59,40),make(77,40)];state.active=state.team[0].uid;state.box=[make(9,35),make(76,35),make(25,35)];state.team.forEach(p=>{ensureMonMoves79(p);p.moves79.equipped=["ember"]});state.box.forEach(p=>ensureMonMoves79(p));');
assert(run('synergyData102().rows.find(r=>r.t==="R").weak.length===3&&synergyData102().risks.includes("R")&&synergyData102().rows.find(r=>r.t==="T").immune.length===1'));
assert(run('synergyData102().rows.find(r=>r.t==="G").strong.length===3&&synergyData102().uncovered.includes("R")'));
assert(run('synergySuggestions102(synergyData102()).some(x=>x.p.n===9&&x.extra.includes("R"))'));
run('state.progress37.trade=[state.box.find(p=>p.n===9).uid];');
assert(run('!synergySuggestions102(synergyData102()).some(x=>x.p.n===9)'));
const snapshot=run('JSON.stringify(state)');
run('action({dataset:{act:"synergyOpen102"}});');
assert(run('$("modal").innerHTML.includes("Sinergia da equipe")&&$("modal").innerHTML.includes("Vulnerabilidades coletivas")&&$("modal").innerHTML.includes("Companheiros que podem complementar")'));
assert.equal(run('JSON.stringify(state)'),snapshot);
console.log('PASS 102: type-only coverage, 4x/2x weakness, immunity, PC candidates, protected exclusion and read-only actual modal.');
