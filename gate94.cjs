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

run('state=blank();state.team=[make(4,10)];state.active=state.team[0].uid;state.money=10000;state.settings.chain=true;state.battle=null;busy=false;tab="quests";save();render();');
assert(run('QUEST94.length>=35&&ACH.length===QUEST80.length+9&&new Set(ACH.map(a=>a.id)).size===ACH.length'));
assert(run('new Set(ACH.map(a=>emblem94(a.id,true))).size===ACH.length'));
const prior=run('displayed94.length+queue94.length');
run('state.stats.wins=25;save();');
assert(run('state.profile.unlocked.includes("ach80-win25")'));
assert(run('displayed94.length+queue94.length')>prior);
const prior2=run('displayed94.length+queue94.length');
run('save();render();syncAchievements();');
assert.equal(run('displayed94.length+queue94.length'),prior2);
// old save backfill silent, no repeated achievement log/history loss.
run('const oldSave94=JSON.parse(JSON.stringify(state));delete oldSave94.quests94;oldSave94.stats.wins=2500;oldSave94.caught=Array.from({length:151},(_,i)=>i+1);const oldHist94=JSON.stringify(oldSave94.history);state=normalize(oldSave94);log=state.history.slice();syncAchievements();');
assert.equal(run('displayed94.length+queue94.length'),prior2);
assert(run('state.profile.unlocked.includes("ach80-dex151")&&state.profile.unlocked.includes("ach80-road2500")&&JSON.stringify(state.history)===oldHist94'));
// records genuine master and investigation capture.
run('state.battle={kind:"wild",enemy:make(144,10,true),events85:{kind:"legend",id:144}};let rare94=make(144,10,true);state.team.push(rare94);caught(144);recordCapture24(rare94,state.battle.enemy,"master",1);save();');
assert(run('state.quests94.master===1&&state.quests94.questSpecies.includes(144)&&state.profile.unlocked.includes("ach80-masterfirst")&&state.profile.unlocked.includes("ach80-rareComplete")'));
assert(run('state.profile.unlocked.includes("ach80-legendShiny")'));
run('state.battle={kind:"wild",enemy:make(16,8,true),investigation91:{period:7,target:16}};let report94=make(16,8,true);recordCapture24(report94,state.battle.enemy,"ultra",.5);save();recordCapture24(report94,state.battle.enemy,"ultra",.5);save();');
assert(run('state.quests94.newsPeriods.length===1&&state.profile.unlocked.includes("ach80-reportFirst")'));
// Single batch reward grant, with current battle object, timer/schedule unchanged.
run('state.battle=null;state.settings.chain=true;state.campaign.badges=8;state.campaign.league=5;state.stats.captures=20;state.progress37.trainingCount=3;state.depth27.bossWins=12;syncAchievements();let ready94=tally94(claimable94());let cash94=state.money;let master94=state.items.master;let timer94=timer;let sched94=scheduleToken14;let journey94=JSON.stringify(state.journey);let batch94=claimAll94();');
assert(run('batch94.count>=ready94&&state.money===cash94+batch94.money&&state.items.master===master94+2&&timer===timer94&&scheduleToken14===sched94&&JSON.stringify(state.journey)===journey94'));
assert(run('tally94(claimable94())===0&&claimAll94()===null'));
assert(run('quests().includes("Último resgate")'));assert(run("quests()").includes('data-act="claimAll94" disabled'));
const money=run('state.money'),master=run('state.items.master');
run('save();state=normalize(JSON.parse(localStorage.getItem(KEY)));syncAchievements();');
assert(run('state.quests94.master===1&&state.quests94.questSpecies.includes(144)&&claimAll94()===null'));
assert.equal(run('state.money'),money);assert.equal(run('state.items.master'),master);
console.log('PASS 94 achievements distinct, new/multi unlock, no repeat, migration silent and history preserved, capture ledger, batch count/no duplicate, no schedule or route mutation, reload');
