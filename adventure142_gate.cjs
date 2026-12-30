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


run('weather=()=>"Nublado";state=blank();state.team=[make(6,100),make(9,100),make(3,100),make(25,100),make(94,100),make(130,100)];state.active=state.team[0].uid;state.campaign.badges=8;state.campaign.league=5;state.stats.wins=500;state.money=1000000;state.settings.autoCapture=false;state.captureRules16.autoRestock=false;state.items.ball=100;state.items.great=100;state.items.ultra=100;state.route="hidden";state.journey=freshJourney13(state);state.journey.progress=31;state.journey.nodes.slice(0,31).forEach(n=>n.done=true);state.events85.epoch=Date.now();state.events85.news={period:0,route:"lake",n:93};state.events85.active=150;state.seen=Array.from({length:151},(_,i)=>i+1);state.story97.mode="journal";state.story97.read=STORY97_IDS.slice(0,9);state.story97.returned=true;raidState124().last={n:150,outcome:"defeat",text:"A equipe foi derrotada na travessia. O guardião permanece em seu refúgio.",shiny:false};busy=false;tab="adventure";save();requestInvestigation91(0);');
assert(run('activeInvestigation91()&&investigation91().n===93&&investigation91().returnProgress===31'));
run('investigation91().encounters=65;investigation91().targetSeen=22;investigation91().captures=1;save();render()');
let h=run('adventure()');
assert(h.includes('Procurando Haunter Shiny')&&h.includes('data-news-until91')&&h.includes('Campanha guardada · 31/48 etapas'));
assert(h.includes('>65</b><small>Encontros')&&h.includes('>22</b><small>Haunter encontrados')&&h.includes('>1</b><small>Capturas'));
const d=h.indexOf('id="diario142"'),arena=h.indexOf('stage-card arena-card55'),hunt=h.indexOf('investigation-hud91 hunt142');
assert(hunt>=0&&hunt<arena&&arena<d);
assert(h.includes('Diário do Vale')&&h.includes('diary-count142">4</span>'));
for(const needle of ['DIÁRIO DA INVESTIGAÇÃO','Torre dos Ecos · três graus','O último chamado','O núcleo do silêncio','data-act="raidDismiss124"','data-tab="progression"','data-act="openStoryBoard97"','data-act="openEvents85"'])assert(h.indexOf(needle)>d,needle);
assert(h.indexOf('data-act="returnInvestigation91"')<arena);
assert(!h.includes('class="diary142" open'));
run('action({dataset:{act:"openDiary142"}})');
assert(run('adventure()').includes('class="diary142" open'));
for(const f of listeners.toggle||[])f({target:{id:'diario142',open:false}});
assert(!run('adventure()').includes('class="diary142" open'));
const before=run('JSON.stringify(state)');run('adventure();adventure()');assert.equal(run('JSON.stringify(state)'),before);
run('action({dataset:{act:"raidDismiss124"}})');
assert(run('!raidState124().last&&activeInvestigation91()&&state.journey.progress===31'));
h=run('adventure()');assert(h.includes('diary-count142">3</span>')&&!h.includes('DIÁRIO DA INVESTIGAÇÃO'));
run('raidFailure124=true');h=run('adventure()');assert(h.indexOf('Checkpoint da raid protegido')<h.indexOf('stage-card arena-card55')&&h.indexOf('raidRetry124')<h.indexOf('stage-card arena-card55'));run('raidFailure124=false');
run('towerState100().queued="bronze"');h=run('adventure()');assert(h.indexOf('Próximo destino: Torre dos Ecos')<h.indexOf('stage-card arena-card55')&&h.indexOf('towerCancel100')<h.indexOf('stage-card arena-card55'));run('towerState100().queued=null');
run('investigation91().returnRequested=true');h=run('adventure()');assert(h.includes('Retornando após encontro')&&/data-act="returnInvestigation91" disabled/.test(h));run('investigation91().returnRequested=false');
run('requestReturn91();schedule()');
assert(run('!investigation91()&&state.journey.progress===31'));
const css=fs.readFileSync(path.join(root,'adventure142.css'),'utf8'),index=fs.readFileSync(path.join(root,'index.html'),'utf8');
assert(css.includes('body[data-view="minigames"]{--page-icon65')&&css.includes('assets/ui/arcade130/crest.svg'));
assert(css.includes('body[data-view="patrols"]{--page-icon65')&&css.includes('assets/ui/patrol142/crest.svg'));
assert(index.includes('assets/ui/patrol142/crest.svg')&&fs.existsSync(path.join(root,'assets/ui/patrol142/crest.svg'))&&fs.existsSync(path.join(root,'assets/ui/arcade130/crest.svg')));
assert(index.indexOf('adventure142.css')>index.indexOf('mobile120.css'));
assert(css.includes('body[data-view="adventure"] #main>.diary142{order:21}'));
console.log("PASS 142: screenshot fixture 4 secondary notices collapsed below arena; real active Haunter hunt counts and return unchanged; diary open/close, dismiss, urgent checkpoint and pending departure remain above; CSS and both menu/page icon assets verified.");
