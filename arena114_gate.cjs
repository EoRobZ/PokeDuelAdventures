const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert');
const root=path.resolve(process.argv[2]);
function boot(initial=null){
const els=new Map(),timers=new Map(),local=new Map(initial?[initial]:[]),listeners={};let timerId=1;
class FakeClassList{add(){}remove(){}toggle(){}contains(){return false}}
const scrolled=[];
class FakeEl{scrollIntoView(){scrolled.push(this.id)}constructor(id=''){this.id=id;this.innerHTML='';this.textContent='';this.dataset={};this.style={setProperty(){}};this.classList=new FakeClassList();this.value='';this.checked=false;this.disabled=false;this.files=[];this.scrollTop=0;this.selectionStart=0;this.selectionEnd=0;}addEventListener(){}focus(){}setSelectionRange(){}click(){}closest(){return null}setAttribute(){}getAttribute(){return null}removeAttribute(){}querySelector(){return null}querySelectorAll(){return []}}
const document={hidden:false,body:new FakeEl('body'),getElementById(id){if(!els.has(id))els.set(id,new FakeEl(id));return els.get(id)},querySelectorAll(){return []},querySelector(){return null},addEventListener(k,f){(listeners[k]??=[]).push(f)},createElement(){return new FakeEl()},};
class Image{set src(v){this._src=v;}get src(){return this._src}}
class Audio{constructor(src){this.src=src;this.paused=true;this.volume=1;}play(){this.paused=false;return Promise.resolve();}pause(){this.paused=true;}addEventListener(){}}
const ctx={console,document,window:{addEventListener(){}},Image,Audio,localStorage:{getItem:k=>local.get(k)||null,setItem:(k,v)=>local.set(k,v),removeItem:k=>local.delete(k)},setTimeout:(fn,delay=0)=>{const id=timerId++;timers.set(id,{fn,delay});return id},clearTimeout:id=>timers.delete(id),setInterval:()=>0,clearInterval:()=>{},Date,Math,JSON,Object,Array,Set,Map,Number,String,Boolean,RegExp,Error,Blob,URL,Intl,performance:{now:()=>0},confirm:()=>true};
ctx.global=ctx;ctx.globalThis=ctx;vm.createContext(ctx);
const scripts=[...fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
for(const f of scripts)vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx,{filename:f});
const run=s=>vm.runInContext(s,ctx);

return {run,timers,local,listeners,scrolled};}

let {run,scrolled}=boot();
run('action({dataset:{act:"storyMode97",id:"journal"}});action({dataset:{act:"starter",n:"4"}})');
let html=run('adventure()');
const before=(html,a,b)=>{const i=html.indexOf(a),j=html.indexOf(b);assert(i>=0&&j>=0&&i<j,`DOM order ${a} (${i}) before ${b} (${j})`)};
console.log([...html.matchAll(/<(?:section|div) class="([^"]+)"/g)].map(m=>m[1]).filter(x=>/stage-card|journey-panel|story-strip|news-|support105|pacing106|beginner107|catch-status109/.test(x)));
before(html,'journey-panel','stage-card');
for(const panel of ['aria-label="Trechos da campanha"','aria-label="Plano de recuperação"','class="beginner107','aria-label="Estado da captura"'])before(html,'stage-card',panel);
run('state.settings.autoCapture=false;render()');
html=run('adventure()');
before(html,'captureEnable109','stage-card');
run('state.settings.autoCapture=true;state.captureRules16.captureNew=false;render()');
before(run('adventure()'),'captureNew109','stage-card');
run('state.captureRules16.captureNew=true;state.captureRules16.awaitingStock=true;render()');
before(run('adventure()'),'Repor suprimentos','stage-card');
run('state.captureRules16.awaitingStock=false;render()');
run('newsReport85=()=>({n:4,active:true,period:777,route:ROUTES[0].id,ends:Date.now()+200000,nextAt:Date.now()+300000})');
html=run('adventure()');
before(html,'news-ribbon114','stage-card');
before(html,'stage-card','id="avistamento114"');
before(html,'id="avistamento114"','data-act="investigate91"');
run('action({dataset:{act:"newsJump114"}})');
assert(scrolled.includes('avistamento114'));
run('action({dataset:{act:"dismissNews91",id:"777"}})');
html=run('adventure()');
before(html,'news-collapsed91','stage-card');assert(!html.includes('id="avistamento114"'));
run('action({dataset:{act:"reopenNews91"}})');
assert(run("adventure()").includes('id="avistamento114"'));
console.log('PASS arena114: real index scripts, route then stage before informational panels, urgent capture controls before stage, compact active news, detail action below battle, dismiss/reopen and jump scrolling');
