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

run('action({dataset:{act:"storyMode97",id:"journal"}});action({dataset:{act:"starter",n:"4"}});');
assert(run('weeklyState100().current.keys.length===4&&weeklyPanel100().includes("Expedições da semana")&&weekKey100(new Date(2026,11,29))==="2026-12-28"'));
const keys=run('weeklyState100().current.keys');
const wk=run('weeklyState100().current.key');
run('const wTest100=weeklyState100().current;state.stats.wins+=weekGoal100(wTest100,"wins");state.stats.captures+=weekGoal100(wTest100,"captures");for(const k of wTest100.keys.filter(k=>!["wins","captures"].includes(k))){if(k==="training")state.progress37.trainingCount+=weekGoal100(wTest100,k);else state.profile.metrics[k]+=weekGoal100(wTest100,k)}save();');
assert(run('weeklyAvailable100().length===5&&fullWeek100(weeklyState100().current)'));
const money=run('state.money');const ultra=run('state.items.ultra');const rewardMoney=run('weeklyAvailable100().reduce((s,x)=>s+(x.k==="bonus"?500:WEEK_MAP100.get(x.k).money),0)');
run('action({dataset:{act:"weeklyClaim100",week:weeklyState100().current.key,id:"wins"}});');
assert(run('weeklyAvailable100().length===4&&state.money==='+String(money+700)));
assert(run('!claimWeekly100(weeklyState100().current.key,"wins")'));
run('takeWeekly100().forEach(q=>{state.money+=q.money;for(const [k,n] of Object.entries(q.items))state.items[k]=(state.items[k]||0)+n});save();');
assert(run('!weeklyAvailable100().length&&state.money==='+String(money+rewardMoney)+'&&state.items.ultra==='+String(ultra+1)));
run('state=normalize(JSON.parse(localStorage.getItem(KEY)));');
assert(run('weeklyState100().current.claimed.length===4&&weeklyState100().current.bonus&&!weeklyAvailable100().length'));
console.log('PASS 100: rotating contracts, counter baseline, progress, rewards, no repeat and save normalization.');
// Simulate a rollover ahead, then a backwards clock: cannot regenerate or claim twice.
run('const beforeWeek100=weeklyState100().current.key;weeklyState100(state,"2099-01-05");weeklyState100(state,beforeWeek100);');
assert(run('state.weekly100.current.key==="2099-01-05"&&state.weekly100.archive[0].key===beforeWeek100&&state.weekly100.archive[0].claimed.length===4'));
console.log('PASS 100: rollover and backwards clock preserve archived receipts.');
// Actual batch Resgatar tudo includes weekly rewards.
run('state.weekly100=null;weeklyState100();state.stats.wins+=weekGoal100(weeklyState100().current,"wins");save();');
assert(run('weeklyAvailable100().some(x=>x.k==="wins")'));
run('claimAll94();');
assert(run('weeklyState100().current.claimed.includes("wins")&&!weeklyAvailable100().some(x=>x.k==="wins")'));
console.log('PASS 100: weekly rewards included in actual combined claim.');
// Earned but unclaimed contracts remain available after rollover, and can be claimed once.
run('state.weekly100=null;weeklyState100();const archived100=weeklyState100().current.key;state.stats.captures+=weekGoal100(weeklyState100().current,"captures");save();weeklyState100(state,"2099-01-12");');
assert(run('weeklyAvailable100().some(x=>x.w.key===archived100&&x.k==="captures")'));
assert(run('claimWeekly100(archived100,"captures")&&!claimWeekly100(archived100,"captures")'));
console.log('PASS 100: earned prior-week rewards remain claimable after rollover.');
