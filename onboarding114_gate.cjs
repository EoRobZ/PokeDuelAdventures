const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert');
const root=path.resolve(process.argv[2]),v=Number(path.basename(root).replace('base',''));
const els=new Map(),timers=new Map(),local=new Map(),listeners={};let timerId=1;
class FakeClassList{add(){}remove(){}toggle(){}contains(){return false}}
class FakeEl{constructor(id=''){this.id=id;this.innerHTML='';this.textContent='';this.dataset={};this.style={setProperty(){}};this.classList=new FakeClassList();this.value='';this.checked=false;this.disabled=false;this.files=[];this.scrollTop=0;this.selectionStart=0;this.selectionEnd=0;}addEventListener(){}focus(){}setSelectionRange(){}click(){}closest(){return null}setAttribute(){}getAttribute(){return null}removeAttribute(){}querySelector(){return null}querySelectorAll(){return []}}
const document={hidden:false,body:new FakeEl('body'),getElementById(id){if(!els.has(id))els.set(id,new FakeEl(id));return els.get(id)},querySelectorAll(){return []},querySelector(){return null},addEventListener(k,f){(listeners[k]??=[]).push(f)},createElement(){return new FakeEl()},};
class Image{set src(v){this._src=v;}get src(){return this._src}}
class Audio{constructor(src){this.src=src;this.paused=true;this.volume=1;}play(){this.paused=false;return Promise.resolve();}pause(){this.paused=true;}addEventListener(){}}
let scrolls=0;const ctx={console,document,window:{addEventListener(){},scrollTo(){scrolls++}},Image,Audio,localStorage:{getItem:k=>local.get(k)||null,setItem:(k,v)=>local.set(k,v),removeItem:k=>local.delete(k)},setTimeout:(fn,delay=0)=>{const id=timerId++;timers.set(id,{fn,delay});return id},clearTimeout:id=>timers.delete(id),setInterval:()=>0,clearInterval:()=>{},Date,Math,JSON,Object,Array,Set,Map,Number,String,Boolean,RegExp,Error,Blob,URL,Intl,performance:{now:()=>0},confirm:()=>true};
ctx.global=ctx;ctx.globalThis=ctx;vm.createContext(ctx);
const scripts=[...fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
for(const f of scripts)vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx,{filename:f});
const run=s=>vm.runInContext(s,ctx);

const modal=()=>run('$("modal").innerHTML');
run('action({dataset:{act:"storyMode97",id:"journal"}})');
assert(modal().includes('carvalho106.webp')&&!modal().includes('carvalho-crop106'));
assert.equal((modal().match(/class="starter-types114"/g)||[]).length,4);
assert.equal((modal().match(/class="starter-level114"/g)||[]).length,4);
assert(!modal().includes('&lt;span'));assert(modal().includes('type-G.webp')&&modal().includes('type-P.webp'));
run('action({dataset:{act:"starter",n:"4"}});');assert(run('state.team.length===1'));
const startScroll=scrolls;run('navigate77("profile")');assert.equal(scrolls,startScroll+1);
run('render();render();');assert.equal(scrolls,startScroll+1);
run('profileEdit()');assert(modal().includes('modal-quick114')&&modal().includes('aria-label="Concluir personalização"'));
run('action({dataset:{act:"profileClose"}});navigate77("team");action({dataset:{act:"details",uid:state.active}})');
assert(modal().includes('modal-quick114')&&modal().includes('aria-label="Fechar ficha"'));
run('action({dataset:{act:"cancel"}})');assert.equal(modal(),'');
const css=fs.readFileSync(path.join(root,'onboarding114.css'),'utf8');assert(css.includes('#modal.modal{z-index:1000')&&css.includes('position:sticky'));
assert.equal(run('runtime77.errors.length'),0);
console.log('PASS 114: correct type HTML in four starter cards, updated professor, only tab changes reset scroll, sticky existing close actions, no runtime error.');
