const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert');
const root=path.resolve(process.argv[2]),starterId=Number(process.argv[3]||1),policy=process.argv[4]||'default';const HOURS=Number(process.argv[5]||3),seed=Number(process.argv[6]||180+starterId),speed=Number(process.argv[7]||0);
const els=new Map(),timers=new Map(),local=new Map(),listeners={};let timerId=1, now=Date.UTC(2026,11,30,12), simulatedMS=0;
class SimDate extends Date{constructor(...args){super(...(args.length?args:[now]))} static now(){return now}}
class FakeClassList{add(){}remove(){}toggle(){}contains(){return false}}
class FakeEl{constructor(id=''){this.id=id;this.innerHTML='';this.textContent='';this.dataset={};this.style={setProperty(){}};this.classList=new FakeClassList();this.value='';this.checked=false;this.disabled=false;this.files=[];this.scrollTop=0;this.selectionStart=0;this.selectionEnd=0;}addEventListener(){}focus(){}setSelectionRange(){}click(){}closest(){return null}setAttribute(){}getAttribute(){return null}removeAttribute(){}querySelector(){return null}querySelectorAll(){return []}}
const document={hidden:false,body:new FakeEl('body'),getElementById(id){if(!els.has(id))els.set(id,new FakeEl(id));return els.get(id)},querySelectorAll(){return []},querySelector(){return null},addEventListener(k,f){(listeners[k]??=[]).push(f)},createElement(){return new FakeEl()},};
class Image{set src(v){this._src=v;}get src(){return this._src}}
class Audio{constructor(src){this.src=src;this.paused=true;this.volume=1;}play(){this.paused=false;return Promise.resolve();}pause(){this.paused=true;}addEventListener(){}}
let randomSeed=seed; const simMath=Object.create(Math);simMath.random=()=>{randomSeed=(Math.imul(randomSeed,1664525)+1013904223)>>>0;return randomSeed/4294967296};
const ctx={console,document,window:{addEventListener(){}},Image,Audio,localStorage:{getItem:k=>local.get(k)||null,setItem:(k,v)=>local.set(k,v),removeItem:k=>local.delete(k)},setTimeout:(fn,delay=0)=>{const id=timerId++;timers.set(id,{fn,delay,due:now+Math.max(0,Number(delay)||0)});return id},clearTimeout:id=>timers.delete(id),setInterval:()=>0,clearInterval:()=>{},Date:SimDate,Math:simMath,JSON,Object,Array,Set,Map,Number,String,Boolean,RegExp,Error,Blob,URL,Intl,performance:{now:()=>now-Date.UTC(2026,11,30,12)},confirm:()=>true};
ctx.global=ctx;ctx.globalThis=ctx;vm.createContext(ctx);
const scripts=[...fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
for(const f of scripts)vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx,{filename:f});
const run=s=>vm.runInContext(s,ctx);


const click=(act,extra={})=>run('action({dataset:'+JSON.stringify({act,...extra})+'})');
assert.equal(run('state.team.length'),0);
// Actual new-game entry. History acknowledged explicitly; no altered money/items/team.
if(run('opened97')!=='prologue')run('starter()');
let n=0;while(run('opened97')==='prologue'&&n++<30){if(run('beat97>=beats97(chapter97(opened97)).length-1'))click('story97Finish');else click('story97Next')}
click('starter',{n:String(starterId)});
assert(run('state.team.length===1&&state.team[0].lv===5&&state.money===800&&state.items.ball===12&&state.items.great===2'));
const initial=JSON.parse(run('JSON.stringify({money:state.money,items:state.items,speed:state.speed,settings:state.settings,rules:state.captureRules16,ai:state.aiItems95,daycare:state.daycare93})'));
run(`var audit178={capture:0,heal:0,care:0,gross:0,negative:0,category:{},lowest:state.money,moneyStart:state.money};var oldRestock178=restockItems24,oldHeal178=healingRestock105,oldCare178=autoCare93,oldObserve178=observeLedger103;
observeLedger103=function(...a){const ok=oldObserve178(...a);if(ok){const row=ledgerState103().rows.at(-1);audit178.gross+=Math.max(0,row.delta);audit178.negative+=Math.max(0,-row.delta);audit178.category[row.category]=(audit178.category[row.category]||0)+row.delta;}return ok};
restockItems24=function(...a){const b=state.money,r=oldRestock178(...a);audit178.capture+=b-state.money;return r};
healingRestock105=function(...a){const b=state.money,r=oldHeal178(...a);audit178.heal+=b-state.money;return r};
autoCare93=function(...a){const b=state.money,r=oldCare178(...a);audit178.care+=b-state.money;return r};`);
if(policy==='eco')click('ledgerEco173');
if(policy==='heal-off')click('aiHealRestock105');
if(policy==='heal-limit'){click('aiItemLimit95',{n:'1'});click('aiHealTarget105',{n:'1'});}
if(speed)click('speed',{n:String(speed)});
click('startExpedition');
const start=now,stages=[1,2,3].filter(x=>x<=HOURS).map(x=>x*3600000);
if(!stages.includes(HOURS*3600000))stages.push(HOURS*3600000);
const until=start+HOURS*3600000;
let ticks=0,reason='',stalledAt=null,firstProtected=null,checks=0,lastProgressKey='',milestones=[],nextReport=0;
function read(){return JSON.parse(run('JSON.stringify({money:state.money,badges:state.campaign.badges,league:state.campaign.league,wins:state.stats.wins,captures:state.stats.captures,defeats:state.stats.defeats,balls:state.profile.metrics.balls,items:state.items,field:fieldSummary99(state.field99.rows),captured:state.caught.length,team:state.team.map(p=>[DB[p.n].name,p.lv,p.hp]),box:state.box.length,stage:state.journey.stageKey,progress:state.journey.progress,total:state.journey.total,awaitingStock:state.captureRules16.awaitingStock,chain:state.settings.chain,paused:state.journey.paused,busy,tab,enemy:state.battle&&[DB[state.battle.enemy.n].name,state.battle.enemy.hp,state.battle.paused,state.battle.turn],story:{separated:state.story97.separated,opened:opened97},audit:audit178,runtime:runtime77,offline:state.idle177?.receipts?.length||0})'))}
function report(label){const f=read(),spend=f.audit.capture+f.audit.heal+f.audit.care,gross=f.money-initial.money+spend;console.log(JSON.stringify({label,base:path.basename(root),starter:starterId,policy,seed,elapsedMS:now-start,speed:run('state.speed'),ticks,initial:initial.money,initialRules:label==='start'?initial.rules:undefined,grossInferred:gross,net:f.money-initial.money,reason,firstProtected,stalledAt,milestones,...f}));}
report('start');
function pumpInfo(){
 let id=run('autoScene128?cinemaTimer128:busy?battleActionTimer12:timer');
 if(!timers.has(id))id=run('captureTimer15');let f=timers.get(id);
 if(!f){run('watchRuntime77()');id=run('autoScene128?cinemaTimer128:busy?battleActionTimer12:timer');if(!timers.has(id))id=run('captureTimer15');f=timers.get(id);}
 return f?{id,f}:null;
}
while(now<until&&ticks<150000){
 if(run('state.captureRules16.awaitingStock')){firstProtected??=now-start;if(!reason){reason='captura prioritária protegida — nenhuma ação manual para não perder o encontro';stalledAt=now-start;}now=until;break;}
 const p=pumpInfo();
 if(!p){if(++checks>3){reason='sem callback ativo após vigia';stalledAt=now-start;now=until;break;}now+=1800;continue}checks=0;
 const due=Math.max(now,p.f.due);
 if(nextReport<stages.length&&start+stages[nextReport]<due){now=start+stages[nextReport++];report('hour');continue;}
 if(due>until){now=until;break;}
 timers.delete(p.id);now=due;p.f.fn();ticks++;
 run('audit178.lowest=Math.min(audit178.lowest,state.money)');
 // Track completed milestones; no player inputs after starter, except optional
 // economic settings at time zero. In particular, no manual mission claims.
 const milestone=run('state.campaign.badges+"-"+state.campaign.league');
 if(milestone!==lastProgressKey){lastProgressKey=milestone;milestones.push({elapsed:now-start,badges:milestone,money:run('state.money')});}
 if(nextReport<stages.length&&now>=start+stages[nextReport]){nextReport++;report('hour');}
}
if(ticks>=150000)reason='limite de callbacks';
report('result');
