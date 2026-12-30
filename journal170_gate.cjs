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


function action(a,id='',kind='',phase=''){return run('action({dataset:'+JSON.stringify({act:a,id,kind,phase})+'})');}
run('state=blank();state.team=[make(4,10),make(16,10),make(19,10)];state.active=state.team[0].uid;state.story97={version:1,mode:"cinematic",canonical128:true,starterUid:state.team[0].uid,read:["prologue"],introDone:true,separated:false,absent:null,returned:false,finalWon:false,finalAttempts:0};state.settings.chain=false;state.battle=null;busy=false;tab="quests";questPage80="story";closeModal();save();render();');
const fresh=run('storyPanel72()');
assert(fresh.includes("A final que o mundo jamais esqueceu")&&fresh.includes("O seu primeiro laço"));
assert(!fresh.includes("O coração do silêncio")&&!fresh.includes("O Vale volta a ouvir")&&!fresh.includes("ecos64_giovanni.webp")&&!fresh.includes("santuario99.webp"));
assert(!action('memoryOpen170','epilogue','campaign'));
function replay(id,kind,phase,steps,match){
 const raw=run('JSON.stringify(state)'),storage=local.get('pokemon-lacos-hibrido-01-v1'),timer=run('timer');
 assert(action('memoryOpen170',id,kind,phase),id);
 assert(run('$("modal").innerHTML.includes('+JSON.stringify(match)+')'));
 for(let i=0;i<steps;i++)action('memoryNext170');
 assert(!run('$("modal").innerHTML.includes("story97Finish")||$("modal").innerHTML.includes("companionClaim136")||$("modal").innerHTML.includes("companionStart136")'));
 action('memoryPrev170');action('memoryNext170');action('memoryClose170');
 assert.equal(run('JSON.stringify(state)'),raw,id+' changed state');assert.equal(local.get('pokemon-lacos-hibrido-01-v1'),storage,id+' changed persisted state');assert.equal(run('timer'),timer,id+' changed scheduler');
}
replay('prologue','campaign','',6,'FINAL MUNDIAL');
run('state.stats.wins=8;');
action('story72Open','rastros');action('story72Next');action('story72Next');action('story72Read');assert(run('state.story72.read.includes("rastros")'));
replay('rastros','reports','',3,'Rastros no vale');
run('state.campaign.badges=8;state.campaign.league=5;state.journey=freshJourney13(state);state.story97.separated=true;state.story97.read.push("separation","reunion");const mon170=state.team.shift();mon170.nickname88="Brasa";const x170=state.story97;x170.absent={mon:mon170,slot:0,refs:{}};x170.separationScene128={v:1,uid:mon170.uid,n:4,shiny:false,name:"Brasa",look:"classic",trainerName:"Robson",at:Date.now(),status:"seen",beat:0};state.active=state.team[0].uid;state.settings.chain=false;state.journey.paused=true;save();');
assert(run('valid(state)&&journalCounts170().campaign===3'));
replay('separation','campaign','',5,'Brasa');
assert(run('state.story97.absent.mon.uid===mon170.uid'));
replay('reunion','campaign','',5,'A escolha de voltar');
assert(run('state.story97.absent.mon.uid===mon170.uid&&!state.story97.returnPending'));
run('state.battle={kind:"wild",enemy:make(19,2),paused:false,turn:1};save()');
replay('prologue','campaign','',6,'FINAL MUNDIAL');
run('state.battle=null;state.settings.chain=false;tab="expeditions";save();closeModal()');
assert(action('companionIntro136','bosque136'));
assert(run('journalExpState170(companionArea136("bosque136")).intro'));
assert(!run('journalExpState170(companionArea136("chama136")).eligible'));
action('companionClose136');run('tab="quests";questPage80="story";');
assert(!action('memoryOpen170','bosque136','companions','end'));
replay('bosque136','companions','intro',1,'O Guardião do Bosque');
assert(!run('expState106().queued||expState106().active'));
run('state.expedition106.records.bosque136.completions=1;save();tab="expeditions"');
assert(action('companionScene136','bosque136'));action('companionNext136');action('companionNext136');assert(run('journalExpState170(companionArea136("bosque136")).ending&&!state.companion136.claimed.bosque136'));action('companionClose136');run('tab="quests"');
replay('bosque136','companions','end',3,'O Guardião do Bosque');
assert(run('window.PokemonLacosCompanion136.pending(companionArea136("bosque136"))'));
run('tab="expeditions"');assert(action('companionScene136','bosque136'));action('companionNext136');action('companionNext136');assert(action('companionClaim136','bosque136'));
run('tab="quests";save();closeModal();');
replay('bosque136','companions','end',3,'O Guardião do Bosque');
action('journalTab170','companions');assert(run('storyPanel72().includes("Guardião do Bosque")&&!storyPanel72().includes("A Última Chama")'));
const uid=run('state.companion136.claimed.bosque136.uid');
const ctx2={...ctx,window:{addEventListener(){}},console,document};ctx2.global=ctx2;ctx2.globalThis=ctx2;vm.createContext(ctx2);
for(const f of scripts)vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx2,{filename:f});
const r2=s=>vm.runInContext(s,ctx2);assert(r2('state.companion136.claimed.bosque136.uid==='+JSON.stringify(uid)+'&&journalExpState170(companionArea136("bosque136")).ending&&state.story72.read.includes("rastros")'));
assert(r2('journalCounts170().companions===2'));
r2('delete state.journal170;state.expedition106.records.observatorio136.visits=1;state.companion136.claimed.bosque136={uid:'+JSON.stringify(uid)+',n:1};state=normalize(JSON.parse(JSON.stringify(state)));');
assert(r2('journalExpState170(companionArea136("bosque136")).ending&&journalExpState170(companionArea136("observatorio136")).intro&&!journalExpState170(companionArea136("observatorio136")).ending'));
r2('state.story97.mode="journal";state.story97.canonical128=false;state.story97.read=state.story97.read.filter(x=>x!=="reunion");state.story97.absent=null;closeModal();tab="quests";questPage80="story";action({dataset:{act:"story97Open",id:"reunion"}});action({dataset:{act:"story97Skip"}})');
assert(r2('state.journal170.personal.reunion.variant==="report"'));
r2('state.story97.mode="cinematic";state.story97.canonical128=true;state.story97.separated=true;');
assert(r2('journalReplayData170("campaign","reunion","").beats.length===2&&!journalReplayData170("campaign","reunion","").beats.some(x=>x[1].includes("Ataque seu antigo treinador"))'));
assert(fs.existsSync(path.join(root,'assets/story170/caderno.webp')));
console.log("PASS 170 unlocked/locked no spoilers, read-only TV, field reports, exact initial snapshot, reunion without return or timers, live battle preserved, actual exp intro/final hook, no double companion claim, reload, legacy receipts.");
