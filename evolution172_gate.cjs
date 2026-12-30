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
function node(dataset={},ancestor=null,tag='div',extra={}){
 return {dataset,disabled:false,classList:new FakeClassList(),...extra,closest(sel){
  if(sel==='[data-power-move92]'&&this.dataset.powerMove92!==undefined||sel==='[data-power-slot92]'&&this.dataset.powerSlot92!==undefined||sel==='[data-act],[data-tab]'&&(this.dataset.act!==undefined||this.dataset.tab!==undefined)||sel.includes('data-tab="powers"')&&this.dataset.tab==='powers'||sel==='[data-tab]'&&this.dataset.tab!==undefined||sel==='button,a,input,select,label,[data-act]'&&(tag==='button'||this.dataset.act!==undefined))return this;
  return ancestor?.closest(sel)||null;
 }};
}
function click(act,data={}){event('click',node({act,...data},null,'button'))}
function transfer(){const d=new Map();return{effectAllowed:'',dropEffect:'',setData(k,v){d.set(k,v)},getData:k=>d.get(k)||''}}
function drag(uid,id,slot){const from=node({powerUid92:uid,powerMove92:id}),to=node({powerUid92:uid,powerSlot92:String(slot)}),dt=transfer(),a=event('dragstart',from,dt),b=event('dragover',to,dt);if(!a.prevented&&b.prevented)event('drop',to,dt);event('dragend',from,dt);return {a,b,dt}}

// Start from the real boot and invoke the same delegated clicks as players.
const options=JSON.parse(run('JSON.stringify(Object.keys(DB).flatMap(n=>itemEvolutionOptions172({n:Number(n)}).map(o=>({from:Number(n),...o}))))'));
assert.strictEqual(options.length,20); // 16 stone transformations incl. three Eevee choices + 4 cable.
for(const [i,opt] of options.entries()){
 const {from,to,item,act}=opt,lv=i===0?5:from===61?68:100;
 // Place the reported Poliwhirl in team and Jigglypuff in box; cover both zones.
 const team=i%2===0&&from!==39||from===61;
 run('state=blank();state.team=[make(4,5)];state.team[0].uid="leader172";state.active="leader172";state.box=[];state.story97.starterUid=state.active;state.settings.chain=false;state.journey.paused=true;state.battle=null;busy=false;state.money=100000;state.campaign={badges:8,league:5};tab="team";');
 run('var fixture172=make('+from+','+lv+',true);fixture172.uid="specimen172";fixture172.nickname88="Meu amigo";fixture172.bond=287;fixture172.expLifetime108=1234;fixture172.expLifetimeFrom108="acquired";state.'+(team?'team':'box')+'.push(fixture172);stampOrigin108(fixture172,"capture");fixture172.captureBall153={n:'+from+',shiny:true,ball:"ultra",at:Date.now()};state.favorites.push(fixture172.uid);state.locked24.push(fixture172.uid);caught('+from+');registerOwnedShiny24(fixture172);state.items['+JSON.stringify(item)+']=0;save();');
 const card=run('monCard(fixture172,'+team+')');
 assert(card.includes('data-act="evoOpen172"'),'missing card hint on '+from);
 assert(run('safeMon63(fixture172,'+team+').includes("evoOpen172")'));
 click('evoOpen172',{uid:'specimen172'});
 let modal=run('$("modal").innerHTML');
 assert(modal.includes('inclusive no nível 100')&&modal.includes(run('DB['+to+'].name'))&&modal.includes('Sem item')&&modal.includes('evoShop172'));
 assert(modal.includes(run('ITEMS['+JSON.stringify(item)+'].name')));
 assert(!run('evolveIfReady(fixture172)')&&run('fixture172.n')===from,'Must remain item-gated at max level');
 const beforeNoItem=run('JSON.stringify(fixture172)');
 click(act,{uid:'specimen172',item});
 assert.equal(run('fixture172.n'),from);assert.equal(run('JSON.stringify(fixture172)'),beforeNoItem);
 click('evoShop172');assert(run('tab==="bag"&&marketFilter46==="evolution"&&bag().includes("data-item160=\\"'+item+'\\"")'));
 const price=run('ITEMS['+JSON.stringify(item)+'].cost'),beforeMoney=run('state.money');
 assert(price>0);
 click('buy',{item,count:'1'});
 assert.equal(run('state.items['+JSON.stringify(item)+']'),1);
 assert.equal(run('state.money'),beforeMoney-price);
 event('click',node({tab:'team'},null,'button'));
 click('details',{uid:'specimen172'});
 modal=run('$("modal").innerHTML');
 assert(modal.indexOf('evo-panel172')<modal.indexOf('stat-sheet73'));
 assert(!modal.includes('<b>Evolução especial</b>'),'Previous buried panel not removed');
 assert(modal.includes('data-act="'+act+'" data-uid="specimen172" data-item="'+item+'" >Evoluir'));
 const before=JSON.parse(run('JSON.stringify({uid:fixture172.uid,iv:fixture172.ivs,ev:fixture172.evs,lv:fixture172.lv,shiny:fixture172.shiny,origin:fixture172.origin108,nick:fixture172.nickname88,bond:fixture172.bond,ball:fixture172.captureBall153,lifetime:fixture172.expLifetime108})'));
 click(act,{uid:'specimen172',item});
 assert.equal(run('fixture172.n'),to,'Failed actual '+act+' for '+from+' → '+to);
 assert.equal(run('state.items['+JSON.stringify(item)+']'),0,'Must consume exactly one');
 const after=JSON.parse(run('JSON.stringify({uid:fixture172.uid,iv:fixture172.ivs,ev:fixture172.evs,lv:fixture172.lv,shiny:fixture172.shiny,origin:fixture172.origin108,nick:fixture172.nickname88,bond:fixture172.bond,ball:fixture172.captureBall153,lifetime:fixture172.expLifetime108})'));
 assert.deepStrictEqual(after,before);
 assert(run('state.favorites.includes(fixture172.uid)&&state.locked24.includes(fixture172.uid)&&state.caught.includes('+to+')&&state.shinyCaught.includes('+to+')'));
 assert(run('JSON.parse(localStorage.getItem(KEY)).'+(team?'team':'box')+'.some(p=>p.uid==="specimen172"&&p.n==='+to+'&&p.lv==='+lv+'&&p.shiny)'));
 click(act,{uid:'specimen172',item});assert.equal(run('state.items['+JSON.stringify(item)+']'),0);
 console.log('PASS item '+from+' → '+to+' · '+item+' · Lv '+lv+' · '+(team?'team':'box')+' · UID/IV/EV/shiny/origin/favorite/lock/save retained');
}

run('state=blank();state.team=[make(4,5),make(61,68,true)];state.team[0].uid="leader172";state.team[1].uid="specimen172";state.active="leader172";state.story97.starterUid=state.active;state.battle=null;busy=false;tab="team";state.items.waterStone=1;state.settings.chain=false;state.journey.paused=true;save();');
const getModal=()=>run('$("modal").innerHTML');
click('evoOpen172',{uid:'specimen172'});assert(getModal().includes('>Evoluir'));
run('state.battle={enemy:make(19,3),kind:"wild",turn:1}');
click('evoOpen172',{uid:'specimen172'});assert(getModal().includes('Conclua o confronto atual')&&getModal().includes('data-act="evoFinish172"'));
click('stoneEvolve',{uid:'specimen172',item:'waterStone'});assert(run('state.team[1].n===61&&state.items.waterStone===1'));
run('state.battle=null;state.training={uid:"specimen172"}');
click('evoOpen172',{uid:'specimen172'});assert(getModal().includes('treinando'));
click('stoneEvolve',{uid:'specimen172',item:'waterStone'});assert(run('state.team[1].n===61&&state.items.waterStone===1'));
run('state.training=null;state.nursery.pairs=[{parents:["specimen172"]}]');
click('evoOpen172',{uid:'specimen172'});assert(getModal().includes('na creche'));
click('stoneEvolve',{uid:'specimen172',item:'waterStone'});assert(run('state.team[1].n===61&&state.items.waterStone===1'));
run('state.nursery.pairs=[];const patrolPrior172=patrolBusy129;patrolBusy129=(uid,s)=>uid==="specimen172"||patrolPrior172(uid,s);');
click('evoOpen172',{uid:'specimen172'});assert(getModal().includes('em patrulha'));
click('stoneEvolve',{uid:'specimen172',item:'waterStone'});assert(run('state.team[1].n===61&&state.items.waterStone===1'));
run('patrolBusy129=patrolPrior172;');
click('evoOpen172',{uid:'specimen172'});click('stoneEvolve',{uid:'specimen172',item:'waterStone'});
assert(run('state.team[1].n===62&&state.items.waterStone===0'));
assert(run('!monCard(state.team[1],true).includes("evoOpen172")'));
console.log('PASS blocked battle, training, creche, patrol; successful retry, no stale hint');
