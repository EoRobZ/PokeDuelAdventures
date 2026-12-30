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

run('action({dataset:{act:"storyMode97",id:"journal"}});action({dataset:{act:"starter",n:"4"}});state.team[0].lv=50;state.team[0].hp=maxhp(state.team[0]);save();');
assert(run('ensureField99().rows.length===0&&fieldReport99().includes("amostra ainda é pequena")'));
run('state.battle={enemy:make(19,10),kind:"wild",turn:9,paused:false,weather:"Sol",stages:freshBattleStages12(),journeyNode:false,journeyTrainer:false,aiItemLedger95:{allyUsed:2}};state.battle.enemy.hp=0;endBattle(true);');
assert(run('fieldSummary99(ensureField99().rows).win===1&&ensureField99().rows[0].turns===9&&ensureField99().rows[0].items===2'));
run('state.battle={enemy:make(16,8),kind:"wild",turn:4,paused:false,weather:"Sol",stages:freshBattleStages12(),journeyNode:false,journeyTrainer:false,captureAttempts24:3};finishFlee84(state.battle,"ball",.1,1);');
assert(run('fieldSummary99(ensureField99().rows).flee===1&&ensureField99().rows.at(-1).balls===3'));
run('state.battle={enemy:make(25,10),kind:"wild",turn:3,paused:false,weather:"Sol",stages:freshBattleStages12(),journeyNode:false,journeyTrainer:false,captureAttempts24:2};const fieldMon=make(25,10);state.box.push(fieldMon);recordCapture24(fieldMon,state.battle.enemy,"great",.8);state.battle=null;save();');
assert(run('fieldSummary99(ensureField99().rows).capture===1&&ensureField99().rows.at(-1).balls===2'));
run('state.battle={enemy:make(20,15),kind:"wild",turn:4,paused:false,weather:"Sol",stages:freshBattleStages12(),journeyNode:false,journeyTrainer:false};endBattle(false);');
assert(run('fieldSummary99(ensureField99().rows).loss===1&&fieldSummary99(ensureField99().rows).count===4'));
run('state=normalize(JSON.parse(localStorage.getItem(KEY)));fieldOpen99=true;');
assert(run('ensureField99().rows.length===4&&fieldReport99().includes("Resultados por região")&&fieldReport99().includes("Rattata")&&progression().includes("Dossiê da jornada")'));
run('for(let i=0;i<200;i++)appendField99({n:19,lv:10,route:"forest",kind:"wild",at:Date.now(),turns:1,items:0,balls:0,healthy:1,party:1},"win");');
assert(run('ensureField99().rows.length===FIELD99_LIMIT'));
console.log("PASS 99: actual endBattle, capture record, flee, loss, reload, route details and bounded journal.");
