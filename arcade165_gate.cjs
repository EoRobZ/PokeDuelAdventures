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

let clock=Date.now();Date.now=()=>clock;
run('state=blank();state.team=[make(25,20)];state.active=state.team[0].uid;state.campaign.badges=1;state.money=3500;state.captureRules16.restockReserve=500000;state.daycare93.reserve=100000;state.settings.autoCapture=false;busy=false;tab="minigames";save()');
assert(run('arcadeCanSpin130()&&arcadeFunds165(2500).includes("meta de economia")&&arcadeSpin130(()=>0.2)'));
assert.equal(run('state.money'),1000);
timers.get(run('arcadeAnimationTimer130')).fn();
assert(run('arcadeTicketCan132("memory")&&arcadeBuyTicket132("memory","reserve-test",()=>true,()=>{})'));
assert.equal(run('state.money'),0);assert.equal(run('arcadeComplete132("memory","reserve-test")'),'credited');
assert(run('arcadeTicketReason165("flight").includes("Faltam")&&arcadeSpinReason165().includes("faltam")'));
clock+=13000;run('state.money=5000;save();busy=true;battleActionTimer12=12345;globalThis.launch165=0;arcadeBuyTicket132("snack","checkpoint165",()=>true,()=>launch165++);');
assert.equal(run('launch165'),0);assert.equal(run('state.money'),5000);const oldTimer=run('arcadeEntryTimer132');run('busy=false;battleActionTimer12=null;save()');const nextTimer=run('arcadeEntryTimer132');assert.notEqual(nextTimer,oldTimer);assert.equal(timers.get(nextTimer).delay,0);timers.get(nextTimer).fn();assert.equal(run('launch165'),1);assert.equal(run('state.money'),4000);assert.equal(run('arcadeComplete132("snack","checkpoint165")'),'credited');
clock+=13000;run('busy=true;battleActionTimer12=123;arcadeBuyTicket132("runner","close165",()=>true,()=>launch165++);arcadeCancelEntry132();busy=false;battleActionTimer12=null;save()');
assert.equal(run('launch165'),1);assert.equal(run('state.money'),4000);assert.equal(run('state.captureRules16.restockReserve'),500000);assert.equal(run('state.daycare93.reserve'),100000);
run('SAVE99.blocked=true');assert(run('arcadeTicketReason165("memory").includes("save está protegido")&&!arcadeCanSpin130()'));
console.log('165 PASS: manual ticket despite auto reserve, exact debit, safe checkpoint, cancellation, genuine low balance, save protection.');
