const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert');
const root=path.resolve(process.argv[2]),v=Number(path.basename(root).replace('base',''));
let simTime106=Date.now(),random106=337;
class MockDate106 extends Date {constructor(...args){super(...(args.length?args:[simTime106]));}static now(){return simTime106;}}
const mockMath106=Object.create(Math);mockMath106.random=()=>{random106=(Math.imul(random106,1664525)+1013904223)>>>0;return random106/4294967296;};
const els=new Map(),timers=new Map(),local=new Map(),listeners={};let timerId=1;
class FakeClassList{add(){}remove(){}toggle(){}contains(){return false}}
class FakeEl{constructor(id=''){this.id=id;this.innerHTML='';this.textContent='';this.dataset={};this.style={setProperty(){}};this.classList=new FakeClassList();this.value='';this.checked=false;this.disabled=false;this.files=[];this.scrollTop=0;this.selectionStart=0;this.selectionEnd=0;}addEventListener(){}focus(){}setSelectionRange(){}click(){}closest(){return null}setAttribute(){}getAttribute(){return null}removeAttribute(){}querySelector(){return null}querySelectorAll(){return []}}
const document={hidden:false,body:new FakeEl('body'),getElementById(id){if(!els.has(id))els.set(id,new FakeEl(id));return els.get(id)},querySelectorAll(){return []},querySelector(){return null},addEventListener(k,f){(listeners[k]??=[]).push(f)},createElement(){return new FakeEl()},};
class Image{set src(v){this._src=v;}get src(){return this._src}}
class Audio{constructor(src){this.src=src;this.paused=true;this.volume=1;}play(){this.paused=false;return Promise.resolve();}pause(){this.paused=true;}addEventListener(){}}
const ctx={console,document,window:{addEventListener(){}},Image,Audio,localStorage:{getItem:k=>local.get(k)||null,setItem:(k,v)=>local.set(k,v),removeItem:k=>local.delete(k)},setTimeout:(fn,delay=0)=>{const id=timerId++;timers.set(id,{fn,delay,due:simTime106+delay});return id},clearTimeout:id=>timers.delete(id),setInterval:()=>0,clearInterval:()=>{},Date:MockDate106,Math:mockMath106,JSON,Object,Array,Set,Map,Number,String,Boolean,RegExp,Error,Blob,URL,Intl,performance:{now:()=>0},confirm:()=>true};
ctx.global=ctx;ctx.globalThis=ctx;vm.createContext(ctx);
const patches=path.resolve(__dirname,'../patch');
const scripts=[...fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
if(!scripts.includes('tempo109.js'))scripts.splice(scripts.indexOf('resilience77.js'),0,'tempo109.js');
for(const f of ['patrol129.js','patrolGuards129.js'])if(!scripts.includes(f))scripts.splice(scripts.indexOf('resilience77.js'),0,f);
for(const f of scripts){const replacement=path.join(patches,f);vm.runInContext(fs.readFileSync(fs.existsSync(replacement)?replacement:path.join(root,f),'utf8'),ctx,{filename:f});}
const run=s=>vm.runInContext(s,ctx);
const delay=()=>timers.get(run('timer'))?.delay;
function fire(key='timer'){const id=run(key),t=timers.get(id);assert(t,'pending '+key);timers.delete(id);simTime106=Math.max(simTime106,t.due);t.fn();}




run(`resetTransient30();state=blank();state.campaign.badges=5;state.campaign.league=0;state.team=[make(6,50)];state.active=state.team[0].uid;state.box=[make(25,40),make(140,35),make(138,35),make(132,35),make(141,42),make(142,40)];state.caught=Array.from({length:50},(_,i)=>i+1);state.money=50000;state.journey=freshJourney13(state);tab='adventure';busy=false;`);
assert(run('ROUTES.every(r=>[...r.day,...r.night,...r.rain,...randomPool13(r),...normalPool85(r),...rarePool85(r)].every(n=>!isPatrolFossil129(n)))'));
assert(run('EXPEDITIONS106.every(a=>expPool106(a).every(n=>!isPatrolFossil129(n)))'));
assert(run('expSpecies106(expArea106("caverna")).includes(140)&&expPool106(expArea106("caverna")).includes(138)'));
assert(run('LEAGUE.some(a=>a.team.some(p=>p[0]===142))'));
assert(run('Array.from({length:100},(_,i)=>newsReport85(state,Date.now()+i*EVENT_NEWS_PERIOD85)).every(a=>!isPatrolFossil129(a.n))'));
assert(run('!nurseryChild(state.box[1],state.box[3])&&!nurseryChild(state.box[4],state.box[3])&&!nurseryChild(state.box[5],state.box[3])&&nurseryChild(state.box[2],state.box[3])===138'));
assert(run('!expHabitatHint106(140)&&expHabitatHint106(138).includes("Caverna")'));
run('seen(140);dexDetails50(140)');
assert(run('$("modal").innerHTML.includes("Fóssil Domo")&&!$("modal").innerHTML.includes("Onde procurar em expedições")'));
const uid=run('state.box[0].uid'); const u=JSON.stringify(uid);
assert(run('patrolLaunch129("materials",'+u+')'));
assert(run('patrolBusy129('+u+')'));
const inventory=run('JSON.stringify(state.items)'),pc=run('JSON.stringify(state.box)'),money=run('state.money');
assert(run('!movable78(state.box[0])&&!sellable13(state.box[0])&&!tradeEligible37(state.box[0])&&!safeTraining81(state.box[0])&&!nurseryAvailable().some(p=>p.uid==='+u+')&&isReservedAuto93(state.box[0])&&!eligible39(state.box[0])&&!availablePower92(state.box[0])&&!canReserve63(state.box[0])'));
run('action({dataset:{act:"withdraw",uid:'+u+'}});action({dataset:{act:"equip27",uid:'+u+'}});action({dataset:{act:"trade37",uid:'+u+'}});action({dataset:{act:"train",uid:'+u+'}});action({dataset:{act:"sell13",uid:'+u+'}});');
assert.equal(run('JSON.stringify(state.box)'),pc);assert.equal(run('JSON.stringify(state.items)'),inventory);assert.equal(run('state.money'),money);
assert(run('!swapPrompt63('+u+')&&!sellPokemon13('+u+')&&!executeMove78('+u+',"team")&&!useStatusMedicine('+u+',"antidote")&&!useStoneEvolution('+u+',"thunderStone")'));
run('state=normalize(JSON.parse(JSON.stringify(state)))');assert(run('patrolBusy129('+u+')&&state.box.some(p=>p.uid==='+u+')'));
console.log('PASS: exclusive pools, breeding gate, Pokédex guidance, patrol reservation and direct actions, persisted ownership.');
// Existing record and battle must remain legal, including old Kabuto capture.
run(`state.patrol129=freshPatrol129();const area129=expArea106('caverna'),rec129=expRecord106(area129);rec129.observed=[140,138];rec129.captured=[140];rec129.visits=1;state.route=area129.route;expState106().active={id:'caverna',visit:1,resolved:0,encounters:1,snapshot:{route:'forest',progress:0,chain:true,paused:false}};state.battle={enemy:make(140,35),kind:'wild',turn:0,paused:false,weather:'Sol',stages:freshBattleStages12(),journeyNode:false,journeyTrainer:false,investigation91:{expedition106:true},expedition106:{id:'caverna',visit:1,slot:1}};`);
run('state=normalize(JSON.parse(JSON.stringify(state)))');
assert(run('state.battle?.enemy.n===140&&expeditionActive106()?.id==="caverna"'));
assert(run('expRecord106(area129).observed.includes(140)&&expRecord106(area129).captured.includes(140)'));
assert(run('expeditionPage106().includes("Registro histórico · Kabuto")'));
run('state.battle.enemy.hp=1;state.items.ball=20;state.captureRules16.captureShiny=true;state.battle.enemy.shiny=false;Math.random=()=>0;resolveCaptureWithBall15("ball")');
assert(run('!state.battle&&expeditionActive106().resolved===1&&state.caught.includes(140)&&[...state.team,...state.box].filter(p=>p.n===140).length===2'));
console.log('PASS: legacy active Kabuto expedition battle actually capturable, record survives normalization and historical UI.');
assert.equal(run('runtime77.errors.length'),0);

// Migration of a preexisting nursery job must not be blocked by the new no-breeding rule.
run(`state.battle=null;expState106().active=null;state.nursery=freshNursery();const parentA129=state.box.find(p=>p.n===140),parentB129=state.box.find(p=>p.n===132);const prevEgg129={n:140,shiny:false,bond:0,start:Date.now()-120000,end:Date.now()-1};state.nursery.pairs[0]={parents:[parentA129.uid,parentB129.uid],job:prevEgg129};state=normalize(JSON.parse(JSON.stringify(state)));busy=false;tab='daycare';`);
assert(run('state.nursery.pairs[0].job?.n===140&&!nurseryChild(...state.nursery.pairs[0].parents.map(nurseryMon))'));
run('action({dataset:{act:"nurseryCollect",id:"0"}})');
assert(run('state.nursery.incubators[0]?.n===140&&!state.nursery.pairs[0].job'));
run('state.nursery.incubators[0].end=Date.now()-1;action({dataset:{act:"nurseryHatch",id:"0"}})');
assert(run('!state.nursery.incubators[0]&&state.box.filter(p=>p.n===140).length===2'));
console.log('PASS: a legacy already-created Kabuto egg survives normalization, collection and actual hatch.');
