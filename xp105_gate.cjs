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
const modern=run('typeof xpNeed105==="function"');
const report=run(`(()=>{
 state=blank(); let seed=105;
 Math.random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
 state.team=[make(4,5),make(16,5),make(1,5)];
 state.active=state.team[0].uid;
 const rows=[];
 for(let i=0;i<13;i++){
  state.campaign.badges=Math.min(i,8);state.campaign.league=Math.max(0,i-8);
  let d=stageDescriptor13();
  state.journey=freshJourney13(state);
  let count=0,levelStart=state.team.map(p=>p.lv);
  for(const node of state.journey.nodes){
   if(node.type!=='battle')continue;
   const r=routeForNode13(node);
   let levels=node.event==='trainer'?routeTrainerMeta86(node,r,d).team.map(p=>p[1]):[Math.round((r.level[0]+r.level[1])/2)];
   for(const lv of levels){
    const e=make(19,lv);e.hp=0;
    state.battle={kind:'wild',enemy:e};
    awardTeamXP(state.team[0],18+lv*10);
    count++;
   }
  }
  let cap=levelCap(),beforeBoss=state.team.map(p=>p.lv);
  for(const [n,lv] of (i<8?GYMS[i].team:LEAGUE[i-8].team)){
   const e=make(n,lv);e.hp=0;state.battle={kind:i<8?'gym':'league',enemy:e};
   awardTeamXP(state.team[0],18+lv*10);count++;
  }
  rows.push({cap,stage:d.label,knockouts:count,start:levelStart,beforeBoss,end:state.team.map(p=>p.lv)});
 }
 return JSON.stringify(rows);
})()`);
console.log(modern?'NOVA CURVA':'BASE 1.0.4',report);
if(modern){
run(`state=blank();state.team=[make(4,14),make(7,100)];state.active=state.team[0].uid;state.box=[make(25,23)];let old=JSON.parse(JSON.stringify(state));delete old.xpCurve105;
 old.team[0].xp=42;old.team[1].xp=350;old.box[0].xp=100;
 const fields105=p=>JSON.stringify(Object.fromEntries(Object.entries(p).filter(([k])=>k!=='xp')));
 const a105=old.team.map(fields105),b105=fields105(old.box[0]);
 migrateXP105(old);const after105=JSON.stringify(old);
`);
assert(run('old.team[0].xp===Math.round(42/(20+14*9)*xpNeed(old.team[0]))&&old.team[1].xp===Math.round(350/920*xpNeed(old.team[1]))'));
assert(run('old.team.map(fields105).every((v,i)=>v===a105[i])&&fields105(old.box[0])===b105'));
assert(run('migrateXP105(old),JSON.stringify(old)===after105'));
run('state=normalize(old);state.battle=null;const savedFraction105=state.team[1].xp;gain(state.team[1],9999);');
assert(run('state.team[1].lv===100&&state.team[1].xp===savedFraction105'));
assert(run('levelCap()===20&&levelCap105({campaign:{badges:8,league:0}})===95&&levelCap105({campaign:{badges:8,league:5}})===100'));
run('state.team[0].lv=16;state.team[0].n=4;state.team[0].xp=xpNeed(state.team[0])-1;gain(state.team[0],1);');
assert(run('state.team[0].lv===17&&state.team[0].n===5'));
run('state=blank();state.team=[make(25,10),make(1,5),make(7,5)];state.active=state.team[0].uid;state.team[2].hp=0;state.battle={kind:"wild",enemy:make(19,10)};state.battle.enemy.hp=0;awardTeamXP(current(),118);');
assert(run('state.team[0].xp===118&&state.team[1].xp>47&&state.team[2].xp===0'));
run('state.battle=null;state.box=[make(25,5)];const training105=state.box[0];gain(training105,100);');
assert(run('training105.lv===5&&training105.xp===100'));
assert(run('xpBattleFactor105({lv:20},{lv:5})<xpBattleFactor105({lv:10},{lv:5})&&xpNeed({lv:50})>xpNeed({lv:25})'));
run('save();const saved105=JSON.parse(localStorage.getItem(KEY));state=normalize(saved105);');
assert(run('state.xpCurve105===2&&state.team[0].xp===saved105.team[0].xp&&state.box[0].xp===saved105.box[0].xp'));
console.log('PASS: cap legacy, migration preserves fields/ratio, idempotence, evolution, reserve gain, knocked-out reserves and training.');
}
