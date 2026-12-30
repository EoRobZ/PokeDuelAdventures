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

const act=(a,id)=>run('action('+JSON.stringify({dataset:{act:a,id}})+')');
const preview=id=>act('labPreview117',id),start=id=>act('labStart117',id),claim=()=>act('labClaim117');
function finish(){assert(!claim(),'cannot claim early');assert(run('(()=>{const old=Date.now,end=state.lab117.job.end+1;Date.now=()=>end;try{return window.PokemonLacosLab117.claim()}finally{Date.now=old}})()'));assert(!claim(),'claim once');}
function task(id){assert(preview(id),'preview '+id);assert(start(id),'start '+id);finish();}
run('state=blank();state.team=[make(25,18)];state.active=state.team[0].uid;state.settings.autoCapture=false;state.aiItems95.autoRestock=false;state.money=800;state.journey=freshJourney13(state);busy=false;save();navigate77("lab");');
act("labSection117","build");
assert(run('tab==="lab"&&$("main").innerHTML.includes("0/4 estações")&&$("main").innerHTML.includes("Construa seu laboratório")'));
assert(!preview('bench'));assert(run('state.money===800'));
run('state.money=5000000;save();');
assert(preview('bench'));act('labCancel117');assert(!start('bench'));assert.equal(run('state.money'),5000000);
assert(preview('bench'));run('busy=true');assert(!start('bench'));run('busy=false');assert(start('bench'));assert.equal(run('state.money'),4998800);
assert(run('state.lab117.job.id==="bench"&&state.lab117.job.end-state.lab117.job.start===120000&&!state.lab117.bench'));
assert(!preview('materials'));assert(!start('bench'));
const deadline=run('state.lab117.job.end'),money=run('state.money');
run('state.speed=3;save();state=normalize(JSON.parse(localStorage.getItem(KEY)));');
assert.equal(run('state.lab117.job.end'),deadline);assert.equal(run('state.money'),money);assert(run('state.settings.chain'));
finish();assert(run('state.lab117.bench&&window.PokemonLacosLab117.room().includes("1/4 estações")'));assert(!preview('bench'));
act('labStation117','bench');assert(run('$("main").innerHTML.includes("Compostos do Vale")'));
task('materials');assert(run('state.lab117.stock.alloy===2&&state.lab117.stock.resin===1'));
assert(!preview('guard'));run('state.campaign.badges=1;save()');const guard=run('state.items.guardCharm');task('guard');assert.equal(run('state.items.guardCharm'),guard+1);assert(run('state.lab117.stock.alloy===1&&state.lab117.stock.resin===0'));
assert(preview('tier1'));assert(start('tier1'));assert(run('projectLevel104("lab")===0'));finish();assert(run('projectLevel104("lab")===1&&window.PokemonLacosLab117.room().includes("2/4 estações")'));
run('state.campaign.badges=3;save()');task('circuits');assert(run('state.lab117.stock.alloy===3&&state.lab117.stock.core===2'));task('power');task('speed');assert(run('state.lab117.stock.core===0&&state.lab117.stock.alloy===1&&state.items.powerCharm>0&&state.items.speedCharm>0'));
run('state.patrol129.mastery.materials=3;save()');task('blueA');assert(!preview('blueB'));task('tier2');run('state.campaign.badges=4;save()');assert(!preview('blueB'));
run('state.expedition106.records.usina.surveyClaimed=true;save()');task('blueB');
run('state.campaign.badges=6;save()');task('tier3');assert(run('window.PokemonLacosLab117.room().includes("4/4 estações")'));assert(!preview('blueC'));assert(!preview('master'));
run('state.campaign.badges=8;state.campaign.league=5;state.expedition106.records.caverna.surveyClaimed=true;state.expedition106.records.arquipelago.surveyClaimed=true;save()');task('blueC');
assert(!preview('master'),'eight fragments now required');
act('labSection117','blueprints');assert(run('$("main").innerHTML.includes("3/8 FRAGMENTOS")'));
const legacy=run('JSON.stringify(state)');
run('state=normalize(JSON.parse('+JSON.stringify(legacy)+'));save()');
assert(run('["blueA","blueB","blueC"].every(id=>state.lab117.done.includes(id))'));
run('state.patrol129.mastery.mine=10;state.patrol129.mastery.crystal=15;state.patrol129.mastery.dome=5;state.patrol129.mastery.amber=5;state.expedition106.records.safari.surveyClaimed=true;state.caught=Array.from({length:100},(_,i)=>i+1);state.lab117.stock={alloy:40,resin:40,core:40};save()');
for(const id of ['blueD','blueE','blueF','blueG','blueH']){assert(!preview('master'));task(id)}
act('labSection117','blueprints');assert(run('$("main").innerHTML.includes("8/8 FRAGMENTOS")'));
const masters=run('state.items.master');assert(preview('master'));assert(start('master'));assert(!claim());run('save();state=normalize(JSON.parse(localStorage.getItem(KEY)));');
const oldSet=ctx.localStorage.setItem;
ctx.localStorage.setItem=(k,v)=>{if(k===run('KEY'))throw Error('mock write failure');oldSet(k,v)};
assert(!run('(()=>{const old=Date.now,end=state.lab117.job.end+1;Date.now=()=>end;try{return window.PokemonLacosLab117.claim()}finally{Date.now=old}})()'));
assert(run('state.lab117.job.id==="master"&&!state.lab117.done.includes("master")'));assert.equal(run('state.items.master'),masters);ctx.localStorage.setItem=oldSet;
finish();assert.equal(run('state.items.master'),masters+1);assert(!preview('master'));run('save();state=normalize(JSON.parse(localStorage.getItem(KEY)));');assert.equal(run('state.items.master'),masters+1);assert(!claim());assert(!preview('master'));
act('labSection117','blueprints');assert(run('$("main").innerHTML.includes("8/8 FRAGMENTOS")&&$("main").innerHTML.includes("Projeto Master Ball")'));
act('labSection117','sim');assert(run('$("main").innerHTML.includes("Projeção individual")'));
assert(run('state.settings.chain&&runtime77.errors.length===0'));
run('const legacyLab117=blank();legacyLab117.projects104.levels.lab=2;delete legacyLab117.lab117;state=normalize(legacyLab117);');assert(run('projectLevel104("lab")===2&&state.lab117.bench&&window.PokemonLacosLab117.room().includes("3/4 estações")'));
console.log('PASS 117: real installation, no early claim, one queue, cancellation, safe save/reload and offline clock, equipment output and costs, all 8 fragments, exact one Master Ball, failed claim rollback, tab navigation and legacy installed tiers.');

// Paid legacy prototype and already completed legacy prototype remain valid without auto-granting another.
run('state=normalize(JSON.parse('+JSON.stringify(legacy)+'));state.lab117.job={id:"master",cost:150000,start:Date.now(),end:Date.now()+7200000};save();state=normalize(JSON.parse(localStorage.getItem(KEY)))');
assert(run('state.lab117.job.id==="master"'));const oldMasterCount=run('state.items.master');
finish();assert.equal(run('state.items.master'),oldMasterCount+1);assert(!preview('master'));
act('labSection117','blueprints');assert(run('$("main").innerHTML.includes("Protótipo fabricado na versão anterior")'));
