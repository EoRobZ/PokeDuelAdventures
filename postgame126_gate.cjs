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


run('var seed126=21987;Math.random=()=>{seed126=(Math.imul(seed126,1664525)+1013904223)>>>0;return seed126/4294967296};state=blank();state.team=[make(6,100),make(9,100),make(65,100),make(68,100),make(94,100),make(143,100)];state.active=state.team[0].uid;state.campaign={badges:8,league:5};state.seen=Array.from({length:151},(_,i)=>i+1);state.journey=freshJourney13();state.settings.chain=false;tab="adventure";');
const unique=new Set(),habitats=new Set(),trainerNames=new Set(),wild=new Set(),rosterKeys=new Set();let chansey=0,trainerMons=0,trainerDuels=0;
for(let cycle=0;cycle<8;cycle++){
 run('state.battle=null;state.polish30.postRuns='+cycle+';state.journey=freshJourney13();');
 assert(run('state.journey.total===48&&new Set(state.journey.nodes.map(n=>n.routeId)).size===6&&state.journey.nodes.filter(n=>n.event==="rest").length===6'));
 for(let idx=0;idx<48;idx++){
   run('state.battle=null;state.journey.progress='+idx+';state.journey.nodes.forEach((n,i)=>n.done=i<state.journey.progress);');
   let n=JSON.parse(run('JSON.stringify(currentNode13())'));habitats.add(n.routeId);
   if(n.type!=='battle')continue;
   run('addBattleNode13(currentNode13())');
   const b=JSON.parse(run('JSON.stringify(state.battle)'));assert(b&&b.enemy.lv>=95&&b.enemy.lv<=100);
   assert(![144,145,146,149,150,151].includes(b.enemy.n));unique.add(b.enemy.n);
   if(b.routeTrainer86){
     const m=b.routeTrainer86;trainerNames.add(m.name);trainerDuels++;rosterKeys.add(m.team.map(x=>x[0]).sort((a,b)=>a-b).join(','));
     assert(m.team.length>=4&&m.team.length<=6);assert(new Set(m.team.map(x=>x[0])).size===m.team.length);
     for(const [id,lv] of m.team){assert(lv>=95&&lv<=99);assert(![144,145,146,149,150,151].includes(id));unique.add(id);trainerMons++;if(id===113)chansey++;}
   }else if(!b.journeyTrainer)wild.add(b.enemy.n);
 }
}
assert(habitats.size===14);assert(unique.size>=55);assert(trainerNames.size>=10);assert(rosterKeys.size>=trainerDuels*.9);assert(chansey/trainerMons<.08);
console.log('Circuit:',{habitats:habitats.size,species:unique.size,wild:wild.size,trainerNames:trainerNames.size,trainerDuels,uniqueRosters:rosterKeys.size,chansey,trainerMons});
run('state.battle=null;state.journey=freshJourney13();state.journey.progress=17;state.journey.circuit126=undefined;state.journey.nodes.forEach((n,i)=>{n.routeId="hidden";n.done=i<17});state.journey.nodes[17].type="battle";state.journey.nodes[17].event="trainer";addBattleNode13(state.journey.nodes[17]);state.journey.circuit126=undefined;state.journey.nodes.forEach((n,i)=>{n.routeId="hidden";n.done=i<17});');
const oldB=run('JSON.stringify(state.battle)');const oldHead=run('JSON.stringify(state.journey.nodes.slice(0,18))');
run('state=normalize(JSON.parse(JSON.stringify(state)));');
assert.strictEqual(run('JSON.stringify(state.journey.nodes.slice(0,18))'),oldHead);
assert(run('state.journey.progress===17&&state.journey.circuit126===1&&new Set(state.journey.nodes.slice(18).map(n=>n.routeId)).size>1'));
assert.strictEqual(JSON.parse(oldB).enemy.uid,run('state.battle.enemy.uid'));
assert.deepStrictEqual(JSON.parse(oldB).routeTrainer86.team,JSON.parse(run('JSON.stringify(state.battle.routeTrainer86.team)')));
const hist=run('JSON.stringify(state.postgame126)');run('state=normalize(JSON.parse(JSON.stringify(state)));');assert.strictEqual(run('JSON.stringify(state.postgame126)'),hist);
run('state.battle=null;state.events85.active=0;state.journey=freshJourney13();');
assert(run('EVENT_QUESTS85.every(q=>{state.events85.active=q.n;return CIRCUIT126.every(id=>questChance85(q,{event:"wild",routeId:id})===q.rate&&questChance85(q,{event:"rare",routeId:id})===q.rate&&questChance85(q,{event:"trainer",routeId:id})===0)})'));
run('state.events85.active=144;state.journey.progress=8;state.journey.nodes[8].routeId="forest";Math.random=()=>0;addBattleNode13(currentNode13());');
assert(run('!state.battle&&raidCurrent124().enemy.n===144&&raidCurrent124().phase==="ready"'));
assert(run('questChance85(EVENT_QUEST_MAP85.get(144),{event:"wild",routeId:"forest"})===0'));
assert(run('state.journey.progress===9'));
console.log('PASS postgame route migration, history persistence, exact legendary rates in all habitats and actual raid trace');
