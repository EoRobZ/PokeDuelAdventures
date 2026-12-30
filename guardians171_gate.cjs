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






function coldBoot124(raw){
 const nodes=new Map(),jobs=new Map(),local=new Map(),ev={};let tid=1;
 const doc={hidden:false,body:new FakeEl("body"),getElementById(id){if(!nodes.has(id))nodes.set(id,new FakeEl(id));return nodes.get(id)},querySelectorAll(){return []},querySelector(){return null},addEventListener(k,f){(ev[k]??=[]).push(f)},createElement(){return new FakeEl()}};
 const newctx={...ctx,document:doc,window:{addEventListener(){}},localStorage:{getItem:k=>local.get(k)||null,setItem:(k,v)=>local.set(k,v),removeItem:k=>local.delete(k)},setTimeout:(fn,delay=0)=>{const i=tid++;jobs.set(i,{fn,delay});return i},clearTimeout:i=>jobs.delete(i),setInterval:()=>0,clearInterval:()=>{}};
 newctx.global=newctx;newctx.globalThis=newctx;vm.createContext(newctx);
 const key=run('KEY');local.set(key,raw);
 for(const f of scripts)vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),newctx,{filename:f});
 return s=>vm.runInContext(s,newctx);
}
function init(seed=42,party=[76,112,142,95,65,9],legend=146){
 run(`state=blank();state.team=${JSON.stringify(party)}.map((n,i)=>{const p=make(n,100);p.uid="raidreal"+i;p.ivs=Object.fromEntries(["hp","atk","def","spa","spd","spe"].map(k=>[k,31]));p.evs=evsFor73({});p.nature27="neutral";p.hp=maxhp(p);return p});state.active=state.team[0].uid;state.campaign.badges=8;state.campaign.league=5;state.stats.badges=8;state.seen=Array.from({length:100},(_,i)=>i+1);state.journey=freshJourney13(state);state.journey.progress=2;state.route=state.journey.nodes[2].routeId;state.settings.chain=true;state.captureRules16.masterBallForLegendary=true;state.items.master=1;state.items.ultra=10;state.money=100000;state.battle={kind:"wild",enemy:make(${legend},100,true),turn:0,paused:false,journeyNode:true,journeyIndex:2,journeyEvent:"legend",events85:{id:${legend},kind:"legend",routeId:state.route}};state.battle.enemy.uid="legendtest";state.battle.enemy.ivs={hp:25,atk:27,def:23,spa:31,spd:19,spe:30};state.battle.enemy.hp=maxhp(state.battle.enemy);busy=false;centerVisit=null;tab="adventure";clearTimeout(timer);timer=null;raidFailure124=false;save()`);
 assert(run('raidDiscover124(state.battle)'),'discover');assert(run('raidState124().current.phase==="ready"&&!state.battle&&state.journey.progress===3&&state.journey.nodes[2].done'));
 run(`raidCurrent124().seed=${seed};raidState124().manual=true;save()`);
}
function start(){
 assert(run('raidQueue124()'));assert(run('raidInCombat124()&&raidCurrent124().phase==="active"'),'real start after safe point');
}
function tickUntilDone(){
 let step=0;while(run('raidCurrent124()?.phase==="active"')&&step++<90){assert(run('raidTickReal124()'),"raid tick failed");}
 assert(step<90);return run('raidCurrent124()?.phase||raidState124().last?.outcome');
}

for(const name of ['articuno','zapdos','moltres','dragonite','mewtwo','mew'])assert(fs.existsSync(path.join(root,'assets/scenery/guardians171/'+name+'.webp')));
run('state=blank();state.team=[make(4,10)];state.active=state.team[0].uid;state.settings.chain=false;state.battle=null;busy=false;tab="adventure";closeModal();save()');
assert(run('legendPanel85().includes("Guardião desconhecido")&&!legendPanel85().includes("Mewtwo")&&!legendPanel85().includes("DOSSIÊ DE CAMPO")'));
assert(run('adventure().includes("guardian-link171")&&guardianMemories171().length===0'));
assert(run('EVENT_QUESTS85.map(x=>x.rate).join(",")===[1/90,1/90,1/90,1/65,1/150,1/200].join(",")'));
assert(run('Object.values(RAID122_PRESETS).map(x=>x.hp).join(",")===[7.5,7.7,7.4,8.8,11.4].join(",")'));
for(const n of [144,145,146,150,151]){
 init(1234,[76,112,142,95,65,9],n);
 assert(run('guardianRecord171('+n+').beats.includes("trace")&&!guardianRecord171('+n+').beats.includes("path0")'));
 assert(!run('questActivate85(149)'));
 assert(run('questChance85(EVENT_QUEST_MAP85.get(149),state.journey.nodes[3])===0'));
 start();
 assert(run('guardianRecord171('+n+').beats.includes("path0")&&adventure().includes("guardian-lore171")&&adventure().includes("guardians171/")'));
 let step=0;
 while(run('raidCurrent124()?.phase==="active"')&&step++<90){
  assert(run('raidTickReal124()'));
  if(run('raidCurrent124()?.phase==="active"')){
   assert(run('Array.from({length:raidCurrent124().run.trail123.index+1},(_,i)=>"path"+i).every(k=>guardianRecord171('+n+').beats.includes(k))'));
   assert(run('!guardianRecord171('+n+').beats.includes("path"+(raidCurrent124().run.trail123.index+1))'));
  }
 }
 assert(step<90);
 if(run('raidCurrent124()?.phase==="capture"')){
  assert(run('guardianRecord171('+n+').beats.includes("victory")'));
  const before=run('state.items.master');assert(run('raidBall124("master")'));assert.equal(run('state.items.master'),before-1);assert(!run('raidBall124("master")'));
  assert(run('guardianRecord171('+n+').beats.includes("captured")'));
 }else assert(run('guardianRecord171('+n+').beats.includes("defeat")&&!guardianRecord171('+n+').beats.includes("victory")'));
 const snapshot=run('JSON.stringify(state.guardians171)');
 const cold=coldBoot124(run('localStorage.getItem(KEY)'));assert.equal(cold('JSON.stringify(state.guardians171)'),snapshot);
 run('tab="quests";questPage80="story";closeModal();action({dataset:{act:"journalTab170",id:"guardians"}});');
 assert(run('storyPanel72().includes("Guardiões")&&storyPanel72().includes("guardians171/")'));
 const old=run('JSON.stringify(state)'),stock=run('state.items.master'),timerID=run('timer');
 assert(run('openMemory170("guardians","'+n+'","")'));
 for(let i=0;i<15;i++)run('action({dataset:{act:"memoryNext170"}})');
 run('action({dataset:{act:"memoryClose170"}})');
 assert.equal(run('JSON.stringify(state)'),old);assert.equal(run('state.items.master'),stock);assert.equal(run('timer'),timerID);
}
run('state=blank();state.team=[make(6,100),make(9,100),make(65,100),make(76,100),make(112,100),make(94,100)];state.active=state.team[0].uid;state.campaign.badges=8;state.campaign.league=5;state.seen=Array.from({length:100},(_,i)=>i+1);state.journey=freshJourney13(state);state.route="forest";state.settings.autoCapture=false;state.settings.chain=false;state.battle=null;busy=false;tab="adventure";save();const roll171=Math.random;Math.random=()=>0.5;');
assert(run('questActivate85(144)'));
for(let i=0;i<7;i++)run('state.battle=null;state.journey.progress='+i+';state.journey.nodes['+i+']={index:'+i+',event:"wild",type:"battle",routeId:"forest",done:false};addBattleNode13(state.journey.nodes['+i+']);');
assert(run('guardianRecord171(144).searched===7&&guardianRecord171(144).beats.includes("clue1")&&guardianRecord171(144).beats.includes("clue2")&&!guardianRecord171(144).beats.includes("trace")'));
run('state.battle=null;questActivate85(149);state.journey.progress=7;state.journey.nodes[7]={index:7,event:"wild",type:"battle",routeId:"forest",done:false};Math.random=()=>0;addBattleNode13(state.journey.nodes[7]);');
assert(run('state.battle?.events85?.kind==="dragon"&&state.battle.enemy.n===149&&!raidCurrent124()&&arena().includes("guardians171/dragonite.webp")'));
run('state.battle.enemy.hp=1;resolveCaptureWithBall15("ball");Math.random=roll171;');
assert(run('guardianRecord171(149).beats.includes("captured")&&!guardianRecord171(149).beats.includes("path0")&&state.caught.includes(149)&&state.items.master===0'));
console.log('PASS 171: six distinct assets, hidden identity, visible shortcut, unchanged rates/raid HP, single investigation, five real traversals with only reached lore, full reload, archive read-only, seven actual search steps and real individual Dragonite capture.');
