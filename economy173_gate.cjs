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



run('Math.random=()=>.5;state=blank();state.aiItems95.autoRestock=true;state.team=[make(143,100)];state.active=state.team[0].uid;state.campaign.badges=8;state.campaign.league=5;state.journey=freshJourney13(state);state.settings.chain=true;state.journey.paused=false;state.story97.mode="journal";state.story97.finalWon=true;state.money=60000;state.items.ball=3;state.items.great=1;state.items.ultra=0;state.items.potion=0;state.items.superPotion=0;state.items.hyperPotion=0;state.items.fullHeal=0;busy=false;centerVisit=null;tab="adventure";save();');
assert.equal(run('captureBudget105()'),20280);
assert.equal(run('healingBudget173()'),8460);
assert(run('economyPanel103().includes("20.280")&&economyPanel103().includes("8.460")&&economyPanel103().includes("Centro Pokémon é gratuita")'));
assert.equal(run('state.daycare93.autoCare'),false);
assert.equal(run('autoCare93()'),0);
run('state.money+=123;'); // previous unflushed actual change in a test fixture
assert.equal(run('healingRestock105()'),3);
assert.equal(run('state.money'),60000+123-8460);
assert(run('ledgerState103().rows.at(-2).delta===123&&ledgerState103().rows.at(-1).source==="healing"&&ledgerState103().rows.at(-1).delta===-8460&&ledgerState103().rows.at(-1).detail.includes("2 × Hiper Poção")'));
assert.equal(run('restockItems24(["ball","great","ultra"])'),24);
assert.equal(run('state.money'),60000+123-8460-20280);
assert(run('ledgerState103().rows.at(-1).source==="capture"&&ledgerState103().rows.at(-1).delta===-20280&&ledgerState103().rows.at(-1).detail.includes("17 × Poké Bola")'));
assert.deepEqual(JSON.parse(run('JSON.stringify(ledgerSpend173(ledgerState103().rows))')),{capture:20280,healing:8460,care:0,unknown:0});
run('state.box=[make(25,10),make(25,10)];state.nursery.pairs[0].parents=state.box.map(p=>p.uid);state.daycare93.autoCare=true;save();');
const beforeCare=run('state.money');assert.equal(run('autoCare93()'),2);assert.equal(run('state.money'),beforeCare-150);
assert.equal(run('autoCare93()'),0);assert.equal(run('ledgerSpend173(ledgerState103().rows).care'),150);
run('ledgerState103().rows.unshift({at:Date.now()-10000,delta:-50,balance:61000,category:"Reposição automática"});save();');
assert.equal(run('ledgerSpend173(ledgerState103().rows).unknown'),50);
run('state.settings.chain=false;state.journey.paused=true;tab="bag";action({dataset:{act:"ledgerToggle103"}});');
assert(run('ledgerPanel103().includes("Reposição de captura")&&ledgerPanel103().includes("Reposição de cura")&&ledgerPanel103().includes("Reposições antigas não discriminadas")&&ledgerPanel103().includes("Creche automática")'));
const before=run('JSON.stringify({money:state.money,items:state.items,r:state.captureRules16,ai:state.aiItems95,ledger:state.ledger103})');
run('action({dataset:{act:"ledgerEco173"}});');
const a=JSON.parse(before),b=JSON.parse(run('JSON.stringify({money:state.money,items:state.items,r:state.captureRules16,ai:state.aiItems95,ledger:state.ledger103})'));
assert.equal(b.money,a.money);assert.deepEqual(b.items,a.items);assert.deepEqual(b.ledger,a.ledger);
assert.equal(b.r.restockReserve,1000);assert.equal(b.r.restockBallTarget,6);assert.equal(b.r.restockBallTrigger,1);assert.equal(b.r.restockGreatTarget,2);assert.equal(b.r.restockGreatTrigger,0);assert.equal(b.r.restockUltraTarget,0);assert.equal(b.ai.autoRestock,false);assert.equal(b.ai.maxPerFight,1);
for(const k of ['captureNew','captureShiny','captureLegendary','captureDuplicates','greatBallMinIV','minIV','minCP','priorityAttempts','attemptLimit','autoRestock'])assert.equal(b.r[k],a.r[k],k);
assert.equal(run('healingBudget173()'),0);
run('state.captureRules16.restockReserve=35000;state.captureRules16.restockGreatTarget=0;action({dataset:{act:"ledgerEco173"}});');
assert(run('state.captureRules16.restockReserve===35000&&state.captureRules16.restockGreatTarget===0'));
run('state.money=3000;state.items.ball=0;state.items.great=0;state.captureRules16.restockReserve=1000;save();');
assert.equal(run('restockItems24(["ball","great","ultra"])'),3);assert.equal(run('state.money'),1200);assert.equal(run('healingRestock105()'),0);
run('action({dataset:{act:"buy",item:"ball",count:"1"}});');
assert(run('state.money===600&&ledgerState103().rows.at(-1).category==="Mercado manual"&&ledgerState103().rows.at(-1).delta===-600'));
run('save();const beforeReload173=JSON.stringify(state.ledger103);state=normalize(JSON.parse(localStorage.getItem(KEY)));save();');
assert(run('JSON.stringify(state.ledger103)===beforeReload173&&ledgerState103().rows.some(r=>r.source==="healing")&&ledgerState103().rows.some(r=>r.source==="capture")&&ledgerSpend173(ledgerState103().rows).unknown===50'));
console.log('PASS: real capture/healing/creche/manual debits; pending credit separated; optional economic preset and high reserve preserved; detailed/legacy ledger and reload; no direct balance, capture-policy or price change.');
