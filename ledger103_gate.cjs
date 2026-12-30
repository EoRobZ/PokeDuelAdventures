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


run('action({dataset:{act:"storyMode97",id:"journal"}});action({dataset:{act:"starter",n:"4"}});state.money=10000;save();const baseRows103=ledgerState103().rows.length;const oldMoney103=state.money;');
run('action({dataset:{act:"buy",item:"ball",count:"5"}});');
assert(run('state.money===oldMoney103-5*ITEMS.ball.cost&&ledgerState103().rows.at(-1).delta===-5*ITEMS.ball.cost&&ledgerState103().rows.at(-1).category==="Mercado manual"'));
run('const rowsBefore103=ledgerState103().rows.length;save();save();');
assert(run('ledgerState103().rows.length===rowsBefore103'));
run('state.captureRules16.autoRestock=true;state.captureRules16.restockReserve=500;state.captureRules16.restockBallTrigger=5;state.captureRules16.restockBallTarget=10;state.items.ball=0;restockItems24(["ball"]);');
assert(run('ledgerState103().rows.at(-1).category==="Reposição automática"'));
run('const snapLedger103=JSON.stringify(state.ledger103);save();state=normalize(JSON.parse(localStorage.getItem(KEY)));save();');
assert(run('JSON.stringify(state.ledger103)===snapLedger103'));
run('state.money+=800;save();');
assert(run('ledgerState103().rows.at(-1).delta===800&&ledgerPanel103().includes("Entradas registradas")&&bag().includes("Extrato de moedas")'));
console.log('PASS 103: actual market and auto-restock recorded nets, no duplicate checkpoints, reload preserves ledger, no cash manipulation.');
run('const goalMoney103=state.money;action({dataset:{act:"ledgerReserve103",n:"500000"}});');
assert(run('state.money===goalMoney103&&state.captureRules16.restockReserve===500000&&careReserve93()>=500000&&ledgerReservePanel103().includes("500.000")'));
console.log('PASS 103: optional reserve goal changes only automation limits, not wallet or items.');
