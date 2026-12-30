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


// Deterministic local encounter stream at fixed weather and day. The audit
// option also runs on the unpatched baseline to compare exact encounter rolls.
const audit=process.argv.includes('--audit-only'),crypto=require('crypto');
run(`weather=()=>"Sol";isNight=()=>false;var seed173=21987;Math.random=()=>{seed173=(Math.imul(seed173,1664525)+1013904223)>>>0;return seed173/4294967296};state=blank();state.team=[make(6,100),make(9,100),make(65,100),make(68,100),make(94,100),make(143,100)];state.active=state.team[0].uid;state.campaign={badges:8,league:5};state.seen=Array.from({length:151},(_,i)=>i+1);state.journey=freshJourney13();state.settings.chain=false;tab="adventure";`);
const last=new Map(),byVisit=new Map(),stream=[],names=new Set(),rosters=new Set(),species=new Set(),wild=new Set(),hist=[];let repeat=0,wildRepeat=0,trainerCount=0,trainerMons=0,chansey=0;
for(let cycle=0;cycle<14;cycle++){
 run('state.battle=null;state.polish30.postRuns='+cycle+';state.journey=freshJourney13();');
 assert(run('state.journey.total===48&&new Set(state.journey.nodes.map(n=>n.routeId)).size===6&&state.journey.nodes.filter(n=>n.event==="rest").length===6'));
 for(let idx=0;idx<48;idx++){
  run('state.battle=null;state.journey.progress='+idx+';state.journey.nodes.forEach((n,i)=>n.done=i<state.journey.progress);');
  const node=JSON.parse(run('JSON.stringify(currentNode13())'));
  if(node.type!=='battle'){stream.push([cycle,idx,node.routeId,node.event]);continue;}
  run('addBattleNode13(currentNode13())');
  const b=JSON.parse(run('JSON.stringify(state.battle)')),m=b.routeTrainer86;
  assert(b&&b.enemy.lv>=95&&b.enemy.lv<=100&&!([144,145,146,149,150,151].includes(b.enemy.n)));
  stream.push([cycle,idx,node.routeId,node.event,b.enemy.n,b.enemy.lv,b.enemy.shiny,m?.team||null]);species.add(b.enemy.n);
  if(m){
   trainerCount++;names.add(m.name);rosters.add(m.team.map(x=>x[0]).sort((a,b)=>a-b).join(','));
   assert(new Set(m.team.map(x=>x[0])).size===m.team.length);
   assert(run('TRAINERS86['+JSON.stringify(node.routeId)+'].some(x=>x[0]==='+JSON.stringify(m.name)+'&&x[1]==='+JSON.stringify(m.art)+')'));
   if(last.get(node.routeId)===m.art)repeat++;last.set(node.routeId,m.art);
   const k=cycle+'/'+node.routeId; if(!byVisit.has(k))byVisit.set(k,[]);byVisit.get(k).push(m.art);
   for(const [n,lv] of m.team){assert(lv>=95&&lv<=99&&!([144,145,146,149,150,151].includes(n)));species.add(n);trainerMons++;if(n===113)chansey++;}
  }else if(!b.journeyTrainer){wild.add(b.enemy.n);if(hist.slice(-6).includes(b.enemy.n))wildRepeat++;hist.push(b.enemy.n);}
 }
}
const pairs=[...byVisit.values()].filter(a=>a.length>1),repeatedPairs=pairs.filter(a=>new Set(a).size<a.length).length;
console.log(JSON.stringify({fingerprint:crypto.createHash('sha256').update(JSON.stringify(stream)).digest('hex'),cycles:14,habitats:last.size,trainerCount,trainerMons,chansey,uniqueRosters:rosters.size,names:names.size,species:species.size,wildSpecies:wild.size,wildEncounters:hist.length,wildRepeat,repeat,sameHabitatPairs:pairs.length,repeatedPairs}));
assert(last.size===14&&trainerCount===112&&rosters.size>=trainerCount*.95&&wildRepeat===0);
if(!audit){
 assert.strictEqual(repeat,0,'same trainer appearance repeated within this habitat');
 assert.strictEqual(repeatedPairs,0,'both trainers in a single habitat share a portrait');
 // Active encounter survives migration of a legacy save without appearance history.
 run('state.battle=null;state.polish30.postRuns=0;state.journey=freshJourney13();state.journey.progress=1;addBattleNode13(currentNode13());');
 const legacy=JSON.parse(run('JSON.stringify(state)'));const uid=legacy.battle.enemy.uid,team=legacy.battle.routeTrainer86.team,art=legacy.battle.routeTrainer86.art,id=legacy.journey.nodes[1].routeId;
 const oldSpecies={wild:legacy.postgame126.wild,trainers:legacy.postgame126.trainers};delete legacy.postgame126.appearances;
 run('state=normalize('+JSON.stringify(legacy)+')');
 assert.strictEqual(run('state.battle.enemy.uid'),uid);assert.deepStrictEqual(JSON.parse(run('JSON.stringify(state.battle.routeTrainer86.team)')),team);
 assert.deepStrictEqual(JSON.parse(run('JSON.stringify({wild:state.postgame126.wild,trainers:state.postgame126.trainers})')),oldSpecies);
 assert.strictEqual(run('state.postgame126.appearances['+JSON.stringify(id)+']'),art);
 // A bad saved portrait entry cannot force an invalid class or change the roster.
 run('state.postgame126.appearances.invalid="invalid";state.postgame126.appearances.port="invalid";postHistory126();');
 assert(run('!("invalid" in state.postgame126.appearances)&&!("port" in state.postgame126.appearances)'));
 const before=run('JSON.stringify(state.postgame126.appearances)');run('state=normalize(JSON.parse(JSON.stringify(state)));');assert.strictEqual(run('JSON.stringify(state.postgame126.appearances)'),before);
 console.log('PASS alternate local trainer portraits across visits and safe legacy migration');
}
