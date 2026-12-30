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
const results=[];
for(const [badges,league,enemyLevel] of [[0,0,5],[0,0,16],[4,0,54],[8,2,92],[8,5,95]]){
 run(`state=blank();state.team=[make(25,100)];state.active=state.team[0].uid;state.campaign.badges=${badges};state.campaign.league=${league};state.journey=freshJourney13(state);state.settings.chain=false;state.settings.autoCapture=false;state.journey.paused=true;state.money=80000;state.items.ball=12;state.items.great=2;state.items.potion=5;tab="bag";busy=false;centerVisit=null;state.story97.mode="journal";`);
 const initial=run('JSON.stringify({money:state.money,items:state.items})');
 for(let i=0;i<10;i++)run(`state.battle={enemy:make(19,${enemyLevel}),kind:"wild",turn:1,paused:true,weather:"Sol",stages:freshBattleStages12(),journeyNode:true,journeyIndex:state.journey.progress,journeyEvent:"wild",journeyTrainer:false};state.battle.enemy.hp=0;endBattle(true);busy=false;`);
 const summary=JSON.parse(run('JSON.stringify({money:state.money,items:state.items,wins:state.stats.wins,prices:{ball:ITEMS.ball.cost,great:ITEMS.great.cost,ultra:ITEMS.ultra.cost,potion:ITEMS.potion.cost}})')), initialS=JSON.parse(initial), gross=summary.money-initialS.money;
 const freebies={ball:summary.items.ball-initialS.items.ball,great:summary.items.great-initialS.items.great,potion:summary.items.potion-initialS.items.potion};
 const consumption=(balls,great,potion)=>Math.max(0,balls-freebies.ball)*summary.prices.ball+Math.max(0,great-freebies.great)*summary.prices.great+Math.max(0,potion-freebies.potion)*summary.prices.potion;
 results.push({badges,league,enemyLevel,wins:summary.wins,gross,freebies,prices:summary.prices,lightNet:gross-consumption(4,1,1),heavyNet:gross-consumption(12,4,3)});
}
console.log(JSON.stringify(results,null,2));
