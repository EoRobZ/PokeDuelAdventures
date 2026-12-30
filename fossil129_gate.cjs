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
assert(scripts.includes('patrol129.js')&&scripts.includes('fossil129.js'),'actual index integration required');
for(const f of scripts)vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx,{filename:f});
const run=s=>vm.runInContext(s,ctx);
const act=(a,id,kind)=>run('action('+JSON.stringify({dataset:{act:a,id,kind}})+')');
const research=id=>{assert(act('fossilPreview129',id,'research'));assert(act('fossilStart129',id,'research'));};
const restore=id=>{assert(act('fossilPreview129',id,'restore'));assert(act('fossilStart129',id,'restore'));};
const api='window.PokemonLacosFossil129';
function earnFossil(id){
 assert(run('patrolPreview129('+JSON.stringify(id)+',state.box[0].uid)'));
 assert(run('(()=>{const old=Math.random;Math.random=()=>0;try{return action({dataset:{act:"patrolConfirm129"}})}finally{Math.random=old}})()'));
 assert(run('patrolState129().jobs.some(j=>j.trail==='+JSON.stringify(id)+')'));
 assert(run('(()=>{const j=patrolState129().jobs.find(x=>x.trail==='+JSON.stringify(id)+'),old=Date.now;Date.now=()=>j.end+1;try{return action({dataset:{act:"patrolClaim129",id:String(j.id)}})}finally{Date.now=old}})()'));
 assert(run('patrolStock129()['+JSON.stringify(id)+']===1'));
}
function finish(){assert(!act('fossilClaim129'),'no early claim');assert(run('(()=>{const old=Date.now,end=state.fossil129.job.end+1;Date.now=()=>end;try{return action({dataset:{act:"fossilClaim129"}})}finally{Date.now=old}})()'));assert(!act('fossilClaim129'),'claim once');}
run('state=blank();state.team=[make(4,20)];state.active=state.team[0].uid;state.money=1000000;state.settings.chain=false;state.campaign.badges=0;state.battle=null;busy=false;tab="lab";save()');
assert(run('patrolStock129().dome===0&&patrolStock129().amber===0'));
assert(!act('fossilStart129','scanner','research'));assert(!act('fossilPreview129','scanner','research'));
assert(!act('fossilPreview129','dome','restore'));assert(!act('fossilPreview129','amber','restore'));
run('state.campaign.badges=1;save()');
research('scanner');assert(run('state.money===997500&&state.fossil129.job.kind==="research"'));
assert(!act('fossilPreview129','scanner','research'));finish();
assert(run('state.fossil129.levels.scanner===1'));
assert(!act('fossilPreview129','reconstructor','research'));assert(!act('fossilPreview129','incubator','research'));
run('state.campaign.badges=3;save()');research('reconstructor');finish();
assert(run('state.fossil129.levels.reconstructor===1'));
assert(!act('fossilPreview129','dome','restore'),'no fossil material');
// Launch and claim the real patrol transaction to obtain the material.
run('state.box.push(make(19,5));save()');earnFossil('dome');
restore('dome');assert(run('patrolStock129().dome===0&&state.fossil129.job.mon.n===140&&state.fossil129.job.mon.lv===5&&allIV73(state.fossil129.job.mon.ivs)'));
assert(!act('fossilPreview129','dome','restore'));assert(!act('fossilStart129','dome','restore'));assert(!act('fossilClaim129'));
const planned=JSON.parse(run('JSON.stringify(state.fossil129.job.mon)'));
run('state.clockOffset+=999999999999;save()');assert(!act('fossilClaim129'),'world clock cannot bypass real deadline');
run('state=normalize(JSON.parse(localStorage.getItem(KEY)))');assert.deepStrictEqual(JSON.parse(run('JSON.stringify(state.fossil129.job.mon)')),planned);
assert(run('patrolStock129().dome===0'));
finish();
assert(run('state.box.length===2&&state.box[1].uid==='+JSON.stringify(planned.uid)+'&&state.box[1].fossilOrigin129==="dome"&&state.caught.includes(140)&&state.fossil129.restored.dome===1'));
assert.deepStrictEqual(JSON.parse(run('JSON.stringify(state.box[1].ivs)')),planned.ivs);
assert(run('state.box[1].nature27==='+JSON.stringify(planned.nature27)+'&&state.box[1].shiny==='+planned.shiny));
assert(!act('fossilPreview129','amber','restore'));run('state.campaign.badges=5;save()');research('incubator');finish();
earnFossil('amber');restore('amber');assert(run('state.fossil129.job.mon.n===142&&patrolStock129().amber===0'));
const amberUid=run('state.fossil129.job.mon.uid');
// full PC blocks delivery even if material already consumed legitimately, and preserves pending result
run('while(state.box.length<1000)state.box.push(make(19,5));save()');assert(!run('(()=>{const old=Date.now;Date.now=()=>state.fossil129.job.end+1;try{return action({dataset:{act:"fossilClaim129"}})}finally{Date.now=old}})()'));
assert(run('state.box.length===1000&&state.fossil129.job.mon.uid==='+JSON.stringify(amberUid)));
run('state.box.pop();save()');finish();assert(run('state.box.some(p=>p.uid==='+JSON.stringify(amberUid)+'&&p.n===142)&&state.caught.includes(142)&&state.fossil129.restored.amber===1'));
run('state.box.splice(2);state.campaign.badges=8;save()');
research('scanner');finish();research('scanner');finish();assert(run('state.fossil129.levels.scanner===3'));
research('reconstructor');finish();research('reconstructor');finish();
earnFossil('dome');restore('dome');assert(run('state.fossil129.job.end-state.fossil129.job.start===1890000&&Object.values(state.fossil129.job.mon.ivs).every(x=>x>=6)'));
// Restore from an actual exported local checkpoint using the real full index bootstrap.
const raw=local.get(run('KEY')),ctx2={...ctx,window:{addEventListener(){}}};ctx2.global=ctx2;ctx2.globalThis=ctx2;vm.createContext(ctx2);
for(const f of scripts)vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx2,{filename:f});
assert.deepStrictEqual(JSON.parse(vm.runInContext('JSON.stringify(state.fossil129.job.mon)',ctx2)),JSON.parse(run('JSON.stringify(state.fossil129.job.mon)')));
assert.equal(vm.runInContext('patrolStock129().dome',ctx2),0);
finish();
// Failed persistence must restore spent fossil, job and money.
earnFossil('dome');assert(act('fossilPreview129','dome','restore'));
assert(run('(()=>{const old=localStorage.setItem,m=state.money;localStorage.setItem=(k,v)=>{if(k===KEY)throw Error("simulated failure");return old(k,v)};try{return !action({dataset:{act:"fossilStart129",id:"dome",kind:"restore"}})&&patrolStock129().dome===1&&!state.fossil129.job&&state.money===m}finally{localStorage.setItem=old}})()'));
assert(act('fossilPreview129','dome','restore'));assert(run('(()=>{const old=Math.random;Math.random=()=>0;try{return action({dataset:{act:"fossilStart129",id:"dome",kind:"restore"}})}finally{Math.random=old}})()'));
assert(run('state.fossil129.job.mon.shiny===true'));
const keep=run('state.fossil129.job.mon.uid'),size=run('state.box.length');
assert(run('(()=>{const old=localStorage.setItem,time=Date.now;localStorage.setItem=(k,v)=>{if(k===KEY)throw Error("simulated failure");return old(k,v)};Date.now=()=>state.fossil129.job.end+1;try{return !action({dataset:{act:"fossilClaim129"}})}finally{localStorage.setItem=old;Date.now=time}})()'));
assert(run('state.fossil129.job.mon.uid==='+JSON.stringify(keep)+'&&state.box.length==='+size+'&&!state.box.some(p=>p.uid==='+JSON.stringify(keep)+')'));
finish();
assert(run('state.shinyCaught.includes(140)&&state.shinySeen24.includes(140)&&state.dexNew.includes("shiny:140")&&state.box.some(p=>p.uid==='+JSON.stringify(keep)+'&&p.shiny&&p.fossilOrigin129==="dome")'));
run('save();state=normalize(JSON.parse(localStorage.getItem(KEY)))');
assert(run('state.box.some(p=>p.uid==='+JSON.stringify(keep)+'&&p.shiny&&p.fossilOrigin129==="dome")&&state.shinyCaught.includes(140)&&state.caught.includes(140)'));
assert(run('monCard(state.box.find(p=>p.uid==='+JSON.stringify(keep)+'),false).includes("Restauração genética")'));
act('labSection117','sim');assert(run('labPage105().includes("Laboratório da Vida Antiga")&&labPage105().includes("Abrir Patrulhas")'));
assert(run('labPage105().includes("Simulador")||labPage105().includes("Projeção individual")'));
assert(run('valid(state)&&runtime77.errors.length===0'));
console.log('PASS 129 fossil: badge and material gates, timed research, no early/double claim, actual fossil debit, exact pre-roll persisted, world clock does not alter restoration, full-PC preservation, both species recorded, upgrades affect real IV floor/time, genetics sector preserved.');
