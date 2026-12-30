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
 state=blank();state.team=[make(4,20)];state.active=state.team[0].uid;
 state.box=[make(74,25),make(16,25),make(19,25),make(41,19),make(27,30),make(10,25)];
 state.box.forEach((p,i)=>p.uid='field'+i);state.favorites=['field4'];state.campaign.badges=5;state.money=500000;
 state.journey=freshJourney13(state);state.battle=null;busy=false;save();navigate77('patrols');
`);
assert(run('patrolRank139("dome").rank===0&&patrolChance139("dome",state.box[0])===.29&&patrolChance139("dome",state.box[2])===.24'));
assert(run('patrolRecommendations139("dome").map(p=>p.uid).join()==="field0"&&patrolAffinity139("materials",state.box[1])&&!patrolAffinity139("materials",state.box[3])'));
assert(run('$("main").innerHTML.includes("Aprendiz")&&$("main").innerHTML.includes("Bruno recomenda")'));
run('action({dataset:{act:"patrolTrail129",id:"dome"}});action({dataset:{act:"patrolSuggest139",id:"field0"}})');
assert(run('patrolSelectedUid129==="field0"&&patrolPage129().includes("29% de chance de fóssil")'));
run('action({dataset:{act:"patrolSuggest139",id:"field4"}})');
assert(run('patrolSelectedUid129==="field0"'));
assert(run('patrolPreview129("dome","field0")&&$("modal").innerHTML.includes("29% de chance de fóssil")'));
run('patrolPending129=null;closeModal();Math.random=()=>.27');
assert(run('patrolLaunch129("dome","field0")&&patrolState129().jobs[0].result.found'));
let id=run('patrolState129().jobs[0].id');
const before=run('JSON.stringify(state.patrol129.jobs[0])');
run('state=normalize(JSON.parse(localStorage.getItem(KEY)))');
assert.equal(run('JSON.stringify(state.patrol129.jobs[0])'),before);
clock=run('state.patrol129.jobs[0].end');
assert(run('patrolClaim129('+id+')&&patrolRank139("dome").count===1'));
assert(!run('patrolClaim129('+id+')'));
assert(run('patrolLaunch129("dome","field2")&&!state.patrol129.jobs[0].result.found'));
clock=run('state.patrol129.jobs[0].end');id=run('state.patrol129.jobs[0].id');
assert(run('patrolClaim129('+id+')'));
run('Math.random=()=>.99;');
for(let k=0;k<3;k++){
 assert(run('patrolLaunch129("dome","field0")'));
 clock=run('state.patrol129.jobs[0].end');id=run('state.patrol129.jobs[0].id');
 assert(run('patrolClaim129('+id+')'));
}
assert(run('patrolRank139("dome").name==="Batedor"&&patrolRank139("dome").count===5&&patrolChance139("dome",state.box[0])===.32'));
run('const original=copy(state);delete original.patrol129.mastery;const old=normalize(original);');
assert(run('old.patrol129.mastery.dome===5&&normalize(old).patrol129.mastery.dome===5'));
run('state.patrol129.mastery.materials=35;Math.random=()=>.33;');
assert(run('patrolChance139("materials",state.box[1])===.35&&patrolChance139("materials",state.box[2])===.30'));
assert(run('patrolLaunch129("materials","field1")&&state.patrol129.jobs[0].result.core===1'));
clock=run('state.patrol129.jobs[0].end');id=run('state.patrol129.jobs[0].id');
const originalSet=ctx.localStorage.setItem;ctx.localStorage.setItem=()=>{throw Error('storage failure')};
assert(!run('patrolClaim129('+id+')'));assert(run('patrolRank139("materials").count===35&&state.patrol129.jobs.length===1'));
ctx.localStorage.setItem=originalSet;
assert(run('patrolClaim129('+id+')&&patrolRank139("materials").count===36&&state.lab117.stock.core===1'));
run('state.lab117.bench=true;state.lab117.done.push("materials","guard");state.items.guardCharm=2;save();state=normalize(JSON.parse(localStorage.getItem(KEY)));navigate77("lab");action({dataset:{act:"labSection117",id:"equipment"}})');
assert(run('$("main").innerHTML.includes("Abastecimento da oficina")&&$("main").innerHTML.includes("RECEITA REPETÍVEL")&&state.lab117.done.includes("guard")'));
assert(run('action({dataset:{act:"patrolSupply139",id:"materials"}})&&tab==="patrols"&&patrolSelectedTrail129==="materials"'));
run('navigate77("lab");action({dataset:{act:"labSection117",id:"equipment"}})');
function craft(){
 assert(run('window.PokemonLacosLab117.quote("guard").available&&window.PokemonLacosLab117.preview("guard")&&window.PokemonLacosLab117.start("guard")'));
 assert(!run('window.PokemonLacosLab117.claim()'));
 clock=run('state.lab117.job.end');
 assert(run('window.PokemonLacosLab117.claim()'));
 assert(!run('window.PokemonLacosLab117.claim()'));
}
craft();
assert(run('state.items.guardCharm===3&&state.lab117.stock.resin===0'));
run('Math.random=()=>0;');
assert(run('patrolLaunch129("materials","field1")'));clock=run('state.patrol129.jobs[0].end');id=run('state.patrol129.jobs[0].id');
assert(run('patrolClaim129('+id+')'));
craft();
assert(run('state.items.guardCharm===4&&state.lab117.stock.resin===0&&state.patrol129.mastery.materials===37&&state.lab117.done.filter(x=>x==="guard").length===1'));
run('save();state=normalize(JSON.parse(localStorage.getItem(KEY)));');
assert(run('state.items.guardCharm===4&&patrolRank139("materials").count===37&&patrolRank139("dome").count===5&&valid(state)'));
Date.now=realNow;
console.log('PASS 139: actual affinity-bound roll, receipt-only mastery, legacy history migration, guarantee unchanged, safe suggestions, failed receipt rollback, lab route link and repeat crafting using real patrol materials, old equipment retained.');
