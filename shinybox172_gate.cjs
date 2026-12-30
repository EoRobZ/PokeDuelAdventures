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

// Actual game boot from its index, real team/PC renderer and registered action callbacks.
run('state=blank();state.team=Array.from({length:6},(_,i)=>{const p=make([4,1,7,16,21,39][i],20);p.uid="team"+i;return p});state.active=state.team[0].uid;state.box=Array.from({length:8},(_,i)=>{const p=make(54,24);p.uid="psy"+i;p.shiny=i===0;return p});state.settings.chain=false;state.journey.paused=true;state.battle=null;busy=false;tab="team";save();render()');
const card=u=>run('monCard([...state.team,...state.box].find(p=>p.uid==="'+u+'"),'+(u.startsWith('team'))+')');
const primary=h=>h.split('<div class="mon-actions mon-actions155">')[1].split('<div id="monMore155-')[0];
const extra=h=>h.split('<div id="monMore155-')[1];
const actions=h=>[...primary(h).matchAll(/data-act="([^"]+)"/g)].map(x=>x[1]);
assert.deepEqual(actions(card('psy0')),['pickMove78','swap63','monMore155']);
assert.deepEqual(actions(card('psy1')),actions(card('psy0')));
assert(!primary(card('psy0')).includes('Protegido'),'Protected-sale explanation must not shrink the primary row');
assert(extra(card('psy0')).includes('<button class="sell-mon" disabled>Protegido</button>'));
assert(extra(card('psy1')).includes('data-act="sellMon13"'));
assert(card('psy0').includes('×1 ✧</span>'));
assert(card('psy0').includes('1 exemplar shiny de Psyduck · 7 exemplares normais à parte'));
assert(card('psy1').includes('×7</span>'));
assert(card('psy1').includes('7 exemplares normais de Psyduck · 1 exemplar shiny à parte'));
assert.equal(visible().length,8);
assert.equal(new Set(visible()).size,8);
assert(run('!sellable13(state.box[0])&&sellable13(state.box[1])'));
const before=run('JSON.stringify(state.team.concat(state.box))');
click('monMore155',{uid:'psy0'});
assert(card('psy0').includes('aria-expanded="true"'));
assert(!extra(card('psy0')).startsWith('psy0" class="mon-extra155 ui-content154" hidden'));
assert(card('psy1').includes('aria-expanded="false"'));
click('monMore155',{uid:'psy0'});
assert(card('psy0').includes('aria-expanded="false"'));
click('pcGallery59',{id:'detail'});
assert(run('team().includes("reserve56 details59")'));
assert.deepEqual(actions(card('psy0')),actions(card('psy1')));
click('pcGallery59',{id:'gallery'});
assert(run('team().includes("reserve56 gallery59")'));
assert.equal(run('JSON.stringify(state.team.concat(state.box))'),before);
change('teamSort','shinyfirst');
assert.equal(visible()[0],'psy0');
run('state.team.pop();render()');
assert.deepEqual(actions(card('psy0')),actions(card('psy1')));
assert(actions(card('psy0')).includes('withdraw'));
run('state.locked24.push("psy1");render()');
assert(!primary(card('psy1')).includes('Protegido')&&extra(card('psy1')).includes('Protegido'));
run('state.box[1].shiny=true;render()');
assert(card('psy0').includes('×2 ✧</span>'));
assert(card('psy2').includes('×6</span>'));
// Physical CSS bounds: assert rules ship after legacy sheets, protect the entire row against flex shrink,
// and enforce a desktop/mobile minimum track width without horizontal overflow.
const css=fs.readFileSync(path.join(root,'ui155.css'),'utf8');
assert(css.includes('.team-focus155 .collection-content70 .reserve56.gallery59 .pc-grid{grid-template-columns:repeat(auto-fill,minmax(min(100%,156px),1fr))!important}'));
assert(css.includes('.team-focus155 .collection-content70 .collection-card56.card70 .mon-actions155{display:grid!important;grid-template-columns:repeat(auto-fit,minmax(min(100%,72px),1fr))'));
assert(css.includes('overflow-wrap:normal;word-break:normal'));
assert(css.includes('.team-focus155 .collection-content70 .collection-card56.card70 .mon-extra155{grid-column:1/-1}'));
assert(css.includes('@media(max-width:850px)'));
const index=fs.readFileSync(path.join(root,'index.html'),'utf8');
assert(index.indexOf('href="ui155.css"')>index.indexOf('href="mobile120.css"'));
assert(index.indexOf('href="ui155.css"')>index.indexOf('href="theme152.css"'));
console.log('PASS: full/partial team + individual shiny/normal counts + protected sale moves + gallery/details + toggle + responsive CSS track minimums. No browser layout measured.');
