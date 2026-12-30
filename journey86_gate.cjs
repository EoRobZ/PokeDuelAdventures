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
run('state=blank();state.team=[make(7,20),make(25,20),make(43,20)];state.active=state.team[0].uid;state.money=5000;state.settings.autoCapture=false;state.settings.chain=true;busy=false;tab="adventure";');
const lengths=[];
for(let n=0;n<=13;n++){
 run('state.campaign.badges='+Math.min(8,n)+';state.campaign.league='+Math.max(0,n-8)+';state.journey=freshJourney13(state);');
 const info=JSON.parse(run('JSON.stringify({d:stageDescriptor13(),j:state.journey})'));
 lengths.push(info.j.total);assert.equal(info.j.nodes.length,info.j.total);
 for(let i=0;i<info.d.routes.length;i++)assert(info.j.nodes.filter(n=>n.routeId===info.d.routes[i]&&n.type==='battle').length>=info.d.goals[i]);
 assert(info.j.nodes.some(n=>n.event==='trainer')||info.j.nodes.some(n=>n.event==='boss'));
 assert(run('journey68().includes("--route-count68:"+state.journey.total)'));
 assert.equal((run('journeyMap68()').match(/data-stage68=/g)||[]).length,info.j.total+1);
}
assert.deepEqual(lengths,[48,56,64,70,76,82,88,94,72,78,84,90,96,48]);
run('state.campaign.badges=0;state.campaign.league=0;state.journey=freshJourney13(state);state.journey.nodes=Array.from({length:31},(_,i)=>({index:i,type:"battle",event:i%2?"trainer":"wild",routeId:stageDescriptor13().routes[i%5],done:i<17}));state.journey.total=31;delete state.journey.pacing106;state.journey.progress=17;state.journey.depth27=true;const old86=JSON.stringify(state.journey.nodes);save();state=normalize(JSON.parse(localStorage.getItem(KEY)));');
assert(run('state.journey.total===31&&state.journey.progress===17&&JSON.stringify(state.journey.nodes)===old86'));
run('state.campaign.badges=3;state.journey=freshJourney13(state);state.team=[make(6,50),make(25,50),make(7,50)];state.active=state.team[0].uid;state.journey.progress=2;state.journey.nodes[2]={index:2,type:"battle",event:"trainer",routeId:stageDescriptor13().routes[0],done:false};addBattleNode13(state.journey.nodes[2]);');
assert(run('state.battle.routeTrainer86.team.length>=2&&state.battle.journeyTrainer&&state.battle.kind==="wild"'));
assert(run('state.battle.routeTrainer86.team.every(([n,lv])=>!LEGENDSAFE86.has(n)&&lv<=levelCap())'));
assert(run('arena().includes("route-trainer86")'));
const progress=run('state.journey.progress'),cash=run('state.money'),kw=run('state.profile.metrics.knockouts'),wins=run('state.stats.wins'),count=run('state.battle.routeTrainer86.team.length');
run('let oldEnemy86=state.battle.enemy;oldEnemy86.hp=1;aiEnemySwitch75(state.battle,1);save();state=normalize(JSON.parse(localStorage.getItem(KEY)));');
assert(run('state.battle.aiRoster75.reserve[0].hp===1&&state.battle.index===1&&valid(state)'));
const evBefore=run('evTotal73(current())'),ballsBefore=run('state.items.ball');
run('capture("ball")');assert(run('state.items.ball==='+ballsBefore+'&&state.battle.journeyTrainer'));
run('state.battle.enemy.hp=0;endBattle(true);');
assert(run('evTotal73(current())>'+evBefore));
assert(run('state.battle&&state.journey.progress==='+progress+'&&state.money==='+cash+'&&state.stats.wins==='+wins+'&&state.profile.metrics.knockouts==='+ (kw+1)));
for(let i=1;i<count;i++)run('state.battle.enemy.hp=0;endBattle(true);');
assert(run('!state.battle&&state.journey.progress==='+ (progress+1)+'&&state.stats.wins==='+ (wins+1)+'&&state.profile.metrics.knockouts==='+ (kw+count)));
run('state.journey.nodes[state.journey.progress]={index:state.journey.progress,type:"battle",event:"trainer",routeId:stageDescriptor13().routes[0],done:false};addBattleNode13(state.journey.nodes[state.journey.progress]);state.team.forEach(p=>p.hp=0);endBattle(false);');
assert(run('!state.battle&&state.journey.progress===3&&state.journey.total===70&&state.journey.attempts===1&&state.journey.retry105.count===1'));
console.log('PASS 86: all 14 stage lengths/requirements/map nodes, exact legacy 31-node migration, trainer teams, persisted reserve damage, one route win/reward, ordinary defeat retains completed steps.');
run('state=blank();state.team=[make(7,20),make(25,20),make(4,20)];state.active=state.team[0].uid;state.settings.autoCapture=false;state.settings.chain=true;state.tactics39.prep=false;state.journey=freshJourney13(state);busy=false;centerVisit=null;tab="adventure";');
for(let i=0;i<13;i++){
 const expected=lengths[i];assert(run('state.journey.total==='+expected));
 run('const d86'+i+'=stageDescriptor13();d86'+i+'.routes.forEach((id,k)=>state.routeWins[id]=d86'+i+'.goals[k]);state.journey.progress=state.journey.total;state.journey.paused=false;state.settings.chain=true;startCampaignChallenge13();');
 assert(run('state.battle&&state.battle.kind==="'+(i<8?'gym':'league')+'"'),i);
 let count=0;
 while(run('!!state.battle')&&count++<8){run('state.battle.enemy.hp=0;endBattle(true);');}
 assert(run('!state.battle&&state.campaign.badges==='+Math.min(8,i+1)+'&&state.campaign.league==='+Math.max(0,i+1-8)),i);
 assert(run('state.journey.total==='+lengths[i+1]+'&&state.journey.progress===0'));
}
assert(run('!state.journey.paused&&!postgameStop66()&&state.settings.chain'));
console.log('PASS 86: real campaign challenge launch and full KO transitions through eight badges, five League opponents and continuous 48-stage postgame.');
