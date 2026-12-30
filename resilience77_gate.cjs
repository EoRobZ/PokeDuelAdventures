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

const clickNav=(name)=>{const el={dataset:{tab:name},disabled:false};const event={target:{closest:(sel)=>sel.includes('data-tab="team"')?name==="team"?el:null:sel.includes('data-tab="powers"')?name==="powers"?el:null:sel.includes("data-tab")?el:null},preventDefault(){},stopImmediatePropagation(){this.stopped=true}};for(const fn of listeners.click||[]){fn(event);if(event.stopped)break;}};
run('state=blank();state.team=[make(7,18),make(4,18),make(1,18)];state.active=state.team[0].uid;state.settings.autoCapture=false;state.settings.chain=true;state.journey.paused=false;state.speed=3;tab="adventure";busy=false;state.money=5000;render();schedule()');
for(const id of ['quests','training','powers','bag','settings','dex','progression','profile','daycare','adventure']) {
 clickNav(id); assert(run('tab')===id);assert(run('state.settings.chain&&!state.journey.paused'));assert(run('timer!=null&&bootComplete77'));assert(run('$("main").innerHTML.length>0'));
}
const tick=()=>{let t=run('busy?battleActionTimer12:timer');if(!timers.has(t))t=run('captureTimer15');let f=timers.get(t);assert(f,'missing live callback '+run('JSON.stringify(window.PokemonLacosRuntime77.status())'));timers.delete(t);f.fn()};
for(let i=0;i<10;i++)tick();
const before=run('state.profile.metrics.battleTurns');
run('const q77=quests;quests=()=>{throw Error("forced missions view error")};');
clickNav('quests');assert(run('$("main").innerHTML.includes("Esta tela não carregou")'));
for(let i=0;i<30;i++)tick();
assert(run('state.profile.metrics.battleTurns')>before,'battle did not continue with faulty screen');
run('quests=q77;action({dataset:{act:"retryView77"}})');assert(run('!$("main").innerHTML.includes("Esta tela não carregou")'));
run('const tr77=training;training=()=>{throw Error("training view failure")};');
clickNav('training');assert(run('$("main").innerHTML.includes("Esta tela não carregou")'));tick();
run('training=tr77;');
clickNav('adventure');assert(run('state.settings.chain&&!state.journey.paused&&!$("main").innerHTML.includes("Esta tela não carregou")'));
run('clearTimeout(timer);timer=null;watchRuntime77()');assert(run('timer!=null||busy'));
run('state.battle=null;busy=false;clearTimeout(timer);timer=null;tab="team";state.settings.chain=false;state.journey.paused=true;watchRuntime77()');assert(run('timer===null&&state.journey.paused'));
clickNav('adventure');assert(run('timer!=null&&state.settings.chain&&!state.journey.paused'));
console.log('PASS 77 real navigation listeners, all nine menu screens, forced quests/training errors without freezing actual scheduled battles, retry and safe team gap, liveness.');
