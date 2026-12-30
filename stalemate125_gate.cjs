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



function reset(pn=65,en=113,turn=0,playerMoves=['psychic','recover','calm-mind','light-screen'],enemyMoves=['pound','sing','soft-boiled','light-screen']){
 run(`var rand125=(123456+${pn})>>>0;Math.random=()=>{rand125=(Math.imul(rand125,1664525)+1013904223)>>>0;return rand125/4294967296};clearTimeout(timer);clearTimeout(battleActionTimer12);battleActionTimer12=null;state=blank();state.campaign.badges=8;state.campaign.league=3;state.settings.chain=false;state.settings.autoCapture=false;state.aiItems95.enabled=false;state.team=[make(${pn},95)];state.active=current()?.uid||state.team[0].uid;state.team[0].moves79={learned:${JSON.stringify(playerMoves)},equipped:${JSON.stringify(playerMoves)}};state.battle={kind:"trainer",enemy:make(${en},95),turn:${turn},paused:false,weather:"Nublado",stages:freshBattleStages12()};state.battle.enemy.moves79={learned:${JSON.stringify(enemyMoves)},equipped:${JSON.stringify(enemyMoves)}};state.team[0].hp=maxhp(current());state.battle.enemy.hp=maxhp(state.battle.enemy);state.battle.aiItemLedger95={schema105:1,allowance105:{},enemyLeft:{},enemyUsed:1};tab="adventure";centerVisit=null;busy=false;state.tactics39.autoLead=false;save();`);
}
function step(){run('attack()');for(let i=0;i<4&&run('battleActionTimer12!=null');i++){const id=run('battleActionTimer12'),job=timers.get(id);assert(job);timers.delete(id);job.fn()}assert(!run('busy'), 'busy not cleared');}
const isNew=scripts.includes('stalemate125.js');
let stats=[];
for(const pn of [65,97,113,151,76,68,6,9]){
 reset(pn);
 // Equip synthetic equal-level offensive/control/healing profiles; no live user data.
 if([76,68].includes(pn))run('current().moves79={learned:["brick-break","cross-chop"],equipped:["brick-break","cross-chop"]}');
 if(pn===6)run('current().moves79={learned:["fire-blast","flame-wheel"],equipped:["fire-blast","flame-wheel"]}');
 if(pn===9)run('current().moves79={learned:["hydro-pump","aqua-jet"],equipped:["hydro-pump","aqua-jet"]}');
 let rounds=0;while(run('!!state.battle')&&rounds<400){step();rounds++;}
 stats.push({pn,rounds,remaining:run('state.battle?.enemy.hp??null'),wins:run('state.stats.wins'),losses:run('state.stats.defeats')});
 if(isNew){assert(rounds<=81);assert(!run('state.battle'));}
}
console.log(JSON.stringify(stats));
// Native Chansey moves and actual trainer potion allowance, not fixture-crafted move lists.
reset(113,113);run('delete current().moves79;delete state.battle.enemy.moves79;delete state.battle.aiItemLedger95;state.battle.enemy.hp=maxhp(state.battle.enemy);state.items.hyperPotion=9;state.aiItems95.enabled=true;save()');
let nativeTurns=0,npcItems=0,maxHp=run('maxhp(state.battle.enemy)'),nativeMoves=run('getMoves(state.battle.enemy).map(m=>m.id).join(",")');
while(run('!!state.battle')&&nativeTurns<400){step();nativeTurns++;npcItems=Math.max(npcItems,run('state.battle?.aiItemLedger95?.enemyUsed||0'));}
console.log(JSON.stringify({nativeTurns,npcItems,maxHp,nativeMoves,settled:!run('state.battle'),wins:run('state.stats.wins'),losses:run('state.stats.defeats')}));
assert(npcItems<=1);
if(isNew)assert(nativeTurns<=81&&!run('state.battle'));
if(!isNew)process.exit(0);
reset(65);run('state.battle.enemy.hp=Math.floor(maxhp(state.battle.enemy)*.25);var p125=state.battle.enemy;var a125=current();var m125=MOVE_DB_12["soft-boiled"];');
assert(run('canUseMove11(p125,a125,m125)'));
run('hit(p125,a125,m125.t,m125.power,m125.name,m125);p125.hp=Math.floor(maxhp(p125)*.25);hit(p125,a125,m125.t,m125.power,m125.name,m125);p125.hp=Math.floor(maxhp(p125)*.25);save();');
assert(run('count125(state.battle,"heals",p125.uid)===2&&!canUseMove11(p125,a125,m125)'));
run('var hp125=p125.hp;hit(p125,a125,m125.t,m125.power,m125.name,m125)');
assert(run('p125.hp===hp125'));
run('state=normalize(JSON.parse(localStorage.getItem(KEY)));p125=state.battle.enemy;a125=current();');
assert(run('count125(state.battle,"heals",p125.uid)===2&&!canUseMove11(p125,a125,m125)'));
reset(65,113,383);
run('state.battle.enemy.hp=538;state.battle.enemy.status={kind:"paralysis",turns:null};state.battle.enemy.hp=Math.min(maxhp(state.battle.enemy),538);state.battle.guard125=undefined;state=normalize(copy(state));');
assert(run('count125(state.battle,"rounds",state.battle.enemy.uid)===50'));
const money=run('state.money');let n=0;while(run('!!state.battle')&&n++<31)step();
assert(!run('state.battle')&&n<=31);assert(run('state.stats.wins+state.stats.defeats===1'));
reset(65);run('ledger125(state.battle);state.battle.guard125.rounds.push([state.battle.enemy.uid,80]);');const gold=run('state.money');step();assert(!run('state.battle')&&run('state.stats.wins===0&&state.stats.defeats===1')&&run('state.money')===gold);
reset(65);run('state.journey=freshJourney13(state);state.journey.progress=3;state.journey.nodes.forEach((n,i)=>n.done=i<3);state.battle.journeyNode=true;state.battle.journeyTrainer=true;state.battle.journeyIndex=3;ledger125(state.battle);state.battle.guard125.rounds.push([state.battle.enemy.uid,80]);');const checkpoint=run('state.journey.progress');const teamIds=run('state.team.map(p=>p.uid).join(",")');step();assert(run('state.journey.progress')===checkpoint&&run('state.team.map(p=>p.uid).join(",")')===teamIds&&run('state.settings.chain')&&run('state.stats.defeats===1'));
reset(65);run('var uid125=state.battle.enemy.uid;var other125=make(96,95);ledger125(state.battle);state.battle.guard125.rounds.push([uid125,79]);state.battle.enemy=other125;');
assert(run('count125(state.battle,"rounds",other125.uid)===0&&count125(state.battle,"rounds",uid125)===79'));
reset(68);run('state.battle.kind="wild";state.battle.enemy.shiny=true;state.settings.autoCapture=true;ledger125(state.battle);state.battle.guard125.rounds.push([state.battle.enemy.uid,80]);');
step();assert(run('state.stats.defeats===0'),'priority wild not forfeited by watchdog');
// Exercise the entry point's actual scheduler, including split-turn timers.
reset(113,113,383);run('delete current().moves79;delete state.battle.enemy.moves79;delete state.battle.guard125;delete state.battle.aiItemLedger95;state.settings.chain=true;state.journey.paused=false;state=normalize(copy(state));var original125=state.battle;schedule()');
let callbacks125=0;while(run('state.battle===original125')&&callbacks125++<130){const id=run('busy?battleActionTimer12:timer');const job=timers.get(id);assert(job,'scheduled callback '+id);timers.delete(id);job.fn();}
assert(run('state.battle!==original125')&&callbacks125<130);
console.log('PASS 125: finite tactical heals and save reload, legacy turn 383, per-opponent independent counters, no reward on timeout, shiny capture priority.');
