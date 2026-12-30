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
const now=Date.now;let clock=now();Date.now=()=>clock;
run('state=blank();let lead81=make(4,15);lead81.uid="lead81";state.team=[lead81];state.active=lead81.uid;let p81=make(25,30);p81.uid="p81";p81.ivs={hp:30,atk:10,def:31,spa:9,spd:15,spe:20};p81.hp=maxhp(p81);state.box=[p81];state.money=20000;tab="training";busy=false;state.settings.chain=true;state.journey.paused=false;state.battle={kind:"wild",enemy:make(10,5,false),paused:false,turn:2};');
assert(run('training().includes("Treino de IV")&&training().includes("Experiência e amizade")&&training().includes("Ataque especial")'));
run('state.progress37.trade=["p81"]');assert(!run('startIVTraining81("p81","atk")'));run('state.progress37.trade=[];state.nursery.pairs[0].parents=["p81"]');assert(!run('startIVTraining81("p81","atk")'));run('state.nursery.pairs[0].parents=[]');
assert(!run('startIVTraining81("lead81","atk")'));assert(!run('startIVTraining81("p81","foo")'));assert(!run('startIVTraining81("p81","def")'));
run('const cash81=state.money,ivOld81=JSON.stringify(p81.ivs),evOld81=JSON.stringify(p81.evs),battleOld81=JSON.stringify(state.battle);timer=setTimeout(()=>{},1000);const timerOld81=timer;busy=true;');
assert(run('startIVTraining81("p81","atk")'));assert(run('state.training.iv81.stat==="atk"&&state.training.end-state.training.start37===ivMinutes81(10)*60000&&state.money===cash81-ivPrice81(10)&&JSON.stringify(p81.ivs)===ivOld81&&timer===timerOld81&&busy&&JSON.stringify(state.battle)===battleOld81&&!state.journey.paused'));
assert(!run('startIVTraining81("p81","spa")'));assert(!run('claimIVTraining81()'));assert(!run('canReserve63(p81)&&!sellable13(p81)&&!tradeEligible37(p81)&&!nurseryAvailable().includes(p81)'));
run('action({dataset:{act:"claimTraining"}})');assert(run('state.training&&p81.ivs.atk===10'));
run('save()');const saved=[...local.entries()];assert(saved.length);
const c2={...ctx,window:{addEventListener(){}}};c2.global=c2;c2.globalThis=c2;vm.createContext(c2);for(const f of scripts)vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),c2,{filename:f});const run2=s=>vm.runInContext(s,c2);
assert(run2('state.training.iv81.from===10&&state.box[0].ivs.atk===10&&state.training.end>Date.now()'));
clock=run2('state.training.end-1000');run2('tab="training";render();refreshTraining81()');assert(run2('document.getElementById("trainingClaim81").disabled'));
clock+=1000;run2('refreshTraining81()');assert(!run2('document.getElementById("trainingClaim81").disabled'));
assert(run2('claimIVTraining81()'));assert(!run2('claimIVTraining81()'));assert(run2('state.training===null&&state.box[0].ivs.atk===11&&state.box[0].ivs.hp===30&&state.box[0].ivs.spa===9&&state.box[0].ivs.spd===15&&state.box[0].ivs.spe===20&&state.box[0].ivs.def===31&&state.progress37.trainingCount===1&&valid(state)'));
assert(run2('startIVTraining81("p81","hp")'));const oldmax=run2('maxhp(state.box[0])');clock=run2('state.training.end');assert(run2('claimIVTraining81()'));assert(run2('state.box[0].ivs.hp===31&&state.box[0].hp===maxhp(state.box[0])'));assert(!run2('startIVTraining81("p81","hp")'));
run2('state.box[0].hp=0;state.box[0].ivs.hp=29;');assert(run2('startIVTraining81("p81","hp")'));clock=run2('state.training.end');assert(run2('claimIVTraining81()'));assert(run2('state.box[0].hp===0'));
run2('state.box[0].hp=maxhp(state.box[0]);state.money=0;');assert(!run2('startIVTraining81("p81","spa")'));run2('state.money=20000;');
run2('document.getElementById("trainMon37").value="p81";action({dataset:{act:"train37",id:"intensive"}});');assert(run2('state.training.mode37==="intensive"&&state.training.end-state.training.start37===600000'));clock=run2('state.training.end');const oldivs=run2('JSON.stringify(state.box[0].ivs)');run2('action({dataset:{act:"claimTraining"}})');assert(run2('!state.training&&state.box[0].bond===8'));assert.equal(run2('JSON.stringify(state.box[0].ivs)'),oldivs);
console.log("training81 PASS: existing XP/bond mode; six selectable loci; price/time progression; PC/team/trade/daycare guards; no early/duplicate award; active battle+timer unchanged; real save/bootstrap; countdown updates; sole +1; 31 cap; HP and faint status; insufficient funds");
run2('tab="training";let oldSpr81=spr;spr=function(){throw new Error("teste de fallback")};');assert(run2('training().includes("Modo compatível")&&training().includes("safeIV81")'));run2('spr=oldSpr81');
assert(run2('startIVTraining81("p81","spa")'));clock=run2('state.training.end');run2('state.training.iv81.from=30;');assert(!run2('claimIVTraining81()'));assert(run2('training().includes("Liberar sessão")'));run2('action({dataset:{act:"clearTraining81"}})');assert(run2('state.training===null&&state.box[0].ivs.spa===9'));
console.log("training81 PASS: simulated renderer failure recovers with compatible controls; invalid session cannot grant trained IV");
Date.now=now;
