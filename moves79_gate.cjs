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
run('state=blank();state.team=[make(4,10)];state.active=state.team[0].uid;state.money=10000;state.box=Array.from({length:300},(_,i)=>{const p=make(i%151+1,10,i%23===0);p.uid="pc"+i;return p});state.settings.chain=false;state.journey.paused=true;busy=false;state.battle=null;tab="team";save();render()');
assert(run('(team().match(/data-origin="box"/g)||[]).length===18'));
run('action({dataset:{act:"pcPage46",n:"1"}})');assert(run('team().includes("Página 2 de")'));
run('teamQuery="Pikachu";render()');assert(run('(team().match(/data-origin="box"/g)||[]).length===2&&pcPage46===0'));
run('const p0=state.box.find(p=>p.n===25);action({dataset:{act:"withdraw",uid:p0.uid}});');assert(run('state.team.length===2&&state.team.some(p=>p.n===25)'));
run('action({dataset:{act:"deposit",uid:p0.uid}})');assert(run('state.team.length===1&&state.box.length===300'));
run('state.locked24=[p0.uid];');assert(run('!sellable13(p0)'));
run('tab="bag";render()');assert(run('(bag().match(/class="market-item46 /g)||[]).length===22'));
run('const m0=state.money,b0=state.items.ball;action({dataset:{act:"buy",item:"ball",count:"5"}})');assert(run('state.money===m0-ITEMS.ball.cost*5&&state.items.ball===b0+5'));
run('tab="dex";render()');assert(run('(dex().match(/class="dexcard /g)||[]).length===48'));
run('tab="training";render();tab="daycare";render();tab="profile";render();tab="progression";render();tab="settings";render();');
assert(run('state.version===1&&valid(state)'));
if(v>=47){assert(run('team().includes("team-hero47")&&monCard(p0,false).includes("mon-vitals47")&&monCard(p0,false).includes("bond47")&&monCard(p0,false).includes("lock24")&&monCard(p0,false).includes("genetics27")')); assert(run('settings().includes('+JSON.stringify(JSON.parse(fs.readFileSync(path.join(root,'version.json'),'utf8')).version)+')'));}
if(v>=48){assert(run('Object.keys(CRIES48).length===150&&Object.values(CRIES48).every(x=>x.startsWith("assets/"))'));run('state.polish30.sound=true;state.audio48.cries=true;cryUnlocked48=true;state.audio48.volume=.4;');assert(run('playCry48(4)&&cryAudio48.src===CRIES48[4]&&cryAudio48.volume===.4'));assert(!run('playCry48(25)'));run('state.audio48.volume=0;stopCry48()');assert(run('state.audio48.volume===0&&cryAudio48===null'));}
if(v>=49){assert(run('training().includes("activity-hero49")&&daycarePage().includes("creche-patio163")'));assert(run('daycarePage().includes("crecheHost103")&&training().includes("train37")'));}
if(v>=50){run('state.seen=[4,25];state.caught=[4];dexTab24="normal";dexFilter="";dexPage24=0;dexStatus24="all";tab="dex";render()');assert(run('dex().includes("dex-hero50")&&dex().includes("dexDetails50")'));run('action({dataset:{act:"dexDetails50",id:"4"}})');assert(run('$("modal").innerHTML.includes("Charmander")'));run('closeModal();action({dataset:{act:"dexDetails50",id:"150"}})');assert(!run('$("modal").innerHTML.includes("Mewtwo")'));}
if(v>=51){assert(run('bondsPanel51().includes("Laços da jornada")&&bondTier51({bond:149}).bonus===0&&bondTier51({bond:150}).bonus===5&&bondTier51({bond:229}).bonus===5&&bondTier51({bond:230}).bonus===10'));}
if(v>=53){run('tab="team";compareIds53=[];action({dataset:{act:"compareToggle53",uid:state.team[0].uid}});action({dataset:{act:"compareToggle53",uid:p0.uid}});');assert(run('selected53().length===2&&compareTray53().includes("Comparar companheiros")&&openCompare53()&&$("modal").innerHTML.includes("Comparação individual")'));run('closeModal();action({dataset:{act:"compareClear53"}})');assert(run('compareIds53.length===0&&state.team.length===1&&state.box.length===300'));}
if(v>=52){assert(run('briefing52().includes("Preparação da expedição")&&overview52().ready===1&&overview52().routeProgress.length>0'));run('state.items.ball=0;state.items.great=0;state.items.ultra=0;');assert(run('overview52().needsStock'));}
run('const beforeSave=JSON.stringify({team:state.team.map(p=>p.uid),box:state.box.map(p=>p.uid),money:state.money,items:state.items,progress:state.journey.progress});save();state=normalize(JSON.parse(localStorage.getItem(KEY)));const afterSave=JSON.stringify({team:state.team.map(p=>p.uid),box:state.box.map(p=>p.uid),money:state.money,items:state.items,progress:state.journey.progress});');assert.deepStrictEqual(JSON.parse(run('beforeSave')),JSON.parse(run('afterSave')));
console.log('PASS: real index script order, 300 Pokémon, pagination, full search, withdraw/deposit, protections, market purchase, Pokédex, training/daycare/settings render, save migration; version '+v);

run(`state=blank();state.team=[make(4,5),make(7,5),make(25,5)];state.active=state.team[0].uid;state.box=[make(16,5)];state.battle=null;busy=false;tab="adventure";state.settings.chain=true;state.journey.paused=false;save();render();`);
assert(run('state.team.every(p=>p.moves79.equipped.length===4)'));
for(let n=1;n<=151;n++){
 const data=JSON.parse(run(`var z79=make(${n},5);var d79=moveDefault79(z79);ensureMonMoves79(z79);JSON.stringify([d79,z79.moves79.equipped,z79.moves79.learned])`));
 assert.equal(data[1].length,4,'slots species '+n);assert.equal(new Set(data[1]).size,4,'unique species '+n);
 assert(data[1].every(id=>run("naturalAllowed158(z79,"+JSON.stringify(id)+")")),'valid starter moves '+n);
}
run('state.stats.wins=20;state.campaign.badges=2;save();');
assert(run('Object.values(state.moves79.tm).reduce((a,b)=>a+b,0)===4'));
run('save();save();state=normalize(JSON.parse(localStorage.getItem(KEY)));save()');
assert(run('Object.values(state.moves79.tm).reduce((a,b)=>a+b,0)===4&&state.moves79.marks.length===4'));
assert(run('openPowers79(state.team[1].uid)'));
assert(run('tab==="powers"&&$("main").innerHTML.includes("power-hero79")&&$("main").innerHTML.includes("type-W.webp")&&state.settings.chain'));
assert(run('!learnTM79(state.team[1].uid,"swift")')); // read only until explicitly protected
run('beginSafePowers79()');
assert(run('safePowers79&&!state.settings.chain&&state.journey.paused&&!timer'));
assert(run('!learnTM79(state.team[1].uid,"swift")'));run('state.team[1].lv=tmGate158("swift",state.team[1]).level;state.campaign.badges=Math.max(state.campaign.badges,tmGate158("swift",state.team[1]).badges);ensureMonMoves79(state.team[1]);');assert(run('learnTM79(state.team[1].uid,"swift")'));
assert(run('!state.moves79.tm.swift&&state.team[1].moves79.learned.includes("swift")'));
assert(run('!learnTM79(state.team[1].uid,"swift")&&!learnTM79(state.team[1].uid,"rock-slide")'));
assert(run('equipMove79(state.team[1].uid,"swift",0)&&getMoves(state.team[1])[0].id==="swift"'));
assert(run('!equipMove79(state.team[1].uid,"swift",3)'));
run('save();state=normalize(JSON.parse(localStorage.getItem(KEY)));');
assert(run('getMoves(state.team[1])[0].id==="swift"&&state.team[1].moves79.learned.includes("swift")&&!state.moves79.tm.swift'));
run('state.battle={enemy:make(10,3),kind:"wild",paused:false,turn:1,stages:freshBattleStages12()};');
assert(run('!equipMove79(state.team[1].uid,state.team[1].moves79.learned.find(x=>!state.team[1].moves79.equipped.includes(x)),1)'));
run('state.battle=null;busy=false;releaseSafePowers79()');
assert(run('!safePowers79&&state.settings.chain&&!state.journey.paused'));
run('var starter79=state.team[0];var learnedBefore79=starter79.moves79.learned.length;starter79.lv=19;ensureMonMoves79(starter79);');
assert(run('starter79.moves79.learned.length>learnedBefore79'));
run('var beforeEvolution79=starter79.moves79.learned.slice();applyEvolution(starter79,5,"nível");');
assert(run('starter79.n===5&&beforeEvolution79.every(id=>starter79.moves79.learned.includes(id))&&starter79.moves79.learned.length>=beforeEvolution79.length'));
run('tab="team";action({dataset:{act:"details",uid:state.team[0].uid}})');
assert(run('$("modal").innerHTML.includes("power-detail79")&&$("modal").innerHTML.includes("openPowers79")'));
console.log('PASS: all 151 species legal entry moves, 4 unique slots, deterministic milestone TMs idempotent import/save, consumption and compatibility, safe edit/read-only/combat rejection, level and evolution persistence, rendered Powers/ficha icons.');
run('closeModal();tab="powers";safePowers79=false;state.settings.autoCapture=false;state.team=[make(4,20)];state.active=state.team[0].uid;state.battle={kind:"wild",enemy:make(10,1),turn:0,paused:false,journeyNode:true,journeyIndex:state.journey.progress,journeyTrainer:false,journeyEvent:"wild",stages:freshBattleStages12()};state.battle.enemy.hp=1;busy=false;beginSafePowers79()');
assert(run('safePowers79&&state.battle'));
for(let i=0;i<20&&run('!!state.battle');i++){
 const id=run('busy?battleActionTimer12:timer'),entry=timers.get(id);assert(entry,'active encounter timer '+id);timers.delete(id);entry.fn();
}
assert(run('!state.battle&&!busy&&tab==="powers"&&safePowers79&&!state.settings.chain&&timer===null'));
run('releaseSafePowers79()');assert(run('!safePowers79&&state.settings.chain&&timer!==null'));
console.log('PASS: active automatic encounter completes while Powers waits, holds only next encounter, resumes on release.');
