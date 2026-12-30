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
run('state=blank();state.campaign={badges:6,league:0};state.route="volcano";state.team=[make(6,65),make(55,65),make(18,65),make(76,65),make(132,65),make(94,65)];state.active=state.team[0].uid;state.caught=Array.from({length:70},(_,i)=>i+1);state.money=5000;state.aiItems95.autoRestock=false;state.settings.autoCapture=false;state.settings.chain=true;state.journey=freshJourney13(state);state.journey.progress=5;state.journey.nodes.forEach((n,i)=>n.done=i<5);state.routeWins.volcano=3;tab="adventure";busy=false;centerVisit=null;bootComplete77=true;');
const tick=()=>{const id=run('timer');const task=timers.get(id);assert(task,'missing actual scheduler timer '+id);timers.delete(id);task.fn();};
assert(run('EXPEDITIONS106.every(a=>expUnlocked106(a))'));
assert(run('navigate77("expeditions")&&renderPage77("expeditions").includes("Safari da Aurora")&&!renderPage77("expeditions").includes("PROTEÇÃO DA JORNADA")'));
run('const savedNodes106=JSON.stringify(state.journey.nodes);const savedRouteWins106=JSON.stringify(state.routeWins);const cash106=state.money;action({dataset:{act:"exp106Queue",id:"safari"}});');
assert(run('expState106().queued==="safari"&&!expeditionActive106()'));
tick();
assert(run('state.battle.expedition106.id==="safari"&&expeditionActive106().resolved===0&&expeditionActive106().encounters===1&&state.journey.progress===5&&arenaScene20().path.includes("ecos106_safari.webp")'));
assert(run('!canQueueTower100(TOWER100[0])&&!canRematch103(0)&&!finalReady97()&&!requestInvestigation91(0)&&!requestExp106("usina")'));
run('save()');
let saveData=JSON.parse(local.get('pokemon-lacos-hibrido-01-v1'));assert.equal(saveData.expedition106.active.encounters,1);
run('state=normalize(JSON.parse(localStorage.getItem(KEY)));busy=false;');
assert(run('state.battle.expedition106.id==="safari"&&expeditionActive106().resolved===0&&expeditionActive106().encounters===1'));
run('state.battle.enemy.hp=0;endBattle(true)');
assert(run('!state.battle&&expeditionActive106().resolved===1&&state.journey.progress===5&&JSON.stringify(state.journey.nodes)===savedNodes106&&JSON.stringify(state.routeWins)===savedRouteWins106&&state.money>cash106'));
tick();assert(run('state.battle.expedition106.slot===2'));
run('action({dataset:{act:"exp106Return"}});');
assert(run('state.battle&&expeditionActive106().returnRequested'));
run('state.battle.enemy.hp=0;endBattle(true)');tick();
assert(run('!expSelected106()&&state.route==="volcano"&&state.journey.progress===5&&expState106().last.resolved===2&&expRecord106(EXPEDITIONS106[0]).completions===0'));
console.log('PASS: user navigation, real scheduler, mutual exclusions, save/load, safe return, original campaign/route wins and regular battle rewards.');
// Full finite visit using the real battle resolution and actual capture engine.
run('state.team.forEach(p=>p.hp=maxhp(p));action({dataset:{act:"exp106Queue",id:"caverna"}});');
tick();
assert(run('state.battle.expedition106.id==="caverna"'));
run('const oldCaptureCount106=state.stats.captures;const oldBallCount106=state.items.ball;state.battle.enemy.hp=1;state.captureRules16.captureShiny=true;state.battle.enemy.shiny=false;Math.random=()=>0;resolveCaptureWithBall15("ball");');
assert(run('!state.battle&&state.stats.captures===oldCaptureCount106+1&&state.items.ball===oldBallCount106-1&&expeditionActive106().resolved===1&&expeditionActive106().captures===1&&expRecord106(EXPEDITIONS106[1]).captured.length===1'));
run('Math.random=()=>0.6;schedule()');
for(let i=1;i<12;i++){
 tick();assert(run('state.battle?.expedition106?.id==="caverna"'));
 run('state.battle.enemy.hp=0;endBattle(true)');
}
tick();
assert(run('!expSelected106()&&expRecord106(EXPEDITIONS106[1]).completions===1&&expRecord106(EXPEDITIONS106[1]).best===12&&expState106().last.complete&&state.journey.progress===5'));
assert(run('expState106().queued===null&&expState106().active===null'));
console.log('PASS: actual capture charges stock, adds collection and habitat registration; finite 12 encounters auto-return, no repeat.');
// Rewards use discovered/captured species and persisted claimed flags.
run('const a106=EXPEDITIONS106[1],r106=expRecord106(a106);r106.observed=expSpecies106(a106).slice(0,4);r106.captured=expSpecies106(a106).slice(0,3);const rewardMoney106=state.money,rewardBall106=state.items.great;');
assert(run('claimExp106("caverna","survey")&&claimExp106("caverna","capture")&&state.money===rewardMoney106+650&&state.items.great===rewardBall106+2'));
assert(run('!claimExp106("caverna","survey")&&!claimExp106("caverna","capture")'));
run('save();state=normalize(JSON.parse(localStorage.getItem(KEY)))');
assert(run('!claimExp106("caverna","survey")&&!claimExp106("caverna","capture")&&state.money===rewardMoney106+650&&state.items.great===rewardBall106+2'));
console.log('PASS: bounded one-time objective rewards, no duplicate after reload.');
// Entry and cancellation are deferred when busy.
run('state.journey.nodes[5]={index:5,type:"battle",event:"wild",routeId:"volcano",done:false};addBattleNode13(state.journey.nodes[5]);const normalBattle106=state.battle;action({dataset:{act:"exp106Queue",id:"usina"}});');
assert(run('state.battle===normalBattle106&&expState106().queued==="usina"&&!expeditionActive106()'));
run('action({dataset:{act:"exp106Return"}})');
assert(run('!expSelected106()&&state.battle===normalBattle106'));
console.log('PASS: queue during campaign battle, cancel leaves current battle intact.');
// Finish current main encounter then enter the requested habitat; defeat invokes central recovery.
run('action({dataset:{act:"exp106Queue",id:"usina"}});state.battle.enemy.hp=0;endBattle(true);');
assert(run('state.journey.progress===6&&expState106().queued==="usina"'));
tick();assert(run('expeditionActive106().snapshot.progress===6&&state.battle.expedition106.id==="usina"'));
run('state.team.forEach(p=>p.hp=0);endBattle(false);');
assert(run('state.journey.progress===6&&expeditionActive106().lost'));
if(run('!recoveryActive90()'))tick();
assert(run('recoveryActive90()'));
run('const recovery106=centerVisit;completeRecovery90(recovery106);finishRecovery90(recovery106);');
if(run('expSelected106()'))tick();
assert(run('!expSelected106()&&state.journey.progress===6&&state.team.every(p=>p.hp===maxhp(p))'));
console.log('PASS: queued entry preserves campaign step just completed; loss leaves expedition and uses actual center, no campaign rollback.');
// New save: no premature unlock, no direct claims or travel.
run('state=blank();state.team=[make(1,5)];state.active=state.team[0].uid;state.journey=freshJourney13(state);tab="adventure";busy=false;centerVisit=null;');
assert(run('EXPEDITIONS106.every(a=>!expUnlocked106(a))&&!requestExp106("safari")&&!claimExp106("safari","survey")&&renderPage77("expeditions").includes("BLOQUEADA")'));
console.log('PASS: real badge/species prerequisites guard UI and action handlers.');
// Expedition return to completed campaign resumes ordinary exploration.
run('state=blank();state.team=[make(6,100)];state.active=state.team[0].uid;state.campaign={badges:8,league:5};state.route="hidden";state.caught=Array.from({length:151},(_,i)=>i+1);state.journey=freshJourney13(state);state.journey.paused=true;state.settings.chain=false;tab="adventure";busy=false;centerVisit=null;');
assert(run('!postgameStop66()'));
run('action({dataset:{act:"exp106Queue",id:"arquipelago"}});');
tick();
assert(run('!!expeditionActive106()&&!postgameStop66()'));
run('state.battle.captureAttempts24=2;finishFlee84(state.battle,"ball",.2,1);schedule();');
assert(run('!state.battle&&expeditionActive106().resolved===1&&expeditionActive106().captures===0'));
run('action({dataset:{act:"exp106Return"}});');tick();
assert(run('!expSelected106()&&state.route==="hidden"&&!postgameStop66()&&state.settings.chain&&!state.journey.paused'));
console.log('PASS: real fleeing resolution; explicit expedition from postgame resumes continuous exploration.');
