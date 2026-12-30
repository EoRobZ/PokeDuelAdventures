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
run('state=blank();state.team=[make(25,25)];state.active=state.team[0].uid;state.box=[make(4,20),make(1,20),make(74,20),make(16,25),make(132,20)];state.box.forEach((p,i)=>p.uid="campus"+i);state.money=10000000;state.campaign.badges=8;state.campaign.league=5;state.journey=freshJourney13(state);state.settings.autoCapture=false;state.settings.chain=false;busy=false;tab="projects";save();');
const api='window.PokemonLacosCampus166';
const now=(expr)=>{clock=run(expr)+1};
const start=(id,tier)=>{assert(run(`projectPreview104("${id}")`));assert(run(`projectBuy104("${id}",${tier})`));};
const finish=()=>{assert(!run(api+'.claim()'));now('state.campus166.job.end');assert(run(api+'.claim()'));assert(!run(api+'.claim()'));};
function complete(id,tier){start(id,tier);finish();}
assert(run(api+'.total===24&&'+api+'.count()===0&&projectsPage104().includes("24 melhorias")&&projectsPage104().includes("Fila de obras disponível")'));
run('state.campaign.badges=0;');assert(!run('projectPreview104("patrol")'));run('state.campaign.badges=8;');
const gold=run('state.money');start('nursery',1);assert.equal(run('state.money'),gold-18000);assert.equal(run('projectLevel104("nursery")'),0);assert(!run('projectPreview104("workshop")'));assert(!run(api+'.claim()'));
const j=run('JSON.stringify(state.campus166.job)');run('state=normalize(JSON.parse(localStorage.getItem(KEY)));');assert.equal(run('JSON.stringify(state.campus166.job)'),j);finish();assert.equal(run('projectLevel104("nursery")'),1);assert.equal(run('projectNurseryTime104(NURSERY_BREED_MS)'),81000);
complete('workshop',1);assert.equal(run('projectLevel104("workshop")'),1);assert.equal(run('projectSupplyPrice104("ball",100)'),95);assert.equal(run('projectSupplyPrice104("master",100)'),100);
assert(run('patrolLaunch129("materials","campus2")'));const oldPatrol=run('JSON.stringify(state.patrol129.jobs[0])');assert.equal(run('state.patrol129.jobs[0].end-state.patrol129.jobs[0].start'),360000);complete('patrol',1);assert.equal(run('JSON.stringify(state.patrol129.jobs[0])'),oldPatrol);
assert(run('patrolClaim129(state.patrol129.jobs[0].id)'));assert(run('patrolLaunch129("materials","campus2")'));assert.equal(run('state.patrol129.jobs[0].end-state.patrol129.jobs[0].start'),350000);assert.equal(run('state.patrol129.jobs[0].campus166Tier'),1);assert.equal(run('state.patrol129.jobs[0].cost'),450);
const paidPatrol=run('JSON.stringify(state.patrol129.jobs[0])');complete('patrol',2);run('state=normalize(JSON.parse(localStorage.getItem(KEY)));');assert.equal(run('JSON.stringify(state.patrol129.jobs[0])'),paidPatrol);assert(run('patrolClaim129(state.patrol129.jobs[0].id)'));
assert(run('startLevel162("campus0")'));const oldTraining=run('JSON.stringify(state.training)');complete('academy',1);assert.equal(run('JSON.stringify(state.training)'),oldTraining);assert(run('levelPlan162(state.training,state.box.find(p=>p.uid==="campus0"))'));now('state.training.end');assert(run('claimLevel162()'));assert.equal(run('state.box.find(p=>p.uid==="campus0").lv'),21);
assert(run('startLevel162("campus0")'));assert.equal(run('state.training.exp162.campus166Tier'),1);const oldDiscountedTraining=run('JSON.stringify(state.training)');complete('academy',2);run('state=normalize(JSON.parse(localStorage.getItem(KEY)));');assert.equal(run('JSON.stringify(state.training)'),oldDiscountedTraining);assert(run('levelPlan162(state.training,state.box.find(p=>p.uid==="campus0"))&&claimLevel162()'));
run('state.lab117.bench=true;state.lab117.done.push("materials");state.lab117.stock.alloy=20;state.lab117.stock.resin=20;save()');
assert(run('window.PokemonLacosLab117.preview("guard")&&window.PokemonLacosLab117.start("guard")'));const oldLab=run('JSON.stringify(state.lab117.job)');complete('fabrication',1);assert.equal(run('JSON.stringify(state.lab117.job)'),oldLab);assert(run('window.PokemonLacosLab117.claim()'));assert(run('window.PokemonLacosLab117.preview("guard")&&window.PokemonLacosLab117.start("guard")'));assert.equal(run('state.lab117.job.campus166Tier'),1);assert.equal(run('state.lab117.job.end-state.lab117.job.start'),350000);const paidLab=run('JSON.stringify(state.lab117.job)');complete('fabrication',2);run('state=normalize(JSON.parse(localStorage.getItem(KEY)));');assert.equal(run('JSON.stringify(state.lab117.job)'),paidLab);assert(run('window.PokemonLacosLab117.claim()'));
assert(run('window.PokemonLacosLab117.quote("master").t.mins===120&&window.PokemonLacosLab117.quote("blueA").t.mins===25'));
for(const id of ['patrol','academy','fabrication'])for(let i=3;i<=5;i++)complete(id,i);
assert.equal(run('campusDiscount166("patrol")'),15);assert.equal(run('campusDiscount166("academy")'),20);assert.equal(run('campusDiscount166("fabrication")'),15);assert.equal(run('ivPrice81(25,0)'),22575);
run('state.campaign.league=0;state.campus166.levels.patrol=4;');assert(run(api+'.quote("patrol").requirements.includes("Conclua a Liga Pokémon")'));assert(!run('projectPreview104("patrol")'));run('state.campaign.league=5;state.campus166.levels.patrol=5;save();');
run('projectPreview104("nursery");');const before=run('JSON.stringify({money:state.money,campus:state.campus166,projects:state.projects104})');const oldSet=ctx.localStorage.setItem;ctx.localStorage.setItem=(k,v)=>{if(k===run('KEY'))throw Error('write failure');oldSet(k,v)};assert(!run('projectBuy104("nursery",2)'));ctx.localStorage.setItem=oldSet;assert.equal(run('JSON.stringify({money:state.money,campus:state.campus166,projects:state.projects104})'),before);
assert(run('projectsPage104().includes("Base dos Patrulheiros")&&projectsPage104().includes("Ateliê de Engenharia")&&projectsPage104().includes("Academia do Recanto")&&runtime77.errors.length===0'));
console.log('PASS 166: timed construction, save/reload, queue and duplicate guard, three 5-level branches, old nursery/workshop discounts, old and new patrol/EXP/craft jobs, capped effects and rollback.');
Date.now=realNow;
