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

run('action({dataset:{act:"storyMode97",id:"journal"}});action({dataset:{act:"starter",n:"4"}});');
assert(run('!queueRematch103(0)&&!rematchUnlocked103(0)'));
run('state.team=[make(150,100),make(9,100),make(149,100),make(94,100),make(6,100),make(143,100)];state.active=state.team[0].uid;state.campaign.badges=8;state.campaign.league=1;state.journey=freshJourney13(state);state.journey.progress=6;state.journey.paused=false;state.route="victory";state.settings.chain=true;state.battle=null;busy=false;tab="progression";');
const checkpoint=run('JSON.stringify({campaign:state.campaign,routeWins:state.routeWins,progress:state.journey.progress,route:state.route,money:state.money,stats:state.stats})');
assert(run('rematchUnlocked103(7)&&rematchPlan103(0).lv===99&&queueRematch103(0)&&rematchRun103().phase===0&&state.battle.enemy.n===75'));
assert(run('arenaScene20().path.includes("brock")&&journeyTrack13().includes("Fase 1/3")&&state.battle.journeyTrainer'));
run('const ball103=state.items.ball;capture("ball");');
assert(run('state.items.ball===ball103&&rematchRun103().phase===0'));
run('state.team[0].hp-=9;state.battle.turn=5;state.battle.aiItemLedger95={allyUsed:1,enemyUsed:1,enemyLeft:{potion:0},lastAllyTurn:2,lastEnemyTurn:3};state.battle.enemy.hp=0;endBattle(true);');
assert(run('rematchRun103().phase===1&&state.team[0].hp===maxhp(state.team[0])-9&&state.battle.aiItemLedger95.allyUsed===1'));
run('save();state=normalize(JSON.parse(localStorage.getItem(KEY)));');
assert(run('rematchRun103().phase===1&&state.battle.rematch103.snapshot.route==="victory"'));
run('state.battle.enemy.hp=0;endBattle(true);state.battle.enemy.hp=0;endBattle(true);');
assert(run('!state.battle&&state.rematch103.records[0].wins===1&&state.rematch103.records[0].bestLevel===99'));
assert.equal(run('JSON.stringify({campaign:state.campaign,routeWins:state.routeWins,progress:state.journey.progress,route:state.route,money:state.money,stats:state.stats})'),checkpoint);
console.log('PASS 103: actual rematch start, adaptive roster, phase continuity, capture guard, reload, no campaign or economic mutation.');
// Real scheduler callbacks through 3-opponent match.
run('state.team.forEach(p=>p.hp=maxhp(p));queueRematch103(0);');
let callbacks=0;
while(run('!!rematchRun103()')&&callbacks++<1000){const id=run('busy?battleActionTimer12:timer'),cb=timers.get(id);assert(cb,'rematch timer missing');timers.delete(id);cb.fn();}
assert(run('!rematchRun103()&&state.rematch103.records[0].wins===2&&state.rematch103.last.success'));
console.log('PASS 103: real automatic rematch '+callbacks+' callbacks, repeat does not grant another seal.');
// Pending behavior while a normal encounter is running, defer transition and preserve campaign result.
run('state.battle={enemy:make(19,10),kind:"wild",turn:3,paused:false,weather:"Sol",stages:freshBattleStages12(),journeyNode:false,journeyTrainer:false};queueRematch103(1);');
assert(run('state.rematch103.queued===1&&!rematchRun103()'));
run('state.battle.enemy.hp=0;endBattle(true);');assert(run('!state.battle&&state.rematch103.queued===1'));
const pending=timers.get(run('timer'));assert(pending);timers.delete(run('timer'));pending.fn();
assert(run('rematchRun103().index===1&&!canQueueTower100(tier100("bronze"))&&!finalReady97()&&!requestInvestigation91(0)'));
run('finishRematch103(false,"Saída voluntária")');assert(run('!rematchRun103()&&state.rematch103.last.reason==="Saída voluntária"'));
run('queueRematch103(0);state.battle.turn=120;schedule();');assert(run('!rematchRun103()&&state.rematch103.last.reason.includes("Limite")'));
console.log('PASS 103: queued encounter, conflict guards, manual return and timeout.');
run('for(let i=0;i<8;i++){state.team.forEach(p=>p.hp=maxhp(p));queueRematch103(i);while(rematchRun103()){state.battle.enemy.hp=0;endBattle(true);}}');
assert(run('state.rematch103.records.every(r=>r.wins>0)&&ownsStyle96(style96ById.get("rematchChampion103"))&&styleEquip96("rematchChampion103")&&portrait().includes("frame-rematch103.svg")'));
run('save();state=normalize(JSON.parse(localStorage.getItem(KEY)))');
assert(run('ownsStyle96(style96ById.get("rematchChampion103"))&&state.profile88.frame==="rematchChampion103"'));
console.log('PASS 103: eight unique seals unlock cosmetic, equipped frame preserved after reload.');
