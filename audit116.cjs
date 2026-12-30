const fs=require('fs'),vm=require('vm'),path=require('path');
const root=path.resolve(process.argv[2]||'.');
const args=process.argv.slice(3);function arg(key,def){const i=args.indexOf(key);return i>=0?args[i+1]:def;}
const seeds=arg('--seeds','337,123,919').split(',').map(Number),limit=Number(arg('--callbacks','12000')),maxRealMinutes=Number(arg('--minutes','180'));
const mode=arg('--team','all'),savePath=arg('--save',''),stock=Number(arg('--stock','30')),speed=Number(arg('--speed','3')),moveMode=arg('--moves','original'),finishLeague=arg('--finish-league','0')==='1',startGym=Number(arg('--start-gym','-1')),finishBadges=Number(arg('--finish-badges','0'));
const scripts=[...fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
if(!scripts.includes('tempo109.js'))scripts.splice(scripts.indexOf('resilience77.js'),0,'tempo109.js');
const patch=path.resolve(__dirname,'../patch');const sources=scripts.map(f=>new vm.Script(fs.readFileSync(fs.existsSync(path.join(patch,f))?path.join(patch,f):path.join(root,f),'utf8'),{filename:f}));
const scenarios={bulbasaur:[1],charmander:[4],squirtle:[7],pikachu:[25]};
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

ctx.starter116=numbers[0];ctx.speed116=speed;
run('tab="adventure";state.speed=speed116;weather=()=>["Nublado","Chuva","Sol"][Math.abs('+seed+')%3];isNight=()=>'+(seed%2===0)+';action({dataset:{act:"storyMode97",id:"journal"}});action({dataset:{act:"starter",n:String(starter116)}});schedule();');
if(!run('state.team.length===1&&state.settings.autoCapture'))throw Error('startup did not launch capture-enabled new game');
const initial=run('JSON.stringify({money:state.money,ball:state.items.ball,great:state.items.great,potion:state.items.potion,auto:state.settings.autoCapture,restock:state.captureRules16.autoRestock})');
// This is a headless progression/logic test, not UI QA. Suppress only HTML painting after real starter/action/render.
run('render=()=>{}');
let callbacks=0,stall=0,reason='callback-limit',badgeTrace=[],firstCapture=null,six=null,lastBadge=0,lastLeague=0,maxDry=0,progressTick=0,previousTrack='',lastWins=0,priorLoss=0,losses=[];
const start=clock;
const snap=()=>JSON.parse(run('JSON.stringify({badge:state.campaign.badges,league:state.campaign.league,progress:state.journey.progress,total:state.journey.total,stage:state.journey.stageKey,active:current()?.n,lv:Math.max(...state.team.map(p=>p.lv)),average:Math.round(state.team.reduce((s,p)=>s+p.lv,0)/state.team.length*10)/10,team:state.team.length,box:state.box.length,money:state.money,ball:state.items.ball,great:state.items.great,ultra:state.items.ultra,win:state.stats.wins,loss:state.stats.defeats,cap:state.stats.captures,heals:state.profile.metrics.heals,err:runtime77.errors.length,protected:state.captureRules16.awaitingStock})'));
let final=snap(),swaps=[];
const coach=arg('--coach','0')==='1',strong=arg('--strong','0')==='1';if(strong)run('state.aiItems95.earlyStrong=true');
while(callbacks<limit&&(clock-start)<maxRealMinutes*60000){
 let t=run('busy?battleActionTimer12:timer');if(!timers.has(t))t=run('captureTimer15');
 if(!timers.has(t)){run('watchRuntime77()');t=run('busy?battleActionTimer12:timer');if(!timers.has(t))t=run('captureTimer15');}
 if(!timers.has(t)){if(++stall>2){reason='no-callback';break}continue;}stall=0;
 const f=timers.get(t);timers.delete(t);clock=Math.max(clock,f.due);f.fn();callbacks++;
 if(coach&&run('!state.battle&&!busy&&movementWindow78()&&tab==="adventure"')){
  const raw=run('JSON.stringify(window.PokemonLacosAdvisor116?.data()||null)');
  const advice=JSON.parse(raw);
  if(advice&&swaps.filter(x=>x.stage===final.stage).length<2){
   const option=advice.suggest.find(s=>s.resist<1&&s.p.lv>=advice.last.lv-8);
   if(option){
    ctx.coachUid=option.p.uid;ctx.coachType=advice.risk.t;
    const replaced=run('(()=>{const target=state.team.slice(1).filter(p=>movable78(p)&&mult(coachType,p)>1).sort((a,b)=>mult(coachType,b)-mult(coachType,a)||a.lv-b.lv)[0];if(!target)return null;const old=DB[target.n].name;return executeMove78(coachUid,"team",target.uid,-1,true)?old:null})()');
    if(replaced)swaps.push({stage:final.stage,from:replaced,to:run('DB[state.team.find(p=>p.uid===coachUid).n].name'),at:Math.round((clock-start)/1000)});
   }
  }
 }
 final=snap();
 if(final.err){reason='runtime-error';break;}
 if(final.loss>priorLoss){losses.push({badge:final.badge,progress:final.progress,loss:final.loss,field:JSON.parse(run('JSON.stringify(state.field99.rows.at(-1)||{})')),party:JSON.parse(run('JSON.stringify(state.team.map(p=>[DB[p.n].name,p.lv]))')),potion:run('state.items.potion'),superPotion:run('state.items.superPotion'),hyperPotion:run('state.items.hyperPotion')});priorLoss=final.loss;}
 if(!firstCapture&&final.cap>0)firstCapture={seconds:Math.round((clock-start)/1000),wins:final.win,losses:final.loss,progress:final.progress};
 if(!six&&final.team===6)six={seconds:Math.round((clock-start)/1000),wins:final.win,losses:final.loss,progress:final.progress};
 if(final.badge!==lastBadge||final.league!==lastLeague){badgeTrace.push({...final,seconds:Math.round((clock-start)/1000),callbacks});lastBadge=final.badge;lastLeague=final.league;}
 if(final.win!==lastWins){maxDry=Math.max(maxDry,callbacks-progressTick);progressTick=callbacks;lastWins=final.win;}
 if(finishBadges>0&&final.badge>=finishBadges){reason='badges-complete';break;}
 if(final.league>=5){reason='season-complete';break;}
}
if(clock-start>=maxRealMinutes*60000)reason='time-limit';
return {seed,starter:name,initial:JSON.parse(initial),reason,seconds:Math.round((clock-start)/1000),callbacks,firstCapture,six,maxDry,final,badgeTrace,losses,swaps};
}
for(const seed of seeds)for(const [name,numbers] of Object.entries(scenarios))if(mode==='all'||mode===name){try{console.log(JSON.stringify(simulate(seed,name,numbers)));}catch(e){console.error(e.stack);process.exitCode=1;}}
