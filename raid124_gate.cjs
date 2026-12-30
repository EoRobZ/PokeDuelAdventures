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






function coldBoot124(raw){
 const nodes=new Map(),jobs=new Map(),local=new Map(),ev={};let tid=1;
 const doc={hidden:false,body:new FakeEl("body"),getElementById(id){if(!nodes.has(id))nodes.set(id,new FakeEl(id));return nodes.get(id)},querySelectorAll(){return []},querySelector(){return null},addEventListener(k,f){(ev[k]??=[]).push(f)},createElement(){return new FakeEl()}};
 const newctx={...ctx,document:doc,window:{addEventListener(){}},localStorage:{getItem:k=>local.get(k)||null,setItem:(k,v)=>local.set(k,v),removeItem:k=>local.delete(k)},setTimeout:(fn,delay=0)=>{const i=tid++;jobs.set(i,{fn,delay});return i},clearTimeout:i=>jobs.delete(i),setInterval:()=>0,clearInterval:()=>{}};
 newctx.global=newctx;newctx.globalThis=newctx;vm.createContext(newctx);
 const key=run('KEY');local.set(key,raw);
 for(const f of scripts)vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),newctx,{filename:f});
 return s=>vm.runInContext(s,newctx);
}
function init(seed=42,party=[76,112,142,95,65,9],legend=146){
 run(`state=blank();state.team=${JSON.stringify(party)}.map((n,i)=>{const p=make(n,100);p.uid="raidreal"+i;p.ivs=Object.fromEntries(["hp","atk","def","spa","spd","spe"].map(k=>[k,31]));p.evs=evsFor73({});p.nature27="neutral";p.hp=maxhp(p);return p});state.active=state.team[0].uid;state.campaign.badges=8;state.campaign.league=5;state.stats.badges=8;state.seen=Array.from({length:100},(_,i)=>i+1);state.journey=freshJourney13(state);state.journey.progress=2;state.route=state.journey.nodes[2].routeId;state.settings.chain=true;state.captureRules16.masterBallForLegendary=true;state.items.master=1;state.items.ultra=10;state.money=100000;state.battle={kind:"wild",enemy:make(${legend},100,true),turn:0,paused:false,journeyNode:true,journeyIndex:2,journeyEvent:"legend",events85:{id:${legend},kind:"legend",routeId:state.route}};state.battle.enemy.uid="legendtest";state.battle.enemy.ivs={hp:25,atk:27,def:23,spa:31,spd:19,spe:30};state.battle.enemy.hp=maxhp(state.battle.enemy);busy=false;centerVisit=null;tab="adventure";clearTimeout(timer);timer=null;raidFailure124=false;save()`);
 assert(run('raidDiscover124(state.battle)'),'discover');assert(run('raidState124().current.phase==="ready"&&!state.battle&&state.journey.progress===3&&state.journey.nodes[2].done'));
 run(`raidCurrent124().seed=${seed};raidState124().manual=true;save()`);
}
function start(){
 assert(run('raidQueue124()'));assert(run('raidInCombat124()&&raidCurrent124().phase==="active"'),'real start after safe point');
}
function tickUntilDone(){
 let step=0;while(run('raidCurrent124()?.phase==="active"')&&step++<90){assert(run('raidTickReal124()'),"raid tick failed");}
 assert(step<90);return run('raidCurrent124()?.phase||raidState124().last?.outcome');
}
init(1234);
const oldEnemy=JSON.parse(run('JSON.stringify(raidCurrent124().enemy)'));
const oldUID=run('state.team.map(p=>p.uid).join(",")');
assert(run('adventure().includes("Iniciar travessia real")&&!adventure().includes("VITÓRIA · OPORTUNIDADE ÚNICA")'));
assert(run('questChance85(EVENT_QUEST_MAP85.get(146),state.journey.nodes[3])===0'));
start();
assert(run('adventure().includes("SEGREDOS DO VALE · RAID REAL")&&!adventure().includes("Simular percurso e raid")'));
assert(run('state.journey.progress===3&&state.battle.raid124Token==="legendtest"&&raidCurrent124().run.party.length===6'));
assert(!run('capture("master")'));assert(!run('attack()'));assert(run('state.items.master===1'));
assert(run('raidTickReal124()'));
const ck=run('JSON.stringify(raidCurrent124().run)');const cold=coldBoot124(run('localStorage.getItem(KEY)'));assert(cold('raidInCombat124()&&raidCurrent124().phase==="active"'));assert.equal(cold('JSON.stringify(raidCurrent124().run)'),ck);
run('state=normalize(JSON.parse(localStorage.getItem(KEY)));render();schedule()');
assert(run('raidInCombat124()&&raidCurrent124().phase==="active"'));assert.equal(run('JSON.stringify(raidCurrent124().run)'),ck);
assert.equal(tickUntilDone(),'capture');
assert(run('state.battle.enemy.hp===1&&raidCurrent124().run.result==="Vitória"&&state.journey.progress===3'));
assert(run('adventure().includes("VITÓRIA · OPORTUNIDADE ÚNICA")'));
const before=run('JSON.stringify(state)');const box0=run('state.box.length');
const cp=run('JSON.stringify(raidCurrent124())');const coldCap=coldBoot124(run('localStorage.getItem(KEY)'));assert(coldCap('raidInCombat124()&&raidCurrent124().phase==="capture"'));assert.equal(coldCap('JSON.stringify(raidCurrent124())'),cp);run('state=normalize(JSON.parse(localStorage.getItem(KEY)));render();schedule()');assert.equal(run('JSON.stringify(raidCurrent124())'),cp);
assert(run('raidBall124("master")'));assert(!run('raidBall124("master")'));
assert(run('!raidCurrent124()&&!state.battle&&state.items.master===0&&raidState124().last.outcome==="captured"&&raidState124().captures===1&&raidState124().wins===1'));
assert.equal(run('state.box.length'),box0+1);const coldCaught=coldBoot124(run('localStorage.getItem(KEY)'));assert(coldCaught('!raidCurrent124()&&raidState124().last.outcome==="captured"&&state.items.master===0'));assert(!coldCaught('raidBall124("master")'));assert.equal(run('state.journey.progress'),3);assert.equal(run('state.team.map(p=>p.uid).join(",")'),oldUID);
const captured=JSON.parse(run('JSON.stringify(state.box.at(-1))'));assert.deepStrictEqual(captured.ivs,oldEnemy.ivs);assert.equal(captured.n,oldEnemy.n);assert.equal(captured.shiny,true);assert.equal(captured.origin108.method,"capture");
assert(run('state.captureHistory24.at(-1).uid===state.box.at(-1).uid&&valid(state)'));
// Capture failure consumes exactly one ball, finishes the opportunity, and cannot be rerolled after load.
init(1234);start();assert.equal(tickUntilDone(),'capture');run('raidCurrent124().seed=0xffffffff;save()');const seed=run('raidCurrent124().seed');const prior=run('state.items.ultra');
run('raidCurrent124().seed=100000;save()'); // LCG first draw for seed below is >= legendary Ultra chance
assert(run('((Math.imul(100000,1664525)+1013904223)>>>0)/4294967296>=captureChance24(state.battle.enemy,"ultra")'));
assert(run('raidBall124("ultra")'));assert(run('state.raid124.last.outcome==="escaped"&&!state.battle&&state.box.length===0'));
assert.equal(run('state.items.ultra'),prior-1);assert(!run('raidBall124("ultra")'));
run('state=normalize(JSON.parse(localStorage.getItem(KEY)))');assert(run('!raidCurrent124()&&state.raid124.last.outcome==="escaped"'));
// Automatic mode follows the existing Master Ball reservation rule, only after victory.
init(1234);run('raidState124().manual=false;save()');start();assert(run('raidCaptureAuto124()===null&&state.items.master===1'));
assert.equal(tickUntilDone(),'capture');assert(run('raidCaptureAuto124()==="master"'));
const autoTimer=run('timer'),autoJob=timers.get(autoTimer);assert(autoJob);timers.delete(autoTimer);autoJob.fn();
assert(run('!raidCurrent124()&&raidState124().last.outcome==="captured"&&state.items.master===0&&state.box.length===1'));
// Two companions can find a trace without forfeiting; cannot start before six are registered.
init(42,[6,9]);assert(!run('raidQueue124()'));assert.equal(run('raidCurrent124().phase'),'ready');
// Queued raid never overrides an existing regular encounter. Cancel preserves the trace.
init(42);run('state.battle={kind:"wild",enemy:make(19,12),turn:2,paused:false};save()');assert(run('raidQueue124()'));assert(run('raidCurrent124().phase==="queued"&&state.battle.enemy.n===19'));
assert(!run('raidStartReal124()'));assert(run('raidAbandon124()'));assert(run('raidCurrent124().phase==="ready"&&state.battle.enemy.n===19'));
// Discard a ready trace while an ordinary battle exists: retain its exact reference and progress.
const existing=run('state.battle.enemy.uid');assert(run('raidAbandon124()'));assert(run('!raidCurrent124()&&state.battle.enemy.n===19'));assert.equal(run('state.battle.enemy.uid'),existing);
run('busy=true');assert(!run('raidTx124(()=>{throw Error("must not execute")},()=>true)'));assert(!run('raidFailure124'));run('busy=false');
// Storage failure cannot consume a discovery, round, or ball; retry with identical seed.
init(1234);start();const snapshot=run('JSON.stringify(state)'),set=ctx.localStorage.setItem;
ctx.localStorage.setItem=()=>{throw Error("quota");};
assert(!run('raidTickReal124()'));assert.equal(run('JSON.stringify(state)'),snapshot);assert(run('raidFailure124'));
ctx.localStorage.setItem=set;run('raidFailure124=false');assert(run('raidTickReal124()'));
// An all-fainted terminal run must clear the battle before saving, allowing normal recovery.
run('raidCurrent124().run.party.forEach(p=>p.hp=0)');assert(run('raidTickReal124()'));assert(run('!raidCurrent124()&&!state.battle&&raidState124().last.outcome==="defeat"&&valid(state)'));
console.log('PASS 124: rare trace, finite real run, source IV/shiny/UID preservation, saved round and capture checkpoint, single charged attempt, defeat and retreat, edit lock, queue, failed storage rollback, normal recovery.');
