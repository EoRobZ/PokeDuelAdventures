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
run('tab="quests";render();');
const html=run('quests()');
assert(html.includes('Missões diárias')&&html.includes('Desafios originais')&&html.includes('Caderno de Ecos'));
assert.equal((html.match(/data-act="claim80"/g)||[]).length,run('QUEST80.length'));
assert(run('ACH.length===QUEST80.length+9'));
assert(run('QUEST80.filter(q=>q.items.master).length===2'));
for(const match of html.matchAll(/(?:src="|url\(')(assets\/[^"']+)/g)){assert(fs.existsSync(path.join(root,match[1])),match[1]);}
const cash=run('state.money'),master0=run('state.items.master');
run('action({dataset:{act:"claim80",id:"win25"}});');assert(run('state.money==='+cash));
run('state.stats.wins=25;action({dataset:{act:"claim80",id:"win25"}});');assert(run('state.money==='+ (cash+125)+'&&state.quests80.claimed.includes("win25")&&state.quests80.earned.includes("ach80-win25")'));
run('action({dataset:{act:"claim80",id:"win25"}});');assert(run('state.money==='+ (cash+125)));
run('state.campaign.badges=1;grantBrockMasterBall18();action({dataset:{act:"claim80",id:"masterchampion"}});');assert(run('state.items.master==='+master0));
run('state.campaign.badges=8;state.campaign.league=5;action({dataset:{act:"claim80",id:"masterchampion"}});');assert(run('state.items.master==='+ (master0+1)));
run('action({dataset:{act:"claim80",id:"masterchampion"}});action({dataset:{act:"buy",item:"master",count:"1"}});');assert(run('state.items.master==='+ (master0+1)));
run('state.caught=Array.from({length:119},(_,i)=>i+1);action({dataset:{act:"claim80",id:"masterdex"}});');assert(run('state.items.master==='+ (master0+1)));
run('state.caught.push(120);action({dataset:{act:"claim80",id:"masterdex"}});');assert(run('state.items.master==='+ (master0+2)));
run('save();state=normalize(JSON.parse(localStorage.getItem(KEY)));syncAchievements();action({dataset:{act:"claim80",id:"masterchampion"}});action({dataset:{act:"claim80",id:"masterdex"}});');assert(run('state.items.master==='+ (master0+2)+'&&state.quests80.earned.includes("ach80-masterdex")&&state.profile.unlocked.includes("ach80-masterdex")'));
run('action({dataset:{act:"questPage80",id:"achievements"}});');assert(run('quests().includes("Galeria de conquistas")&&quests().includes("Campeão do Vale dos Ecos")'));
run('action({dataset:{act:"questPage80",id:"story"}});');assert(run('quests().includes("story-panel72")'));
run('action({dataset:{act:"questPage80",id:"missions"}}); action({dataset:{act:"filter80",id:"ready"}});');assert(!run("quests()").includes('data-id="win25"'));
run('action({dataset:{act:"filter80",id:"all"}});state.progress37.daily=null;');assert(run('quests().includes("Missões diárias")'));
run('tab="profile"; profileSide="ach";render();');assert(run('profilePage().includes("achievement-hall80")'));
console.log('PASS 80: '+run('QUEST80.length')+' permanent missions, '+run('ACH.length')+' achievements, all icons, daily + story, claim once, Master Ball only rare claims, migration, filter, profile.');
// Fresh JS bootstrap (not just normalize): original profile sanitizer runs before additions.
run('state.items.master=7;save();');
const ctx2={...ctx,window:{addEventListener(){}},console,document};
ctx2.global=ctx2;ctx2.globalThis=ctx2;vm.createContext(ctx2);
for(const f of scripts)vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx2,{filename:f});
const r2=s=>vm.runInContext(s,ctx2);
assert(r2('state.items.master===7&&state.quests80.claimed.includes("masterdex")&&state.quests80.earned.includes("ach80-masterdex")&&state.profile.unlocked.includes("ach80-masterdex")'));
r2('action({dataset:{act:"claim80",id:"masterdex"}})');assert(r2('state.items.master===7'));
console.log('PASS 80 full script reload: stock and mission/achievement ledgers survive bootstrap, no duplicate grant.');
