const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert');
const root=path.resolve(process.argv[2]);
function boot(initial=null){
const els=new Map(),timers=new Map(),local=new Map(initial?[initial]:[]),listeners={};let timerId=1;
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

return {run,timers,local,listeners};}
let {run,timers,local,listeners}=boot();
run('action({dataset:{act:"storyMode97",id:"journal"}});action({dataset:{act:"starter",n:"4"}});state.settings.autoCapture=false;state.settings.chain=false;state.journey.paused=true;state.battle=null;busy=false;tab="team";clearTimeout(timer);timer=null;const lead108=current();const trainer108=state.profile.id;const startName108=state.profile.name;');
assert(run('lead108.origin108?.trainerId===trainer108&&lead108.origin108.method==="initial"&&lead108.origin108.verified&&lead108.expLifetime108===0&&lead108.expLifetimeFrom108==="acquired"'));
run('state.profile.name="Novo nome";save();state.team[0].bond=250;addBond108(lead108,10);');
assert(run('lead108.bond===260&&bondBonus108(lead108)===10&&lead108.origin108.trainerName===startName108&&valid(state)'));
run('lead108.bond=1000000;save();');
assert(run('valid(state)&&bondText108(lead108)==="1.000.000"&&bondProgress108(lead108)===100&&bondTier51(lead108).bonus===10'));
const cp=run('cp13(lead108)'),att=run('combatStat73(lead108,"atk")');
run('lead108.bond=230;');
assert.equal(run('cp13(lead108)'),cp);assert.equal(run('combatStat73(lead108,"atk")'),att);
run('lead108.bond=1000000;const oldLevel108=lead108.lv;lead108.xp=0;gain(lead108,100);');
assert(run('lead108.expLifetime108===110&&lead108.lv>=oldLevel108'));
run('state.campaign.badges=8;state.campaign.league=5;lead108.lv=100;lead108.hp=maxhp(lead108);lead108.xp=0;const atCap108=lead108.expLifetime108;gain(lead108,1000);');
assert(run('lead108.lv===100&&lead108.xp===0&&lead108.expLifetime108===atCap108+1100'));
run('state.campaign.badges=0;state.campaign.league=0;lead108.lv=20;lead108.hp=maxhp(lead108);lead108.xp=0;const chapterXP108=lead108.expLifetime108;gain(lead108,200);');
assert(run('lead108.lv===20&&lead108.xp===0&&lead108.expLifetime108===chapterXP108+220'));
run('state.campaign.badges=1;const beforeNewCap108=lead108.expLifetime108;gain(lead108,1);');
assert(run('lead108.lv===20&&lead108.xp===1&&lead108.expLifetime108===beforeNewCap108+1'));
run('state.battle={kind:"wild",enemy:make(16,4),paused:false,turn:0};state.battle.enemy.hp=0;const expectedXP108=Math.floor(Math.floor(Math.max(1,Math.floor(100*xpBattleFactor105(lead108,state.battle.enemy)))*catchup37(lead108,state.battle.enemy))*1.1);const beforeBattleXP108=lead108.expLifetime108;awardTeamXP(lead108,100);');
assert(run('lead108.expLifetime108===beforeBattleXP108+expectedXP108'));
run('state.battle=null;lead108.bond=1000000;state.settings.chain=false;state.journey.paused=true;const beforeWin108=lead108.expLifetime108;state.battle={kind:"wild",enemy:make(16,4),paused:false,turn:0};state.battle.enemy.hp=0;endBattle(true);');
assert(run('lead108.bond===1000002&&lead108.expLifetime108>beforeWin108'));
run('state.battle=null;busy=false;state.settings.chain=false;state.journey.paused=true;state.money=100000;state.items.great=5;state.battle={kind:"wild",enemy:make(25,5),paused:false,turn:0};state.battle.enemy.hp=1;const encounterUid108=state.battle.enemy.uid;Math.random=()=>0;capture("great");');
for(let i=0;i<4;i++){const id=run('captureTimer15'),t=timers.get(id);assert(t,'capture animation '+i);timers.delete(id);t.fn()}
assert(run('state.team.some(p=>p.n===25&&p.uid!==encounterUid108&&p.origin108?.trainerId===trainer108&&p.origin108.method==="capture"&&p.origin108.verified&&p.expLifetimeFrom108==="acquired")&&lead108.bond===1000003'));
run('state.battle=null;busy=false;tab="daycare";state.nursery.incubators[0]={n:7,shiny:false,bond:25,start:0,end:1,genetic27:true,ivs:{hp:3,atk:5,def:7,spa:11,spd:13,spe:17},nature27:"modest"};const oldBoxCount108=state.box.length;action({dataset:{act:"nurseryHatch",id:"0"}});const child108=state.box.at(-1);');
assert(run('state.box.length===oldBoxCount108+1&&child108.origin108.method==="hatch"&&child108.origin108.trainerId===trainer108&&child108.expLifetime108===0'));
run('child108.bond=2000000;state.nursery.pairs[0].parents=[child108.uid];state.nursery.fed={};const beforeCare108=state.money;action({dataset:{act:"nurseryFeed",uid:child108.uid}});');
assert(run('child108.bond===2000005&&state.money===beforeCare108-75'));
run('state.nursery.fed={};state.daycare93.autoCare=true;const beforeAuto108=state.money;autoCare93();');
assert(run('child108.bond===2000010&&state.money===beforeAuto108-75&&daycarePage().includes("2.000.010")'));
run('state.nursery.pairs[0].parents=[];state.daycare93.autoCare=false;state.nursery.fed={};tab="training";state.training={uid:child108.uid,end:1,mode37:"bond"};const beforeTrainingXP108=child108.expLifetime108;action({dataset:{act:"claimTraining"}});');
assert(run('child108.bond===2000025&&child108.expLifetime108>=beforeTrainingXP108+132&&!state.training'));
assert(run('eggBond108(lead108,child108)===25'));
run('tab="team";action({dataset:{act:"details",uid:child108.uid}});');
assert(run('$("modal").innerHTML.includes("TREINADOR ORIGINAL")&&$("modal").innerHTML.includes("2.000.025")&&$("modal").innerHTML.includes("EXP ACUMULADA")&&$("modal").innerHTML.includes("Eclosão de ovo")&&$("modal").innerHTML.includes("Não é reserva de EXP")'));
assert(run('monCard(child108,false).includes("2.000.025")&&!monCard(child108,false).includes("2000025/255")'));
run('const xpBeforeRender108=child108.expLifetime108,bondBeforeRender108=child108.bond;statSheet73(child108);render();save();render();');
assert(run('child108.expLifetime108===xpBeforeRender108&&child108.bond===bondBeforeRender108&&valid(state)'));
run('child108.origin108={version:1,trainerId:"ORIG123",trainerName:"Nome original",method:"capture",verified:true,recordedAt:1234};save();');
const key=run('KEY'),saved=local.get(key),reload=boot([key,saved]);
assert(reload.run('state.box.some(p=>p.origin108?.trainerId==="ORIG123"&&p.origin108.trainerName==="Nome original"&&p.bond===2000025&&p.expLifetime108>0)&&valid(state)'));
run('const legacy108=copy(state);for(const p of [...legacy108.team,...legacy108.box]){delete p.origin108;delete p.expLifetime108;delete p.expLifetimeFrom108;p.bond=255}const migrated108=normalize(legacy108);');
assert(run('migrated108.team.every(p=>p.origin108.method==="migration"&&!p.origin108.verified&&p.origin108.trainerId===migrated108.profile.id&&p.expLifetime108===0&&p.expLifetimeFrom108==="upgrade")'));
const legacyRaw=run('JSON.stringify(legacy108)'),legacyReload=boot([key,legacyRaw]);
assert(legacyReload.run('state.team.every(p=>p.origin108.method==="migration"&&p.expLifetimeFrom108==="upgrade")&&valid(state)'));
run('const absent108=copy(state);absent108.story97.absent={mon:{...absent108.box[0],uid:"absent108"},slot:0};delete absent108.story97.absent.mon.origin108;delete absent108.story97.absent.mon.expLifetime108;migrateHistory108(absent108);');
assert(run('absent108.story97.absent.mon.origin108.method==="migration"&&absent108.story97.absent.mon.expLifetime108===0'));
console.log('PASS 108: actual initial/capture/hatch original trainer IDs, fixed trainer name snapshot, millions of bonds in combat/feeding/auto-care/training, bounded +10% XP and unchanged CP/damage stats, final scaled lifetime rewards at cap and no bank, nonduplicated renders, original imported trainer ID and real reload, legacy unknown history and separated companion migration, formatted detail and nursery UI.');
