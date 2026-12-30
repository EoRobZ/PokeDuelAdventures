const fs=require('fs'),vm=require('vm'),path=require('path');
const root=path.resolve(process.argv[2]||'.');
const args=process.argv.slice(3);function arg(key,def){const i=args.indexOf(key);return i>=0?args[i+1]:def;}
const seeds=arg('--seeds','337,123,919').split(',').map(Number),limit=Number(arg('--callbacks','12000')),maxRealMinutes=Number(arg('--minutes','180'));
const mode=arg('--team','all'),savePath=arg('--save',''),stock=Number(arg('--stock','30')),speed=Number(arg('--speed','3')),moveMode=arg('--moves','original'),finishLeague=arg('--finish-league','0')==='1',startGym=Number(arg('--start-gym','-1')),finishBadges=Number(arg('--finish-badges','0'));
const scripts=[...fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
if(!scripts.includes('tempo109.js'))scripts.splice(scripts.indexOf('resilience77.js'),0,'tempo109.js');
const patch=path.resolve(__dirname,'../patch');const sources=scripts.map(f=>new vm.Script(fs.readFileSync(fs.existsSync(path.join(patch,f))?path.join(patch,f):path.join(root,f),'utf8'),{filename:f}));
const scenarios=startGym>=0?{fresh:[1,16,19,7,74,25]}:{typical:[6,18,55,76,132,94],diverse:[65,131,130,135,143,149],weak:[4,16,54,74,132,92]};
function simulate(seed,name,numbers){
const els=new Map(),timers=new Map(),local=new Map(),listeners={};let timerId=1;
let clock=Date.UTC(2026,11,29,12),x=seed>>>0;
class MockDate extends Date {constructor(...args){super(...(args.length?args:[clock]));} static now(){return clock;}}
const mockMath=Object.create(Math);mockMath.random=()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296};
class FakeClassList{add(){}remove(){}toggle(){}contains(){return false}}
class FakeEl{constructor(id=''){this.id=id;this.innerHTML='';this.textContent='';this.dataset={};this.style={setProperty(){}};this.classList=new FakeClassList();this.value='';this.checked=false;this.disabled=false;this.files=[];this.scrollTop=0;this.selectionStart=0;this.selectionEnd=0;}addEventListener(){}focus(){}setSelectionRange(){}click(){}closest(){return null}setAttribute(){}getAttribute(){return null}removeAttribute(){}querySelector(){return null}querySelectorAll(){return []}}
const document={hidden:false,body:new FakeEl('body'),getElementById(id){if(!els.has(id))els.set(id,new FakeEl(id));return els.get(id)},querySelectorAll(){return []},querySelector(){return null},addEventListener(k,f){(listeners[k]??=[]).push(f)},createElement(){return new FakeEl()},};
class Image{set src(v){this._src=v;}get src(){return this._src}}
class Audio{constructor(src){this.src=src;this.paused=true;this.volume=1;}play(){this.paused=false;return Promise.resolve();}pause(){this.paused=true;}addEventListener(){}}
const ctx={console,document,window:{addEventListener(){}},Image,Audio,localStorage:{getItem:k=>local.get(k)||null,setItem:(k,v)=>local.set(k,v),removeItem:k=>local.delete(k)},setTimeout:(fn,delay=0)=>{const id=timerId++;timers.set(id,{fn,delay:Number(delay)||0,due:clock+(Number(delay)||0)});return id},clearTimeout:id=>timers.delete(id),setInterval:()=>0,clearInterval:()=>{},Date:MockDate,Math:mockMath,JSON,Object,Array,Set,Map,Number,String,Boolean,RegExp,Error,Blob,URL,Intl,performance:{now:()=>clock},confirm:()=>true};
ctx.global=ctx;ctx.globalThis=ctx;vm.createContext(ctx);
for(const s of sources)s.runInContext(ctx);
const run=s=>vm.runInContext(s,ctx);
if(savePath){
  const data=JSON.parse(fs.readFileSync(savePath,'utf8'));ctx.inputSave=data.state||data.save||data;
  run('state=normalize(inputSave);if(!valid(state))throw Error("save inválido");tab="adventure";busy=false;centerVisit=null;restoreRecovery90();schedule()');
}else{
 ctx.simSpecies105=numbers;ctx.simStock105=stock;ctx.simSpeed105=speed;ctx.simStartGym105=startGym;
 run('state=blank();state.campaign=simStartGym105>=0?{badges:simStartGym105,league:0}:{badges:8,league:1};state.route=simStartGym105>=0?stageDescriptor13().routes[0]:"victory";state.team=simSpecies105.map(n=>make(n,simStartGym105>=0?5:100));state.active=state.team[0].uid;state.journey=freshJourney13(state);state.money=1000000;state.items.ball=200;state.items.great=100;state.items.ultra=100;state.items.potion=simStock105;state.items.fullHeal=simStock105;state.settings.autoCapture=false;state.settings.chain=true;state.journey.paused=false;state.speed=simSpeed105;tab="adventure";busy=false;centerVisit=null;ensureProfile();render();schedule()');
}
let suggestedApplied=false;
function applySuggested(){
 if(moveMode!=='suggested'||suggestedApplied||run('!!state.battle||busy'))return;
 suggestedApplied=true;const before=x;
 run(`{
 const targets=[65,68,76,95,94,112,131,128,149,73,143,123,87,106,107].map(n=>make(n,93));
 for(const p of state.team){
   const record=ensureMonMoves79(p),pool=record.learned.filter(id=>isDamageMove79(id)&&!MOVE_DB_12[id].recoil&&!["explosion","self-destruct","double-edge"].includes(id)),selected=[],best=targets.map(()=>0);
   for(let i=0;i<4&&pool.length;i++){
     const candidate=pool.filter(id=>!selected.includes(id)).map(id=>({id,scores:targets.map(e=>damagePreview74(p,e,MOVE_DB_12[id]).expected/Math.max(1,maxhp(e)))})).sort((a,b)=>b.scores.reduce((sum,v,k)=>sum+Math.max(0,v-best[k])+.02*v,0)-a.scores.reduce((sum,v,k)=>sum+Math.max(0,v-best[k])+.02*v,0))[0];
     if(!candidate)break;selected.push(candidate.id);candidate.scores.forEach((v,k)=>best[k]=Math.max(best[k],v));
   }
   if(selected.length)record.equipped=selected;
 }
 }`);x=before;
}
applySuggested();
const snapshot=()=>JSON.parse(run('JSON.stringify({progress:state.journey.progress,total:state.journey.total,attempts:state.journey.attempts,stage:state.journey.stageKey,turn:state.battle?.turn??null,battle:state.battle?{index:state.battle.index??null,kind:state.battle.kind,event:state.battle.journeyEvent,enemy:DB[state.battle.enemy.n].name,lv:state.battle.enemy.lv,hp:state.battle.enemy.hp}:null,alive:state.team.filter(p=>p.hp>0).length,heals:state.profile?.metrics?.heals||0,defeats:state.stats.defeats,wins:state.stats.wins,items:state.items.potion,tab,status:state.journey.lastEvent,errors:runtime77.errors.length,badges:state.campaign.badges,league:state.campaign.league})'));
const initial=snapshot(), start=clock, defeats=[], stagevisits={}, perAttempt=[], maxByAttempt=new Map(),transitions=[];let previous=initial,ticks=0,turns=0,stall=0,peak=initial.progress,reason='callback-limit';
const readRoster=()=>JSON.parse(run('JSON.stringify(state.team.map(p=>({name:DB[p.n].name,lv:p.lv,iv:ivPercent13(p),evs:p.evs,moves:getMoves(p).map(m=>m.name)})))'));
while(ticks<limit&&(clock-start)<maxRealMinutes*60000){
 let t=run('busy?battleActionTimer12:timer');if(!timers.has(t))t=run('captureTimer15');
 if(!timers.has(t)){run('watchRuntime77()');t=run('busy?battleActionTimer12:timer');if(!timers.has(t))t=run('captureTimer15');}
 if(!timers.has(t)){if(++stall>2){reason='no-callback';break}continue;}stall=0;
 const f=timers.get(t);timers.delete(t);clock=Math.max(clock,f.due);f.fn();ticks++;applySuggested();
 const now=snapshot();
 if(now.stage!==previous.stage){transitions.push({from:previous.stage,to:now.stage,atMin:Number(((clock-start)/60000).toFixed(2)),defeats:now.defeats-initial.defeats});if((finishBadges>0?now.badges>=finishBadges:!finishLeague||now.league>=5)){previous=now;reason=now.league>=5?'league-complete':finishBadges>0?'badges-complete':'next-league';break;}}
 if(now.turn!==null&&now.battle&&(!previous.battle||now.turn>previous.turn))turns+=Math.max(0,now.turn-(previous.turn??0));
 if(now.progress>previous.progress)stagevisits[now.progress]=(stagevisits[now.progress]||0)+1;
 peak=Math.max(peak,now.progress);maxByAttempt.set(now.attempts,Math.max(maxByAttempt.get(now.attempts)||0,now.progress));
 if(now.attempts>previous.attempts||now.defeats>previous.defeats){defeats.push({attempt:previous.attempts,progress:previous.progress,enemy:previous.battle,event:previous.status,alive:previous.alive,atMin:Number(((clock-start)/60000).toFixed(2))});}
 previous=now;
}
if(clock-start>=maxRealMinutes*60000)reason='time-limit';
return {seed,team:name,moveMode,suggestedApplied,roster:readRoster(),reason,simulatedMinutes:Number(((clock-start)/60000).toFixed(2)),callbacks:ticks,turns,peak,initial,final:previous,attemptPeaks:Object.fromEntries(maxByAttempt),defeatLocations:defeats,stagevisits,transitions};
}
for(const seed of seeds)for(const [name,numbers] of Object.entries(savePath?{save:[]}:scenarios))if(mode==='all'||mode===name){
 try{const out=simulate(seed,name,numbers);console.log(JSON.stringify(out));}catch(e){console.error(e.stack);process.exitCode=1;}
}
