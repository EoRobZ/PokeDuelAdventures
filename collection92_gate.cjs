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
function change(id,value){event('change',node({},null,'select',{id,value}))}
function visible(){return [...run('team()').matchAll(/data-mon="([^"]+)" data-origin="box"/g)].map(m=>m[1])}
run('let seed92=89;Math.random=()=>{seed92=(seed92*1664525+1013904223)>>>0;return seed92/4294967296};state=blank();state.team=[make(6,45),make(25,15)];state.team[0].uid="charizard";state.team[1].uid="pikateam";state.active="charizard";state.box=[make(25,20),make(25,10),make(7,28),make(54,5),make(92,37)];state.box.forEach((p,i)=>{p.uid="box"+i;p.ivs=Object.fromEntries(STAT_KEYS73.map(k=>[k,5+i*5]));p.hp=maxhp(p)});state.box[0].nickname88="Faísca";state.settings.chain=false;state.settings.autoCapture=false;state.journey.paused=true;state.battle=null;busy=false;tab="team";save();render();const originalPC92=state.box.map(x=>x.uid).join(",");');
assert(run('team().includes("Exemplares")&&team().includes("Espécie exata")&&team().includes("Menor nível")&&team().includes("Menor IV")&&team().includes("copy-count92")'));
change('teamSort','level');assert.deepEqual(visible(),['box4','box2','box0','box1','box3']);
change('teamSort','lowlevel');assert.deepEqual(visible(),['box3','box1','box0','box2','box4']);
change('teamSort','iv');assert.deepEqual(visible(),['box4','box3','box2','box1','box0']);
change('teamSort','lowiv');assert.deepEqual(visible(),['box0','box1','box2','box3','box4']);
for(const sort of ['cp','lowcp']){change('teamSort',sort);const actual=visible();assert.deepEqual(actual,Array.from(run('state.box.slice().sort((a,b)=>'+(sort==='cp'?'cp13(b)-cp13(a)':'cp13(a)-cp13(b)')+').map(p=>p.uid)')));}
change('pc92-species','25');assert.deepEqual(visible().sort(),['box0','box1']);
change('pc92-lvMin','15');assert.deepEqual(visible(),['box0']);
change('pc92-ivMax','5');assert.deepEqual(visible(),[]);click('pcReset92');
change('pc92-copies','duplicates');assert.deepEqual(visible().sort(),['box0','box1']);
change('pc92-copies','unique');assert.deepEqual(visible().sort(),['box2','box3','box4']);
click('pcReset92');click('pcSort92',{id:'level'});assert.equal(run('teamSort'),'level');click('pcSort92',{id:'level'});assert.equal(run('teamSort'),'lowlevel');
assert(run('state.box.map(x=>x.uid).join(",")===originalPC92&&valid(state)'));
run('teamSafe63=true;teamSafeQuery63="Faisca";');change('pc92-copies','duplicates');assert.deepEqual(visible(),['box0']);run('teamSafe63=false;');click('pcReset92');
// Exact scenario: Charizard already knows Soco de Fogo, Brasa is installed.
run('openPowers79("charizard");safePowers79=false;state.settings.chain=false;state.journey.paused=true;state.battle=null;busy=false;powerMode79="learned";const r92=ensureMonMoves79(current());if(!r92.learned.includes("fire-punch"))r92.learned.push("fire-punch");r92.equipped=["ember","scratch","flame-wheel","growl"];for(const id of r92.equipped)if(!r92.learned.includes(id))r92.learned.push(id);save();render();');
assert(run('powers79().includes("Soco de fogo")&&powers79().includes("data-power-move92=\\"fire-punch\\"")&&powers79().includes("data-power-slot92=\\"0\\"")'));
assert(!run('/data-act="powerEquip79" data-id="fire-punch"[^>]*disabled/.test(powers79())'));
click('powerPick92',{id:'fire-punch'});assert(run('movePick92?.id==="fire-punch"&&powers79().includes("Colocar aqui")'));
click('powerSlot79',{n:'0'});
assert(run('ensureMonMoves79(current()).equipped[0]==="fire-punch"&&ensureMonMoves79(current()).learned.includes("ember")&&safePowers79&&!state.battle&&valid(state)'));
run('dragClick92=0;');const back=drag('charizard','ember',0);assert(back.a.stopped&&back.b.prevented&&back.dt.effectAllowed==='move');
assert(run('ensureMonMoves79(current()).equipped[0]==="ember"&&valid(state)'));
run('dragClick92=0;');drag('charizard','fire-punch',0);assert(run('ensureMonMoves79(current()).equipped[0]==="fire-punch"'));
run('dragClick92=0;');drag('charizard','fire-punch',2);assert(run('ensureMonMoves79(current()).equipped[2]==="fire-punch"&&ensureMonMoves79(current()).equipped[0]==="flame-wheel"&&new Set(ensureMonMoves79(current()).equipped).size===4'));
run('dragClick92=0;state.battle={kind:"wild",enemy:make(16,3),paused:false,turn:0,stages:freshBattleStages12()};busy=false;state.settings.autoCapture=false;state.settings.chain=true;state.journey.paused=false;safePowers79=false;powerSlot79=0;render();');
const old=run('ensureMonMoves79(current()).equipped[0]');
click('powerEquip79',{id:'ember'});
assert(run('pendingPower92?.id==="ember"&&state.battle&&safePowers79&&powers79().includes("Ação agendada")'));
assert.equal(run('ensureMonMoves79(current()).equipped[0]'),old);
for(let i=0;i<120&&run('!!state.battle');i++){const pair=[...timers.entries()].find(([id])=>id===run('timer')||id===run('battleActionTimer12'));if(pair){timers.delete(pair[0]);pair[1].fn()}else {const next=timers.entries().next().value;if(!next)break;timers.delete(next[0]);next[1].fn();}}
assert(run('!state.battle&&!pendingPower92&&ensureMonMoves79(current()).equipped[0]==="ember"&&safePowers79&&state.journey.paused&&valid(state)'));
click('releasePowers79');assert(run('!safePowers79&&!state.journey.paused&&state.settings.chain'));
// Learn a compatible TM while battle is active; consumption is exactly once after endBattle.
run('clearTimeout(timer);timer=null;let tm92=Object.keys(ensureMoveStateQuick79(state).tm).find(id=>compatibleTM79(current(),id)&&!ensureMonMoves79(current()).learned.includes(id));if(!tm92)tm92=[...TM_IDS79].find(id=>compatibleTM79(current(),id)&&!ensureMonMoves79(current()).learned.includes(id));state.moves79.tm[tm92]=1;state.battle={kind:"wild",enemy:make(16,3),paused:false,turn:0,stages:freshBattleStages12()};busy=true;powerMode79="tm";');
const tm=run('tm92');assert(tm);
assert(!run('new RegExp(\'data-act="powerLearn79" data-id="\'+tm92+\'"[^>]*disabled\').test(powers79())'));
click('powerLearn79',{id:tm});assert(run('pendingPower92?.kind==="learn"&&state.moves79.tm[tm92]===1&&!ensureMonMoves79(current()).learned.includes(tm92)'));
run('state.battle.enemy.hp=0;busy=false;endBattle(true);');
assert(run('!pendingPower92&&ensureMonMoves79(current()).learned.includes(tm92)&&!state.moves79.tm[tm92]&&powerMode79==="learned"&&movePick92?.id===tm92'));
run('clearPowerDraft92();state.battle=null;busy=false;state.training={uid:"box0",end:Date.now()+50000};powerUid79="box0";render();');
assert(run('!requestPower92("box0","ember",0)&&!pendingPower92'));run('state.training=null;powerUid79="charizard";');
assert(run('!requestPower92("charizard","not-a-move",0)&&!pendingPower92'));
run('state.battle={kind:"wild",enemy:make(16,3),paused:false,turn:0,stages:freshBattleStages12()};busy=true;requestPower92("charizard","fire-punch",0);');assert(run('!!pendingPower92'));
click('powerCancel92');assert(run('!pendingPower92&&state.battle&&ensureMonMoves79(current()).equipped[0]==="ember"'));
console.log('PASS collection92: actual registered controls level/IV/CP asc-desc, species/dupes/ranges, exact same-species search in compatibility mode, unchanged team/PC arrays; actual registered pick+slot and drag Charizard Soco de Fogo into Brasa, learned old move preserved, reorder unique set, real battle timer deferred swap+resume, compatible TM learn queued/consumed once, busy/unknown/cancel guards.');
