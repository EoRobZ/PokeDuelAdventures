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
assert(run('$("modal").innerHTML.includes("FINAL MUNDIAL")&&!$("modal").innerHTML.includes("storyMode97")'));
// All sellable prices monotonically follow campaign progression; no wallet-dependent pricing.
assert(run('Object.keys(ITEMS).every(id=>{const samples=Array.from({length:9},(_,badges)=>economyPrice103(id,{campaign:{badges,league:0}}));samples.push(economyPrice103(id,{campaign:{badges:8,league:5}}));return samples.every((v,i)=>Number.isInteger(v)&&v>=0&&(i===0||v>=samples[i-1]))})'));
assert(run('economyPrice103("ball",{money:0,campaign:{badges:8,league:5}})===economyPrice103("ball",{money:999999,campaign:{badges:8,league:5}})'));
// Fresh and legacy starter preserve original cash, consumable quotes and collection.
assert(run('state.money===800&&ITEMS.ball.cost===100&&ITEMS.great.cost===240&&ITEMS.ultra.cost===480&&ITEMS.master.cost===0'));
run('state=blank();state.team=[make(25,12)];state.active=state.team[0].uid;state.box=[make(4,8)];state.settings.chain=false;state.settings.autoCapture=false;state.aiItems95.autoRestock=false;state.journey=freshJourney13(state);busy=false;tab="bag";');
assert(run('state.money===800&&bag().includes("Tarifa inicial protegida")&&bag().includes("Oficina de prestígio")'));
run('action({dataset:{act:"buy",item:"ball",count:"5"}});');
assert(run('state.money===300&&state.items.ball===17'));
run('action({dataset:{act:"buy",item:"ultra",count:"1"}});');
assert(run('state.money===300&&state.items.ultra===0'));
run('action({dataset:{act:"buy",item:"master",count:"10"}});');
assert(run('state.money===300&&state.items.master===0&&marketItem46("master").includes("Não vendida")'));
run('state.money=987654;state.campaign.badges=8;state.campaign.league=5;const oldTeam103=JSON.stringify(state.team);const oldBox103=JSON.stringify(state.box);const oldItems103=JSON.stringify(state.items);');
assert(run('economyTier103().label==="Campeão do Vale"&&ITEMS.ball.cost===600&&ITEMS.great.cost===1440&&ITEMS.ultra.cost===2880&&ITEMS.potion.cost===720&&ITEMS.fireStone.cost===15600&&ITEMS.master.cost===0'));
assert(run('state.money===987654&&JSON.stringify(state.team)===oldTeam103&&JSON.stringify(state.box)===oldBox103&&JSON.stringify(state.items)===oldItems103'));
assert(run('marketItem46("ball").includes("Comprar 10 Poké Bola por 6.000 moedas")&&marketItem46("potion").includes("Comprar 5 Poção por 3.600 moedas")&&bag().includes("Campeão do Vale")&&bag().includes("Cesta de campo")&&bag().includes("9.600")'));
run('action({dataset:{act:"buy",item:"ball",count:"10"}});');
assert(run('state.money===981654&&state.items.ball===27&&ITEMS.ball.cost===600'));
run('const potionOld103=state.items.potion;action({dataset:{act:"buy",item:"potion",count:"5"}});');
assert(run('state.money===978054&&state.items.potion===potionOld103+5'));
run('state.money=10000;const oldGreat103=state.items.great;buyCount13("great",10);');
assert(run('state.money===10000&&state.items.great===oldGreat103'));
run('state.money=20000;buyCount13("great",10);');
assert(run('state.money===5600&&state.items.great===oldGreat103+10'));
run('state.money=3200;state.captureRules16.autoRestock=true;state.captureRules16.restockReserve=1000;state.captureRules16.restockBallTrigger=3;state.captureRules16.restockBallTarget=20;state.items.ball=0;state.items.great=0;state.items.ultra=0;state.captureRules16.restockGreatTarget=8;state.captureRules16.restockUltraTarget=3;');
assert(run('restockItems24(["ball","great","ultra"])===3&&state.items.ball===3&&state.items.great===0&&state.money===1400'));
assert(run('restockItems24(["ball","great","ultra"],true)===0&&state.money===1400&&buyUpTo16("master",5)===0'));
run('state.money=900000;const oldBonus103=JSON.stringify(state.team);');
assert(run('stylePage96().includes("Oficina de prestígio")&&stylePage96().includes("Trono do Vale")&&styleBuy96("sovereign103")&&state.money===400000&&styleEquip96("sovereign103")&&JSON.stringify(state.team)===oldBonus103'));
assert(run('!styleBuy96("sovereign103")&&state.money===400000'));
assert(run('styleBuy96("ember96")&&state.money===397200&&styleBuy96("chronicle103")&&state.money===362200'));
run('styleEquip96("sovereign103");save();');
const rawMoney=run('state.money'),rawItems=run('JSON.stringify(state.items)'),rawTeam=run('JSON.stringify(state.team)'),rawBox=run('JSON.stringify(state.box)');
const ctx2={...ctx,window:{addEventListener(){}}};ctx2.global=ctx2;ctx2.globalThis=ctx2;vm.createContext(ctx2);
for(const f of scripts)vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx2,{filename:f});
const r2=s=>vm.runInContext(s,ctx2);
assert.equal(r2('state.money'),rawMoney);assert.deepStrictEqual(JSON.parse(r2('JSON.stringify(state.items)')),JSON.parse(rawItems));assert.equal(r2('JSON.stringify(state.team)'),rawTeam);assert.equal(r2('JSON.stringify(state.box)'),rawBox);
assert(r2('ownsStyle96(style96ById.get("sovereign103"))&&state.profile88.frame==="sovereign103"&&portrait().includes("frame-sovereign103.svg")'));
assert(r2('ITEMS.ball.cost===600&&valid(state)&&runtime77.errors.length===0'));
for(const f of ['chronicle103','astral103','sovereign103'])assert(fs.existsSync(path.join(root,'assets/ui/style96/frame-'+f+'.svg')));
console.log('PASS economy103: starter affords old price; tier costs, real market/quick-buy debits, reserve-safe auto-restock, Master Ball guard, non-repeatable cosmetic purchases, full boot persisted UID/items/saldo/equipped, no runtime fallback.');
