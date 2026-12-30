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


run('action({dataset:{act:"storyMode97",id:"journal"}});action({dataset:{act:"starter",n:"4"}});state.team[0].lv=25;state.team[0].hp=maxhp(state.team[0]);state.battle={enemy:make(43,20),kind:"wild",turn:1,paused:false,weather:"Nublado",journeyNode:false,journeyTrainer:false,stages:freshBattleStages12()};const atk103=getMoves(current()).find(m=>m.t==="F"&&m.category!=="status");const hp103=state.battle.enemy.hp;let randomCount103=0;Math.random=()=>{randomCount103++;return .8;};');
assert(run('!!atk103'));
run('hit(current(),state.battle.enemy,atk103.t,atk103.power,atk103.name,atk103)');
assert(run('decisions103.rows.length===1&&decisions103.rows[0].actual===hp103-state.battle.enemy.hp&&decisions103.rows[0].detail.includes("Vantagem de tipo")&&decisions103.rows[0].detail.includes("STAB")&&decisions103.rows[0].range.includes("PV previstos")'));
const snap=run('JSON.stringify(state)');run('action({dataset:{act:"decisionsOpen103"}});');assert(run('$("modal").innerHTML.includes("Decisões da IA")&&$("modal").innerHTML.includes("Vantagem de tipo")'));assert.equal(run('JSON.stringify(state)'),snap);
run('const b103=state.battle;for(let i=0;i<25;i++)decisionsAdd103(b103,{side:"ally",actor:"Teste",name:"Teste",icon:"duel",kind:"skip",detail:"Teste"});');
assert(run('decisions103.rows.length===16'));
console.log('PASS 103: actual hit traced with real type/HP/range, read-only modal, bounded records.');
