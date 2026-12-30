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

run('action({dataset:{act:"storyMode97",id:"journal"}});action({dataset:{act:"starter",n:"4"}});state.team[0].lv=35;state.team[0].hp=maxhp(state.team[0]);state.items.ball=20;state.money=10000;state.settings.autoCapture=false;state.captureRules16.autoRestock=false;');
assert(run('researchScore102(19).points===0&&researchScore102(4).points>=3'));
run('navigate77("dex");action({dataset:{act:"researchToggle102"}});');
assert(run('researchOpen102&&$("main").innerHTML.includes("Pesquisa de Campo")&&($("main").innerHTML.match(/data-act="researchDetails102"/g)||[]).length===24&&!researchDetails102(19)'));
run('action({dataset:{act:"researchPage102",n:"1"}});');
assert(run('researchPage102===1'));
run('action({dataset:{act:"researchToggle102"}});tab="adventure";state.battle={kind:"wild",enemy:make(19,10,false),paused:false,turn:0,weather:"Sol",stages:freshBattleStages12()};state.battle.enemy.hp=1;seen(19);schedule();');
assert(run('researchRow102(19).encounters===1&&state.battle.research102.uid===state.battle.enemy.uid'));
run('schedule();schedule();state.battle.turn=3;schedule();save();state=normalize(JSON.parse(localStorage.getItem(KEY)));schedule();');
assert(run('researchRow102(19).encounters===1&&researchRow102(19).maxTurns===3'));
run('Math.random=()=>0;capture("ball");');
for(let i=0;i<4;i++){const id=run('captureTimer15'),cb=timers.get(id);assert(cb);timers.delete(id);cb.fn();}
assert(run('!state.battle&&researchRow102(19).captures===1&&researchRow102(19).encounters===1&&state.caught.includes(19)&&researchScore102(19).points>=4'));
console.log('PASS 102: actual Dex entry, hidden unseen, paging, genuine encounter counted once, reload marker, actual capture and progress.');
// Only field encounters count; trainer and tower/finale battles excluded.
run('state.battle={kind:"wild",enemy:make(19,10,false),paused:false,turn:0,weather:"Chuva",journeyTrainer:true};schedule();');
assert(run('researchRow102(19).encounters===1&&!state.battle.research102'));
run('state.battle={kind:"wild",enemy:make(19,10,false),paused:false,turn:1,weather:"Chuva"};schedule();state.battle.enemy.hp=0;endBattle(true);');
assert(run('researchRow102(19).encounters===2&&researchRow102(19).contexts.includes("rain")&&researchRow102(19).captures===1'));
run('state.battle={kind:"wild",enemy:make(19,10,false),paused:false,turn:1,weather:"Chuva"};schedule();state.battle.enemy.hp=0;endBattle(true);');
assert(run('researchRow102(19).encounters===3&&researchScore102(19).complete'));
run('researchOpen102=true;researchFilter102="ongoing";researchPage102=0;researchQuery102="Rattata";');
assert(run('researchPanel102().includes("Nenhum resultado")'));
run('researchFilter102="complete";render();');
assert(run('researchPanel102().includes("Rattata")&&researchDetails102(19)&&$("modal").innerHTML.includes("Pesquisa concluída")'));
console.log('PASS 102: trainer exclusion, unique environments + battles, completion, filters and details.');
// Tier 5 rewards are once-only; not tied to synthetic campaign wins or cash.
run('for(const n of [10,13,16,21]){seen(n);caught(n);const row=researchRow102(n);row.encounters=3;row.maxTurns=3;row.contexts=["day","rain"];} const funds102=state.money,ultra102=state.items.ultra;');
assert(run('researchCompleted102()>=5&&claimResearch102(5)&&state.money===funds102+500&&state.items.ultra===ultra102+1&&!claimResearch102(5)'));
run('save();state=normalize(JSON.parse(localStorage.getItem(KEY)));');
assert(run('state.research102.claimed.includes(5)&&!claimResearch102(5)'));
console.log('PASS 102: rank reward only once and persists after normalization.');
// Old save: backfill only verified capture history and actual known species/current IV.
run('const legacy102=blank();legacy102.team=[make(25,10)];legacy102.active=legacy102.team[0].uid;legacy102.seen=[25,19];legacy102.caught=[25];legacy102.captureHistory24=[{n:25,iv:81},{n:25,iv:70}];delete legacy102.research102;researchNormalize102(legacy102);');
assert(run('legacy102.research102.rows[25].captures===2&&legacy102.research102.rows[25].encounters===2&&legacy102.research102.rows[25].bestIV>=81&&legacy102.research102.rows[25].contexts.length===0&&researchScore102(19,legacy102).points===1'));
console.log('PASS 102: migration uses bounded historical evidence and no invented climate or turn history.');
