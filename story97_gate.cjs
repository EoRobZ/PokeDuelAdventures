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
assert(run('$("modal").innerHTML.includes("FINAL MUNDIAL")&&!$("modal").innerHTML.includes("storyMode97")'));
run('action({dataset:{act:"storyMode97",id:"cinematic"}});');
assert(run('$("modal").innerHTML.includes("FINAL MUNDIAL")'));
run('action({dataset:{act:"story97Next"}});action({dataset:{act:"story97Next"}});action({dataset:{act:"story97Next"}});');
assert(run('$("modal").innerHTML.includes("flight97")'));
run('action({dataset:{act:"story97Next"}});');
assert(run('$("modal").innerHTML.includes("TRANSMISSÃO INTERROMPIDA")'));
run('action({dataset:{act:"story97Next"}});action({dataset:{act:"story97Finish"}});');
assert(run('$("modal").innerHTML.includes("Seu primeiro laço")'));
run('action({dataset:{act:"starter",n:"4"}});');
assert(run('state.team.length===1&&state.story97.mode==="cinematic"&&state.story97.starterUid===state.team[0].uid'));
run('state.team[0].lv=20;state.team[0].hp=maxhp(state.team[0]);state.campaign.badges=1;state.journey=freshJourney13(state);state.battle=null;busy=false;tab="adventure";');
assert(run('!candidateSeparation97()'));
run('state.team.push(make(25,20));state.team[0].nickname88="Brasa";state.team[0].bond=155;state.favorites=[state.story97.starterUid];state.locked24=[state.story97.starterUid];state.tactics39.presets[0]=state.team.map(p=>p.uid);state.profile.favorite=state.story97.starterUid;state.battle={enemy:make(74,12),kind:"wild",journeyNode:true,journeyTrainer:true,journeyEvent:"trainer",turn:5,paused:false,stages:freshBattleStages12(),weather:"Nublado"};state.battle.enemy.hp=0;const originalUid97=state.story97.starterUid;endBattle(true);');
assert(run('state.story97.separated&&state.story97.absent.mon.uid===originalUid97&&state.team.length===1&&state.story97.absent.mon.nickname88==="Brasa"&&valid(state)'));
const exact=run('JSON.stringify(state.story97.absent.mon)');
run('save();state=normalize(JSON.parse(localStorage.getItem(KEY)));');
assert.equal(run('JSON.stringify(state.story97.absent.mon)'),exact);
assert(run('storyPanel72().includes("Laços interrompidos")&&storyPanel72().includes("Reencontro assistido")'));
run('state.campaign.badges=8;state.campaign.league=5;state.journey=freshJourney13(state);state.journey.paused=true;state.settings.chain=false;state.route="hidden";state.battle=null;busy=false;centerVisit=null;tab="quests";');
assert(run('return97(false)&&state.story97.returned&&state.team[0].uid===originalUid97&&state.team[0].nickname88==="Brasa"&&state.locked24.includes(originalUid97)&&state.favorites.includes(originalUid97)'));
assert.equal(run('JSON.stringify(state.team[0])'),exact);
assert(run('finalReady97()&&startFinal97()&&state.battle.enemy.n===65&&state.battle.journeyTrainer'));
run('const balls97=state.items.ball;capture("ball");');assert(run('state.items.ball===balls97&&state.battle.storyFinal97'));
const progress=run('state.journey.progress'),route=run('state.story97.finalAttempts');
for(let phase=0;phase<4;phase++){assert(run('state.battle.storyFinal97.phase99==='+phase));run('state.battle.enemy.hp=0;endBattle(true);');}
assert(run('state.story97.finalWon&&!state.battle&&!state.journey.paused&&state.settings.chain&&state.journey.progress==='+progress+'&&state.campaign.league===5'));
assert(run('storyPanel72().includes("O Vale volta a ouvir")&&!finalReady97()'));
run('state=blank();state.team=[make(7,35),make(25,35)];state.active=state.team[0].uid;state.campaign.badges=4;delete state.story97;state.journey=freshJourney13(state);const oldTeam97=JSON.stringify(state.team);state.battle=null;busy=false;initStory97();');
assert(run('state.story97.mode==="journal"&&!candidateSeparation97()&&JSON.stringify(state.team)===oldTeam97'));
console.log('PASS 97: actual starter flow, TV beats, no single-team separation, real KO trigger, exact escrow and restoration, capture guard, final battle completion, old save safe.');
// Edge: full team and PC; original absent object remains in escrow, never overwritten.
run('state=blank();state.team=[make(4,20),make(25,20)];state.active=state.team[0].uid;state.story97={version:1,mode:"cinematic",starterUid:state.team[0].uid,read:[],introDone:true,separated:false,absent:null,returned:false,finalWon:false};state.campaign.badges=1;state.journey=freshJourney13(state);state.battle=null;busy=false;centerVisit=null;tab="adventure";state.team[0].nickname88="Volta";separate97();for(let i=state.team.length;i<6;i++)state.team.push(make(16,10));state.box=Array.from({length:1000},(_,i)=>{const p=make(19,5);p.uid="pcfull97"+i;return p});const held97=JSON.stringify(state.story97.absent.mon);');
assert(run('!return97(true)&&state.box.length===1000&&state.team.length===6&&JSON.stringify(state.story97.absent.mon)===held97'));
run('state.box.pop();return97(true);');
assert(run('state.box.length===1000&&state.team.length===6&&state.box.at(-1).nickname88==="Volta"&&state.story97.returnPlace==="box"'));
// Reload entire app from a legitimately absent-companion save.
run('state=blank();state.team=[make(4,20),make(25,20)];state.active=state.team[0].uid;state.story97={version:1,mode:"cinematic",starterUid:state.team[0].uid,read:["prologue"],introDone:true,separated:false,absent:null,returned:false,finalWon:false};state.campaign.badges=1;state.journey=freshJourney13(state);state.battle=null;busy=false;centerVisit=null;tab="adventure";state.team[0].nickname88="Eco";separate97();save();');
const rawAbsent=run('JSON.stringify(state.story97.absent.mon)');
const ctx2={...ctx,window:{addEventListener(){}}};ctx2.global=ctx2;ctx2.globalThis=ctx2;vm.createContext(ctx2);
for(const f of scripts)vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx2,{filename:f});
const r2=s=>vm.runInContext(s,ctx2);
assert(r2('state.story97.mode==="cinematic"&&state.story97.separated&&state.team.length===1'));
assert.equal(r2('JSON.stringify(state.story97.absent.mon)'),rawAbsent);
assert(r2('valid(state)&&return97(true)&&state.team.some(p=>p.nickname88==="Eco")'));
console.log('PASS 97: full collection no loss, restore to PC when full, fresh script bootstrap of absent companion and safe recovery.');
// Actual final combat driven by scheduled callbacks, not a synthetic KO.
run('state=blank();state.team=[make(150,100),make(143,100),make(94,100),make(149,100),make(6,100),make(9,100)];state.active=state.team[0].uid;state.campaign.badges=8;state.campaign.league=5;state.journey=freshJourney13(state);state.journey.paused=true;state.settings.chain=false;state.settings.autoCapture=true;state.route="hidden";state.battle=null;busy=false;centerVisit=null;tab="quests";initStory97();action({dataset:{act:"story97Final"}});');
let callbacks97=0;
while(run('!!state.battle')&&callbacks97++<1200){
 const id=run('busy?battleActionTimer12:timer'),t=timers.get(id);
 assert(t,'story finale scheduler stopped at '+run('JSON.stringify({busy,turn:state.battle.turn,paused:state.battle.paused})'));
 timers.delete(id);t.fn();
}
assert(run('!state.battle&&state.story97.finalWon&&!state.journey.paused&&state.settings.chain&&state.journey.progress===0'),run('JSON.stringify({story:state.story97,turn:state.battle?.turn})'));
console.log('PASS 97: actual automatic finale through '+callbacks97+' scheduler callbacks with no campaign progress change.');
// Final confrontation can be reloaded while in progress without becoming a capturable wild encounter.
run('state=blank();state.team=[make(150,100),make(143,100)];state.active=state.team[0].uid;state.campaign.badges=8;state.campaign.league=5;state.journey=freshJourney13(state);state.journey.paused=true;state.settings.chain=false;state.route="hidden";state.battle=null;busy=false;centerVisit=null;tab="quests";initStory97();startFinal97();state.battle.enemy.hp-=17;save();');
const finalHp=run('state.battle.enemy.hp');
const ctx3={...ctx,window:{addEventListener(){}}};ctx3.global=ctx3;ctx3.globalThis=ctx3;vm.createContext(ctx3);
for(const f of scripts)vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx3,{filename:f});
const r3=s=>vm.runInContext(s,ctx3);
assert(r3('valid(state)&&state.battle.storyFinal97&&state.battle.journeyTrainer&&state.battle.enemy.hp==='+finalHp));
for(let phase=0;phase<4;phase++)r3('state.battle.enemy.hp=0;endBattle(true);');
assert(r3('state.story97.finalWon&&!state.journey.paused&&state.settings.chain&&state.journey.progress===0'));
console.log('PASS 99: in-progress four-phase finale persists and still excludes capture after fresh app bootstrap.');
// Backward compatibility: 0.98 finale already in battle was a single Mewtwo encounter.
r3('state.story97.finalWon=false;state.battle=null;state.team.forEach(p=>p.hp=maxhp(p));startFinal97();delete state.battle.storyFinal97.phase99;state.battle.enemy=make(150,98,false);save();state.battle.enemy.hp=0;endBattle(true)');
assert(r3('state.story97.finalWon&&!state.battle'));
console.log('PASS 99: legacy 0.98 single-phase final still completes.');
// Queued return is usable during combat, cancelable and persisted; executes at safe boundary only.
run('state=blank();state.team=[make(4,20),make(25,20)];state.active=state.team[0].uid;state.story97={version:1,mode:"cinematic",starterUid:state.team[0].uid,read:[],introDone:true,separated:false,absent:null,returned:false,finalWon:false};state.campaign.badges=1;state.journey=freshJourney13(state);state.battle=null;busy=false;centerVisit=null;tab="adventure";separate97();state.battle={enemy:make(19,8),kind:"wild",journeyNode:true,journeyTrainer:false,journeyEvent:"wild",turn:2,paused:false,stages:freshBattleStages12(),weather:"Nublado"};action({dataset:{act:"story97Return"}});');
assert(run('state.story97.returnPending&&state.story97.absent&&state.battle&&protection97().includes("Cancelar pedido")'));
run('action({dataset:{act:"story97CancelReturn"}});');assert(run('!state.story97.returnPending&&state.story97.absent&&state.battle'));
run('action({dataset:{act:"story97Return"}});save();state=normalize(JSON.parse(localStorage.getItem(KEY)));');
assert(run('state.story97.returnPending&&state.story97.absent&&state.battle'));
run('state.battle.enemy.hp=0;endBattle(true);');
assert(run('!state.story97.absent&&!state.story97.returnPending&&state.story97.returned&&state.team.length===2'));
console.log('PASS 97: return request during battle, cancel, persisted queue, automatic safe return after battle.');
// Phase transition retains the same fight ledger, HP and campaign state; no intermediate payout.
run('state=blank();state.team=[make(150,100),make(143,100)];state.active=state.team[0].uid;state.campaign.badges=8;state.campaign.league=5;state.journey=freshJourney13(state);state.journey.paused=true;state.route="hidden";state.battle=null;busy=false;centerVisit=null;tab="quests";startFinal97();');
assert(run('arena().includes("santuario99.webp")&&arena().includes("Fase 1/4")'));
const beforeMoney99=run('state.money'), beforeWins99=run('state.stats.wins');
run('state.team[0].hp-=21;state.battle.turn=5;state.battle.aiItemLedger95={allyUsed:1,enemyUsed:1,enemyLeft:{potion:0},lastAllyTurn:3,lastEnemyTurn:4};state.battle.enemy.hp=0;endBattle(true);');
assert(run('state.battle.storyFinal97.phase99===1&&state.battle.enemy.n===94&&state.battle.turn===5&&state.battle.aiItemLedger95.allyUsed===1&&state.team[0].hp===maxhp(state.team[0])-21&&state.money==='+beforeMoney99+'&&state.stats.wins==='+beforeWins99));
assert(run('arena().includes("Fase 2/4")&&arena().includes("Alakazam")'));
run('state.team.forEach(p=>p.hp=0);endBattle(false);');
assert(run('!state.battle&&!state.story97.finalWon&&state.campaign.league===5&&state.journey.progress===0&&state.journey.paused&&state.money==='+beforeMoney99));
console.log('PASS 99: real arena/phase UI, persistent HP/item ledger, no intermediate reward and safe loss.');
