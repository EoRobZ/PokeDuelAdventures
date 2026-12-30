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

// Start a new journey via actual entry point.
run('action({dataset:{act:"storyMode97",id:"journal"}});action({dataset:{act:"starter",n:"4"}});state.team[0].nickname88="Guardado";save();');
assert(run('!!parseSave99(readRaw99(KEY))&&!!parseSave99(readRaw99(SAVE99.backup))'));
const key=run('KEY'), backup=run('SAVE99.backup'), damaged=run('SAVE99.damaged'), previous=run('SAVE99.replaced');
const original=local.get(key);
run('state.money=-1;save();');
assert.equal(local.get(key),original,'Invalid intermediate state must not replace last save');
run('state.money=56789;save();');
const latest=local.get(key);
assert(run('beforeReplace99()'));
assert.equal(local.get(previous),latest);
console.log('PASS 99: invalid write blocked; recent checkpoint and pre-replacement copy valid.');
function reload(){
 const c={...ctx,window:{addEventListener(){}}};c.global=c;c.globalThis=c;vm.createContext(c);
 for(const f of scripts)vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),c,{filename:f});
 return s=>vm.runInContext(s,c);
}
local.set(key,'{corrupt json');local.set(backup,latest);
const r=reload();
assert(r('state.team[0].nickname88==="Guardado"&&state.money===56789&&SAVE99.status==="recovered"'));
assert.equal(local.get(damaged),'{corrupt json');
r('save()');assert(r('!!parseSave99(readRaw99(KEY))'));
console.log('PASS 99: corrupted primary automatically restored from valid checkpoint; original bytes preserved.');
local.set(key,'not a save');local.set(backup,'wrong backup');
const r2=reload();
assert(r2('!state.team.length&&SAVE99.blocked&&$("modal").innerHTML.includes("Seu progresso merece proteção")'));
assert.equal(local.get(key),'not a save');
r2('state.team.push(make(25,5));state.active=state.team[0].uid;save()');
assert.equal(local.get(key),'not a save');
console.log('PASS 99: unrecoverable input survives; startup prompts for manual recovery instead of overwriting.');
// Existing normal saves still load; corrupt checkpoint is repaired.
local.set(key,latest);local.delete(backup);
const changesBeforeR3=(listeners.change||[]).length;const r3=reload();
assert(r3('state.team[0].nickname88==="Guardado"&&state.money===56789&&!SAVE99.blocked'));
r3('save()');assert(r3('!!parseSave99(readRaw99(SAVE99.backup))'));
// During half a turn, protect checkpoint from partial HP mutations.
const prior=local.get(key);
r3('busy=true;battleActionTimer12=12345;state.money-=1;save()');
assert.equal(local.get(key),prior);r3('busy=false;battleActionTimer12=null;save()');
assert.equal(JSON.parse(local.get(key)).money,56788);
assert(r3('protectedSavePanel99().includes("Proteção da jornada")'));
console.log('PASS 99: existing saves, half-turn checkpoint, export controls.');
// Actual import event: prior valid bytes survive replacing the live save.
(async()=>{
 const old=local.get(key);
 const incoming=JSON.parse(old);incoming.money=1234;incoming.team[0].nickname88='Importado';
 for(const fn of (listeners.change||[]).slice(changesBeforeR3))fn({target:{id:'importFile',dataset:{},files:[{text:()=>Promise.resolve(JSON.stringify(incoming))}]}});
 await new Promise(r=>setImmediate(r)); 
 const saved=JSON.parse(local.get(key));
 assert.equal(saved.money,1234);assert.equal(saved.team[0].nickname88,'Importado');
 assert.equal(local.get(previous),old);
 console.log('PASS 99: actual file-import event retained the previous valid save.');
})().catch(e=>{console.error(e);process.exitCode=1;});
