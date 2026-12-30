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
const originalNow=Date.now;let clock=originalNow();Date.now=()=>clock;
run(`
state=blank();let lead=make(4,15);lead.uid='lead103';state.team=[lead];state.active=lead.uid;
let a103=make(16,10),b103=make(17,10),c103=make(25,10),s103=make(16,10,true),t103=make(16,10),d103=make(132,10),r103=make(16,10);
let p103=[a103,b103,c103,s103,t103,d103,r103];p103.forEach((p,i)=>p.uid='p103'+i);
a103.gender27='male';b103.gender27='female';c103.gender27='female';s103.gender27='female';t103.gender27='female';d103.gender27='none';r103.gender27='female';
state.box=p103;state.money=20000;state.favorites=[s103.uid];state.progress37.trade=[t103.uid];state.locked24=[r103.uid];state.settings.chain=true;state.battle={kind:'wild',enemy:make(10,5,false),paused:false,turn:2};tab='daycare';busy=false;render();schedule();const battle103=JSON.stringify(state.battle);
`);
assert(run('daycarePage().includes("creche-patio163")&&daycarePage().includes("Escolha um Pokémon")'));
assert(run('creche103Pool(0).every(p=>![s103.uid,t103.uid,r103.uid,lead.uid].includes(p.uid))'));
assert(run('creche103Pool(0,true).some(p=>p.uid===s103.uid)&&!creche103Pool(0,true).some(p=>p.uid===t103.uid)'));
assert(run('!creche103Host(0,s103.uid)&&!creche103Host(0,t103.uid)'));
run('creche103Choice.set(0,a103.uid);action({dataset:{act:"crecheHost103",id:"0"}});');
assert(run('state.nursery.pairs[0].parents.join()===a103.uid&&state.box.length===7&&state.team.length===1'));
assert(run('creche103Pool(0).some(p=>p.uid===b103.uid)&&creche103Pool(0).some(p=>p.uid===d103.uid)&&!creche103Pool(0).some(p=>p.uid===c103.uid)'));
assert(run('!creche103Host(0,c103.uid)'));
run('creche103Choice.set(0,b103.uid);action({dataset:{act:"crecheHost103",id:"0"}});');
assert(run('state.nursery.pairs[0].parents.length===2&&state.box.length===7&&daycarePage().includes("IV médio estimado")'));
run('action({dataset:{act:"nurseryBreed",id:"0"}});const e103=state.nursery.pairs[0].job;');
assert(run('e103&&e103.lineage93&&Object.keys(e103.lineage93.inherited).length===3&&daycarePage().includes("Transferir ovo")'));
assert(run('!creche103Host(0,d103.uid)'));
clock=run('e103.end');run('action({dataset:{act:"nurseryCollect",id:"0"}})');
assert(run('!state.nursery.pairs[0].job&&state.nursery.incubators[0].lineage93&&state.box.length===7'));
clock=run('state.nursery.incubators[0].end');run('action({dataset:{act:"nurseryHatch",id:"0"}})');
assert(run('state.box.length===8&&state.team.length===1&&!state.nursery.incubators[0]&&state.box.find(p=>p.uid===state.daycare93.lastChild).lineage93'));
assert(run('p103.every(p=>state.box.includes(p))&&daycarePage().includes("Herdado do progenitor")&&JSON.stringify(state.battle)===battle103'));
run('action({dataset:{act:"nurseryRemove",id:"0",uid:a103.uid}});action({dataset:{act:"nurseryRemove",id:"0",uid:b103.uid}});');
assert(run('state.nursery.pairs[0].parents.length===0&&state.box.length===8'));
run('action({dataset:{act:"crecheProtected103",id:"0"}});creche103Choice.set(0,s103.uid);');
ctx.confirm=()=>false;
assert(run('!creche103Host(0,s103.uid)&&state.nursery.pairs[0].parents.length===0'));
ctx.confirm=()=>true;
assert(run('creche103Host(0,s103.uid)&&state.nursery.pairs[0].parents[0]===s103.uid&&state.favorites.includes(s103.uid)'));
run('state.battle=null;save()');
const c2={...ctx,window:{addEventListener(){}}};c2.global=c2;c2.globalThis=c2;vm.createContext(c2);for(const f of files)vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),c2,{filename:f});
assert(vm.runInContext('state.box.length===8&&state.nursery.pairs[0].parents[0]==="p1033"&&state.favorites.includes("p1033")&&state.box.some(p=>p.uid===state.daycare93.lastChild&&p.lineage93)&&valid(state)',c2));
Date.now=originalNow;
console.log('103 PASS: safe and explicit protected selection, filtered compatible partners, valid/invalid host, actual breeding/transfer/hatch, original UIDs unchanged, parent removal, lineage and protected flags preserved on reload.');
// Goal-specific suggestions remain compatible and do not auto-host or select protected parents.
run('state=blank();state.team=[make(25,10)];state.active=state.team[0].uid;state.box=[make(4,12),make(5,18),make(7,12),make(8,18)];const [fa103,fb103,fc103,fd103]=state.box;fa103.gender27="male";fb103.gender27="female";fc103.gender27="male";fd103.gender27="female";[fa103,fb103].forEach(p=>{p.ivs={hp:3,atk:31,def:3,spa:3,spd:3,spe:3};p.hp=maxhp(p);});[fc103,fd103].forEach(p=>{p.ivs={hp:25,atk:5,def:25,spa:25,spd:25,spe:25};p.hp=maxhp(p);});state.caught=[4,25];creche103Goals.clear();');
assert(run('bestNurseryPair93(0).n===7'));
run('creche103Goals.set(0,"atk");');assert(run('bestNurseryPair93(0).n===4&&!state.nursery.pairs[0].parents.length'));
run('creche103Goals.set(0,"dex");');assert(run('bestNurseryPair93(0).n===7&&!state.nursery.pairs[0].parents.length&&daycarePage().includes("Novo registro possível")'));
run('state.favorites=[fc103.uid];');assert(run('bestNurseryPair93(0).n===4&&!bestNurseryPair93(0).parents.some(p=>p.uid===fc103.uid)'));
console.log('PASS 103: alternative nursery goals select suitable families and preserve protected parents; no automatic hosting.');
