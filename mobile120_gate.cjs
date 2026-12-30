const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert');
const root=path.resolve(process.argv[2]),v=Number(path.basename(root).replace('base',''));
const els=new Map(),timers=new Map(),local=new Map(),listeners={};let timerId=1;
class FakeClassList{add(){}remove(){}toggle(){}contains(){return false}}
class FakeEl{constructor(id=''){this.id=id;this.innerHTML='';this.textContent='';this.dataset={};this.style={setProperty(){}};this.classList=new FakeClassList();this.value='';this.checked=false;this.disabled=false;this.files=[];this.scrollTop=0;this.selectionStart=0;this.selectionEnd=0;}addEventListener(){}focus(){}setSelectionRange(){}click(){}closest(){return null}setAttribute(){}getAttribute(){return null}removeAttribute(){}querySelector(){return null}querySelectorAll(){return []}}
const document={hidden:false,body:new FakeEl('body'),getElementById(id){if(!els.has(id))els.set(id,new FakeEl(id));return els.get(id)},querySelectorAll(){return []},querySelector(){return null},addEventListener(k,f){(listeners[k]??=[]).push(f)},createElement(){return new FakeEl()},};
class Image{set src(v){this._src=v;}get src(){return this._src}}
class Audio{constructor(src){this.src=src;this.paused=true;this.volume=1;}play(){this.paused=false;return Promise.resolve();}pause(){this.paused=true;}addEventListener(){}}
const ctx={console,document,window:{innerWidth:390,innerHeight:844,addEventListener(){},matchMedia(q){return {matches:this.innerWidth<=900||(this.innerWidth<=1200&&this.innerHeight<=600&&this.innerWidth>this.innerHeight)}}},Image,Audio,localStorage:{getItem:k=>local.get(k)||null,setItem:(k,v)=>local.set(k,v),removeItem:k=>local.delete(k)},setTimeout:(fn,delay=0)=>{const id=timerId++;timers.set(id,{fn,delay});return id},clearTimeout:id=>timers.delete(id),setInterval:()=>0,clearInterval:()=>{},Date,Math,JSON,Object,Array,Set,Map,Number,String,Boolean,RegExp,Error,Blob,URL,Intl,performance:{now:()=>0},confirm:()=>true};
ctx.global=ctx;ctx.globalThis=ctx;vm.createContext(ctx);
const scripts=[...fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
for(const f of scripts)vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx,{filename:f});
const run=s=>vm.runInContext(s,ctx);

const act=(a,id)=>run('action('+JSON.stringify({dataset:{act:a,id}})+')');
const preview=id=>act('labPreview117',id),start=id=>act('labStart117',id),claim=()=>act('labClaim117');
function finish(){assert(!claim(),'cannot claim early');assert(run('(()=>{const old=Date.now,end=state.lab117.job.end+1;Date.now=()=>end;try{return window.PokemonLacosLab117.claim()}finally{Date.now=old}})()'));assert(!claim(),'claim once');}
function task(id){assert(preview(id),'preview '+id);assert(start(id),'start '+id);finish();}



run('state=blank();state.team=[make(25,18),make(7,16)];state.active=state.team[0].uid;state.settings.autoCapture=true;state.aiItems95.autoRestock=false;state.money=200000;state.journey=freshJourney13(state);busy=false;save();navigate77("adventure");');
assert(run('window.PokemonLacosMobile120.small()'));
assert(run('$("main").innerHTML.includes("mobileSupport120")&&$("main").innerHTML.includes("mobileArena120")&&$("right").innerHTML.includes("Fechar apoio")'));
const before=run('JSON.stringify(state)'),priorTimer=run('timer');
assert.equal(act('mobileMenu120'),'menu');assert.equal(run('window.PokemonLacosMobile120.panel()'),'menu');
assert.equal(run('JSON.stringify(state)'),before);assert.equal(run('timer'),priorTimer);
assert.equal(act('mobileMenu120','close'),'');assert.equal(act('mobileSupport120'),'support');assert.equal(run('JSON.stringify(state)'),before);assert.equal(run('timer'),priorTimer);
assert(run('navigate77("lab")&&window.PokemonLacosMobile120.panel()===""&&tab==="lab"'));
assert.equal(act('mobileMenu120'),'menu');assert(run('openTeam63()&&window.PokemonLacosMobile120.panel()===""&&tab==="team"'));
assert(run('navigate77("adventure")'));assert.equal(act('mobileMenu120'),'menu');run('openPowers79()');assert(run('window.PokemonLacosMobile120.panel()===""&&tab==="powers"'));assert(run('navigate77("lab")'));
assert.equal(act('mobileSupport120'),'');assert.equal(act('mobileMenu120'),'menu');assert(run('navigate77("dex")&&window.PokemonLacosMobile120.panel()===""'));
for (const [w,h,should] of [[320,568,true],[390,844,true],[768,1024,true],[844,390,true],[1024,600,true],[1366,768,false],[1920,1080,false]]) {
 run('window.innerWidth='+w+';window.innerHeight='+h);assert.equal(run('window.PokemonLacosMobile120.small()'),should);
}
assert.equal(act('mobileMenu120'),'');
run('window.innerWidth=390;window.innerHeight=844;state.dexNew=["species:16"];window.PokemonLacosMobile120.sync()');assert.equal(run('$("mobileDexCount120").textContent'),'1');
for(const t of ["adventure","expeditions","progression","profile","team","dex","powers","bag","style","lab","projects","training","daycare","quests","guides","settings"]){assert(run('navigate77('+JSON.stringify(t)+')!==false'));assert(run('!$("main").innerHTML.includes("Esta tela não carregou")'));}
assert(run('state.settings.chain&&runtime77.errors.length===0'));assert(!run('assetAuditStarted16'));
assert(run('settings().includes("Verificar biblioteca de sprites")'));
const h=fs.readFileSync(path.join(root,"index.html"),"utf8");assert(h.includes("viewport-fit=cover")&&h.includes("mobile120.css")&&h.includes("mobileDock120"));
console.log('PASS 120: mobile navigation, drawer open/close, no mutation or timer restart, safe route navigation, portrait/landscape breakpoint contract, dex count, all 16 tabs, on-demand asset audit.');
