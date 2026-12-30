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
run(`
 state=blank();const lead129=make(4,20);lead129.uid='lead129';state.team=[lead129];state.active=lead129.uid;
 const mons129=[16,25,54,74,92,132,19,27,41,43].map(n=>make(n,20));mons129.forEach((p,i)=>p.uid='patrolmon'+i);
 state.box=mons129;state.money=100000;state.campaign.badges=0;state.settings.chain=true;state.journey=freshJourney13(state);state.battle=null;busy=false;tab='patrols';ensureProfile();save();render();schedule();
`);
assert(run('patrolSlots129()===0&&!patrolLaunch129("materials","patrolmon0")&&patrolPage129().includes("Primeiro, conquiste uma insígnia")'));
run('state.campaign.badges=1;state.journey=freshJourney13(state);state.favorites=["patrolmon1"];state.locked24=["patrolmon2"];mons129[3].shiny=true;mons129[4].held27="guardCharm";state.training={uid:"patrolmon5",end:Date.now()+60000};state.nursery.pairs[0].parents=["patrolmon6"];state.progress37.trade=["patrolmon7"];state.tactics39.presets=[["patrolmon8"]];state.story97.mode="cinematic";state.story97.starterUid="patrolmon9";state.story97.returned=false;');
assert(run('patrolSlots129()===1&&patrolPool129().map(p=>p.uid).join()==="patrolmon0"'));
assert(run('!patrolEligible129(lead129)&&!patrolLaunch129("dome","patrolmon0")&&!patrolLaunch129("materials","patrolmon1")'));
run('state.training=null;state.nursery.pairs[0].parents=[];state.progress37.trade=[];state.tactics39.presets=[];state.story97.mode="sandbox";state.story97.starterUid="lead129";state.campaign.badges=3;state.journey=freshJourney13(state);state.money=100000;state.battle={kind:"wild",enemy:make(10,5,false),paused:false,turn:2};busy=false;let originalTeam129=JSON.stringify(state.team),originalBox129=JSON.stringify(state.box),originalBattle129=JSON.stringify(state.battle),originalMoney129=state.money;Math.random=()=>.99;save();');
assert(run('patrolStock129()===patrolState129().stock&&patrolSlots129()===1&&patrolPage129().includes("patrolMon129")'));
assert(run('navigate77("patrols")&&$("main").innerHTML.includes("Patrulha do Vale")'));
run('originalTeam129=JSON.stringify(state.team);originalBox129=JSON.stringify(state.box);originalBattle129=JSON.stringify(state.battle);originalMoney129=state.money;');
run('patrolSelectedTrail129="dome";patrolSelectedUid129="patrolmon0";action({dataset:{act:"patrolPreview129"}});');
assert(run('$("modal").innerHTML.includes("Confirmar envio")&&state.money===originalMoney129'));
assert(run('action({dataset:{act:"patrolConfirm129"}})'));
assert(run('state.money===originalMoney129-1800&&patrolBusy129("patrolmon0")&&patrolState129().jobs[0].result.found===false&&JSON.stringify(state.team)===originalTeam129&&JSON.stringify(state.box)===originalBox129&&JSON.stringify(state.battle)===originalBattle129&&state.settings.chain'));
assert(run('!patrolLaunch129("materials","patrolmon5")&&!patrolClaim129(patrolState129().jobs[0].id)&&!safeTraining81(mons129[0])&&!movable78(mons129[0])&&!sellable13(mons129[0])&&!nurseryAvailable().some(p=>p.uid==="patrolmon0")'));
const oldJob=run('JSON.stringify(patrolState129().jobs[0])');
run('save();state=normalize(JSON.parse(localStorage.getItem(KEY)));');
assert.equal(run('JSON.stringify(patrolState129().jobs[0])'),oldJob);
clock=run('patrolState129().jobs[0].end');
assert(run('patrolClaim129(patrolState129().jobs[0].id)&&patrolState129().misses.dome===1&&!patrolBusy129("patrolmon0")&&patrolStock129().dome===0'));
assert(run('!patrolClaim129(1)&&patrolState129().misses.dome===1'));
for(let tries=2;tries<=4;tries++){
 assert(run('patrolLaunch129("dome","patrolmon0")'));
 assert(run('patrolState129().jobs[0].result.found')===(tries===4));
 const id=run('patrolState129().jobs[0].id');clock=run('patrolState129().jobs[0].end');
 assert(run('patrolClaim129('+id+')'));
 assert(!run('patrolClaim129('+id+')'));
}
assert(run('patrolStock129().dome===1&&patrolState129().misses.dome===0&&patrolState129().history.length===4&&state.box.length===10&&state.team.length===1'));
run('state.campaign.badges=5;state.journey=freshJourney13(state);Math.random=()=>0;');
assert(run('patrolSlots129()===2&&patrolLaunch129("amber","patrolmon0")&&!patrolLaunch129("amber","patrolmon5")&&patrolLaunch129("materials","patrolmon5")'));
assert(run('patrolState129().jobs.length===2&&patrolBusy129("patrolmon0")&&patrolBusy129("patrolmon5")'));
run('const labBefore129=copy(state.lab117.stock);');clock=run('Math.max(...patrolState129().jobs.map(j=>j.end))');
assert(run('patrolClaim129(patrolState129().jobs.find(j=>j.trail==="materials").id)&&state.lab117.stock.alloy===labBefore129.alloy+1&&state.lab117.stock.resin===labBefore129.resin+1&&state.lab117.stock.core===labBefore129.core+1'));
assert(run('patrolClaim129(patrolState129().jobs.find(j=>j.trail==="amber").id)&&patrolStock129().amber===1&&patrolState129().jobs.length===0'));
run('state.campaign.badges=8;state.campaign.league=5;state.journey=freshJourney13(state);state.battle=null;save();');
assert(run('patrolSlots129()===3&&valid(state)'));
const cash=run('state.money'),before=run('JSON.stringify(patrolState129())'),originalSet=ctx.localStorage.setItem;
ctx.localStorage.setItem=()=>{throw Error('test storage failure')};
assert(!run('patrolLaunch129("dome","patrolmon0")'));assert.equal(run('state.money'),cash);assert.equal(run('JSON.stringify(patrolState129())'),before);
ctx.localStorage.setItem=originalSet;
assert(run('patrolLaunch129("dome","patrolmon0")'));clock=run('patrolState129().jobs[0].end');const preClaim=run('JSON.stringify(patrolState129())');
ctx.localStorage.setItem=()=>{throw Error('test claim failure')};
assert(!run('patrolClaim129(patrolState129().jobs[0].id)'));assert.equal(run('JSON.stringify(patrolState129())'),preClaim);
ctx.localStorage.setItem=originalSet;
assert(run('patrolClaim129(patrolState129().jobs[0].id)&&patrolStock129().dome===2'));
run('save()');
const restored={...ctx,window:{addEventListener(){}}};vm.createContext(restored);for(const f of files)vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),restored,{filename:f});
assert(vm.runInContext('valid(state)&&patrolStock129().dome===2&&patrolStock129().amber===1&&state.box.length===10&&state.team.length===1&&patrolState129().jobs.length===0',restored));
assert(vm.runInContext('normalizePatrol129({box:[],team:[],patrol129:{stock:{dome:-7,amber:1.2},jobs:[{uid:"bad",id:1}],misses:{dome:66}}}).patrol129.stock.dome===0',restored));
Date.now=realNow;
console.log('129 PASS: progression slots, PC exclusions, no battle/team/box mutation, exact saved job, bounded 4th fossil attempt, same-trail concurrency, material claims, guard integration, rollback on launch/claim, reload, no duplicate receipt.');
