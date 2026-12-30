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


// Real module stack, including UI/render and normalize, no network or browser dependencies.
run('state=blank();state.team=[make(4,5)];state.active=state.team[0].uid;state.journey=freshJourney13(state);tab="adventure";busy=false;centerVisit=null');
assert(run('JSON.stringify(beginnerRange107(ROUTES[0],stageDescriptor13()))==="[2,4]"'));
assert(run('beginnerPanel107().includes("Primeiras descobertas") && adventure().includes("PRIMEIRO LAÇO")'));
run('state.journey.progress=1;state.journey.nodes[0].done=true;state.team[0].hp=2;const mark107=state.team[0].hp;beginnerSupport107()');
assert(run('state.team[0].hp>mark107&&state.journey.beginnerSupport107===1'));
run('const supportAfter107=state.team[0].hp;beginnerSupport107();state=normalize(JSON.parse(JSON.stringify(state)));beginnerSupport107()');
assert(run('state.team[0].hp===supportAfter107&&state.journey.beginnerSupport107===1'));
run('state.journey.progress=3;state.journey.nodes.forEach((n,i)=>n.done=i<3);state.battle=null;const itemCopy107=JSON.stringify(state.items);const uid107=state.team[0].uid;const beforeIV107=JSON.stringify(state.team[0].ivs);const oldNodes107=JSON.stringify(state.journey.nodes);state=normalize(JSON.parse(JSON.stringify(state)))');
assert(run('state.journey.progress===3&&state.team[0].uid===uid107&&JSON.stringify(state.team[0].ivs)===beforeIV107&&JSON.stringify(state.items)===itemCopy107&&state.journey.nodes.slice(0,3).every((n,i)=>Object.keys(n).every(k=>n[k]===JSON.parse(oldNodes107)[i][k]))'));
run('state.journey.progress=0;state.journey.retry105={index:0,count:4};state.team[0].hp=maxhp(state.team[0]);addBattleNode13(state.journey.nodes[0]);');
assert(run('state.battle&&state.battle.enemy.lv<=2&&state.battle.enemy.lv>=1'));
assert(run('getMoves(state.battle.enemy).every(m=>m.category!=="status"&&!m.fixedDamage74&&movePower74(m)<=50)'));
run('const actualB107=JSON.stringify(state.battle);state=normalize(JSON.parse(JSON.stringify(state)));');
assert(run('state.battle.enemy.uid===JSON.parse(actualB107).enemy.uid&&state.battle.enemy.lv===JSON.parse(actualB107).enemy.lv&&state.battle.enemy.hp===JSON.parse(actualB107).enemy.hp'));
run('state=blank();state.team=[make(25,18)];state.active=state.team[0].uid;state.campaign.badges=1;state.journey=freshJourney13(state);busy=false;centerVisit=null');
assert(run('beginnerPanel107()===""&&JSON.stringify(journeyRange105(ROUTES.find(r=>r.id==="celeste"),stageDescriptor13()))==="[18,22]"'));
run('state.journey.progress=state.journey.total-1;state.journey.nodes.forEach((n,i)=>n.done=i<state.journey.progress)');
assert(run('JSON.stringify(journeyRange105(ROUTES.find(r=>r.id==="celeste"),stageDescriptor13()))==="[23,27]"&&leaderPrep107().includes("Misty")'));
run('state.campaign={badges:8,league:1};state.journey=freshJourney13(state);');
assert(run('!beginnerCampaign107()&&beginnerPanel107()===""&&leaderPrep107()===""&&JSON.stringify(journeyRange105(ROUTES.find(r=>r.id==="victory"),stageDescriptor13()))==="[82,87]"'));
console.log('PASS: beginner levels and actual enemy moves, adaptive retries, one-time healing across reload, intact battle and inventory, mid-gym ramp and strategy, league isolation');
