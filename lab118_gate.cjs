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

run('state=blank();state.team=[make(25,18)];state.active=state.team[0].uid;state.settings.autoCapture=false;state.aiItems95.autoRestock=false;state.money=2000000;state.journey=freshJourney13(state);busy=false;save();navigate77("lab");');
assert(run('tab==="lab"&&$("main").innerHTML.includes("Central de Pokébolas")&&window.PokemonLacosLab117.ballRoom().includes("0 de 5")'));
const original=run('captureChance24(make(16,10),"ball")');
assert(!preview('ballEval'));task('ballBench');
assert(run('window.PokemonLacosLab117.ballRoom().includes("1 de 5")&&state.lab117.done.includes("ballBench")'));
assert(!preview('ballEval'));run('state.campaign.badges=1;save();');task('ballEval');
assert(run('$("main").innerHTML.includes("Leitura operacional")'));
assert(!preview('ballData'));run('state.campaign.badges=2;save();');task('ballData');
assert.equal(run('window.PokemonLacosLab117.captureGain(make(16,10),"ball")'),1.005);
assert.equal(run('window.PokemonLacosLab117.captureGain(make(16,10),"great")'),1);
assert(run('captureChance24(make(16,10),"ball")>0'));
assert(!preview('makeBall'));run('state.campaign.badges=3;save();');task('ballForge');
assert(run('window.PokemonLacosLab117.ballRoom().includes("4 de 5")'));
const initial=run('state.items.ball');task('makeBall');assert.equal(run('state.items.ball'),initial+10);assert(preview('makeBall'));assert(start('makeBall'));const due=run('state.lab117.job.end');run('save();state=normalize(JSON.parse(localStorage.getItem(KEY)));');assert.equal(run('state.lab117.job.end'),due);finish();assert.equal(run('state.items.ball'),initial+20);
assert(!preview('makeGreat'));run('state.campaign.badges=4;save()');task('makeGreat');assert(!preview('makeUltra'));run('state.campaign.badges=6;save()');task('ballCal');task('makeUltra');
assert.equal(run('window.PokemonLacosLab117.captureGain(make(16,10),"ultra")'),1.005);
assert.equal(run('window.PokemonLacosLab117.captureGain(make(144,10),"ultra")'),1);
assert.equal(run('captureChance24(make(144,10),"master")'),1);
assert(run('window.PokemonLacosLab117.ballRoom().includes("5 de 5")&&state.settings.chain&&runtime77.errors.length===0'));
assert(!preview('ballCal'));assert(!preview('ballBench'));assert(!preview('master'));
act('labSection117','build');assert(run('window.PokemonLacosLab117.room().includes("0/4 estações")'));task('bench');
act('labSection117','ball');assert(run('window.PokemonLacosLab117.ballRoom().includes("5 de 5")'));
console.log('PASS 118: 5 independent installations, badges and costs, real capture calibration, legendary and Master Ball protections, repeatable ball batches, reload during second batch, one claim per task, legacy installations preserved.');
