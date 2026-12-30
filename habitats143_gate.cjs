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

const action=(act,id)=>run('action('+JSON.stringify({dataset:{act,id}})+')');
const tick=()=>{const t=run('timer'),task=timers.get(t);assert(task,'missing scheduler '+t);timers.delete(t);task.fn()};
function fixture(n){run('state=blank();state.team=[make('+n+',100),make(55,100),make(18,100),make(76,100),make(132,100),make(94,100)];state.active=state.team[0].uid;state.story97.starterUid=state.active;state.campaign={badges:8,league:5};state.route="hidden";state.money=5000;state.settings.autoCapture=false;state.settings.chain=true;state.aiItems95.autoRestock=false;state.journey=freshJourney13(state);state.journey.progress=5;state.journey.nodes.forEach((n,i)=>n.done=i<5);tab="adventure";busy=false;centerVisit=null;bootComplete77=true;closeModal();save()');}

const tickNamed=(name)=>{const t=run(name),task=timers.get(t);assert(task,'missing '+name+' '+t);timers.delete(t);task.fn()};
for(const starter of [1,4,7,25]){
 fixture(starter);
 assert(run('storyWildUnlocked143('+starter+')&&COMPANION_EXP136.filter(a=>a.n!=='+starter+').every(a=>!storyWildUnlocked143(a.n))'));
 assert(run('ROUTES.every(r=>normalPool85(r).concat(rarePool85(r)).every(n=>storyWildUnlocked143(n)))'));
 assert(run('EXPEDITIONS106.every(a=>expPool106(a).every(n=>storyWildUnlocked143(n)))'));
 assert(run('ROUTES.every(r=>storyNewsPool143(r).every(n=>storyWildUnlocked143(n)))'));
}
const areas=JSON.parse(run('JSON.stringify(COMPANION_EXP136.map(a=>({id:a.id,n:a.n})))'));
for(const {id,n} of areas){
 fixture(n===1?4:1);
 assert(run('!storyWildUnlocked143('+n+')'));
 assert(run('!ROUTES.some(r=>normalPool85(r).concat(rarePool85(r)).includes('+n+'))'));
 assert(run('!EXPEDITIONS106.some(a=>expPool106(a).includes('+n+'))'));
 // A completed route is insufficient before the player confirms the unique reward.
 run('state.expedition106.records['+JSON.stringify(id)+'].completions=1;save()');
 assert(run('!storyWildUnlocked143('+n+')&&window.PokemonLacosCompanion136.pending(companionArea136('+JSON.stringify(id)+'))'));
 assert(action('companionScene136',id));action('companionNext136');action('companionNext136');
 assert(action('companionClaim136',id));
 assert(run('storyWildUnlocked143('+n+')&&expPool106(companionArea136('+JSON.stringify(id)+')).includes('+n+')'));
 assert(run('STORY_HABITATS143['+n+'].every(id=>rarePool85(ROUTES.find(r=>r.id===id)).includes('+n+')&&storyNewsPool143(ROUTES.find(r=>r.id===id)).includes('+n+'))'));
 const gift=run('state.box.at(-1).uid');run('save();state=normalize(JSON.parse(localStorage.getItem(KEY)));busy=false;state.battle=null;state.events85.active=0;state.journey.progress=5;');
 assert(run('storyWildUnlocked143('+n+')'));
 // Actual campaign rare encounter, select its exact slot then a Shiny roll.
 run('(()=>{state.journey.nodes[5]={index:5,type:"battle",event:"rare",routeId:STORY_HABITATS143['+n+'][0],done:false};const route143=routeForNode13(state.journey.nodes[5]);const pool143=rarePool85(route143);let rnd143=0,seed143=12345;const pick143=(pool143.indexOf('+n+')+.5)/pool143.length;Math.random=()=>rnd143++===0?pick143:rnd143===2?0:((seed143=(seed143*1664525+1013904223)>>>0)/4294967296);addBattleNode13(state.journey.nodes[5]);})()');
 assert(run('state.battle.enemy.n==='+n+'&&state.battle.enemy.shiny&&state.battle.journeyNode'));
 // The existing Ultra Ball action receives a deterministic successful roll.
 run('Math.random=()=>.001;state.items.ultra=1;state.battle.enemy.hp=1;capture("ultra")');
 for(let i=0;i<6&&run('captureTimer15!=null');i++)tickNamed('captureTimer15');
 assert(run('state.box.some(p=>p.n==='+n+'&&p.shiny&&p.origin108?.method==="capture"&&p.origin108.verified===true&&p.origin108.trainerId===state.profile.id)&&state.items.ultra===0'));
 assert(run('state.box.some(p=>p.uid==='+JSON.stringify(gift)+'&&p.origin108.method==="companion")'));
 // Unlock survives selling or otherwise removing the original reward (receipt remains).
 run('state.box=state.box.filter(p=>p.uid!=='+JSON.stringify(gift)+');save();state=normalize(JSON.parse(localStorage.getItem(KEY)));busy=false');
 assert(run('storyWildUnlocked143('+n+')&&valid(state)'));
 console.log('PASS 143 '+id+' locked, claimed, actual Shiny campaign acquisition + owner stamp');
}
fixture(4);
run('state.events85.epoch=Date.now();state.events85.news={period:0,route:"grove",n:1};save();');
assert(run('newsReport85().n!==1&&storyWildUnlocked143(newsReport85().n)'));
assert(run('window.PokemonLacosDexSource137.catalogue()[1].filter(p=>p.kind==="rare").every(p=>p.from===1&&p.text.includes("após receber"))'));
run('state.expedition106.records.bosque136.completions=1;');
assert(action('companionScene136','bosque136'));action('companionNext136');action('companionNext136');assert(action('companionClaim136','bosque136'));
assert(run('window.PokemonLacosDexSource137.catalogue()[1].some(p=>p.kind==="rare"&&!p.from)'));
assert(run('requestExp106("bosque136")'));tick();
assert(run('state.battle.expedition106.id==="bosque136"'));
run('state.battle.enemy.hp=0;endBattle(true);');run('state.battle=null;busy=false;state.expedition106.active.encounters=state.expedition106.active.resolved;Math.random=()=>.999;spawnExp106()');
assert(run('state.battle.enemy.n===1&&state.battle.expedition106.id==="bosque136"'));
run('save();state=normalize(JSON.parse(localStorage.getItem(KEY)));busy=false');
assert(run('state.battle.enemy.n===1&&expeditionActive106().id==="bosque136"'));
fixture(4);run('state.events85.epoch=Date.now();state.investigation91={phase:"active",period:0,n:1,route:"grove",ends:Date.now()+10000,encounters:0,targetSeen:0,captures:0,returnRoute:"hidden",returnStage:state.journey.stageKey,returnProgress:5,returnPostgame:false};state.route="grove";state.battle=null;busy=false;spawnInvestigation91(investigation91())');
assert(run('!investigation91()&&state.route==="hidden"&&state.journey.progress===5'));
fixture(4);run('state.events85.epoch=Date.now();state.investigation91={phase:"queued",period:0,n:1,route:"grove",ends:Date.now()+10000,encounters:0,targetSeen:0,captures:0,requestedPostgame:false};state.battle=null;busy=false;startInvestigation91(investigation91())');assert(run('!investigation91()&&state.journey.progress===5'));
console.log("PASS 143: legacy report rerolled, locked hunt returned safely, revisiting expedition yields catchable wild and reload preserves encounter, Guide conditional sources.");
