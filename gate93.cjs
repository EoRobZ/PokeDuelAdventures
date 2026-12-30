const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert');
const root=path.resolve(process.argv[2]);
const files=[...fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]); const version=JSON.parse(fs.readFileSync(path.join(root,'version.json'),'utf8')).version;
const els=new Map(), timers=new Map();let timerId=1;
class FakeClassList{add(){}remove(){}toggle(){}contains(){return false}}
class FakeEl{constructor(id=''){this.id=id;this.innerHTML='';this.textContent='';this.dataset={};this.style={setProperty(){}};this.classList=new FakeClassList();this.value='';this.checked=false;this.disabled=false;this.files=[];this.scrollTop=0;this.selectionStart=0;this.selectionEnd=0;}addEventListener(){}focus(){}setSelectionRange(){}click(){}closest(){return null}setAttribute(){}getAttribute(){return null}querySelector(){return null}querySelectorAll(){return []}removeAttribute(){}}
const document={hidden:false,body:new FakeEl('body'),getElementById(id){if(!els.has(id))els.set(id,new FakeEl(id));return els.get(id)},querySelectorAll(){return []},querySelector(){return null},addEventListener(){},createElement(){return new FakeEl()},};
const localStore=new Map();
const window={addEventListener(){}};
const ctx={console,document,window,Image:class{set src(x){}},Audio:class{addEventListener(){}play(){return Promise.resolve()}pause(){}},localStorage:{getItem:k=>localStore.get(k)||null,setItem:(k,v)=>localStore.set(k,v),removeItem:k=>localStore.delete(k)},setTimeout:(fn,delay=0)=>{const id=timerId++;timers.set(id,{fn,delay});return id},clearTimeout:id=>timers.delete(id),setInterval:()=>0,clearInterval:()=>{},Date,Math,JSON,Object,Array,Set,Map,Number,String,Boolean,RegExp,Error,Blob,URL,Intl,performance:{now:()=>0},confirm:()=>true};
ctx.global=ctx;ctx.globalThis=ctx;vm.createContext(ctx);
for(const f of files){
  vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx,{filename:f});
}

const run=s=>vm.runInContext(s,ctx);
const realNow=Date.now;let clock=realNow();Date.now=()=>clock;
run('state=blank();let lead93=make(4,15);lead93.uid="lead93";state.team=[lead93];state.active=lead93.uid;let p93=make(25,30);p93.uid="p93";p93.ivs={hp:30,atk:10,def:31,spa:9,spd:15,spe:20};p93.hp=maxhp(p93);state.box=[p93];state.money=100000;tab="training";busy=false;state.settings.chain=true;state.journey.paused=false;state.battle={kind:"wild",enemy:make(10,5,false),paused:false,turn:2};');
assert(run('training().includes("Conclusão automática")&&training().includes("Treino de IV")'));
run('const battle93=JSON.stringify(state.battle),oldMoney93=state.money;timer=setTimeout(()=>{},1000);const tid93=timer;');
assert(run('startIVTraining81("p93","atk")'));assert(run('state.money===oldMoney93-ivPrice81(10)&&!settleTraining93()&&p93.ivs.atk===10'));
clock=run('state.training.end');assert(run('settleTraining93()'));assert(run('!state.training&&p93.ivs.atk===11&&state.training93.last.to===11&&training().includes("ÚLTIMO APERFEIÇOAMENTO")&&timer===tid93&&JSON.stringify(state.battle)===battle93'));assert(!run('settleTraining93()'));
run('state.training93.auto=false;');assert(run('startIVTraining81("p93","hp")'));clock=run('state.training.end');assert(!run('settleTraining93()'));assert(run('claimIVTraining81()&&p93.ivs.hp===31&&p93.hp===maxhp(p93)'));assert(!run('startIVTraining81("p93","hp")'));assert(!run('claimIVTraining81()'));
run('state.battle=null;tab="daycare";state.money=5000;let male93=make(16,10),female93=make(16,10),locked93=make(16,10),fav93=make(16,10),shiny93=make(16,10,true),ditto93=make(132,10),trade93=make(16,10),held93=make(16,10);let mons93=[male93,female93,locked93,fav93,shiny93,ditto93,trade93,held93];mons93.forEach((p,i)=>{p.uid="m93"+i;p.gender27=i===0?"male":"female";p.ivs=Object.fromEntries(STAT_KEYS73.map(k=>[k,i<2?24:i===5?10:31]));});held93.held27="powerCharm";state.box.push(...mons93);state.locked24=[locked93.uid];state.favorites=[fav93.uid];state.progress37.trade=[trade93.uid];state.nursery.pairs[0].parents=[];');
assert(run('bestNurseryPair93(0).parents.every(p=>[male93.uid,female93.uid].includes(p.uid))'));assert(run('daycarePage().includes("Hospedar par sugerido")&&daycarePage().includes("Genética e linhagem")'));
assert(run('hostSuggested93(0, male93.uid+","+female93.uid)'));assert(run('state.nursery.pairs[0].parents.length===2&&state.team.length===1&&state.box.length===9'));
assert(!run('hostSuggested93(0)'));
run('male93.bond=0;female93.bond=0;state.daycare93.autoCare=true;state.daycare93.reserve=4900;state.money=5000;const meals93=state.profile.metrics.nurseryMeals;');
assert.equal(run('autoCare93()'),1);assert(run('state.money===4925&&state.profile.metrics.nurseryMeals===meals93+1&&male93.bond+female93.bond===5'));assert.equal(run('autoCare93()'),0);
run('state.daycare93.reserve=1000;state.money=8000;Math.random=()=>.4;action({dataset:{act:"nurseryBreed",id:"0"}});const egg93=state.nursery.pairs[0].job;');
assert(run('egg93&&Object.keys(egg93.lineage93.inherited).length===3&&Object.entries(egg93.lineage93.inherited).every(([k,idx])=>egg93.ivs[k]===egg93.lineage93.parents[idx].ivs[k])&&allIV73(egg93.ivs)&&!egg93.shiny&&Object.values(egg93.evs).every(x=>x===0)'));
assert(run('daycarePage().includes("distribuição de IVs será revelada")&&!daycarePage().includes("Herdado do progenitor")'));
clock=run('egg93.end');run('action({dataset:{act:"nurseryCollect",id:"0"}})');assert(run('state.nursery.incubators[0].lineage93&&JSON.stringify(state.nursery.incubators[0].ivs)===JSON.stringify(egg93.ivs)'));
clock=run('state.nursery.incubators[0].end');run('action({dataset:{act:"nurseryHatch",id:"0"}})');assert(run('state.nursery.incubators[0]===null&&state.box.some(p=>p.uid===state.daycare93.lastChild&&p.lineage93&&JSON.stringify(p.ivs)===JSON.stringify(egg93.ivs))&&daycarePage().includes("Herdado do progenitor")'));
run('state.battle=null;save()');const c2={...ctx,window:{addEventListener(){}}};c2.global=c2;c2.globalThis=c2;vm.createContext(c2);for(const f of files)vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),c2,{filename:f});
assert(vm.runInContext('state.training93.last.to===31&&!state.training93.auto&&state.daycare93.autoCare&&state.box.some(p=>p.uid===state.daycare93.lastChild&&p.lineage93)&&valid(state)',c2));
Date.now=realNow;
console.log('93 PASS: automatic/manual IV completion + persisted receipt, exact +1 and cap, HP, no battle timer changes; protected PC pair recommendation, care reserve and cooldown, actual breeding/incubation/hatch with 3 inherited loci, no premature reveal, lineage persists after reload.');
