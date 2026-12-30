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

run('weather=()=>"Nublado";state=blank();state.team=[make(7,20),make(4,20)];state.active=state.team[0].uid;state.stats.wins=20;state.money=5000;state.items.ball=100;state.items.great=50;state.items.ultra=50;state.settings.autoCapture=false;state.captureRules16.autoRestock=false;state.route="forest";state.events85.epoch=Date.now();state.events85.news={period:0,route:"lake",n:54};tab="adventure";busy=false;state.journey.progress=3;state.journey.nodes.slice(0,3).forEach(n=>n.done=true);render()');
assert(run('adventure().includes("BOLETIM DO VALE")&&adventure().includes("Investigar rota")&&dex().includes("REDE DE PESQUISA")'));
run('action({dataset:{act:"dismissNews91",id:"0"}})');assert(run('adventure().includes("Ver notícia")&&!adventure().includes("Deseja ir até a rota")'));
run('action({dataset:{act:"reopenNews91"}})');assert(run('adventure().includes("Deseja ir até a rota")'));
run('state.battle={kind:"wild",enemy:make(19,6),turn:0,paused:false,journeyNode:true,journeyIndex:3,journeyEvent:"wild",journeyTrainer:false};const oldBattle91=state.battle;requestInvestigation91(0);');
assert(run('investigation91().phase==="queued"&&state.battle===oldBattle91&&state.journey.progress===3'));
run('state.battle.enemy.hp=0;endBattle(true);');assert(run('investigation91().phase==="queued"&&!state.battle'));{const id=run('timer'),cb=timers.get(id);assert(cb);timers.delete(id);cb.fn();}assert(run('activeInvestigation91()&&state.route==="lake"&&state.journey.progress===4&&investigation91().returnProgress===4&&investigation91().returnRoute==="forest"'));
assert(run('journeyTrack13().includes("Procurando Psyduck Shiny")&&timer!==null'));
const tick=(which='timer')=>{const t=run(which),f=timers.get(t);assert(f,which+' callback not scheduled');timers.delete(t);f.fn()};
run('Math.random=()=>.9;const beforeRouteWins91=JSON.stringify(state.routeWins);const beforeMain91=JSON.stringify(state.journey.nodes)');
tick();assert(run('state.battle.investigation91&&state.battle.enemy.n!==54&&!state.battle.journeyNode&&investigation91().encounters===1'));
run('state.battle.enemy.hp=0;endBattle(true)');
assert(run('state.journey.progress===4&&JSON.stringify(state.journey.nodes)===beforeMain91&&JSON.stringify(state.routeWins)===beforeRouteWins91&&activeInvestigation91()&&timer!==null'));
run('navigate77("training")');assert(run('tab==="training"&&activeInvestigation91()&&timer!==null'));
run('Math.random=()=>0');tick();assert(run('state.battle.enemy.n===54&&state.battle.enemy.shiny&&investigation91().targetSeen===1&&investigation91().encounters===2'));
run('state.settings.autoCapture=true;state.battle.enemy.hp=1;capture("ultra")');
for(let i=0;i<4;i++)tick('captureTimer15');
assert(run('!investigation91()&&state.newsResult91.found&&state.newsResult91.captures===1&&state.route==="forest"&&state.journey.progress===4&&state.team.concat(state.box).some(p=>p.n===54&&p.shiny)&&tab==="training"&&state.settings.chain'));
run('state.battle=null;busy=false;state.settings.autoCapture=false;state.newsResult91=null;tab="adventure";requestInvestigation91(0);Math.random=()=>.9');tick();assert(run('activeInvestigation91()&&state.battle.investigation91'));
run('requestReturn91()');assert(run('investigation91().returnRequested&&state.battle'));run('state.battle.enemy.hp=0;endBattle(true)');
assert(run('!investigation91()&&state.route==="forest"&&state.journey.progress===4'));
run('state.battle=null;requestInvestigation91(0);investigation91().ends=Date.now()-1;schedule()');assert(run('!investigation91()&&state.route==="forest"&&state.journey.progress===4'));
run('state.battle=null;state.events85.epoch=Date.now();state.events85.news={period:0,route:"lake",n:54};requestInvestigation91(0);Math.random=()=>.9');tick();run('state.battle.enemy.hp=1;save()');
const reload={...ctx,window:{addEventListener(){}}};vm.createContext(reload);
for(const file of scripts)vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),reload,{filename:file});
const rr=s=>vm.runInContext(s,reload);
assert(rr('activeInvestigation91()&&state.battle.investigation91&&state.route==="lake"&&state.journey.progress===4&&valid(state)'));
rr('requestReturn91();state.battle.enemy.hp=0;endBattle(true)');assert(rr('!investigation91()&&state.route==="forest"&&state.journey.progress===4'));
run('state=blank();state.team=[make(7,80)];state.active=state.team[0].uid;state.campaign.badges=8;state.campaign.league=5;state.journey=freshJourney13();state.journey.paused=true;state.settings.chain=false;state.route="hidden";state.events85.epoch=Date.now();state.events85.news={period:0,route:"forest",n:16};tab="adventure";busy=false;requestInvestigation91(0)');
assert(run('activeInvestigation91()&&state.route==="forest"&&timer!==null'));
run('requestReturn91()');assert(run('!investigation91()&&state.route==="hidden"&&!postgameStop66()&&!state.journey.paused&&state.settings.chain'));
console.log('PASS 91: bulletin on Adventure/Dex, dismiss/reopen, queued active fight, voluntary detour, 35% target and actual shiny/capture, protected campaign progress/rewards, navigation, return/expiry, active save reload, postgame restoration.');
