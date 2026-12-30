const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert');
const root=path.resolve(process.argv[2]),v=Number(path.basename(root).replace('base',''));
const els=new Map(),timers=new Map(),local=new Map(),listeners={};let timerId=1;let virtualNow109=Date.now();class SimDate109 extends Date{constructor(...args){super(...(args.length?args:[virtualNow109]));}static now(){return virtualNow109;}}
class FakeClassList{add(){}remove(){}toggle(){}contains(){return false}}
class FakeEl{constructor(id=''){this.id=id;this.innerHTML='';this.textContent='';this.dataset={};this.style={setProperty(){}};this.classList=new FakeClassList();this.value='';this.checked=false;this.disabled=false;this.files=[];this.scrollTop=0;this.selectionStart=0;this.selectionEnd=0;}addEventListener(){}focus(){}setSelectionRange(){}click(){}closest(){return null}setAttribute(){}getAttribute(){return null}removeAttribute(){}querySelector(){return null}querySelectorAll(){return []}}
const document={hidden:false,body:new FakeEl('body'),getElementById(id){if(!els.has(id))els.set(id,new FakeEl(id));return els.get(id)},querySelectorAll(){return []},querySelector(){return null},addEventListener(k,f){(listeners[k]??=[]).push(f)},createElement(){return new FakeEl()},};
class Image{set src(v){this._src=v;}get src(){return this._src}}
class Audio{constructor(src){this.src=src;this.paused=true;this.volume=1;}play(){this.paused=false;return Promise.resolve();}pause(){this.paused=true;}addEventListener(){}}
const ctx={console,document,window:{addEventListener(){}},Image,Audio,localStorage:{getItem:k=>local.get(k)||null,setItem:(k,v)=>local.set(k,v),removeItem:k=>local.delete(k)},setTimeout:(fn,delay=0)=>{const id=timerId++;timers.set(id,{fn,delay});return id},clearTimeout:id=>timers.delete(id),setInterval:()=>0,clearInterval:()=>{},Date:SimDate109,Math,JSON,Object,Array,Set,Map,Number,String,Boolean,RegExp,Error,Blob,URL,Intl,performance:{now:()=>0},confirm:()=>true};
ctx.global=ctx;ctx.globalThis=ctx;vm.createContext(ctx);
const scripts=[...fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
for(const f of scripts)vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx,{filename:f});
const run=s=>vm.runInContext(s,ctx);


const limit=Number(process.argv[3]||16), seeds=Number(process.argv[4]||1);
let reports=[];
for(const starter of (process.env.STARTER?[Number(process.env.STARTER)]:[1,4,7,25]))for(let seed=Number(process.env.SEED||1);seed<=Number(process.env.SEED||seeds);seed++){
 local.clear();timers.clear();
 run(`Math.random=(()=>{let x=${seed*111+starter};return ()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296}})();tab="adventure";busy=false;centerVisit=null;state.speed=${Number(process.env.SPEED||1)};weather=()=>["Nublado","Chuva","Sol"][${seed%3}];isNight=()=>${seed%2===0};action({dataset:{act:"storyMode97",id:"journal"}});action({dataset:{act:"starter",n:String(${starter})}});schedule();`);
 console.log("clean boot capture flag",run("state.settings.autoCapture"));const trace=[];let ticks=0,last=-1,virtualMs=0,badgeTrace=[];
 for(;ticks<Number(process.env.MAXTICKS||3500);ticks++){
  const s=run('state.journey.progress*10000+state.stats.defeats*10+state.stats.captures'); 
  if(s!==last){last=s;trace.push(run('JSON.stringify([state.journey.progress,state.stats.defeats,state.stats.captures,state.team.map(p=>[p.n,p.lv,p.hp]),state.battle?.enemy?.n,state.battle?.enemy?.lv])'));}
  if(run(`state.campaign.badges>=${Number(process.env.BADGES||1)} || state.journey.progress>=${limit}`))break;
  let t=run('busy?battleActionTimer12:timer');if(!timers.has(t))t=run('captureTimer15');let f=timers.get(t);
  if(!f){run('watchRuntime77()');t=run('busy?battleActionTimer12:timer');if(!timers.has(t))t=run('captureTimer15');f=timers.get(t);}
  if(!f)break; timers.delete(t);virtualMs+=Number(f.delay)||0;virtualNow109+=Number(f.delay)||0;const beforeBadge=run("state.campaign.badges");f.fn();const afterBadge=run("state.campaign.badges");if(afterBadge!==beforeBadge) badgeTrace.push([afterBadge,ticks,Math.round(virtualMs/1000),run("state.stats.defeats")]);
 }
 const report=JSON.parse(run('JSON.stringify({autoCapture:state.settings.autoCapture,stage:state.journey.progress,badges:state.campaign.badges,wins:state.stats.wins,defeats:state.stats.defeats,heals:state.profile.metrics.heals,captures:state.stats.captures,team:state.team.map(p=>[DB[p.n].name,p.lv,p.hp]),money:state.money,stock:state.items.ball,paused:state.journey.paused,err:runtime77.errors.length})'));
 console.log(starter,seed,ticks,JSON.stringify(report),"virtualSeconds",Math.round(virtualMs/1000),"badgeTrace",JSON.stringify(badgeTrace));if(report.defeats>10||report.stage<limit&&!report.badges)console.log('trace',trace.slice(0,12).join(' '));
 reports.push(report);
}
console.log('TOTALS',JSON.stringify({games:reports.length,defeats:reports.reduce((s,r)=>s+r.defeats,0),heals:reports.reduce((s,r)=>s+r.heals,0),captures:reports.reduce((s,r)=>s+r.captures,0),completed:reports.filter(r=>r.stage>=limit||r.badges).length}));
