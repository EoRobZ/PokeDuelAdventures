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
assert(run('!queueTower100("bronze")&&towerPanel100().includes("Conclua a Liga")'));
run('state.team=[make(150,100),make(143,100),make(149,100),make(6,100),make(9,100),make(94,100)];state.active=state.team[0].uid;state.campaign.badges=8;state.campaign.league=5;state.journey=freshJourney13(state);state.journey.paused=true;state.settings.chain=false;state.route="hidden";state.battle=null;busy=false;centerVisit=null;tab="progression";');
assert(run('unlockedTower100(tier100("bronze"))&&!unlockedTower100(tier100("silver"))&&queueTower100("bronze")'));
assert(run('towerRun100().phase===0&&state.battle.enemy.n===68&&state.battle.journeyTrainer&&arena().includes("ecos100_torre.webp")&&journeyTrack13().includes("Fase 1/5")'));
const origMoney=run('state.money'),origUltra=run('state.items.ultra'),origWins=run('state.stats.wins'),origXP=run('JSON.stringify(state.team.map(p=>[p.uid,p.lv,p.xp]))'),origProgress=run('state.journey.progress');
run('const ballTower=state.items.ball;capture("ball");');
assert(run('state.items.ball===ballTower&&towerRun100().phase===0'));
run('state.team[0].hp-=12;state.battle.turn=4;state.battle.aiItemLedger95={allyUsed:1,enemyUsed:1,enemyLeft:{potion:0},lastAllyTurn:2,lastEnemyTurn:3};state.battle.enemy.hp=0;endBattle(true);');
assert(run('towerRun100().phase===1&&state.battle.enemy.n===121&&state.team[0].hp===maxhp(state.team[0])-12&&state.battle.aiItemLedger95.allyUsed===1&&state.money==='+origMoney));
const liveHp=run('state.battle.enemy.hp');
run('save();state=normalize(JSON.parse(localStorage.getItem(KEY)));');
assert(run('towerRun100().phase===1&&state.battle.enemy.hp==='+liveHp));
const rctx={...ctx,window:{addEventListener(){}}};rctx.global=rctx;rctx.globalThis=rctx;vm.createContext(rctx);for(const f of scripts)vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),rctx,{filename:f});
const r=s=>vm.runInContext(s,rctx);
assert(r('towerRun100().phase===1&&state.battle.enemy.hp==='+liveHp));
for(let i=1;i<5;i++){assert(r('towerRun100().phase==='+i));r('state.battle.enemy.hp=0;endBattle(true)');}
assert(r('!state.battle&&state.tower100.stats.bronze.clears===1&&state.tower100.stats.bronze.best===5&&state.tower100.stats.bronze.prize&&unlockedTower100(tier100("silver"))&&state.money==='+String(origMoney+1800)+'&&state.items.ultra==='+String(origUltra+2)+'&&state.stats.wins==='+origWins+'&&state.journey.progress==='+origProgress+'&&!state.journey.paused&&state.settings.chain'));
assert.equal(r('JSON.stringify(state.team.map(p=>[p.uid,p.lv,p.xp]))'),origXP);
assert(r('ownsStyle96(style96ById.get("towerView100"))&&!ownsStyle96(style96ById.get("towerGold100"))'));
console.log('PASS 100: locked before League, real entry, phases, persistent HP/items, reload, capture guard and first-only reward without campaign/XP changes.');
// Repeat first tier without second prize.
r('queueTower100("bronze");');for(let i=0;i<5;i++)r('state.battle.enemy.hp=0;endBattle(true)');
assert(r('state.tower100.stats.bronze.clears===2&&state.money==='+String(origMoney+1800)+'&&state.items.ultra==='+String(origUltra+2)));
r('queueTower100("silver");');for(let i=0;i<5;i++)r('state.battle.enemy.hp=0;endBattle(true)');
assert(r('unlockedTower100(tier100("gold"))&&state.tower100.stats.silver.clears===1'));
r('queueTower100("gold");');for(let i=0;i<5;i++)r('state.battle.enemy.hp=0;endBattle(true)');
assert(r('state.tower100.stats.gold.clears===1&&ownsStyle96(style96ById.get("towerGold100"))'));
r('queueTower100("bronze");state.battle.turn=120;schedule();');
assert(r('!state.battle&&state.tower100.last.reason.includes("Limite")&&!state.tower100.last.success'));
console.log('PASS 100: three ranks, unlock order, no duplicate payouts, timeout and cosmetics.');
// Actual scheduler-driven automatic endurance battle (not synthetic).
r('state.team.forEach(p=>p.hp=maxhp(p));state.active=state.team[0].uid;queueTower100("bronze");');
let t=0;
while(r('!!towerRun100()')&&t++<900){
 const ident=r('busy?battleActionTimer12:timer'),cb=timers.get(ident);
 assert(cb,'tower scheduler stopped '+r('JSON.stringify({busy,turn:state.battle?.turn})'));
 timers.delete(ident);cb.fn();
}
assert(r('!towerRun100()&&state.tower100.last.success&&state.tower100.stats.bronze.clears===3'));
console.log('PASS 100: actual automatic gauntlet through '+t+' callbacks.');
// Queue during a normal battle; defer until its complete end stack and preserve the route result.
r('state.settings.autoCapture=false;state.team.forEach(p=>p.hp=maxhp(p));state.battle={enemy:make(19,12),kind:"wild",turn:3,paused:false,weather:"Sol",stages:freshBattleStages12(),journeyNode:false,journeyTrainer:false};state.battle.enemy.hp=1;queueTower100("bronze");');
assert(r('state.battle.enemy.n===19&&state.tower100.queued==="bronze"&&!towerRun100()'));
r('state.battle.enemy.hp=0;endBattle(true);');
assert(r('!state.battle&&state.tower100.queued==="bronze"'));
const queuedTimer=r('timer');assert(timers.has(queuedTimer));const queuedCB=timers.get(queuedTimer);timers.delete(queuedTimer);queuedCB.fn();
assert(r('towerRun100().phase===0&&!state.tower100.queued'));
r('finishTower100(false,"Saída voluntária");');
assert(r('!towerRun100()&&state.tower100.last.reason==="Saída voluntária"'));
console.log('PASS 100: queued entry after normal encounter stack, manual cancel and no campaign overwrite.');
// Defeat does not mutate the old campaign checkpoint and starts background healing.
r('state.team.forEach(p=>p.hp=maxhp(p));queueTower100("bronze");state.team.forEach(p=>p.hp=0);endBattle(false);');
assert(r('!towerRun100()&&state.tower100.last.reason==="Equipe derrotada"&&state.journey.progress==='+origProgress+'&&state.campaign.league===5&&recoveryActive90()'));
console.log('PASS 100: defeat preserves campaign and starts real Pokémon Center recovery.');
