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

run('state=blank();state.team=[make(6,60),make(7,60),make(25,60)];state.active=state.team[0].uid;state.money=5000;state.settings.autoCapture=false;state.settings.chain=true;busy=false;tab="adventure";state.campaign.badges=3;state.journey=freshJourney13(state);ensureProfile();state.profile.name="Robson & <Vale>";');
function strip() {return run('arena()')}
function assertPresent(kind,label) {
 const d=JSON.parse(run('JSON.stringify(rivalDescriptor112())'));
 assert.equal(d.kind,kind);assert.equal(d.label,label);
 let html=strip();assert.equal((html.match(/id="duelStrip112"/g)||[]).length,1);
 assert(html.indexOf('id="duelStrip112"')<html.indexOf('<div class="arena '));
 assert(html.includes('Robson &amp; &lt;Vale&gt;'));
 assert(html.includes('duel-player112')&&html.includes('duel-rival112'));
 assert(html.includes('battle-hud')&&html.includes('stage-actor ally')&&html.includes('stage-actor enemy'));
 assert(!html.includes('class="route-portrait86"'));
 assert(!html.includes('assets/trainers/kanto/rocketgrunt'));
 assert(html.includes('assets/ui/rivals112/'+d.art+'.webp'));
 assert(fs.existsSync(path.join(root,'assets/ui/rivals112/'+d.art+'.webp')));
 const stable=run('JSON.stringify(state)');
 run('rivalDescriptor112();rivalStrip112(rivalDescriptor112());');
 assert.equal(run('JSON.stringify(state)'),stable,'presentation itself must be read-only');
 return d;
}
run('state.journey.progress=1;state.journey.nodes[1]={index:1,type:"battle",event:"trainer",routeId:stageDescriptor13().routes[0],done:false};addBattleNode13(state.journey.nodes[1]);');
assert(run('state.battle.routeTrainer86&&state.battle.journeyTrainer'));
let d=JSON.parse(run('JSON.stringify(rivalDescriptor112())'));
assertPresent(d.kind,d.label);
run('state.battle.routeTrainer86.rocket=true;state.battle.routeTrainer86.name="Recruta Rocket";state.battle.routeTrainer86.art="rocketgrunt-f";');
d=assertPresent('rocket','EQUIPE ROCKET');assert.equal(d.art,'rocket');
let total=d.total;assert(total>1);
run('state.battle.aiRoster75.defeated=[1];');
assert.equal(run('rivalDescriptor112().defeated.length'),1);
assert(strip().includes('1/'+total+' derrotados'));
run('state.battle=null;state.journey.progress=2;state.journey.nodes[2]={index:2,type:"battle",event:"wild",routeId:stageDescriptor13().routes[0],done:false};addBattleNode13(state.journey.nodes[2]);');
assert(!run('rivalDescriptor112()'));assert(!strip().includes('duelStrip112'));
run('state.battle.storyFinal97={};state.battle.journeyTrainer=true;');assert(!run('rivalDescriptor112()'));
run('state.battle=null');assert(!strip().includes('duelStrip112'));
run('state=blank();state.team=[make(6,80),make(25,80),make(4,80)];state.active=state.team[0].uid;state.settings.autoCapture=false;state.settings.chain=true;state.tactics39.prep=false;state.journey=freshJourney13(state);busy=false;centerVisit=null;tab="adventure";ensureProfile();state.profile.name="Robson & <Vale>";');
for(let i=0;i<13;i++){
 run('const d112'+i+'=stageDescriptor13();d112'+i+'.routes.forEach((id,k)=>state.routeWins[id]=d112'+i+'.goals[k]);state.journey.progress=state.journey.total;state.journey.paused=false;state.settings.chain=true;startCampaignChallenge13();');
 const g=JSON.parse(run('JSON.stringify(campaignBattle(state.battle))'));
 const actual=assertPresent(i<8?'gym':i===12?'rival':'league',i<8?'LÍDER DE GINÁSIO':i===12?'RIVAL · FINAL DA LIGA':'ELITE DA LIGA');
 assert.equal(actual.name,g.leader);assert.equal(actual.total,g.team.length);
 let count=0;while(run('!!state.battle')&&count++<8)run('state.battle.enemy.hp=0;endBattle(true);');
 assert(run('!state.battle&&state.campaign.badges==='+Math.min(8,i+1)+'&&state.campaign.league==='+Math.max(0,i+1-8)),i);
}
assert(!run('rivalDescriptor112()'));assert(!strip().includes('duelStrip112'));
run('state.team.forEach(p=>p.hp=maxhp(p));state.battle=null;busy=false;centerVisit=null;tab="adventure";queueRematch103(0);');
assert(run('!!rematchRun103()'));
d=assertPresent('gym','REVANCHE · LÍDER');assert.equal(d.name,'Brock');
run('state.battle.enemy.hp=0;endBattle(true);');
assert(run('rivalDescriptor112().defeated.length===1'));
assertPresent('gym','REVANCHE · LÍDER');
assert.equal(run('runtime77.errors.length'),0);
console.log('PASS 112: actual route, Rocket role, active/defeated status, 13 real campaign opponents incl Rival, wild and narrative excluded, preserved Pokémon actors/HUD, escaped names, exact local assets and pure presentation, all badges/liga advanced, rematch phase count.');
