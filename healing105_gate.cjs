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
run('Math.random=()=>.5;state=blank();state.aiItems95.autoRestock=true;state.team=[make(143,100)];state.active=state.team[0].uid;state.campaign.badges=8;state.campaign.league=1;state.journey=freshJourney13(state);state.settings.chain=false;state.settings.autoCapture=false;state.money=590956;state.items.potion=32;state.items.superPotion=2;state.items.hyperPotion=2;state.items.fullHeal=1;busy=false;tab="adventure";');
assert(run('healAmount105(current(),"potion")>=25&&healAmount105(current(),"superPotion")>=60&&healAmount105(current(),"hyperPotion")>=120'));
assert(run('ITEMS.hyperPotion.cost===2400&&ITEMS.superPotion.cost===1300&&ITEMS.potion.cost===600&&marketItem46("hyperPotion").includes("Hiper Poção")&&bag().includes("Super Poção")'));
console.log('Lv100 Snorlax:',run('JSON.stringify({max:maxhp(current()),basic:healAmount105(current(),"potion"),super:healAmount105(current(),"superPotion"),hyper:healAmount105(current(),"hyperPotion")})'));
const situation=run(`(()=>{for(const a of [143,113,6,9,65,149,131,68])for(const e of [106,107,95,68,105,143,6,9])for(const ratio of [.23,.30,.38]){
 state.team=[make(a,100)];state.active=state.team[0].uid;state.battle={kind:"trainer",enemy:make(e,95),turn:2,paused:false,stages:freshBattleStages12(),weather:"Nublado"};current().nature27=Object.keys(NATURES27)[0];state.battle.enemy.nature27=Object.keys(NATURES27)[0];current().hp=Math.floor(maxhp(current())*ratio);const cp=current(),ce=state.battle.enemy;const p=chooseAiItem95("ally",state.battle,cp,ce,chooseAutoMove(cp,ce,"ally"),chooseAutoMove(ce,cp,"enemy"),3);if(p?.key==="hyperPotion")return JSON.stringify({a,e,ratio,hp:current().hp,max:maxhp(current()),plan:p});
 }return null})()`);
assert(situation,'No test matchup picked the stronger potion');
console.log('High-level practical potion choice:',situation);
const oldHP=run('current().hp'),oldH=run('state.items.hyperPotion'),oldMoney=run('state.money');
run('attack()');
assert(run('state.items.hyperPotion===1&&state.battle.aiItemLedger95.allyUsed===1&&state.history.some(x=>x.includes("usou Hiper Poção"))&&arena().includes("ai-item-event95 ally")'));
assert(run('current().hp>'+oldHP+'&&state.money==='+oldMoney));
assert(run('decisions103.rows.some(r=>r.kind==="item"&&r.icon==="hyperPotion")'));
let cb=timers.get(run('battleActionTimer12'));if(cb){timers.delete(run('battleActionTimer12'));cb.fn();}
run('state.aiItems95.maxPerFight=1;current().hp=Math.floor(maxhp(current())*.2);');
assert(run('!chooseAiItem95("ally",state.battle,current(),state.battle.enemy,null,null,state.battle.turn+1)'));
run('state.aiItems95.maxPerFight=2;state.aiItems95.potionReserve=40;');
assert(run('!chooseAiItem95("ally",state.battle,current(),state.battle.enemy,null,null,state.battle.turn+1)'));
run('state.aiItems95.potionReserve=0;state.battle=null;busy=false;state.settings.chain=true;state.journey.paused=false;state.money=5000;state.captureRules16.restockReserve=1500;state.daycare93.reserve=1000;state.items.hyperPotion=0;state.items.fullHeal=0;');
assert(run('healingRestock105()===1&&state.items.hyperPotion===1&&state.items.fullHeal===0&&state.money===2600'));
assert(run('healingRestock105()===0&&state.money===2600'));
run('state.money=20000;state.projects104.levels.workshop=3;state.aiItems95.restockTarget=2;const hPrice105=ITEMS.hyperPotion.cost,fPrice105=ITEMS.fullHeal.cost;save();');
assert(run('hPrice105<2400&&healingRestock105()===2&&state.items.hyperPotion===2&&state.items.fullHeal===1&&state.money===20000-hPrice105-fPrice105'));
assert(run('healingRestock105()===0&&ledgerState103().rows.at(-1).category==="Reposição automática"&&ledgerState103().rows.at(-1).delta===-(hPrice105+fPrice105)'));
// Healing supply automation must not exhaust funds earmarked for basic capture stock.
run('state.settings.autoCapture=true;state.captureRules16.autoRestock=true;state.items.ball=0;state.items.great=0;state.items.ultra=0;state.items.hyperPotion=0;state.items.fullHeal=0;state.money=restockReserve105()+captureBudget105();const captureMoney105=state.money;');
assert(run('captureBudget105()>0&&healingRestock105()===0&&state.money===captureMoney105'));
run('state.settings.autoCapture=false;state.money=20000;');
run('state.aiItems95.autoRestock=false;state.items.hyperPotion=0;const disabledMoney105=state.money;');
assert(run('healingRestock105()===0&&state.money===disabledMoney105'));
run('state.aiItems95.autoRestock=true;state.battle={kind:"league",stage:1,index:0,enemy:makeCampaignOpponent30(95,93,"league",1),turn:2,paused:false,stages:freshBattleStages12(),weather:"Nublado"};');
assert(run('healingRestock105()===0&&state.money===disabledMoney105'));
assert(run('ledgerItems95(state.battle).enemyLeft.hyperPotion===1&&ledgerItems95(state.battle).enemyLeft.superPotion===1&&ledgerItems95(state.battle).enemyLeft.fullHeal===1'));
run('const l105=ledgerItems95(state.battle);l105.enemyLeft.hyperPotion--;l105.enemyUsed++;');
assert(run('ledgerItems95(state.battle).enemyLeft.hyperPotion===0&&ledgerItems95(state.battle).enemyUsed===1'));
run('state.aiItems95.potions=false;state.aiItems95.medicines=true;state.items.fullHeal=1;current().hp=maxhp(current());current().status={kind:"freeze",turns:null};state.items.iceHeal=0;busy=false;state.battle={kind:"wild",enemy:make(19,20),turn:3,paused:false,stages:freshBattleStages12(),weather:"Sol"};');
assert(run('chooseAiItem95("ally",state.battle,current(),state.battle.enemy,null,null,4)?.key==="fullHeal"'));
run('attack()');assert(run('!current().status&&state.items.fullHeal===0&&state.history.some(x=>x.includes("Cura total"))'));
cb=timers.get(run('battleActionTimer12'));if(cb){timers.delete(run('battleActionTimer12'));cb.fn();}
run('state.battle=null;busy=false;state.settings.chain=false;state.aiItems95.autoRestock=false;state.items.hyperPotion=13;state.items.superPotion=7;state.money=555123;save();');
const rawMoney=run('state.money'),savedItems=JSON.parse(run('JSON.stringify(state.items)')),savedUID=run('current().uid');
const ctx2={...ctx,window:{addEventListener(){}}};ctx2.global=ctx2;ctx2.globalThis=ctx2;vm.createContext(ctx2);
for(const f of scripts)vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx2,{filename:f});
const r2=s=>vm.runInContext(s,ctx2);
assert.equal(r2('state.money'),rawMoney);assert.deepStrictEqual(JSON.parse(r2('JSON.stringify(state.items)')),savedItems);assert.equal(r2('current().uid'),savedUID);
assert(r2('valid(state)&&settings().includes("NÃO restaura PV")&&bag().includes("Hiper Poção")'));
assert(r2('runtime77.errors.length===0'));
console.log('PASS healing105: actual Lv100 Hiper potion action/debit/FX/observatory, limited use and reserves, paid partial restock/discount, no purchase midbattle, finite enemy supply, Full Heal status only, save/reload both new items.');
