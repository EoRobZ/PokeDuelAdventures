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


run('state=blank();state.team=[make(4,1)];state.active=state.team[0].uid;state.settings.chain=false;state.money=10000;state.battle=null;busy=false;tab="quests";save();');
assert(run('ACH.length===128&&QUEST80.length===119&&new Set(ACH.map(a=>a.id)).size===128'));
assert(run('QUEST169.length===23&&QUEST80.filter(q=>q.items.master).length===2'));
const ids=JSON.parse(run('JSON.stringify(ACH.map(a=>a.id))'));
for(const id of ids)assert(fs.existsSync(path.join(root,'assets/ui/achievements169/'+id+'.webp')),id);
assert(run('new Set(ACH.map(a=>emblem94(a.id,true))).size===128'));
run('state.patrol129.mastery.materials=5;state.patrol129.mastery.dome=2;state.patrol129.stock.dome=1;state.arcade130.games=20;state.arcade130.spins=500;save();');
assert(run('state.profile.unlocked.includes("ach80-patrolFive169")&&state.profile.unlocked.includes("ach80-fossilDome169")&&state.profile.unlocked.includes("ach80-arcade20_169")&&!state.profile.unlocked.includes("ach80-fossilRestore169")'));
run('state.fossil129.restored.dome=1;state.fossil129.restored.amber=1;state.expedition106.records.safari.surveyClaimed=true;state.raid124.wins=3;save()');
assert(run('state.profile.unlocked.includes("ach80-fossilBoth169")&&state.profile.unlocked.includes("ach80-surveySafari169")&&state.profile.unlocked.includes("ach80-raidThree169")'));
run('state=blank();state.team=[make(4,1)];state.active=state.team[0].uid;state.settings.chain=false;state.money=10000;state.battle=null;busy=false;tab="quests";state.quests80.earned=ACH80.slice(0,99).map(a=>a.id);state.quests80.claimed=["allMission20","patrol35_169"];save();');
assert.equal(run('guildCount169()'),99);
const stock=run('state.items.master');assert(run('claimMilestones169()'));assert.equal(run('state.items.master'),stock);assert(run('JSON.stringify(state.guild169.claimed)==="[25,50,75]"'));
run('state.quests80.earned.push(ACH80[99].id);save()');assert.equal(run('guildCount169()'),100);
run('const storedSet169=localStorage.setItem;localStorage.setItem=(k,v)=>{if(k===KEY)throw Error("disk full");return storedSet169(k,v)};');
assert(!run('claimMilestones169()'));assert.equal(run('state.items.master'),stock);assert(run('!state.guild169.claimed.includes(100)'));
run('localStorage.setItem=storedSet169;');
assert(run('claimMilestones169()'));assert.equal(run('state.items.master'),stock+1);assert(run('state.guild169.claimed.includes(100)&&!claimMilestones169()'));
run('save()');const raw=local.get('pokemon-lacos-hibrido-01-v1');
const ctx2={...ctx,window:{addEventListener(){}},console,document};ctx2.global=ctx2;ctx2.globalThis=ctx2;vm.createContext(ctx2);
for(const f of scripts)vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx2,{filename:f});
const r2=s=>vm.runInContext(s,ctx2);
assert.equal(r2('state.items.master'),stock+1);
assert(r2('state.quests80.claimed.includes("allMission20")&&state.quests80.claimed.includes("patrol35_169")&&state.guild169.claimed.includes(100)&&guildCount169()===100&&!claimMilestones169()'));
assert(r2('state.quests80.earned.includes(ACH80[99].id)'));
r2('tab="quests";action({dataset:{act:"questPage80",id:"achievements"}})');
assert(r2('quests().includes("Galeria de conquistas")&&quests().includes("Master Ball já recebida")&&quests().includes("activity")'));
r2('action({dataset:{act:"achFilter169",id:"earned"}})');assert(r2('achievementView169.filter==="earned"&&quests().includes("Conquistadas")'));
console.log("PASS 169 unique complete asset collection, durable activity counters, 99/100 threshold, one Master Ball and other rewards exactly once, cross-module reload, retained claim ledger, filters, no duplicates.");
