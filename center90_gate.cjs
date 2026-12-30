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

run('state=blank();state.team=[make(7,12),make(4,12),make(1,12),make(25,12),make(16,12),make(10,12)];state.active=state.team[0].uid;state.settings.autoCapture=false;state.journey.paused=false;state.settings.chain=true;state.speed=3;tab="quests";busy=false;state.team.forEach(p=>{p.hp=0;p.status={kind:"burn",turns:null}});state.box=[make(19,4)];visitCenter(true);');
assert(run('tab==="quests"&&recoveryTravel90()&&timer!=null'));
assert(run('$("liveText66").textContent.includes("Centro Pokémon")'));
const tick=()=>{const t=run('timer'),f=timers.get(t);assert(f,'no recovery timer');timers.delete(t);f.fn()};
run('const started90Test=centerVisit.started90;navigate77("training");');assert(run('tab==="training"&&centerVisit.started90===started90Test'));
run('navigate77("team")');assert(run('tab==="team"&&recoveryTravel90()&&!movementWindow78()&&timer!=null'));
run('navigate77("adventure")');assert(run('tab==="center"&&centerVisit.started90===started90Test&&centerPage().includes("center-camera90")&&(centerPage().match(/class="recovery-ball66"/g)||[]).length===6'));
run('navigate77("bag")');assert(run('tab==="bag"&&recoveryTravel90()&&timer!=null'));
tick();assert(run('tab==="bag"&&centerVisit.phase==="healed"&&state.team.every(p=>p.hp===maxhp(p)&&!p.status)&&state.profile.metrics.heals===1'));
tick();assert(run('tab==="bag"&&!centerVisit&&!state.recovery90&&state.settings.chain&&!state.journey.paused&&state.profile.metrics.heals===1&&timer!=null'));
run('clearTimeout(timer);timer=null;state.battle=null;state.team[0].hp=1;tab="adventure";visitCenter(true);');assert(run('tab==="center"&&recoveryTravel90()&&timer!=null'));
tick();assert(run('tab==="center"&&centerVisit.phase==="healed"&&state.profile.metrics.heals===2'));
tick();assert(run('tab==="adventure"&&!centerVisit&&state.settings.chain'));
run('clearTimeout(timer);timer=null;state.battle=null;tab="profile";state.team[0].hp=1;visitCenter(true);save()');
const reloaded={...ctx,window:{addEventListener(){}}};vm.createContext(reloaded);
for(const f of scripts)vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),reloaded,{filename:f});
const rr=s=>vm.runInContext(s,reloaded);
assert(rr('tab==="center"&&recoveryTravel90()&&state.profile.metrics.heals===2&&state.team[0].hp===1'));
let t=rr('timer'),f=timers.get(t);assert(f);timers.delete(t);f.fn();
assert(rr('centerVisit.phase==="healed"&&state.profile.metrics.heals===3&&state.team[0].hp===maxhp(state.team[0])'));
let t2=rr('timer'),f2=timers.get(t2);assert(f2);timers.delete(t2);f2.fn();
assert(rr('tab==="adventure"&&!state.recovery90&&state.profile.metrics.heals===3'));
console.log('PASS 90: background recovery in 4 menus; free navigation, exact six-ball camera layer, no duplicate metrics, valid restored interrupted session, auto resume and team lock.');
