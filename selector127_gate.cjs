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


run('state=blank();state.team=[make(6,95)];state.active=state.team[0].uid;state.box=[make(24,55,true),make(113,100),make(73,86,true),make(24,57),make(24,55,true)];state.box[0].nickname88="Florzinha";state.box[4].nickname88="Outra";state.box[0].ivs=Object.fromEntries(STAT_KEYS73.map(k=>[k,28]));state.box[4].ivs=Object.fromEntries(STAT_KEYS73.map(k=>[k,31]));state.box[1].ivs=Object.fromEntries(STAT_KEYS73.map(k=>[k,29]));state.box[3].ivs=Object.fromEntries(STAT_KEYS73.map(k=>[k,10]));state.box[0].bond=3000;state.favorites=[state.box[3].uid];');
assert(run('sortSelector127(selectorEntries127(state.box),{}).slice(0,3).every(e=>e.shiny)'));
assert(run('sortSelector127(selectorEntries127(state.box),{sort:"iv"})[0].total===186'));
assert(run('sortSelector127(selectorEntries127(state.box),{sort:"level"})[0].n===113'));
assert(run('sortSelector127(selectorEntries127(state.box),{query:"florzinha"}).length===1'));
assert(run('sortSelector127(selectorEntries127(state.box),{tag:"favorite"}).length===1'));
assert(run('sortSelector127(selectorEntries127(state.box),{tag:"normal",min:90}).length===1'));
assert(run('recommendSelector127(selectorEntries127(state.box),"training").entry.n===113'));
assert(run('recommendSelector127(selectorEntries127(state.box),"portrait").entry.uid===state.box[0].uid'));
assert(run('recommendSelector127(selectorEntries127([state.box[4]]),"training")===null'));
assert(run('sortSelector127(selectorEntries127(state.box),{query:"Érro impossível"}).length===0'));
const snap=run('JSON.stringify(state)');
run('guardianCandidate127(state.box[0],144);guardianAdvisor127();');
assert.strictEqual(run('JSON.stringify(state)'),snap);
assert(run('guardianAdvisor127().includes("Assistente de formação")&&raidPanel122().includes("Assistente de formação")'));
console.log('PASS: Shiny-first, IV, level, A–Z, nickname, favorites, combined filters and training exclusion, raid advisor read-only.');
// In-memory DOM harness exercising the real enhancer and event flow (not just pure sort).
class Opt {constructor(value,text,disabled=false){this.value=value;this.textContent=text;this.disabled=disabled;}cloneNode(){return new Opt(this.value,this.textContent,this.disabled)}}
class E {constructor(){this.dataset={};this.value='';this.disabled=false;this.hidden=false;this.textContent='';this.isConnected=true;this.listeners={};this.classList={add(){}};this.parentNode={};}setAttribute(){}addEventListener(k,f){(this.listeners[k]??=[]).push(f)}fire(k){for(const f of this.listeners[k]||[])f({target:this});}focus(){}}
function panelFixture(){const panel=new E(),search=new E(),sort=new E(),tag=new E(),min=new E(),meta=new E(),rec=new E(),btn=new E(),name=new E(),reason=new E(),reset=new E();rec.querySelector=x=>({b:name,span:reason,button:btn})[x];panel.querySelector=x=>({'input':search,'.selector-meta127':meta,'.selector-reco127':rec,'.selector-clear127':reset})[x];panel.querySelectorAll=()=>[sort,tag,min];return {panel,search,sort,tag,min,meta,rec,btn,name,reason,reset};}
const m=JSON.parse(run('JSON.stringify(state.box.map(p=>({uid:p.uid,n:p.n,shiny:p.shiny})))'));
const f=panelFixture();let changeCount=0;
const select=new E();select.id='trainMon37';select.value=m[1].uid;select.options=m.map(p=>new Opt(p.uid,String(p.n)));select.closest=()=>null;select.insertAdjacentElement=(_,p)=>{assert.strictEqual(p,f.panel)};select.replaceChildren=(...out)=>{select.options=out};select.dispatchEvent=()=>{changeCount++;select.fire('change')};
ctx.document.createElement=()=>f.panel;ctx.sel=select;ctx.Event=class {};
run('enhanceSelector127(sel)');
assert.equal(select.options[0].value,m[4].uid);assert.equal(select.value,m[1].uid);assert.equal(select.size,5);
f.search.value='florzinha';f.search.fire('input');
assert(f.meta.textContent.includes('1 de 5')&&f.meta.textContent.includes('fora do filtro'));assert.equal(select.value,m[1].uid);
assert(select.options.some(o=>o.value===m[0].uid));f.btn.onclick();assert.equal(select.value,m[0].uid);assert.equal(changeCount,1);
f.search.value='inexistente';f.search.fire('input');assert(f.meta.textContent.includes('nenhum resultado'));assert(f.rec.hidden);assert.equal(select.value,m[0].uid);
f.reset.fire('click');assert.equal(select.options[0].value,m[4].uid);assert.equal(select.value,m[0].uid);
f.sort.value='level';f.sort.fire('change');assert.equal(select.options[0].value,m[1].uid);assert.equal(select.value,m[0].uid);
assert.strictEqual(run('JSON.stringify(state)'),snap);
console.log('PASS enhancer DOM: filter, suggestion click, selection preserved outside filter, no matches, reset and ordering; no save mutation.');
assert.deepStrictEqual(JSON.parse(run('JSON.stringify(sortSelector127(selectorEntries127(state.box),{sort:"name"}).map(x=>x.name))')),['Arbok','Arbok','Arbok','Chansey','Tentacruel']);
const large=run('var pool127=Array.from({length:1000},(_,i)=>({uid:"test"+i,n:1+i%151,lv:1+i%100,shiny:i%14===0,bond:i,ivs:Object.fromEntries(STAT_KEYS73.map(k=>[k,i%32]))}));var started127=Date.now();var sorted127=sortSelector127(selectorEntries127(pool127),{tag:"shiny",min:70,sort:"iv"});JSON.stringify({size:sorted127.length,ms:Date.now()-started127,valid:sorted127.every(x=>x.shiny&&x.iv>=70)})');
const perf=JSON.parse(large);assert(perf.valid&&perf.size>0);console.log('1000 candidates:',perf);
