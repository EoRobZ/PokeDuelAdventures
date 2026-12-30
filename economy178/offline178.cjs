const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert');
const root=path.resolve(process.argv[2]),KEY='pokemon-lacos-hibrido-01-v1',H=3600000;
const scripts=[...fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
let now=Date.UTC(2026,11,31,10);
class SimDate extends Date{constructor(...args){super(...(args.length?args:[now]))}static now(){return now}}
function boot(local=new Map(),initialFail=null){
 const els=new Map(),timers=new Map(),listeners={},winListeners={};let seq=1,failKey=initialFail;
 class FakeClassList{constructor(){this.x=new Set()}add(x){this.x.add(x)}remove(x){this.x.delete(x)}toggle(x,b){if(b===undefined)b=!this.x.has(x);if(b)this.x.add(x);else this.x.delete(x);return b}contains(x){return this.x.has(x)}}
 class FakeEl{constructor(id=''){this.id=id;this.innerHTML='';this.textContent='';this.dataset={};this.style={setProperty(){}};this.classList=new FakeClassList();this.value='';this.checked=false;this.disabled=false;this.files=[];this.scrollTop=0;this.selectionStart=0;this.selectionEnd=0;}addEventListener(){}focus(){}setSelectionRange(){}click(){}closest(){return null}setAttribute(){}getAttribute(){return null}removeAttribute(){}querySelector(){return null}querySelectorAll(){return []}}
 const document={hidden:false,body:new FakeEl('body'),getElementById(id){if(!els.has(id))els.set(id,new FakeEl(id));return els.get(id)},querySelectorAll(){return []},querySelector(){return null},addEventListener(k,f,c){(listeners[k]??=[]).push({f,c})},createElement(){return new FakeEl()},};
 class Image{set src(v){this._src=v}get src(){return this._src}}
 class Audio{constructor(src){this.src=src;this.paused=true;this.volume=1}play(){this.paused=false;return Promise.resolve()}pause(){this.paused=true}addEventListener(){}}
 let seed=299;const M=Object.create(Math);M.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const ctx={console,document,window:{addEventListener(k,f){(winListeners[k]??=[]).push(f)}},Image,Audio,localStorage:{getItem:k=>local.get(k)??null,setItem:(k,v)=>{if(k===failKey)throw Error('QuotaExceededError');local.set(k,v)},removeItem:k=>local.delete(k)},setTimeout:(fn,delay=0)=>{const id=seq++;timers.set(id,{fn,due:now+Math.max(0,+delay||0)});return id},clearTimeout:id=>timers.delete(id),setInterval:()=>0,clearInterval:()=>{},Date:SimDate,Math:M,JSON,Object,Array,Set,Map,Number,String,Boolean,RegExp,Error,Blob,URL,Intl,performance:{now:()=>0},confirm:()=>true};
 ctx.global=ctx;ctx.globalThis=ctx;vm.createContext(ctx);
 for(const f of scripts)vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx,{filename:f});
 const run=s=>vm.runInContext(s,ctx);
 const read=()=>JSON.parse(run('JSON.stringify(state)'));
 const act=(act,extra={})=>run('action({dataset:'+JSON.stringify({act,...extra})+'})');
 function pump(){let t=run('autoScene128?cinemaTimer128:busy?battleActionTimer12:timer');if(!timers.has(t))t=run('captureTimer15');let f=timers.get(t);if(!f){run('watchRuntime77()');t=run('autoScene128?cinemaTimer128:busy?battleActionTimer12:timer');if(!timers.has(t))t=run('captureTimer15');f=timers.get(t);}if(!f)return false;timers.delete(t);now=Math.max(now,f.due);f.fn();return true;}
 const close=()=>{for(const fn of winListeners.pagehide||[])fn({})};
 const visibility=hidden=>{document.hidden=hidden;for(const {f,c} of (listeners.visibilitychange||[]).slice().sort((a,b)=>Number(!!b.c)-Number(!!a.c)))f({})};
 const importFile=async data=>{const target={id:'importFile',dataset:{},value:'test.json',files:[{text:()=>Promise.resolve(JSON.stringify(data))}]};for(const {f} of listeners.change||[])f({target});await new Promise(r=>setImmediate(r));return run('$("toast").textContent')};
 return {run,read,act,pump,local,close,visibility,importFile,fail:key=>{failKey=key}};
}

for(const starter of [1,4,7,25])for(const hours of [1,3]){
 now=Date.UTC(2026,11,31,10);let b=boot();if(b.run('opened97')!=='prologue')b.run('starter()');
 while(b.run('opened97')==='prologue'){if(b.run('beat97>=beats97(chapter97(opened97)).length-1'))b.act('story97Finish');else b.act('story97Next');}
 b.act('starter',{n:String(starter)});b.act('startExpedition');let callbacks=0;
 for(;callbacks<2000;callbacks++){if(b.run('state.stats.wins>=5&&!state.battle&&state.idle177.stamp?.eligible'))break;if(!b.pump())break;}
 const saved=b.read();
 if(!saved.idle177?.stamp?.eligible){console.log(JSON.stringify({starter,hours,reason:'no eligible checkpoint',callbacks,stamp:saved.idle177?.stamp}));continue;}
 b.close();const t=now;now+=hours*H;
 const c=boot(b.local),after=c.read(),r=after.idle177.receipts.at(-1);
 console.log(JSON.stringify({starter,hours,callbacks,checkpoint:{money:saved.money,stage:saved.journey.stageKey,route:saved.route,wins:saved.stats.wins,captures:saved.stats.captures,team:saved.team.map(p=>[p.n,p.lv])},coins:r?.coins||0,receipt:r?{...r,rows:undefined}:null,net:after.money-saved.money,actualWins:after.stats.wins-saved.stats.wins,actualCaptures:after.stats.captures-saved.stats.captures}));
}
