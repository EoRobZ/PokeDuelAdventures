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


run('state=blank();state.team=[make(25,18)];state.active=state.team[0].uid;state.settings.autoCapture=true;state.aiItems95.autoRestock=false;state.money=200000000;state.journey=freshJourney13(state);busy=false;state.caught=[16];state.captureRules16.captureDuplicates=true;state.captureRules16.minIV=0;state.captureRules16.minCP=0;save();navigate77("lab");');
assert(run('!scannerUnlocked119()&&window.PokemonLacosLab117.catalog().filter(x=>x.kind==="machineLevel"||x.kind==="ballUpgrade").length===52'));
assert(run('!CAPTURE_ELIGIBLE_BASE18(make(16,10))&&CAPTURE_ELIGIBLE_BASE18(make(19,10))'));
run('state.battle={kind:"wild",enemy:make(16,10),turn:0};');assert(run('captureRadar84().includes("ainda não identificado")&&!captureRadar84().includes("scanner-iv119")'));run('state.battle=null;');
assert(run('allowedBalls24(make(16,10)).includes("ball")'));
act('openScanner119');assert(run('$("main").innerHTML.includes("O primeiro protótipo")&&$("main").innerHTML.includes("Professor Carvalho")'));
task('dexScan119');assert(run('scannerUnlocked119()&&CAPTURE_ELIGIBLE_BASE18(make(16,10))'));
run('state.battle={kind:"wild",enemy:make(16,10),turn:0};');assert(run('captureRadar84().includes("Leitura genética")&&captureRadar84().includes("scanner-iv119")'));run('state.battle=null;');assert(!preview('dexScan119'));run('save();state=normalize(JSON.parse(localStorage.getItem(KEY)));');assert(run('scannerUnlocked119()'));
act('labSection117','ball');assert(run('$("main").innerHTML.includes("52 níveis")'));
assert(!preview('ballBenchL2'));task('ballBench');assert(!preview('ballBenchL3'));
run('state.campaign.badges=1;save();');task('ballBenchL2');task('ballEval');task('ballEvalL2');
assert(run('window.PokemonLacosLab117.machineLevel("ballBench")===2'));
const cost2=run('window.PokemonLacosLab117.quote("ballBenchL3").t.cost');const cost9=run('window.PokemonLacosLab117.quote("ballBenchL9").t.cost');assert(cost9>cost2);
run('state.campaign.badges=2;save();');task('ballData');assert.equal(run('window.PokemonLacosLab117.captureGain(make(16,10),"ball")'),1.005);task('ballDataL2');assert.equal(run('window.PokemonLacosLab117.captureGain(make(16,10),"ball")'),1.01);task('ballDataL3');assert.equal(run('window.PokemonLacosLab117.captureGain(make(16,10),"ball")'),1.015);
run('state.campaign.badges=3;save();');task('ballForge');task('ballForgeL2');
const q=run('window.PokemonLacosLab117.quote("makeBall").t');assert.equal(q.cost,1188);assert.equal(q.qty,11);assert(q.mins<6);
const initial=run('state.items.ball');assert(preview('makeBall'));assert(start('makeBall'));const due=run('state.lab117.job.end');run('save();state=normalize(JSON.parse(localStorage.getItem(KEY)));');assert.equal(run('state.lab117.job.end'),due);finish();assert.equal(run('state.items.ball'),initial+11);task('makeBall');assert.equal(run('state.items.ball'),initial+22);
run('state.campaign.badges=8;state.campaign.league=5;save();');task('ballCal');task('ballCalL2');assert.equal(run('window.PokemonLacosLab117.captureGain(make(16,10),"ultra")'),1.01);
assert.equal(run('window.PokemonLacosLab117.captureGain(make(144,10),"ultra")'),1);
assert.equal(run('captureChance24(make(144,10),"master")'),1);
for(let n=4;n<=12;n++)task('ballDataL'+n);
assert.equal(run('window.PokemonLacosLab117.machineLevel("ballData")'),12);assert.equal(run('window.PokemonLacosLab117.captureGain(make(16,10),"ball")'),1.06);
assert(run('window.PokemonLacosLab117.ballRoom().includes("ballDataAddon.webp")'));assert(!preview('ballDataL12'));
act('machineExpand119','ballData');assert(run('$("main").innerHTML.includes("DOMÍNIO MÁXIMO")'));
run('const legacy119=blank();legacy119.team=[make(25,18)];legacy119.active=legacy119.team[0].uid;legacy119.lab117={schema:1,bench:true,done:["ballBench","ballEval","ballData","ballForge","ballCal"],stock:{alloy:2,resin:1,core:1},job:null};state=normalize(legacy119);');
assert(run('scannerUnlocked119()&&window.PokemonLacosLab117.machineLevel("ballData")===6&&window.PokemonLacosLab117.machineLevel("ballCal")===12&&state.lab117.stock.alloy===2'));
assert.equal(run('window.PokemonLacosLab117.captureGain(make(16,10),"ultra")'),1.06);
run('const oldJob119=blank();oldJob119.team=[make(25,18)];oldJob119.active=oldJob119.team[0].uid;oldJob119.money=200000;oldJob119.lab117={schema:1,bench:false,done:["ballBench","ballEval"],stock:{},job:{id:"ballData",cost:8000,start:Date.now(),end:Date.now()+12*60000}};oldJob119.lab117.job.end=oldJob119.lab117.job.start+12*60000;state=normalize(oldJob119);busy=false;save();state=normalize(JSON.parse(localStorage.getItem(KEY)));');
assert(run('state.lab117.job.legacyRank===6'));finish();assert.equal(run('window.PokemonLacosLab117.machineLevel("ballData")'),6);
assert(run('runtime77.errors.length===0&&state.settings.chain'));
console.log('PASS 119: 52 structured levels; unlocks and future gate; graduated capture bonuses; actual cost/time/quantity; persisted repeated batch; scanner gates duplicate IV and preserves new species; legacy grants scanner and preserves probability; accessory displayed; no duplicate claims.');
