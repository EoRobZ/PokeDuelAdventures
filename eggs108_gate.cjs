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
run('state=blank();let lead108=make(4,30);lead108.uid="lead108";state.team=[lead108];state.active=lead108.uid;let father108=make(16,20),mother108=make(17,20);father108.uid="father108";mother108.uid="mother108";father108.gender27="male";mother108.gender27="female";father108.ivs=Object.fromEntries(STAT_KEYS73.map(k=>[k,5]));mother108.ivs=Object.fromEntries(STAT_KEYS73.map(k=>[k,25]));father108.hp=maxhp(father108);mother108.hp=maxhp(mother108);state.box=[father108,mother108];state.money=20000;state.nursery.pairs[0].parents=[father108.uid,mother108.uid];state.settings.chain=true;tab="daycare";busy=false;ensureProfile();state.battle=null;');
assert(run('daycarePage().includes("Três graus de ovos")&&daycarePage().includes("Qualidade genética possível")&&!daycarePage().includes("Para ovos comuns; não é uma garantia")'));
assert(run('rollGrade108(0)==="common"&&rollGrade108(.849999)==="common"&&rollGrade108(.85)==="rare"&&rollGrade108(.979999)==="rare"&&rollGrade108(.98)==="exceptional"'));
assert(run('eggShiny108(father108,mother108,"common")===1/512&&eggShiny108(father108,mother108,"rare")===1.5/512&&eggShiny108(father108,mother108,"exceptional")===2/512'));
assert(run('eggShiny108({...father108,shiny:true},{...mother108,shiny:true},"exceptional")===1/64'));
assert(run('eggIVMean108(father108,mother108,"exceptional")>eggIVMean108(father108,mother108,"rare")&&eggIVMean108(father108,mother108,"rare")>eggIVMean108(father108,mother108,"common")'));
run('Math.random=(()=>{let a=90210;return ()=>{a=(Math.imul(a,1664525)+1013904223)>>>0;return a/4294967296;}})();let counts108={common:0,rare:0,exceptional:0};for(let j=0;j<10000;j++)counts108[rollGrade108()]++;');
assert(run('counts108.common>8300&&counts108.common<8700&&counts108.rare>1150&&counts108.rare<1450&&counts108.exceptional>150&&counts108.exceptional<250'));
assert(run(`(['common','rare','exceptional'].every(key=>{
 for(let i=0;i<300;i++){
  const r=eggIV108(father108,mother108,key),g=grade108(key),inherited=Object.keys(r.inherited);
  if(inherited.length!==3||!allIV73(r.ivs)||!inherited.every(k=>r.ivs[k]===(r.inherited[k]?mother108:father108).ivs[k])||!STAT_KEYS73.filter(k=>!inherited.includes(k)).every(k=>r.ivs[k]>=g.floor))return false;
 }return true;
}))`));
assert(run('geneticEgg27(father108,mother108,150,Date.now())===null'));
const actualCounts=run('JSON.stringify(counts108)');
run('Math.random=()=>.99;action({dataset:{act:"nurseryBreed",id:"0"}});let e108=state.nursery.pairs[0].job;');
assert(run('e108.eggGrade108==="exceptional"&&e108.n===16&&e108.lineage93.eggGrade108==="exceptional"&&e108.shiny===false&&Object.values(e108.evs).every(x=>x===0)'));
assert(run('daycarePage().includes("Grau do ovo")&&daycarePage().includes("Excepcional")&&!daycarePage().includes("Herdado do progenitor")'));
run('let gradePayload108=JSON.stringify({ivs:e108.ivs,lineage:e108.lineage93,shiny:e108.shiny,n:e108.n,grade:e108.eggGrade108});save();state=normalize(JSON.parse(localStorage.getItem(KEY)));');
assert(run('JSON.stringify({ivs:state.nursery.pairs[0].job.ivs,lineage:state.nursery.pairs[0].job.lineage93,shiny:state.nursery.pairs[0].job.shiny,n:state.nursery.pairs[0].job.n,grade:state.nursery.pairs[0].job.eggGrade108})===gradePayload108'));
clock=run('state.nursery.pairs[0].job.end');run('action({dataset:{act:"nurseryCollect",id:"0"}});');
assert(run('state.nursery.incubators[0].eggGrade108==="exceptional"&&state.nursery.incubators[0].lineage93.eggGrade108==="exceptional"&&daycarePage().includes("egg108-egg-exceptional")'));
run('save();state=normalize(JSON.parse(localStorage.getItem(KEY)));');
assert(run('JSON.stringify({ivs:state.nursery.incubators[0].ivs,lineage:state.nursery.incubators[0].lineage93,shiny:state.nursery.incubators[0].shiny,n:state.nursery.incubators[0].n,grade:state.nursery.incubators[0].eggGrade108})===gradePayload108'));
clock=run('state.nursery.incubators[0].end');run('Math.random=(()=>{let x=7765;return ()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296;}})();const babies108=state.profile.metrics.eggsHatched;action({dataset:{act:"nurseryHatch",id:"0"}});');
assert(run('!state.nursery.incubators[0]&&state.box.length===3&&state.box.some(p=>p.uid===state.daycare93.lastChild&&p.eggGrade108==="exceptional"&&p.lineage93.eggGrade108==="exceptional"&&JSON.stringify(p.ivs)===JSON.stringify(JSON.parse(gradePayload108).ivs))&&state.nursery.pairs[0].parents.length===2&&state.profile.metrics.eggsHatched===babies108+1'));
assert(run('daycarePage().includes("Grau de nascimento")&&daycarePage().includes("Herdado do progenitor")&&state.team[0].uid==="lead108"'));
run('action({dataset:{act:"details",uid:state.daycare93.lastChild}})');assert(run('$("modal").innerHTML.includes("egg108-dossier")&&$("modal").innerHTML.includes("Excepcional")'));
run('action({dataset:{act:"nurseryHatch",id:"0"}});save();state=normalize(JSON.parse(localStorage.getItem(KEY)));');
assert(run('state.box.length===3&&state.profile.metrics.eggsHatched===babies108+1&&state.box.find(p=>p.uid===state.daycare93.lastChild).eggGrade108==="exceptional"'));
run('const old108={n:16,shiny:false,bond:11,start:Date.now()-1000,end:Date.now(),ivs:JSON.parse(gradePayload108).ivs,evs:evsFor73({}),genetic27:true,nature27:"hardy"};state.nursery.incubators[0]=old108;save();state=normalize(JSON.parse(localStorage.getItem(KEY)));');
assert(run('!state.nursery.incubators[0].eggGrade108&&JSON.stringify(state.nursery.incubators[0].ivs)===JSON.stringify(old108.ivs)&&daycarePage().includes("Grau não registrado")'));
run('action({dataset:{act:"nurseryHatch",id:"0"}})');
assert(run('state.box.length===4&&state.profile.metrics.eggsHatched===babies108+2&&!state.box.find(p=>p.uid===state.daycare93.lastChild).eggGrade108&&state.nursery.pairs[0].parents.length===2'));
run('save()');const reloaded={...ctx,window:{addEventListener(){}}};vm.createContext(reloaded);for(const f of files)vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),reloaded,{filename:f});
assert(vm.runInContext('valid(state)&&state.box.length===4&&state.box.some(p=>p.eggGrade108==="exceptional"&&p.lineage93.eggGrade108==="exceptional")&&state.nursery.pairs[0].parents.length===2',reloaded));
Date.now=realNow;
console.log('108 PASS: grades boundaries/distribution '+actualCounts+', inherited 3 loci, bounded shiny odds, IV floors, actual breeding/transfer/hatch, grade/lineage persisted, legacy eggs unchanged, no double hatch or legendary species.');
