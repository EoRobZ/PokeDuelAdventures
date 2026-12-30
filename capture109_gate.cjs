const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert');
const root=path.resolve(process.argv[2]);
function boot(initial=null){
const els=new Map(),timers=new Map(),local=new Map(initial?[initial]:[]),listeners={};let timerId=1;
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

return {run,timers,local,listeners};}

let {run,timers,local,listeners}=boot();
assert(run('state.team.length===0&&state.settings.autoCapture===true'));
run('action({dataset:{act:"storyMode97",id:"journal"}});action({dataset:{act:"starter",n:"4"}})');
assert(run('state.settings.autoCapture&&state.team.length===1&&state.captureRules16.captureNew&&state.items.ball>=12&&catchStatus109().includes("Formando sua equipe")'));
run('state.settings.autoCapture=false;save();render()');
assert(run('catchStatus109().includes("Captura automática desligada")&&adventure().includes("captureEnable109")'));
const saved=local.get('pokemon-lacos-hibrido-01-v1');
const reload=boot(['pokemon-lacos-hibrido-01-v1',saved]);
assert(reload.run('state.settings.autoCapture===false&&state.team.length===1&&catchStatus109().includes("captureEnable109")'));
reload.run('action({dataset:{act:"captureEnable109"}})');
assert(reload.run('state.settings.autoCapture&&state.team.length===1&&catchStatus109().includes("Formando sua equipe")'));
reload.run('state.captureRules16.captureNew=false;save();render()');
assert(reload.run('catchStatus109().includes("captureNew109")'));
reload.run('action({dataset:{act:"captureNew109"}})');
assert(reload.run('state.captureRules16.captureNew&&state.settings.autoCapture'));
console.log('PASS 109: genuine clean-page startup default ON, starter flow, original OFF held on reload, explicit action enables without altering team, rule hint/enable.');
