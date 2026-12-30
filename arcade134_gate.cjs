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

let clock=Date.now();Date.now=()=>clock;
const act=(a,id)=>run('action('+JSON.stringify({dataset:{act:a,id}})+')');

run('state=blank();state.team=[make(25,20)];state.active=state.team[0].uid;ensureProfile().name="QA";state.campaign.badges=1;state.settings.autoCapture=false;state.aiItems95.autoRestock=false;state.money=100000;state.journey=freshJourney13(state);busy=false;save();navigate77("minigames");');
assert(run('window.arcadeMiniGames132.length===5&&window.arcadeMiniGames132.includes("defense")&&window.arcadeMiniGames132.includes("flight")'));
const hub=run('arcadeHub132()');assert(hub.includes('Duelo da Fortaleza')&&hub.includes('Ajude Pidgeot')&&hub.includes('1–7 fichas'));
const campaign=run('JSON.stringify({team:state.team,box:state.box,journey:state.journey,settings:state.settings,campaign:state.campaign})');
function ticket(kind,id){clock+=13000;assert(run('arcadeBuyTicket132('+JSON.stringify(kind)+','+JSON.stringify(id)+',()=>true,()=>{})'))}
function complete(kind,id,n){return run('arcadeComplete132('+JSON.stringify(kind)+','+JSON.stringify(id)+','+n+')')}
ticket('defense','duelwin');assert.equal(run('state.money'),99000);assert.equal(complete('defense','duelwin',3),'credited');assert.equal(run('state.arcade130.tokens'),3);assert.equal(complete('defense','duelwin',3),'duplicate');assert.equal(run('state.arcade130.tokens'),3);
ticket('defense','duelloss');assert.equal(complete('defense','duelloss',1),'credited');assert.equal(run('state.arcade130.tokens'),4);
ticket('snack','snack134');assert.equal(complete('snack','snack134',3),'failed');assert.equal(complete('snack','snack134',1),'credited');
ticket('flight','flight134');assert.equal(complete('flight','flight134',1),'credited');assert.equal(run('state.arcade130.flights'),1);
const beforeQueue=run('state.arcade130.tokens');ticket('defense','duelqueue');run('busy=true;battleActionTimer12=123456;');assert.equal(complete('defense','duelqueue',2),'pending');assert.equal(run('state.arcade130.tokens'),beforeQueue);assert.equal(run('arcadePendingRewards132()[0].amount'),2);assert.equal(complete('defense','duelqueue',3),'pending');
run('busy=false;battleActionTimer12=null;arcadeFlush132()');assert.equal(run('state.arcade130.tokens'),beforeQueue+2);assert.equal(run('arcadePendingRewards132().length'),0);assert.equal(complete('defense','duelqueue',2),'duplicate');
ticket('memory','legacyQueue');run('busy=true;battleActionTimer12=123;arcadeWriteRewards132([{id:"legacyQueue",kind:"memory",owner:state.profile.id}]);busy=false;battleActionTimer12=null;');const legacyBefore=run('state.arcade130.tokens');run('arcadeFlush132()');assert.equal(run('state.arcade130.tokens'),legacyBefore+1);
clock+=13000;run('state.arcade130.tokens=999998;save()');assert(!run('arcadeTicketCan132("defense")'));assert(!run('arcadeTicketCan132("memory")'));run('state.arcade130.tokens=999990;save()');assert(run('arcadeTicketCan132("memory")'));run('state.arcade130.tokens=10;save()');
assert.equal(run('JSON.stringify({team:state.team,box:state.box,journey:state.journey,settings:state.settings,campaign:state.campaign})'),campaign);
console.log('134 PASS: native registrations, fixed Pidgeot, defense 1–3, invalid bonus rejection, legacy queue migration, paid and queued reward exactly once, cap and campaign unchanged.');
