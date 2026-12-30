const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert');
const root=path.resolve(process.argv[2]),v=Number(path.basename(root).replace('base',''));
const els=new Map(),timers=new Map(),local=new Map(),listeners={};let timerId=1;
class FakeClassList{add(){}remove(){}toggle(){}contains(){return false}}
class FakeEl{constructor(id=''){this.id=id;this.innerHTML='';this.textContent='';this.dataset={};this.style={setProperty(){}};this.classList=new FakeClassList();this.value='';this.checked=false;this.disabled=false;this.files=[];this.scrollTop=0;this.selectionStart=0;this.selectionEnd=0;}addEventListener(){}focus(){}setSelectionRange(){}click(){}closest(){return null}setAttribute(){}getAttribute(){return null}removeAttribute(){}querySelector(){return null}querySelectorAll(){return []}}
const document={hidden:false,body:new FakeEl('body'),getElementById(id){if(!els.has(id))els.set(id,new FakeEl(id));return els.get(id)},querySelectorAll(){return []},querySelector(){return null},addEventListener(k,f,capture){(listeners[k]??=[]).push({f,capture:!!capture})},createElement(){return new FakeEl()},};
class Image{set src(v){this._src=v;}get src(){return this._src}}
class Audio{constructor(src){this.src=src;this.paused=true;this.volume=1;}play(){this.paused=false;return Promise.resolve();}pause(){this.paused=true;}addEventListener(){}}
const ctx={console,document,window:{addEventListener(){}},Image,Audio,localStorage:{getItem:k=>local.get(k)||null,setItem:(k,v)=>local.set(k,v),removeItem:k=>local.delete(k)},setTimeout:(fn,delay=0)=>{const id=timerId++;timers.set(id,{fn,delay});return id},clearTimeout:id=>timers.delete(id),setInterval:()=>0,clearInterval:()=>{},Date,Math,JSON,Object,Array,Set,Map,Number,String,Boolean,RegExp,Error,Blob,URL,Intl,performance:{now:()=>0},confirm:()=>true};
ctx.global=ctx;ctx.globalThis=ctx;vm.createContext(ctx);
const scripts=[...fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
for(const f of scripts)vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx,{filename:f});
const run=s=>vm.runInContext(s,ctx);
// Dispatch real registered handlers with DOM-style capture-before-bubble ordering.
function event(type,target,transfer=null,extra={}){
 const e={target,dataTransfer:transfer,prevented:false,stopped:false,preventDefault(){this.prevented=true},stopImmediatePropagation(){this.stopped=true},...extra};
 const handlers=listeners[type]||[];
 for(const {f} of [...handlers.filter(x=>x.capture),...handlers.filter(x=>!x.capture)]){f(e);if(e.stopped)break}
 return e;
}
function node(dataset={},ancestor=null,tag='div'){
 return {dataset,disabled:false,classList:new FakeClassList(),closest(sel){
  if(sel==='[data-mon]'&&this.dataset.mon!==undefined||sel==='[data-drop]'&&this.dataset.drop!==undefined||sel==='[data-slot78]'&&this.dataset.slot78!==undefined||sel==='[data-tab]'&&this.dataset.tab!==undefined||sel==='[data-act],[data-tab]'&&(this.dataset.act!==undefined||this.dataset.tab!==undefined)||sel==='button,input,select,a,label,[data-act]'&&(tag==='button'||this.dataset.act!==undefined))return this;
  return ancestor?.closest(sel)||null;
 }};
}
function transfer(){const map=new Map();return {effectAllowed:'',dropEffect:'',setData(k,v){map.set(k,v)},getData:k=>map.get(k)||''};}
function drag(uid,origin,targetZone,targetUid='',slot=-1){
 const fromZone=node({drop:origin}),destZone=node({drop:targetZone}),source=node({mon:uid,origin},fromZone),dst=targetUid?node({mon:targetUid,origin:targetZone,...(slot>=0?{slot78:String(slot)}:{})},destZone):slot>=0?node({slot78:String(slot)},destZone):destZone;
 const data=transfer(),a=event('dragstart',source,data),b=event('dragover',dst,data);
 if(!a.prevented&&b.prevented)event('drop',dst,data);
 event('dragend',source,data);return {a,b,data};
}
function clickAct(act,data,card=null){event('click',node({act,...data},card,'button'))}
run('let seed78test=104;Math.random=()=>{seed78test=(seed78test*1664525+1013904223)>>>0;return seed78test/4294967296};state=blank();state.team=[1,4,7,25,16,52].map((n,i)=>{const p=make(n,20);p.uid="team"+i;return p});state.active="team0";state.box=[17,54,133,92].map((n,i)=>{const p=make(n,20);p.uid="pc"+i;return p});state.box[0].held27="powerCharm";state.box[0].evs.atk=110;state.favorites=["team0","pc0"];state.locked24=["pc0"];state.money=4000;state.settings.chain=false;state.journey.paused=true;busy=false;state.battle=null;tab="team";render();save();const firstPC78=state.box[0],firstTeam78=state.team[0];');
assert(run('team().includes("transfer-banner78")&&team().includes("data-slot78=\\"0\\"")&&team().includes("Abrir ficha")&&team().includes("Equipamento")'));
let dr=drag('pc0','box','team','team0',0);
assert(dr.a.stopped&&dr.b.prevented&&dr.data.effectAllowed==='move');
assert(run('state.team[0]===firstPC78&&state.box[0]===firstTeam78&&state.active==="pc0"&&state.team.length===6&&state.box.length===4&&state.favorites.includes("pc0")&&state.locked24.includes("pc0")&&state.team[0].held27==="powerCharm"&&state.team[0].evs.atk===110&&valid(state)'));
drag('team1','team','box','pc1');
assert(run('state.team[1].uid==="pc1"&&state.box[1].uid==="team1"&&valid(state)'));
drag('team2','team','team','team3',3);
assert(run('state.team[2].uid==="team3"&&state.team[3].uid==="team2"'));
drag('team4','team','box');
assert(run('state.team.length===5&&state.box.length===5&&state.box.at(-1).uid==="team4"'));
assert(run('team().includes("data-slot78=\\"5\\"")'));
drag('pc2','box','team','',5);
assert(run('state.team.length===6&&state.team.at(-1).uid==="pc2"&&valid(state)'));
assert(run('!planResult78("pc3","team").ok'));
run('state.training={uid:"pc3",end:Date.now()+100000};');assert(drag('pc3','box','team','team2').a.prevented);assert(run('state.box.some(p=>p.uid==="pc3")'));run('state.training=null;state.progress37.trade=["pc3"];');assert(drag('pc3','box','team','team2').a.prevented);run('state.progress37.trade=[];state.nursery.pairs[0].parents=["pc3"]');assert(drag('pc3','box','team','team2').a.prevented);run('state.nursery.pairs[0].parents=[]');
// Actual click fallback via existing registered data-act delegate; clear suppressed trailing click.
run('dragClickUntil78=0;');
const srcCard=node({mon:'pc3',origin:'box'},node({drop:'box'}));
clickAct('pickMove78',{uid:'pc3'},srcCard);assert(run('selectedMove78?.uid==="pc3"&&team().includes("Trocar aqui")'));
const destCard=node({mon:'team2',origin:'team',slot78:'3'},node({drop:'team'}));
clickAct('applyMove78',{zone:'team',target:'team2'},destCard);
assert(run('state.team[3].uid==="pc3"&&state.box.some(p=>p.uid==="team2")&&selectedMove78===null'));
run('dragClickUntil78=0;');event('click',node({mon:'pc3',origin:'team'},node({drop:'team'})));
assert(run('$("modal").innerHTML.includes("stat-sheet73")&&$("modal").innerHTML.includes("Gerenciar equipamento")&&$("modal").innerHTML.includes("Ataque especial")'));
clickAct('genetics27',{uid:'pc3'});assert(run('$("modal").innerHTML.includes("heldSelect27")&&$("modal").innerHTML.includes("Voltar à ficha")'));
run('closeModal();state.battle={kind:"wild",enemy:make(16,4),paused:false,turn:0};busy=true;');
drag('team1','box','team','pc0',0);
assert(run('pendingMove78?.uid==="team1"&&state.team[0].uid==="pc0"&&state.battle&&team().includes("TROCA AGENDADA")'));
run('state.battle=null;busy=false;schedule();');
assert(run('!pendingMove78&&state.team[0].uid==="team1"&&state.box.some(p=>p.uid==="pc0")&&valid(state)'));
run('state.battle={kind:"wild",enemy:make(16,4),paused:false,turn:0};busy=true;requestMove78("pc0","team","team1");');assert(run('!!pendingMove78'));
event('click',node({tab:'bag'}));assert(run('!pendingMove78&&!selectedMove78&&tab==="bag"'));run('state.battle=null;busy=false;tab="team";render()');
// Reject 1000-capacity deposits but allow full-team full-PC swap; no duplicates.
run('state.box=Array.from({length:1000},(_,i)=>{const p=make(54,10);p.uid="full"+i;return p});state.favorites=[];state.locked24=[];');
assert(run('!requestMove78("team1","box")&&state.box.length===1000&&state.team.length===6'));
assert(run('requestMove78("full0","team","team1")&&state.box.length===1000&&state.team.length===6&&valid(state)'));
run('teamSafe63=true;render();');assert(run('team().includes("safe-team63")&&team().includes("data-drop=\\"team\\"")&&team().includes("data-drop=\\"box\\"")&&team().includes("Equipamento")'));
assert(run('swapPrompt63("full1")&&swapConfirm63("full0")&&valid(state)&&state.team.some(p=>p.uid==="full1")'));
run('teamSafe63=false;state.team=[state.team[0]];state.box=state.box.slice(0,2);state.active=state.team[0].uid;');
assert(run('!requestMove78(state.active,"box")&&state.team.length===1'));
console.log('PASS team78: capture-phase actual registered event path mouse drag, populated/empty slots, two-way and full-capacity atomic swap, drag reorder/deposit, mobile click selection, card dossier and equipment navigation, occupied guards, deferred/canceled battle swap, protected UID/item/EV preservation, safe fallback, and last-team-member guard.');
