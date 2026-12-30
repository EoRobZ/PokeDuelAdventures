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
// Dispatch real registered handlers with DOM-style capture-before-bubble ordering.
function event(type,target,transfer=null,extra={}){
 const e={target,dataTransfer:transfer,prevented:false,stopped:false,preventDefault(){this.prevented=true},stopImmediatePropagation(){this.stopped=true},...extra};
 const handlers=listeners[type]||[];
 for(const {f} of [...handlers.filter(x=>x.capture),...handlers.filter(x=>!x.capture)]){f(e);if(e.stopped)break}
 return e;
}
function node(dataset={},ancestor=null,tag='div',extra={}){
 return {dataset,disabled:false,classList:new FakeClassList(),...extra,closest(sel){
  if(sel==='[data-power-move92]'&&this.dataset.powerMove92!==undefined||sel==='[data-power-slot92]'&&this.dataset.powerSlot92!==undefined||sel==='[data-act],[data-tab]'&&(this.dataset.act!==undefined||this.dataset.tab!==undefined)||sel.includes('data-tab="powers"')&&this.dataset.tab==='powers'||sel==='[data-tab]'&&this.dataset.tab!==undefined||sel==='button,a,input,select,label,[data-act]'&&(tag==='button'||this.dataset.act!==undefined))return this;
  return ancestor?.closest(sel)||null;
 }};
}
function click(act,data={}){event('click',node({act,...data},null,'button'))}
function transfer(){const d=new Map();return{effectAllowed:'',dropEffect:'',setData(k,v){d.set(k,v)},getData:k=>d.get(k)||''}}
function drag(uid,id,slot){const from=node({powerUid92:uid,powerMove92:id}),to=node({powerUid92:uid,powerSlot92:String(slot)}),dt=transfer(),a=event('dragstart',from,dt),b=event('dragover',to,dt);if(!a.prevented&&b.prevented)event('drop',to,dt);event('dragend',from,dt);return {a,b,dt}}
function change(id,value){event('change',node({},null,'select',{id,value}))}
function visible(){return [...run('team()').matchAll(/data-mon="([^"]+)" data-origin="box"/g)].map(m=>m[1])}


run(`state=blank();state.team=[make(4,20),make(1,20)];state.active=state.team[0].uid;state.box=[make(54,24),make(133,82),make(61,68)];state.box.forEach((p,i)=>{p.uid='case'+i;p.shiny=i===1});state.items.waterStone=1;state.settings.chain=false;state.journey.paused=true;tab='team';`);
const initial=run('JSON.stringify(state.team.concat(state.box))');
const h=run('team()');assert(h.includes('reserve56 gallery59'));assert(h.includes('data-mon="case1"'));assert(h.includes('Pedras evolutivas'));assert(h.includes('class="hp xp"'));assert(h.includes('Protegido'));
const css=fs.readFileSync(path.join(root,'pc175.css'),'utf8');const index=fs.readFileSync(path.join(root,'index.html'),'utf8');assert(index.indexOf('pc175.css')>index.indexOf('ui155.css'));assert(css.includes('repeat(2,minmax(0,1fr))'));assert(css.includes('min(100%,176px)')&&css.includes('min(100%,144px)'));assert(css.includes('height:86px!important;min-height:86px!important')&&css.includes('height:76px!important;min-height:76px!important'));assert(css.includes('min-height:40px!important'));assert(css.includes('.team-focus155:not(.detailed155) .collection-content70 .reserve56.gallery59 .card70>.hp.xp'));assert(css.includes('overflow-wrap:normal!important;word-break:normal!important'));
click('fold155',{id:'carddetail'});assert(run('team().includes("detailed155")'));assert(run('team().includes("hp xp")'));
click('pcGallery59',{id:'detail'});assert(run('team().includes("reserve56 details59")'));assert.equal(run('JSON.stringify(state.team.concat(state.box))'),initial);
console.log('PASS: compact gallery scoped by mode, normal/shiny item hints, original full card/XP and protected controls retained, two-column action layout and mobile target CSS, saves untouched.');
