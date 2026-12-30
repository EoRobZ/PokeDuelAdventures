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

let clock=Date.now();Date.now=()=>clock;
const act=(a,id)=>run('action('+JSON.stringify({dataset:{act:a,id}})+')');
run('state=blank();state.team=[make(25,20)];state.active=state.team[0].uid;state.settings.autoCapture=false;state.aiItems95.autoRestock=false;state.money=100000;state.journey=freshJourney13(state);busy=false;save();navigate77("minigames");');
assert(run('tab==="minigames"&&$("main").innerHTML.includes("Central de Minigames")&&$("main").innerHTML.includes("IA · MESTRE")&&$("main").innerHTML.includes("Memória da Clefairy")'));assert(act('arcadeSection130','slots'));assert(run('$("main").innerHTML.includes("primeira insígnia")'));
assert(!run('arcadeSpin130(()=>.99)'));assert.equal(run('state.money'),100000);
for(const v of ['berry','ball','moon','storm','shiny','trophy']){
 assert(run('arcadePay130(["'+v+'","'+v+'","'+v+'"])===arcadeSymbol130("'+v+'").triple'));
}
assert.equal(run('arcadePay130(["ball","berry","ball"])'),2);
assert.equal(run('arcadePay130(["ball","berry","moon"])'),1);
assert.equal(run('arcadePay130(["invalid","berry","berry"])'),0);
assert.equal(run('arcadeDraw130(()=>.99).pay'),100);
assert.equal(run('arcadeDraw130(()=>0).pay'),3);
run('state.campaign.badges=1;state.daycare93.reserve=1000;state.captureRules16.restockReserve=1000;state.money=2499;save()');
assert(!run('arcadeSpin130(()=>.99)'));assert.equal(run('state.money'),2499);
run('state.money=100000;save()');
const team=run('JSON.stringify(state.team)'),quest=run('JSON.stringify(state.journey)'),settings=run('JSON.stringify(state.settings)');
assert(run('arcadeSpin130(()=>.99)'));assert.equal(run('state.money'),97500);assert.equal(run('state.arcade130.tokens'),100);assert.equal(run('state.arcade130.spins'),1);
assert(!run('arcadeSpin130(()=>.99)'),'no repeated spin during presentation');
assert.equal(run('JSON.stringify(state.team)'),team);assert.equal(run('JSON.stringify(state.journey)'),quest);assert.equal(run('JSON.stringify(state.settings)'),settings);
assert(run('state.ledger103.rows.some(r=>r.delta===-2500&&r.category==="Minigames")'));
assert(run('JSON.parse(localStorage.getItem(KEY)).arcade130.last.pay===100'));
const timer=run('arcadeAnimationTimer130');assert(timers.has(timer));timers.get(timer).fn();
run('state=normalize(JSON.parse(localStorage.getItem(KEY)));');
assert.equal(run('state.arcade130.tokens'),100);assert.equal(run('state.arcade130.spins'),1);assert(run('state.arcade130.last.row.every(x=>x==="trophy")'));
act('arcadeSection130','prizes');
assert(run('$("main").innerHTML.includes("Constelação Dourada")&&$("main").innerHTML.includes("Salão dos Astros")'));
assert(act('arcadeRedeem130','frame'));assert.equal(run('state.arcade130.tokens'),65);assert(!act('arcadeRedeem130','frame'));
assert(run('ownsStyle96(style96ById.get("arcadeFrame130"))'));assert(act('arcadeRedeem130','scene'));assert.equal(run('state.arcade130.tokens'),45);assert(!act('arcadeRedeem130','scene'));
const ultra=run('state.items.ultra');assert(act('arcadeRedeem130','ultras'));assert.equal(run('state.items.ultra'),ultra+5);assert.equal(run('state.arcade130.tokens'),35);
run('state=normalize(JSON.parse(localStorage.getItem(KEY)))');
assert(run('ownsStyle96(style96ById.get("arcadeFrame130"))&&ownsStyle96(style96ById.get("arcadeRoom130"))'));
assert(run('chooseCosmetic88("frame","arcadeFrame130")!==false'));
assert(run('state.profile88.frame==="arcadeFrame130"'));
clock+=21000;
const before=run('JSON.stringify({money:state.money,arcade:state.arcade130,items:state.items,style:state.style96})');
const oldSet=ctx.localStorage.setItem;ctx.localStorage.setItem=(k,v)=>{if(k===run('KEY'))throw Error('simulated failure');oldSet(k,v)};
assert(!run('arcadeSpin130(()=>.99)'));
assert(!run('arcadeRedeem130("healing")'));
assert.equal(run('JSON.stringify({money:state.money,arcade:state.arcade130,items:state.items,style:state.style96})'),before);
ctx.localStorage.setItem=oldSet;
act('arcadeSection130','slots');
run('busy=true;battleActionTimer12=987654;');assert(act('arcadeSpin130'));assert(run('arcadePending130!==null'));assert(!act('arcadeSpin130'));assert.equal(run('state.money'),97500);
run('busy=false;battleActionTimer12=null;');const q=run('arcadeQueue130');assert(timers.has(q));timers.get(q).fn();assert.equal(run('state.money'),95000);assert.equal(run('state.arcade130.spins'),2);
timers.get(run('arcadeAnimationTimer130')).fn();clock+=21000;
run('busy=true;battleActionTimer12=987654;');assert(act('arcadeSpin130'));run('navigate77("adventure");busy=false;battleActionTimer12=null;');assert(run('arcadePending130===null'));assert.equal(run('state.money'),95000);
console.log('PASS 130: fixed odds, single paid roll, badge/reserve guards, ledger, exact persisted result, one-time cosmetic grants, repeatable supplies, atomic storage rollback, safe battle checkpoint queue and cancellation, nav integration.');

// Paid minigame receipt belongs to exactly one completed session, including score zero.
run('navigate77("minigames");state.money=100000;state.arcade130.tokens=0;save()');
let launched=run('(()=>{let n=0;arcadeBuyTicket132("memory","memorytest132",()=>true,()=>n++);return n})()');assert.equal(launched,1);assert.equal(run('state.money'),99000);
assert.equal(run('arcadeComplete132("memory","memorytest132")'),'credited');assert.equal(run('state.arcade130.tokens'),1);
assert.equal(run('arcadeComplete132("memory","memorytest132")'),'duplicate');assert.equal(run('state.arcade130.tokens'),1);
assert.equal(run('arcadeComplete132("memory","no_ticket")'),'failed');assert.equal(run('state.money'),99000);
clock+=13000;run('busy=true;battleActionTimer12=987654;');assert(run('arcadeBuyTicket132("memory","queuedtest132",()=>true,()=>{throw Error("should not launch after cancellation")})'));
assert.equal(run('state.money'),99000);run('navigate77("adventure");busy=false;battleActionTimer12=null;');assert(run('arcadeEntry132===null'));assert.equal(run('state.money'),99000);
console.log('132 PASS: single paid ticket, completion participation, duplicate rejection, cancellation before debit.');
run('navigate77("minigames");state.money=100000;save()');assert(run('minigamesPage130().includes("Lanche do Snorlax")&&minigamesPage130().includes("Corrida dos Rattata")&&minigamesPage130().includes("Memória da Clefairy")'));
assert(run('window.arcadeMiniGames132.length===5&&["memory","snack","runner","flight","defense"].every(k=>window.arcadeMiniGames132.includes(k))'));
for(const kind of ['snack','runner']){clock+=13000;const b=run('state.money'),t=run('state.arcade130.tokens');assert(run('arcadeBuyTicket132("'+kind+'","ticket'+kind+'",()=>true,()=>{})'));assert.equal(run('state.money'),b-1000);assert.equal(run('arcadeComplete132("'+kind+'","ticket'+kind+'")'),'credited');assert.equal(run('state.arcade130.tokens'),t+1);assert.equal(run('arcadeComplete132("'+kind+'","ticket'+kind+'")'),'duplicate');}
assert(run('arcadeTip132("Teste").includes("arcade-speech132")'));
console.log('132 PASS: three integrated minigame cards, speech bubble and common ticket/reward for all approved games.')
run('navigate77("minigames");state.money=100000;state.campaign.badges=1;state.profile.name="Teste IA";save();');act('arcadeSection130','slots');
let html133=run('arcadeSlots130()');
assert(html133.includes('arcade-lever134')&&html133.includes('aria-label="Puxar alavanca'));
assert.equal((html133.match(/data-act="arcadeSpin130"/g)||[]).length,1);
assert(html133.includes('arcade-lever-price134')&&html133.includes('Teste IA')&&html133.includes('arcade-machine-guide133'));
assert(act('arcadeSpin130'));assert(!act('arcadeSpin130'));assert.equal(run('state.money'),97500);assert(run('arcadeSlots130().includes("is-anim134")'));
timers.get(run('arcadeAnimationTimer130')).fn();
assert(!run('arcadeSlots130().includes("is-anim134")'));
console.log('133 PASS: mechanical lever is sole paid action, 2500 once, animation/guard and embedded IA.');
// DOM fixture for the new first-plane intro; real minigame mount gets an inert wrapper
// and only a subsequent gameplay start buys a ticket.
const introOverlays=[]; class IntroEl extends FakeEl{
 constructor(){super();this.nodes=new Map();this.listeners={};this.isConnected=true;this.hidden=false;this.inert=false}
 querySelector(k){if(!this.nodes.has(k))this.nodes.set(k,new IntroEl());return this.nodes.get(k)}
 addEventListener(k,cb){this.listeners[k]=cb}
 remove(){this.isConnected=false;introOverlays.splice(introOverlays.indexOf(this),1)}
}
document.createElement=()=>new IntroEl();document.body.appendChild=o=>introOverlays.push(o);
run('window.prototypeGames132.forEach(g=>g.mount=(root,ctx)=>{root.ctx=ctx;return ()=>{}})');
for(const kind of ['memory','snack','runner']){
 const bal=run('state.money');assert(act('arcadeSection130',kind));assert.equal(introOverlays.length,1);
 const o=introOverlays[0],mount=o.querySelector('[data-mini-mount132]'),intro=o.querySelector('[data-mini-intro133]');
 assert(o.innerHTML.includes('assets/ui/arcade132/ia.webp')&&o.innerHTML.includes('Teste IA')&&o.innerHTML.includes('data-mini-understood133'));
 assert.equal(mount.inert,true);assert.equal(intro.hidden,false);assert.equal(run('state.money'),bal);
 o.querySelector('[data-mini-understood133]').listeners.click();assert.equal(intro.hidden,true);assert.equal(mount.inert,false);assert.equal(run('state.money'),bal);
 o.querySelector('[data-mini-close132]').listeners.click();assert.equal(introOverlays.length,0);assert.equal(run('state.money'),bal);
}
console.log('133 PASS: all three skill games have named IA foreground, inert pre-start, dismiss and closure without debit.');
// 1.0.34: real UI section action reaches new native wrapper; exact bonus from callback.
act('arcadeSection130','defense');assert.equal(introOverlays.length,1);
let o134=introOverlays[0],mount134=o134.querySelector('[data-mini-mount132]');
assert(o134.innerHTML.includes('1–7 fichas')&&o134.innerHTML.includes('Teste IA'));o134.querySelector('[data-mini-understood133]').listeners.click();
const beforeD=run('state.money'),beforeT=run('state.arcade130.tokens');let launchedD=0;
clock+=13000;assert(mount134.ctx.begin(()=>launchedD++));assert.equal(launchedD,1);assert.equal(run('state.money'),beforeD-1000);
assert.equal(mount134.ctx.finish(360,'Vitória',3),'credited');assert.equal(run('state.arcade130.tokens'),beforeT+7);
assert.equal(mount134.ctx.finish(360,'Vitória',3),'failed');assert.equal(run('state.arcade130.tokens'),beforeT+7);
o134.querySelector('[data-mini-close132]').listeners.click();assert.equal(introOverlays.length,0);
act('arcadeSection130','flight');assert.equal(introOverlays.length,1);let newFlight134=introOverlays[0];
assert(newFlight134.innerHTML.includes('Pidgeot')&&!newFlight134.innerHTML.includes('flightSelect130'));
newFlight134.querySelector('[data-mini-close132]').listeners.click();assert.equal(introOverlays.length,0);
console.log('134 PASS: current UX native route, IA foreground, paid defense callback bonus exactly once and fixed Pidgeot selection.');
