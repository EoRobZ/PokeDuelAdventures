const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert');
const root=path.resolve(process.argv[2]);
function boot(initial=null){
const els=new Map(),timers=new Map(),local=new Map(initial?[initial]:[]),listeners={};let timerId=1;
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

return {run,timers,local,listeners};}


const {run,timers,local}=boot();
run('state=blank();state.team=[make(6,60)];state.active=state.team[0].uid;state.settings.chain=false;state.settings.autoCapture=false;state.campaign.badges=3;state.journey=freshJourney13(state);state.items.ball=50;state.items.great=50;state.items.ultra=50;state.items.master=5;busy=false;tab="adventure";ensureProfile();');
function setup(event){run('state.battle=null;busy=false;captureFx15=null;state.journey.progress=1;state.journey.nodes[1]={index:1,type:"battle",event:'+JSON.stringify(event)+',routeId:stageDescriptor13().routes[0],done:false};addBattleNode13(state.journey.nodes[1]);state.battle.enemy.hp=1;clearTimeout(timer);timer=null;');}
setup('trainer');
assert(run('state.battle.journeyTrainer&&state.battle.routeTrainer86'));
const baseline=run('JSON.stringify({items:state.items,size:allMons().length,captures:state.stats.captures,balls:state.profile.metrics.balls,diary:state.captureHistory24.length})');
for(const item of ['ball','great','ultra','master'])run('capture('+JSON.stringify(item)+');resolveCaptureWithBall15('+JSON.stringify(item)+');');
assert.equal(run('JSON.stringify({items:state.items,size:allMons().length,captures:state.stats.captures,balls:state.profile.metrics.balls,diary:state.captureHistory24.length})'),baseline);
run('delete state.battle.journeyTrainer;state.battle.enemy.hp=1;');
assert(run('trainerEncounter168(state.battle)&&!captureEncounter168(state.battle)'));
const original=run('JSON.stringify(state)');
run('capture("ultra");resolveCaptureWithBall15("ball");');
assert.equal(run('JSON.stringify({items:state.items,size:allMons().length,captures:state.stats.captures,balls:state.profile.metrics.balls,diary:state.captureHistory24.length})'),baseline);
assert(run('state.battle.journeyTrainer===true&&arena().includes("POKÉMON DO TREINADOR")'));
const restored=boot(['pokemon-lacos-hibrido-01-v1',original]);assert(restored.run('state.battle.journeyTrainer===true&&state.battle.routeTrainer86'));
for(const event of ['boss','trainer']){
 setup(event);run('delete state.battle.journeyTrainer;delete state.battle.routeTrainer86;delete state.battle.journeyEvent;');
 assert(run('trainerEncounter168(state.battle)'));
 run('capture("ball");');assert(run('state.battle.journeyTrainer===true&&!captureFx15'));
}
for(const kind of ['trainer','gym','league']){
 run('state.battle={kind:'+JSON.stringify(kind)+',enemy:make(150,50),turn:0};');
 assert(run('!captureEncounter168(state.battle)'));run('resolveCaptureWithBall15("master");');
 assert.equal(run('state.items.master'),5);
}
for(const tag of ['rematch103','tower100','storyFinal97']){
 run('state.battle={kind:"wild",enemy:make(150,50),turn:0,journeyTrainer:false,['+JSON.stringify(tag)+']:{}};');
 assert(run('!captureEncounter168(state.battle)'));run('resolveCaptureWithBall15("master");');
 assert.equal(run('state.items.master'),5);
}
setup('wild');assert(run('captureEncounter168(state.battle)'));
assert(run('arena().includes("POKÉMON SELVAGEM")'));
run('capture("ball")');assert(run('!!captureFx15'));
run('const before168=state.items.ball;state.battle.routeTrainer86={team:[]};');
const fx=run('captureTimer15');timers.get(fx).fn();
assert(run('state.items.ball===before168&&!captureFx15&&state.battle.journeyTrainer'));
setup('wild');run('state.settings.autoCapture=false;state.battle.enemy.hp=1;const roll168=Math.random;Math.random=()=>0;resolveCaptureWithBall15("ball");Math.random=roll168;');
assert(run('state.stats.captures===1&&state.items.ball===49&&allMons().length===2&&state.captureHistory24.length===1'));
console.log('PASS 168: normal trainer, missing ownership flag, reload, boss, legacy node, gym/league, special rivals, mid-animation ownership mutation, real wild capture and accounting.');
