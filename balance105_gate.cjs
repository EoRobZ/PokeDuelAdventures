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
run('state=blank();state.campaign={badges:8,league:1};state.route="victory";state.team=[make(6,100),make(55,100),make(18,100),make(76,100),make(132,100),make(94,100)];state.active=state.team[0].uid;state.money=100000;state.aiItems95.autoRestock=false;state.settings.autoCapture=false;state.settings.chain=true;state.journey=freshJourney13(state);state.journey.nodes=state.journey.nodes.slice(0,47);state.journey.total=47;delete state.journey.pacing106;tab="adventure";busy=false;centerVisit=null;');
assert(run('state.journey.total===47&&state.journey.nodes.filter(n=>n.event==="rest").length>=6&&state.journey.nodes.filter(n=>n.type==="battle").length>=12'));
assert(run('journeyRange105(ROUTES.find(r=>r.id==="victory"),stageDescriptor13()).join(",")==="82,87"'));
run('state.journey.progress=20;state.journey.nodes.forEach((n,i)=>n.done=i<20);state.routeWins.victory=14;state.journey.nodes[20]={index:20,type:"battle",event:"trainer",routeId:"victory",done:false};const oldNodes105=JSON.stringify(state.journey.nodes);const oldCash105=state.money;addBattleNode13(state.journey.nodes[20]);');
assert(run('state.battle.routeTrainer86.team.length>=3&&state.battle.routeTrainer86.team.length<=4&&state.battle.routeTrainer86.team.every(x=>x[1]>=82&&x[1]<=88)'));
run('state.team.forEach(p=>p.hp=0);endBattle(false);');
assert(run('!state.battle&&state.journey.progress===20&&state.journey.attempts===1&&state.journey.retry105.count===1&&state.routeWins.victory===14&&state.money===oldCash105&&state.journey.nodes.slice(0,20).every(n=>n.done)'));
assert(run('recoveryActive90()&&tab==="center"&&state.journey.lastEvent.includes("preservadas")'));
run('const rec105=centerVisit;completeRecovery90(rec105);finishRecovery90(rec105);');
assert(run('tab==="adventure"&&state.journey.progress===20&&state.team.every(p=>p.hp===maxhp(p))'));
run('addBattleNode13(state.journey.nodes[20]);state.team.forEach(p=>p.hp=0);endBattle(false);');
assert(run('state.journey.progress===20&&state.journey.retry105.count===2&&retryOffset105()===2'));
run('const rec2105=centerVisit;completeRecovery90(rec2105);finishRecovery90(rec2105);addBattleNode13(state.journey.nodes[20]);');
assert(run('state.battle.routeTrainer86.team.length>=2&&state.battle.routeTrainer86.team.length<=3&&state.battle.routeTrainer86.team.every(x=>x[1]>=80&&x[1]<=86)&&supportPanel105().includes("ajuste de dificuldade")'));
run('state.team[1].evs.hp=252;state.team[2].evs.hp=252;state.team[1].hp=0;state.team[2].hp=10;state.team[2].status={kind:"poison",turns:null};const trainerSize105=state.battle.routeTrainer86.team.length;const max2105=maxhp(state.team[2]);const max1105=maxhp(state.team[1]);');
for(let i=0;i<run('trainerSize105');i++)run('state.battle.enemy.hp=0;endBattle(true)');
assert(run('!state.battle&&state.journey.progress===21&&state.team[1].hp===Math.ceil(max1105*.25)&&state.team[2].hp===Math.min(max2105,10+Math.ceil(max2105*.4))&&!state.team[2].status&&retryDepth105()===0'));
console.log('PASS 105: regular defeat keeps 20/47; retry/recovery and bounded relief; real multi-Pokémon trainer victory restores team once.');
// Rest node heals/revives once and advances a real step, does not pay money.
run('state.journey.nodes[21]={index:21,type:"event",event:"rest",routeId:"victory",done:false};state.team[1].hp=0;state.team[2].hp=1;state.team[2].status={kind:"burn",turns:null};const cashRest105=state.money;eventNode13(state.journey.nodes[21]);');
assert(run('state.journey.progress===22&&state.team[1].hp===Math.ceil(maxhp(state.team[1])*.30)&&!state.team[2].status&&state.money===cashRest105'));
run('state.journey.progress=state.journey.total;state.journey.nodes.forEach(n=>n.done=true);state.routeWins.victory=30;state.team[0].hp=1;state.tactics39.prep=true;state.settings.chain=true;startCampaignChallenge13();');
assert(run('recoveryActive90()&&!state.battle&&state.journey.progress===47'));
run('const lastRecovery105=centerVisit;completeRecovery90(lastRecovery105);finishRecovery90(lastRecovery105);startCampaignChallenge13();');
assert(run('state.battle.kind==="league"&&state.battle.stage===1&&state.battle.enemy.lv===93&&state.team.every(p=>p.hp===maxhp(p))'));
run('state.team.forEach(p=>p.hp=0);endBattle(false);');
assert(run('!state.battle&&state.campaign.badges===8&&state.campaign.league===1&&state.journey.progress===35&&state.journey.nodes.slice(0,35).every(n=>n.done)&&state.journey.nodes.slice(35).every(n=>!n.done)&&recoveryActive90()'));
run('save();');const saved=JSON.parse(local.get('pokemon-lacos-hibrido-01-v1'));assert.equal(saved.journey.progress,35);assert.equal(saved.campaign.league,1);
console.log('PASS 105: rest heals and revives; leader gets full pre-challenge recovery; leader defeat returns only to League final quarter, persisted.');
