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
for(const starter of [1,4,7,25]){
 fixture(starter);
 assert(run('COMPANION_EXP136.filter(a=>companionEligible136(a)).length===8'));
 assert(run('!expUnlocked106(COMPANION_EXP136.find(a=>a.n==='+starter+'))'));
 const own=run('COMPANION_EXP136.find(a=>a.n==='+starter+').id');
 assert(!action('companionIntro136',own));
 assert(run('!requestExp106('+JSON.stringify(own)+')'));
 run('state.team[0].n=({1:3,4:6,7:9,25:26})[state.team[0].n];state.team[0].hp=maxhp(state.team[0]);save();state=normalize(JSON.parse(localStorage.getItem(KEY)));busy=false');
 assert(run('initialChoice136()==='+starter+'&&!expUnlocked106(COMPANION_EXP136.find(a=>a.n==='+starter+'))'));
}
console.log('PASS all 4 starters, evolved identity and reload');
const ids=JSON.parse(run('JSON.stringify(COMPANION_EXP136.map(a=>a.id))'));
for(const id of ids){
 const n=run('companionArea136('+JSON.stringify(id)+').n');fixture(n===1?4:1);
 const lim=run('companionArea136('+JSON.stringify(id)+').limit');
 const before=run('state.box.length');
 assert(!action('companionClaim136',id));
 assert(action('companionIntro136',id));
 assert(action('companionStart136',id));
 tick();
 assert(run('state.battle.expedition106.id==='+JSON.stringify(id)+'&&state.journey.progress===5'));
 // Mid-run reload preserves tagged battle and exact progress.
 run('save();state=normalize(JSON.parse(localStorage.getItem(KEY)));busy=false');
 assert(run('expeditionActive106().encounters===1'));
 for(let i=0;i<lim;i++){
  assert(run('state.battle.expedition106.id==='+JSON.stringify(id)));
  run('state.battle.enemy.hp=0;endBattle(true)');tick();
 }
 assert(run('!expSelected106()&&state.journey.progress===5&&expState106().last.complete'));
 assert(run('window.PokemonLacosCompanion136.pending(companionArea136('+JSON.stringify(id)+'))'));
 assert(!action('companionClaim136',id),'must view final scene first');
 assert(action('companionScene136',id));
 assert(action('companionNext136'));
 assert(action('companionNext136'));
 assert(action('companionClaim136',id));
 assert(run('state.box.length==='+String(before+1)+'&&state.box.at(-1).n==='+n+'&&state.caught.includes('+n+')&&state.box.at(-1).origin108.method==="companion"&&state.box.at(-1).companionOrigin136==='+JSON.stringify(id)));
 assert(!action('companionClaim136',id));
 run('state=normalize(JSON.parse(localStorage.getItem(KEY)));busy=false');
 assert(run('window.PokemonLacosCompanion136.claimed(companionArea136('+JSON.stringify(id)+'))'));
 assert(action('companionScene136',id));action('companionNext136');action('companionNext136');assert(!action('companionClaim136',id));action('companionClose136');
 assert(run('valid(state)&&runtime77.errors.length===0'));
 console.log('PASS actual '+id+' '+lim+' battles, reward, idempotence and route restoration');
}
fixture(4);
run('state.campaign={badges:1,league:0};state.journey=freshJourney13(state);save()');
assert(!action('companionIntro136','observatorio136'));
assert(action('companionIntro136','bosque136'));assert(action('companionStart136','bosque136'));tick();
run('action({dataset:{act:"exp106Return"}});state.battle.enemy.hp=0;endBattle(true)');tick();
assert(run('!expSelected106()&&!window.PokemonLacosCompanion136.pending(companionArea136("bosque136"))'));
assert(!action('companionScene136','bosque136'));
fixture(1);run('state.box.push(make(142,20));state.box[0].bond=50;caught(142);save()');
assert(run('researchScore102(142).complete&&researchTasks102(142).some(t=>t.label==="Laços"&&t.done)'));
run('state.box=[];save();state=normalize(JSON.parse(localStorage.getItem(KEY)))');
assert(run('researchScore102(142).complete'));
console.log('PASS locks, cancellation, and fossil field research after removal');
fixture(4);run('const init136=state.team.shift();state.story97.absent={mon:init136};state.active=state.team[0].uid;save()');assert(run('initialChoice136()===4&&!expUnlocked106(companionArea136("chama136"))'));
fixture(4);run('state.expedition106.records.bosque136.completions=1;while(state.box.length<1000)state.box.push(make(19,5));save();');
assert(action('companionScene136','bosque136'));action('companionNext136');action('companionNext136');
assert(!action('companionClaim136','bosque136'));assert(run('window.PokemonLacosCompanion136.pending(companionArea136("bosque136"))'));
run('state.box.pop();save()');assert(action('companionClaim136','bosque136'));assert(run('state.box.length===1000&&state.box.at(-1).n===1'));
console.log('PASS initial absent and full PC reward protection');
