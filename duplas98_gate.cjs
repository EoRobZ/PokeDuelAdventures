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


run('state=blank();state.team=[make(7,28),make(4,28),make(25,28)];state.active=state.team[0].uid;state.money=951;state.items.ball=19;state.battle={kind:"wild",enemy:make(19,5),turn:1,paused:false};tab="training";busy=false;render();save()');
assert(run('training().includes("Arena de Duplas")'));
run('if(typeof initStory97==="function")initStory97();save()');const initial=run('JSON.stringify(state)'),mainTimer=run('timer');
run('action({dataset:{act:"duoPick98",uid:state.team[2].uid}});action({dataset:{act:"duoPreset98",n:"0"}});action({dataset:{act:"duoStart98"}})');
assert(run('duo98.ally.length===2&&duo98.enemy.length===2&&duo98.ally[1].n===25&&duo98.round===0&&duoTimer98!==null'));
assert(run('duoPanel98().includes("VS")'));assert.equal(run('JSON.stringify(state)'),initial);assert.equal(run('timer'),mainTimer);
let count=0;while(!run('duo98.result')&&++count<=61){const t=run('duoTimer98'),f=timers.get(t);assert(f,'no simulation timer');timers.delete(t);f.fn()}
assert(run('duo98.result&&duo98.round<=60&&duoTimer98===null&&duo98.log.length>1'));
assert.equal(run('JSON.stringify(state)'),initial);assert.equal(run('timer'),mainTimer);
run('action({dataset:{act:"duoClose98"}})');assert(run('!duo98&&duoTimer98===null'));
run('action({dataset:{act:"duoStart98"}})');assert(run('duo98&&duoTimer98!==null'));const t=run('duoTimer98');
run('action({dataset:{act:"duoClose98"}})');assert(!timers.has(t));
run('state.team=[state.team[0]];duoPick98=[];render()');assert(run('!duoStart98()&&duoPanel98().includes("necessário ter dois")'));
console.log('PASS 98: isolated two-vs-two actual automatic turn callbacks, selected players, opposing presets, completion, clear cancel timer, unchanged real state/inventory/active battle timer, single-Pokémon guard.');
