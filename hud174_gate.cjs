const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert');
const root=path.resolve(process.argv[2]),v=Number(path.basename(root).replace('base',''));
const els=new Map(),timers=new Map(),local=new Map(),listeners={};let timerId=1;
class FakeClassList{add(){}remove(){}toggle(){}contains(){return false}}
class FakeEl{constructor(id=''){this.id=id;this.innerHTML='';this.textContent='';this.dataset={};this.style={setProperty(){}};this.classList=new FakeClassList();this.value='';this.checked=false;this.disabled=false;this.files=[];this.scrollTop=0;this.selectionStart=0;this.selectionEnd=0;}addEventListener(){}focus(){}setSelectionRange(){}click(){}closest(){return null}setAttribute(){}getAttribute(){return null}removeAttribute(){}querySelector(){return null}querySelectorAll(){return []}}
const document={hidden:false,body:new FakeEl('body'),getElementById(id){if(!els.has(id))els.set(id,new FakeEl(id));return els.get(id)},querySelectorAll(){return []},querySelector(){return null},addEventListener(k,f){(listeners[k]??=[]).push(f)},createElement(){return new FakeEl()},};
class Image{set src(v){this._src=v;}get src(){return this._src}}
class Audio{constructor(src){this.src=src;this.paused=true;this.volume=1;}play(){this.paused=false;return Promise.resolve();}pause(){this.paused=true;}addEventListener(){}}
const ctx={console,document,window:{innerWidth:1366,innerHeight:768,addEventListener(){},matchMedia(){return {matches:this.innerWidth<=900||(this.innerWidth<=1200&&this.innerHeight<=600&&this.innerWidth>this.innerHeight)}}},Image,Audio,localStorage:{getItem:k=>local.get(k)||null,setItem:(k,v)=>local.set(k,v),removeItem:k=>local.delete(k)},setTimeout:(fn,delay=0)=>{const id=timerId++;timers.set(id,{fn,delay});return id},clearTimeout:id=>timers.delete(id),setInterval:()=>0,clearInterval:()=>{},Date,Math,JSON,Object,Array,Set,Map,Number,String,Boolean,RegExp,Error,Blob,URL,Intl,performance:{now:()=>0},confirm:()=>true};
ctx.global=ctx;ctx.globalThis=ctx;vm.createContext(ctx);
const scripts=[...fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
for(const f of scripts)vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx,{filename:f});
const run=s=>vm.runInContext(s,ctx);



function reset(party=[6,25,131,94,65,149],levels=80){
 run(`state=blank();state.team=${JSON.stringify(party)}.map((n,i)=>{const p=make(n,${levels},n===131);p.uid="hud174mon"+i;return p});state.active=state.team[0].uid;state.story97.starterUid=state.active;state.settings.autoCapture=false;state.settings.chain=false;state.journey=freshJourney13(state);state.journey.paused=true;state.campaign.badges=3;state.journey=freshJourney13(state);state.journey.paused=true;state.speed=1;busy=false;centerVisit=null;tab="adventure";captureFx15=null;clearTimeout(timer);timer=null;clearTimeout(battleActionTimer12);battleActionTimer12=null;clearTimeout(captureTimer15);captureTimer15=null;ensureProfile();save();render();`);
}
const html=()=>run('arena()');
const partyHtml=h=>h.match(/<aside id="arena-party174"[\s\S]*?<\/aside>/)?.[0]||'';
const slots=h=>[...partyHtml(h).matchAll(/<li class="([^"]+)" id="arena-slot174-(\d+)"([^>]*)>([\s\S]*?)<\/li>/g)].map(x=>({classes:x[1],i:+x[2],attrs:x[3],body:x[4]}));
const action=(act,more={})=>run('action('+JSON.stringify({dataset:{act,...more}})+')');
function spawn(event='wild'){
 run(`state.journey.progress=2;state.journey.nodes[2]={index:2,type:"battle",event:${JSON.stringify(event)},routeId:stageDescriptor13().routes[0],done:false};addBattleNode13(state.journey.nodes[2]);`);
 assert(run('!!state.battle'));
}
reset();
assert(!html().includes('hud-compact174'));assert(run('rightPanel().includes("party-panel55")'));
spawn();
assert(run('state.battle.kind==="wild"&&!state.battle.journeyTrainer'));
run('state.battle.paused=false;state.battle.enemy=make(127,98);state.battle.enemy.uid="enemyhud174";state.team[2].nickname88="Lápis & Luz";state.team[2].hp=Math.max(1,Math.floor(maxhp(state.team[2])*.48));state.team[3].hp=1;state.team[3].status={kind:"poison",turns:3};state.team[4].hp=0;state.box=[make(1,10)];save();render()');
let h=html(),ss=slots(h);
assert(h.includes('hud-compact174')&&h.includes('data-hud174="1"'));assert.equal(ss.length,6);
assert.equal(ss.filter(x=>x.classes.includes('current174')).length,1);assert(ss[0].attrs.includes('data-hud-uid174="hud174mon0"')&&ss[0].attrs.includes('aria-current="true"'));
assert(ss[2].classes.includes('shiny174')&&ss[2].attrs.includes('Lápis &amp; Luz')&&ss[2].attrs.includes('Shiny')&&ss[2].body.includes('background-position:66.666667%'));
assert(ss[2].body.includes('data-health174="warning"'));assert(ss[3].body.includes('data-health174="danger"')&&ss[3].body.includes('compact-condition174')&&ss[3].attrs.includes('envenenado'));
assert(ss[4].classes.includes('down174')&&ss[4].body.includes('style="width:0.0%"')&&ss[4].attrs.includes('Desmaiado'));
assert(!partyHtml(h).includes('data-act=')&&!partyHtml(h).includes('button')&&!partyHtml(h).includes('Bulbasaur'));
assert.equal([...h.matchAll(/role="progressbar" aria-label="PV de /g)].length,2);
assert(h.includes('battle-hud-player18')&&h.includes('battle-hud-opponent18')&&h.includes('data-scale89="6"')&&h.includes('data-scale89="127"')&&h.includes('data-arena-file20="assets/scenery/'));
assert(!h.includes('duelStrip112')&&!h.includes('trainer-field61'));
for(const m of [...partyHtml(h).matchAll(/assets\/pokemon\/(\d+)\.png/g)])assert(fs.existsSync(path.join(root,m[0])));
const saved=run('JSON.stringify(state)'),timerBefore=run('timer'),count=timers.size;
for(let i=0;i<3;i++)html();
assert.equal(run('JSON.stringify(state)'),saved);assert.equal(run('timer'),timerBefore);assert.equal(timers.size,count);
// A real actor turn updates authoritative health; the rendered strip follows that value.
run('busy=true;state.battle.enemy.hp=maxhp(state.battle.enemy);state.team[0].hp=maxhp(state.team[0]);');
const oldHp=run('state.team[0].hp');let done=false;
for(let i=0;i<6;i++){run('performActor12("enemy",state.battle)');if(run('state.team[0].hp')<oldHp){done=true;break;}}
assert(done,'expected actual enemy action to consume PV');h=html();ss=slots(h);
assert(ss[0].attrs.includes(run('current().hp+"/"+maxhp(current())+" PV"')));
assert(h.includes('arena-feedback112')||h.includes('capture-fx')||h.includes('battle-caption55'));
run('busy=false;state.team[0].hp=0;autoSwitchFainted(state.battle.enemy);render()');
h=html();ss=slots(h);assert(ss[0].classes.includes('down174')&&!ss[0].classes.includes('current174'));
assert.equal(ss.filter(x=>x.classes.includes('current174')).length,1);
const currentUid=run('current().uid');assert(ss.find(x=>x.classes.includes('current174')).attrs.includes('data-hud-uid174="'+currentUid+'"'));
assert(h.includes('aria-label="PV de '+run('esc(monName88(current()))')+'"'));
// Paused shiny and real capture animation preserve the same HUD (no new actions).
run('state.battle.enemy.shiny=true;state.battle.paused=true;state.battle.enemy.hp=1;state.items.ball=10;busy=false;render()');
h=run('adventure()');assert(h.includes('hud-compact174')&&h.includes('encounter69')&&h.includes('data-act="speed"')&&h.includes('data-act="capture"')&&run('state.battle.paused'));
const balls=run('state.items.ball');run('capture("ball")');assert(run('captureFx15?.phase==="throw"&&busy'));
h=html();assert(h.includes('hud-compact174')&&h.includes('capture-fx capture69')&&h.includes('Lançamento'));
assert.equal(run('state.items.ball'),balls); // charge timing remains original, not on the presentation patch
// Original trainer art strip remains outside the compact arena. Teams <6 have true empty slots.
reset([6,25]);spawn('trainer');assert(run('trainerEncounter168(state.battle)'));
h=html();ss=slots(h);assert(h.includes('duelStrip112')&&h.indexOf('duelStrip112')<h.indexOf('hud-compact174'));assert(!h.includes('trainer-field61'));
assert.equal(ss.length,6);assert.equal(ss.filter(x=>x.classes.includes('empty174')).length,4);
assert(h.includes('POKÉMON DO TREINADOR'));const countBefore=run('state.items.ball');assert(!run('capture("ball")'));assert.equal(run('state.items.ball'),countBefore);
assert(run('adventure()').includes('data-act="speed"'));
run('state.battle=null;tab="center";render()');assert(!html().includes('hud-compact174'));assert(!run('$("main").innerHTML.includes("hud-compact174")'));
run('tab="adventure";render()');assert(!html().includes('hud-compact174')&&run('rightPanel().includes("party-panel55")'));
// Real raid route: discover the actual encounter and start the existing checkpoint.
reset([76,112,142,95,65,9],100);
run('state.campaign.badges=8;state.campaign.league=5;state.stats.badges=8;state.seen=Array.from({length:100},(_,i)=>i+1);state.journey=freshJourney13(state);state.journey.progress=2;state.route=state.journey.nodes[2].routeId;state.settings.chain=true;state.captureRules16.masterBallForLegendary=true;state.items.master=1;state.items.ultra=10;state.money=100000;state.battle={kind:"wild",enemy:make(146,100,true),turn:0,paused:false,journeyNode:true,journeyIndex:2,journeyEvent:"legend",events85:{id:146,kind:"legend",routeId:state.route}};state.battle.enemy.uid="legendhud174";state.battle.enemy.ivs={hp:25,atk:27,def:23,spa:31,spd:19,spe:30};state.battle.enemy.hp=maxhp(state.battle.enemy);busy=false;centerVisit=null;tab="adventure";clearTimeout(timer);timer=null;raidFailure124=false;save()');
assert(run('raidDiscover124(state.battle)'));run('raidCurrent124().seed=1234;raidState124().manual=true;save()');assert(run('raidQueue124()'));assert(run('raidInCombat124()'));
h=run('adventure()');assert(!h.includes('hud-compact174')&&h.includes('SEGREDOS DO VALE · RAID REAL'));assert(run('rightPanel().includes("Investigação ativa")'));
assert(run('raidTickReal124()'));assert(!run('adventure().includes("hud-compact174")'));
// Compact CSS keeps the duplicate hidden only when standard arena actually exists,
// avoids an overflowing six-icon column in landscape, and honors Detalhes.
const css=fs.readFileSync(path.join(root,'hud174.css'),'utf8');
assert(css.includes(':has(#main .arena.hud-compact174[data-hud174]) #right .party-panel55{display:none!important}'));
assert(css.includes('orientation:landscape')&&css.includes('grid-template-columns:repeat(2,1fr)')&&css.includes('orientation:portrait'));
assert(css.includes('[data-mobile-hud121="detail"] .arena.hud-compact174 .arena-party174{display:none!important}'));
assert(css.includes('data-theme66="crimson"')&&css.includes('prefers-reduced-motion'));
assert(run('runtime77.errors.length===0'));
console.log('PASS: actual wild render/turn HP/auto-switch, shiny/nickname/status/down/empty/PC separation, real paused capture overlay, trainer art & capture prohibition, center/lobby, actual raid traversal untouched, CSS scoped and responsive; no save/timer mutation.');
