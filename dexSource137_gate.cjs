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
for(const n of [1,4,7,25]){
 run('state=blank();state.team=[make('+n+',5)];state.active=state.team[0].uid;state.story97.starterUid=state.active;stampOrigin108(state.team[0],"initial");caught('+n+');state.campaign={badges:0,league:0};state.journey=freshJourney13(state);tab="adventure";busy=false;save()');
 const cov=JSON.parse(run('JSON.stringify(window.PokemonLacosDexSource137.coverage())'));
 assert.strictEqual(cov.total,151,JSON.stringify(cov.missing));assert(cov.missing.length===0);
 assert(cov.map[n].some(x=>x.kind==='initial'));
 assert(!cov.map[n].some(x=>x.kind==='story'));
 for(const a of [1,4,7,25].filter(x=>x!==n))assert(cov.map[a].some(x=>x.kind==='story'));
 assert(cov.map[29].some(x=>x.kind==='exp'&&x.text.includes('Safari'))&&cov.map[32].some(x=>x.kind==='exp'&&x.text.includes('Safari')));
 assert(cov.map[52].some(x=>x.kind==='route'&&x.text.includes('noite')));
 assert(cov.map[106].some(x=>x.kind==='story'&&x.text.includes('Passo')));
 assert(cov.map[107].some(x=>x.kind==='story'&&x.text.includes('Pulso')));
 assert(cov.map[140].every(x=>x.kind!=='route'&&x.kind!=='exp'&&x.kind!=='rare'));
 assert(cov.map[142].some(x=>x.kind==='fossil'));
 assert(cov.map[149].some(x=>x.kind==='legend'));
 console.log('PASS analytic reachability '+run('DB['+n+'].name')+' '+cov.total+'/151');
}
run('state.campaign={badges:8,league:5};state.team.forEach(p=>{p.lv=100;p.hp=maxhp(p)});state.route="hidden";state.journey=freshJourney13(state);tab="adventure";busy=false;state.settings.autoCapture=false;save()');
assert(run('navigate77("dex")&&renderPage77("dex").includes("Guia de obtenção")'));
assert(action('dex137Open'));assert(run('renderPage77("dex").includes("151/151")&&renderPage77("dex").includes("revela nomes")'));
assert(action('dex137Filter','all'));assert(action('dex137Next'));assert(action('dex137Prev'));assert(action('dex137Close'));
assert(run('renderPage77("dex").includes("Pokédex")&&!renderPage77("dex").includes("dex137Query")'));
run('weather=()=>"Sol";isNight=()=>true');
assert(run('normalPool85(ROUTES.find(r=>r.id==="port")).includes(52)'));
assert(run('EXPEDITIONS106[0].day.includes(29)&&EXPEDITIONS106[0].night.includes(32)&&expPool106(EXPEDITIONS106[0]).includes(29)&&expPool106(EXPEDITIONS106[0]).includes(32)'));
assert(run('EVOS[29][1]===30&&STONE_EVOS_10[30].to===31&&EVOS[32][1]===33&&STONE_EVOS_10[33].to===34&&EVOS[52][1]===53'));
run('tab="adventure";state.journey.paused=false;state.settings.chain=true;state.caught=[16,19,21,25,41,43,48,50];state.money=10000;state.items.ball=30;state.battle=null;busy=false;action({dataset:{act:"exp106Queue",id:"safari"}})');
const t=timers.get(run('timer'));assert(t);run('Math.random=()=>0');t.fn();
assert(run('state.battle.enemy.n===29&&state.battle.expedition106.id==="safari"'));
run('state.battle.enemy.hp=1;state.battle.enemy.shiny=false;state.captureRules16.captureShiny=true;resolveCaptureWithBall15("ball")');
assert(run('state.caught.includes(29)&&state.team.some(p=>[29,30,31].includes(p.n))'));
run('Math.random=()=>0.15;state.battle=null;busy=false;schedule()');const task=timers.get(run('timer'));assert(task);task.fn();
assert(run('state.battle.enemy.n===32'));run('Math.random=()=>0;state.battle.enemy.hp=1;state.battle.enemy.shiny=false;resolveCaptureWithBall15("ball")');
assert(run('state.caught.includes(32)&&state.team.some(p=>[32,33,34].includes(p.n))'));
console.log('PASS Safari capture of both Nidoran, guide actions, fossils and actual route pools');
