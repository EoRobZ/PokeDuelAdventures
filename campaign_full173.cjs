const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert');
const root=path.resolve(process.argv[2]),starterId=Number(process.argv[3]||1); const seed=Number(process.argv[4]||180+starterId);
const els=new Map(),timers=new Map(),local=new Map(),listeners={};let timerId=1, now=Date.UTC(2026,11,30,12), simulatedMS=0;
class SimDate extends Date{constructor(...args){super(...(args.length?args:[now]))} static now(){return now}}
class FakeClassList{add(){}remove(){}toggle(){}contains(){return false}}
class FakeEl{constructor(id=''){this.id=id;this.innerHTML='';this.textContent='';this.dataset={};this.style={setProperty(){}};this.classList=new FakeClassList();this.value='';this.checked=false;this.disabled=false;this.files=[];this.scrollTop=0;this.selectionStart=0;this.selectionEnd=0;}addEventListener(){}focus(){}setSelectionRange(){}click(){}closest(){return null}setAttribute(){}getAttribute(){return null}removeAttribute(){}querySelector(){return null}querySelectorAll(){return []}}
const document={hidden:false,body:new FakeEl('body'),getElementById(id){if(!els.has(id))els.set(id,new FakeEl(id));return els.get(id)},querySelectorAll(){return []},querySelector(){return null},addEventListener(k,f){(listeners[k]??=[]).push(f)},createElement(){return new FakeEl()},};
class Image{set src(v){this._src=v;}get src(){return this._src}}
class Audio{constructor(src){this.src=src;this.paused=true;this.volume=1;}play(){this.paused=false;return Promise.resolve();}pause(){this.paused=true;}addEventListener(){}}
let randomSeed=seed; const simMath=Object.create(Math);simMath.random=()=>{randomSeed=(Math.imul(randomSeed,1664525)+1013904223)>>>0;return randomSeed/4294967296};
const ctx={console,document,window:{addEventListener(){}},Image,Audio,localStorage:{getItem:k=>local.get(k)||null,setItem:(k,v)=>local.set(k,v),removeItem:k=>local.delete(k)},setTimeout:(fn,delay=0)=>{const id=timerId++;timers.set(id,{fn,delay,due:now+Math.max(0,Number(delay)||0)});return id},clearTimeout:id=>timers.delete(id),setInterval:()=>0,clearInterval:()=>{},Date:SimDate,Math:simMath,JSON,Object,Array,Set,Map,Number,String,Boolean,RegExp,Error,Blob,URL,Intl,performance:{now:()=>0},confirm:()=>true};
ctx.global=ctx;ctx.globalThis=ctx;vm.createContext(ctx);
const scripts=[...fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
for(const f of scripts)vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx,{filename:f});
const run=s=>vm.runInContext(s,ctx);

const click=(act,extra={})=>run('action({dataset:'+JSON.stringify({act,...extra})+'})');
const read=()=>JSON.parse(run('JSON.stringify({wins:state.stats.wins,defeats:state.stats.defeats,captures:state.stats.captures,badges:state.campaign.badges,league:state.campaign.league,money:state.money,items:state.items,team:state.team.map(p=>[DB[p.n].name,p.lv,p.hp,p.uid]),box:state.box.length,progress:state.journey.progress,total:state.journey.total,stage:state.journey.stageKey,chain:state.settings.chain,paused:state.journey.paused,enemy:state.battle&&[DB[state.battle.enemy.n].name,state.battle.enemy.lv,state.battle.turn,state.battle.paused],capture:!!state.captureRules16.awaitingStock,recovery:recoveryActive90(),tab,busy,opened:opened97,errors:runtime77.errors.length,story:state.story97,circuit:state.polish30?.postRuns,quests:state.quests80?.claimed?.length})'));
let prior={};
function saveSynthetic(label,ticks){
 if(!process.env.SNAPSHOT_DIR)return;
 const dest=path.resolve(process.env.SNAPSHOT_DIR);fs.mkdirSync(dest,{recursive:true});
 const raw=run('localStorage.getItem(KEY)');if(!raw)return;
 const snapshot=JSON.parse(raw);const valid=run('valid(JSON.parse(localStorage.getItem(KEY)))');
 if(!valid)throw Error('synthetic saved state invalid');
 fs.writeFileSync(path.join(dest,starterId+'-'+label+'.json'),JSON.stringify({fixture:'synthetic QA, never real user save',seed,starterId,ticks,simulatedClock:now,game:root.split(path.sep).pop(),save:snapshot},null,2));
}

function report(label,ticks,data=read()){
 const s={...data,story:{mode:data.story.mode,canonical:data.story.canonical128,separated:data.story.separated,escrow:data.story.absent?.mon?.uid,initial:data.story.starterUid,returned:data.story.returned,returnPlace:data.story.returnPlace,finalWon:data.story.finalWon,finalAttempts:data.story.finalAttempts,read:data.story.read}};
 console.log(JSON.stringify({label,ticks,hours:((now-Date.UTC(2026,11,30,12))/3600000).toFixed(2),...s}));
}
function peek(expr){try{return run(expr)}catch(e){throw Error(expr+': '+e.stack)}}
// Actual starter-selection action after the real prologue UI. Login dialog is
// deliberately absent in fake DOM, a local guest journey; no game state seeded.
assert.equal(run('state.team.length'),0);
if(run('opened97')!=='prologue')run('starter()');
let chapterSteps=0;while(run('opened97')==='prologue'&&chapterSteps++<30){if(run('beat97>=beats97(chapter97(opened97)).length-1'))click('story97Finish');else click('story97Next')}
click('starter',{n:String(starterId)});click('speed',{n:'3'});click('startExpedition');
assert(run('state.team.length===1&&state.story97.canonical128&&state.story97.starterUid===state.team[0].uid&&state.team[0].lv===5&&state.money===800&&state.items.ball===12&&state.items.great===2'));
report('fresh-start',0);
let ticks=0, lastClaim=-1000, postStart=null, storyRead=false, finalRequested=false, lastProgress=0, noCallbacks=0, actions=0;
const act=(a,args={},detail='')=>{click(a,args);actions++;console.log(JSON.stringify({label:'player-action',ticks,act:a,args,detail,money:run('state.money')}));};
function readChapter(id){
 act('story97Open',{id});if(run('opened97')!==id)throw Error('Cannot open '+id);
 let n=0;while(run('opened97')===id&&n++<40){if(run('beat97>=beats97(chapter97(opened97)).length-1'))click('story97Finish');else click('story97Next')}
 if(run('opened97')===id)throw Error('Chapter stalled '+id);
}
function pump(){
 let t=run('autoScene128?cinemaTimer128:busy?battleActionTimer12:timer');
 if(!timers.has(t))t=run('captureTimer15');
 let f=timers.get(t);
 if(!f){run('watchRuntime77()');t=run('autoScene128?cinemaTimer128:busy?battleActionTimer12:timer');if(!timers.has(t))t=run('captureTimer15');f=timers.get(t);}
 if(!f)return false;
 timers.delete(t);now=Math.max(now,f.due);f.fn();return true;
}
const LIMIT=Number(process.env.LIMIT||65000);const recommendedStages=new Set();let lastSwapCheck=-1000;function canSwapChecks(s){if(ticks-lastSwapCheck<500)return false;lastSwapCheck=ticks;return true;}
for(;ticks<LIMIT;ticks++){
 const s=read();
 const change=s.badges!==prior.badges||s.league!==prior.league||s.story.separated!==prior.story?.separated||s.story.returned!==prior.story?.returned||s.story.finalWon!==prior.story?.finalWon;
 if(change||ticks%1000===0){report(change?'milestone':'heartbeat',ticks,s);if(change)saveSynthetic('latest-milestone',ticks);if(change&&s.league===4)saveSynthetic('rival-entry',ticks);prior=s;}
 if(s.errors)throw Error('Runtime errors '+JSON.stringify(run('runtime77.errors')));
 // Optional documented player strategy: at safe checkpoints only, evolve team
 // members using earned inventory via the actual displayed item controls.
 // Don't evolve the starter early, so the canonical family/mission unchanged.
 if(['1','2','3'].includes(process.env.EVOLVE)&&!s.enemy&&!s.busy&&!s.opened&&!s.recovery&&s.badges>=2){
  const choices=JSON.parse(run('JSON.stringify(state.team.flatMap(p=>itemEvolutionOptions172(p).filter(o=>!evolutionBlocked172(p)&&state.items[o.item]>0).map(o=>({...o,uid:p.uid,from:p.n}))))'));
  for(const o of choices){
   if(!run('state.team.some(p=>p.uid==='+JSON.stringify(o.uid)+'&&p.n==='+o.from+')'))continue;
   click('evoOpen172',{uid:o.uid});act(o.act,{uid:o.uid,item:o.item},'use earned evolution item at safe checkpoint');
   assert(run('state.team.some(p=>p.uid==='+JSON.stringify(o.uid)+'&&p.n==='+o.to+')'),'evolution action failed');
   click('cancel');
  }
 }
 // An explicitly opt-in second strategy: use the PC's actual swap UI
 // to replace a distinctly weaker member with an already caught healthy
 // near-level candidate. Keep unique species and no early starter replacement.
 if(process.env.EVOLVE==='2'&&!s.enemy&&!s.busy&&!s.opened&&!s.recovery&&s.badges>=7&&canSwapChecks(s)){
   const plan=JSON.parse(run('JSON.stringify((()=>{if(!canManage63()||state.team.length!==6)return null;const out=state.team.filter(p=>p.uid!==state.story97.starterUid).sort((a,b)=>cp13(a)-cp13(b))[0];const incoming=state.box.filter(p=>canReserve63(p)&&p.hp>0&&p.lv>=out.lv-5&&!state.team.some(q=>q.n===p.n)).sort((a,b)=>cp13(b)-cp13(a))[0];if(!incoming||cp13(incoming)<cp13(out)*1.2)return null;return {incoming:incoming.uid,out:out.uid,name:DB[incoming.n].name,oldName:DB[out.n].name,cp:cp13(incoming),oldCp:cp13(out)}})())'));
   if(plan){click('swap63',{uid:plan.incoming});act('swapConfirm63',{uid:plan.out},'Use already captured stronger companion '+plan.name+' instead of '+plan.oldName+' CP '+plan.cp+'/'+plan.oldCp);assert(run('state.team.some(p=>p.uid==='+JSON.stringify(plan.incoming)+')'),'swap did not commit');}
 }
 // Third strategy: apply the game's actual existing next-challenge team
 // recommendation once per stage. Record the selected names/CP and previous roster.
 if(process.env.EVOLVE==='3'&&!s.enemy&&!s.busy&&!s.opened&&!s.recovery&&s.badges>=7&&!recommendedStages.has(s.stage)&&run('canManage63()')){
  const before=run('JSON.stringify(state.team.map(p=>[DB[p.n].name,p.lv,cp13(p)]))');
  const names=run('JSON.stringify(recommend39().map(id=>allMons().find(p=>p.uid===id)).map(p=>[DB[p.n].name,p.lv,cp13(p)]))');
  recommendedStages.add(s.stage);act('recommend39',{},'Apply existing planning recommendation: '+before+' → '+names);
 }
 // Claim all earned rewards periodically, a real visible player action.
 if(!s.busy&&!s.opened&&ticks-lastClaim>=350){
   lastClaim=ticks; let before=run('questState80().claimed.length');click('claimAll94');let after=run('questState80().claimed.length');if(after>before)console.log(JSON.stringify({label:'earned-claim',ticks,before,after,money:run('state.money')}));
 }
 if(s.capture&&!s.busy){
  // Try buying an allowed capture ball using earned funds. If protection
  // remains, explicitly forgo the capture through the real UI action.
  let ball=run('chooseCaptureBall16(state.battle.enemy)');
  if(!ball){for(const item of ['ball','great','ultra']){if(run('state.money>=ITEMS['+JSON.stringify(item)+'].cost')){act('buy',{item,count:'1'},'replenish protected capture');ball=run('chooseCaptureBall16(state.battle.enemy)');if(ball)break;}}}
  if(ball)act('startExpedition',{},'capture restocked');
  else act('skipCapture24',{},'cannot afford/allowed ball unavailable');
 }
 if(s.enemy?.[3]&&!s.capture&&!s.busy){act('startExpedition',{},'resume paused encounter/shiny');}
 if(s.league>=5&&!s.story.returned&&!s.story.returnPending&&s.story.absent&&!s.busy&&!s.opened){
  act('story97Return',{},'request original companion reunion');if(run('opened97')==='reunion'){let n=0;while(run('opened97')==='reunion'&&n++<40){if(run('beat97>=beats97(chapter97(opened97)).length-1'))click('story97Finish');else click('story97Next')}}
 }
 if(s.league>=5&&s.story.returned&&!s.story.finalWon&&!s.busy&&!s.opened&&(!finalRequested||!s.enemy&&s.story.finalAttempts!==prior.story?.finalAttempts)){
  if(!run('state.finalQueue108')&&!run('state.battle?.storyFinal97')){
   if(!s.story.read.includes('finale'))readChapter('finale');act('story97Final',{},'request finale after reunion');finalRequested=true;
  }
 }
 if(s.story.finalWon&&!storyRead){readChapter('epilogue');storyRead=true;postStart=run('state.polish30.postRuns');report('epilogue-read',ticks);}
 if(storyRead&&run('state.polish30.postRuns')>postStart){report('postgame-circuit-complete',ticks);break}
 if(!pump()){
  noCallbacks++;
  // Legitimate controls for explicitly paused journey or after a completed/failed battle.
  if(noCallbacks>5){report('no-callback-blocker',ticks);console.error('RUNTIME',run('JSON.stringify(window.PokemonLacosRuntime77.status())'));process.exitCode=2;break;}
  if(!s.busy&&!s.opened&&s.tab==='center')act('returnRoute',{},'center ready');
  else if(!s.busy&&!s.opened&&!s.capture)act('startExpedition',{},'resume if scheduler idle');
 }else noCallbacks=0;
}
report('result',ticks);saveSynthetic('result',ticks);
const s=read();
const result={seed,starterId,ticks,actions,reachedBadges:s.badges,reachedLeague:s.league,separated:s.story.separated,returned:s.story.returned,finalWon:s.story.finalWon,epilogue:s.story.read.includes('epilogue'),postRuns:s.circuit,postStart,errors:s.errors};
console.log(JSON.stringify({label:'SUMMARY',...result}));
if(!(s.badges===8&&s.league===5&&s.story.separated&&s.story.returned&&s.story.finalWon&&s.story.read.includes('epilogue')&&s.circuit>postStart&&!s.errors))process.exitCode=2;
