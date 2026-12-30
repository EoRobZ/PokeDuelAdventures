const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert');
const root=path.resolve(process.argv[2]);
function boot(initial=null,sessionEntries=[]){
const els=new Map(),timers=new Map(),local=new Map(initial?[initial]:[]),listeners={},session=new Map(sessionEntries);let timerId=1;
class FakeClassList{add(){}remove(){}toggle(){}contains(){return false}}
class FakeEl{constructor(id=''){this.id=id;this.innerHTML='';this.textContent='';this.dataset={};this.style={setProperty(){}};this.classList=new FakeClassList();this.value='';this.checked=false;this.disabled=false;this.files=[];this.scrollTop=0;this.selectionStart=0;this.selectionEnd=0;this.events={};this.open=false;this.type='password';if(id==='login111'){this.showModal=()=>{this.open=true;};this.close=()=>{this.open=false;};}}addEventListener(k,f){(this.events[k]??=[]).push(f);}fire(k){for(const f of this.events[k]||[])f({preventDefault(){}});}focus(){}setSelectionRange(){}click(){}closest(){return null}setAttribute(){}getAttribute(){return null}removeAttribute(){}querySelector(){return null}querySelectorAll(){return []}}
const document={hidden:false,body:new FakeEl('body'),getElementById(id){if(!els.has(id))els.set(id,new FakeEl(id));return els.get(id)},querySelectorAll(){return []},querySelector(){return null},addEventListener(k,f){(listeners[k]??=[]).push(f)},createElement(){return new FakeEl()},};
class Image{set src(v){this._src=v;}get src(){return this._src}}
class Audio{constructor(src){this.src=src;this.paused=true;this.volume=1;}play(){this.paused=false;return Promise.resolve();}pause(){this.paused=true;}addEventListener(){}}
const ctx={console,document,sessionStorage:{getItem:k=>session.get(k)||null,setItem:(k,v)=>session.set(k,v)},window:{addEventListener(){}},Image,Audio,localStorage:{getItem:k=>local.get(k)||null,setItem:(k,v)=>local.set(k,v),removeItem:k=>local.delete(k)},setTimeout:(fn,delay=0)=>{const id=timerId++;timers.set(id,{fn,delay});return id},clearTimeout:id=>timers.delete(id),setInterval:()=>0,clearInterval:()=>{},Date,Math,JSON,Object,Array,Set,Map,Number,String,Boolean,RegExp,Error,Blob,URL,Intl,performance:{now:()=>0},confirm:()=>true};
ctx.global=ctx;ctx.globalThis=ctx;vm.createContext(ctx);
const scripts=[...fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
for(const f of scripts)vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx,{filename:f});
const run=s=>vm.runInContext(s,ctx);

return {run,timers,local,listeners,els,session};}



const key='pokemon-lacos-hibrido-01-v1';
const shotNames=['victory','silence','departure','absence','promise'],poses=['classic','shock','shock','grief','resolve'];
const step=(ctx,id)=>{const t=ctx.timers.get(id);assert(t,'missing timer '+id);ctx.timers.delete(id);t.fn()};
function choose(n){const c=boot();c.els.get('loginGuest111').fire('click');assert(c.els.get('modal').innerHTML.includes('FINAL MUNDIAL')&&!c.els.get('modal').innerHTML.includes('storyMode97'));assert(c.run('state.story97.canonical128&&state.story97.mode==="cinematic"'));c.run('action({dataset:{act:"story97Skip"}})');assert(c.els.get('modal').innerHTML.includes('starter-grid97')&&!c.els.get('modal').innerHTML.includes('Alterar modo'));c.run('action({dataset:{act:"starter",n:"'+n+'"}})');assert(c.run('state.story97.starterUid===state.team[0].uid'));return c;}
const t=choose(4),run=t.run;
assert(run('mission128().includes("MISSÃO DA HISTÓRIA")&&!storyPanel72().includes("Primeira insígnia, companheiro Nv. 20")'));
run('state.campaign.badges=1;state.journey=freshJourney13(state);state.team[0].lv=20;state.team[0].n=5;state.team[0].shiny=true;state.team[0].nickname88="Faísca";state.team[0].hp=maxhp(state.team[0]);const starter128=state.team[0];state.team.push(make(25,20));state.team.push(make(7,20));state.active=state.team[1].uid;state.settings.autoCapture=false;tab="adventure";');
const originalUid=run('state.story97.starterUid');
assert(run('preparedSeparation128()&&!candidateSeparation97()'), 'requires a real qualifying victory');
run('state.box.push(state.team.shift());');
assert(run('!preparedSeparation128()&&!sellable13(starter128)&&!tradeEligible37(starter128)&&mission128().includes("no PC")'));
run('state.team.unshift(state.box.pop());state.team[2].hp=0;');
assert(run('!preparedSeparation128()'));
run('state.team[2].hp=maxhp(state.team[2]);state.training={uid:starter128.uid};');assert(run('!preparedSeparation128()'));run('state.training=null;');
function win(c,important=true){c.run('clearTimeout(timer);timer=null;state.battle={enemy:make(74,12),kind:"wild",journeyNode:true,journeyTrainer:'+important+',journeyEvent:"'+(important?'trainer':'wild')+'",turn:5,paused:false,stages:freshBattleStages12(),weather:"Nublado"};state.battle.enemy.hp=0;endBattle(true);');}
win(t,false);assert(run('!state.story97.separated&&!state.story97.separationReady128'));
run('tab="quests";showModal("<h1>Outra atividade</h1>")');win(t,true);
assert(run('state.story97.separationReady128&&!state.story97.separated&&!window.PokemonLacosStory128.auto()'));
assert(run('timer!==null'));assert(t.els.get('modal').innerHTML.includes('Outra atividade'));
run('closeModal();tab="adventure";schedule()');
assert(run('state.story97.separated&&state.story97.absent.mon.uid===starter128.uid&&state.team.length===2&&window.PokemonLacosStory128.auto()'));
assert(run('!state.team.some(p=>p.uid===starter128.uid)&&!state.box.some(p=>p.uid===starter128.uid)&&!state.battle&&timer===null&&valid(state)'));
const escrow=run('JSON.stringify(state.story97.absent.mon)');
assert(run('sceneSnapshot128().n===5&&sceneSnapshot128().shiny&&sceneSnapshot128().name==="Faísca"&&sceneSnapshot128().uid===starter128.uid'));
assert(run('!return97(true)&&!queueReturn97(true)&&!protection97().includes("Reencontro assistido")'));
let sceneTimer=run('cinemaTimer128');assert(t.timers.has(sceneTimer));assert.equal(t.timers.get(sceneTimer).delay,3800);
run('schedule();watchRuntime77()');assert.equal(run('cinemaTimer128'),sceneTimer);
for(let i=0;i<5;i++){
 const h=t.els.get('modal').innerHTML;assert(h.includes('assets/story127/'+shotNames[i]+'.webp'));assert(h.includes((i===0?'assets/profile/painted112/':'assets/story127/')+poses[i]+'.webp'));assert(h.includes('Faísca'));assert.equal(h.includes('assets/pokemon/5.png'),i<3);
 if(i<4)step(t,run('cinemaTimer128'));else break;
}
assert(run('beat97===4&&sceneSnapshot128().beat===4'));const absentSave=t.local.get(key);
const reload=boot([key,absentSave],[...t.session]);
assert(reload.run('state.story97.absent.mon.uid===state.story97.starterUid&&window.PokemonLacosStory128.auto()&&beat97===4'));
assert.equal(reload.run('JSON.stringify(state.story97.absent.mon)'),escrow);
step(reload,reload.run('cinemaTimer128'));assert(reload.run('!window.PokemonLacosStory128.auto()&&sceneSnapshot128().status==="seen"&&timer!==null'));
assert.equal(reload.run('JSON.stringify(state.story97.absent.mon)'),escrow);
reload.run('state.campaign.badges=8;state.campaign.league=5;state.journey=freshJourney13(state);state.battle=null;busy=false;centerVisit=null;tab="adventure";schedule()');
assert(reload.run('state.story97.absent&&!state.story97.returnPending&&!finalReady97()'));
reload.run('action({dataset:{act:"story97Return"}})');assert(reload.run('opened97==="reunion"&&state.story97.absent'));
reload.run('action({dataset:{act:"story97Skip"}});schedule()');assert(reload.run('state.story97.returned&&!state.story97.absent&&state.team.some(p=>p.uid===state.story97.starterUid)&&finalReady97()'));
assert.equal(reload.run('JSON.stringify(state.team.find(p=>p.uid===state.story97.starterUid))'),escrow);
reload.run('state.team.find(p=>p.uid===state.story97.starterUid).n=6;openStory97("separation")');
assert(reload.els.get('modal').innerHTML.includes('assets/pokemon/5.png'));
assert.equal(reload.run('runtime77.errors.length'),0);
console.log('PASS 128: canonical startup/mission, actual UID with changed leader and evolved shiny nickname, no PC/reserved/lone removal, important battle trigger, pending overlay safety, five exact art/pose shots, save/reload at shot 5, post-League reunion queue and historical replay.');
for(const n of [1,7,25]){
 const c=choose(n);c.run('state.campaign.badges=8;state.campaign.league=5;state.journey=freshJourney13(state);state.team[0].lv=20;state.team[0].hp=maxhp(state.team[0]);state.team.push(make(16,20),make(19,20));state.active=state.team[1].uid;tab="adventure";');
 assert(c.run('!finalReady97()&&!finaleQueueEligible108()&&mission128().includes("Primeiro Laço".toUpperCase())'));
 win(c,true);assert(c.run('state.story97.separated&&sceneSnapshot128().uid===state.story97.starterUid&&sceneSnapshot128().n===state.story97.absent.mon.n&&window.PokemonLacosStory128.auto()'));
 c.run('action({dataset:{act:"story97Skip"}})');assert(c.run('!window.PokemonLacosStory128.auto()&&state.story97.absent&&timer!==null'));
}
const pending=choose(4);pending.run('state.campaign.badges=8;state.campaign.league=5;state.journey=freshJourney13(state);state.team[0].lv=20;state.team[0].hp=maxhp(state.team[0]);state.team.push(make(16,20),make(19,20));tab="adventure";');win(pending,true);
pending.run('action({dataset:{act:"story97Skip"}});tab="team";queueReturn97(false);');
assert(pending.run('state.story97.absent&&state.story97.returnPending&&JSON.parse(localStorage.getItem(KEY)).story97.returnPending'));
pending.run('tab="adventure";schedule()');assert(pending.run('state.story97.returned&&!state.story97.absent&&!state.story97.returnPending'));
const missing=choose(7);missing.run('state.team[0].uid="invalidreplacement";state.active=state.team[0].uid;safeCanonical128()');assert(missing.run('state.story97.mode==="journal"&&!state.story97.canonical128'));
console.log('PASS 128: all four original families, post-League fallback important encounters, skip keeps narrative/escrow, no finale queue bypass, invalid UID degrades safely.');
