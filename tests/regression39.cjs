const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert');
const root=path.resolve(__dirname,'..');
const els=new Map(), timers=new Map();let timerId=1;
class FakeClassList{add(){}remove(){}toggle(){}contains(){return false}}
class FakeEl{constructor(id=''){this.id=id;this.innerHTML='';this.textContent='';this.dataset={};this.style={setProperty(){}};this.classList=new FakeClassList();this.value='';this.checked=false;this.disabled=false;this.files=[];this.scrollTop=0;this.selectionStart=0;this.selectionEnd=0;}addEventListener(){}focus(){}setSelectionRange(){}click(){}closest(){return null}setAttribute(){}getAttribute(){return null}removeAttribute(){}}
const document={hidden:false,body:new FakeEl('body'),getElementById(id){if(!els.has(id))els.set(id,new FakeEl(id));return els.get(id)},querySelectorAll(){return []},querySelector(){return null},addEventListener(){},createElement(){return new FakeEl()},};
const localStore=new Map();
const window={addEventListener(){}};
const ctx={console,document,window,localStorage:{getItem:k=>localStore.get(k)||null,setItem:(k,v)=>localStore.set(k,v),removeItem:k=>localStore.delete(k)},setTimeout:(fn,delay=0)=>{const id=timerId++;timers.set(id,{fn,delay});return id},clearTimeout:id=>timers.delete(id),setInterval:()=>0,clearInterval:()=>{},Date,Math,JSON,Object,Array,Set,Map,Number,String,Boolean,RegExp,Error,Blob,URL,Intl,performance:{now:()=>0},confirm:()=>true};
ctx.global=ctx;ctx.globalThis=ctx;vm.createContext(ctx);
for(const f of ['species.js','daycare.js','campaign.js','moves10.js','battle11.js','game.js','battle12.js','expedition13.js','expedition14.js','expedition15.js','assets16.js','collection16.js','battle18.js','arena19.js','arena20.js','collection24.js','depth27.js','polish30.js','presentation33.js','progression37.js','tactics39.js']){
  vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx,{filename:f});
}

const run=s=>vm.runInContext(s,ctx);
run(`state=blank(); const lead=make(4,8,false);state.team=[lead];state.active=lead.uid;caught(4);state.money=5000;state.items.ball=10;state.items.great=3;state.items.ultra=2;state.items.master=1;state.journey.paused=false;state.settings.chain=true;`);
assert(run('state.dexNew.includes("species:4")'));assert(run('state.version===1'));
run(`state.battle={kind:'wild',enemy:make(129,6,true),paused:false,turn:0};seen(129);`);
assert(run('state.shinySeen24.includes(129)&&!state.shinyCaught.includes(129)'));assert(!run('shouldAutoCapture16(state.battle.enemy)'));
assert(run('captureChance24(state.battle.enemy,"master")===0'));
run('state.battle.enemy.hp=1');assert(run('shouldAutoCapture16(state.battle.enemy)'));assert(run('chooseCaptureBall16(state.battle.enemy)==="ultra"'));
assert(run('captureChance24(state.battle.enemy,"ultra")>=captureChance24(state.battle.enemy,"great")&&captureChance24(state.battle.enemy,"great")>=captureChance24(state.battle.enemy,"ball")'));
run('state.battle.enemy.status={kind:"sleep",turns:2}');assert(run('captureChance24(state.battle.enemy,"ball")>0'));
// Actual animated capture pipeline, deterministic successful roll; leave timers for journey only.
run('Math.random=()=>0; capture("ultra");');for(let i=0;i<4;i++){let t=run('captureTimer15');let f=timers.get(t);assert(f,`capture timer phase ${i}`);timers.delete(t);f.fn();}
assert(run('state.shinyCaught.includes(129)&&state.captureHistory24.length===1&&state.captureHistory24[0].ball==="ultra"&&state.items.ultra===1'));assert(run('state.captureHistory24[0].iv===ivPercent13(state.team.find(p=>p.n===129))'));
run('state.battle=null;tab="bag";');assert(run('bag().includes("Ultra Ball")&&bag().includes("Não vendida no mercado")'));let before=run('state.money');run('action({dataset:{act:"buy",item:"master",count:"1"}})');assert(run('state.items.master===1'));assert.equal(run('state.money'),before);run('action({dataset:{act:"buy",item:"ultra",count:"5"}})');assert(run('state.items.ultra===6'));assert.equal(run('state.money'),before-2400);
run('state.items.ball=0;state.items.great=0;state.items.ultra=0;state.money=350;state.captureRules16.restockReserve=100;');assert(run('buyUpTo16("ball",20)===2&&state.money===150'));
run('state.battle={kind:"wild",enemy:make(150,40,false),paused:false};');assert(run('chooseCaptureBall16(state.battle.enemy)==="master"&&captureChance24(state.battle.enemy,"master")===1&&shouldAutoCapture16(state.battle.enemy)'));
run('state.battle=null; state.box=[]; state.box.push({...make(16,5),uid:"best",ivs:{atk:25,def:25,hp:25}},{...make(16,5),uid:"low",ivs:{atk:1,def:1,hp:1}},{...make(16,5),uid:"locked",ivs:{atk:2,def:2,hp:2}},{...make(19,5),uid:"only",ivs:{atk:1,def:1,hp:1}});state.locked24=["locked"];tab="team";');assert.deepEqual(JSON.parse(run('JSON.stringify(batchCandidates24(50).map(p=>p.uid))')),["low"]);
run('action({dataset:{act:"batchPreview24"}});action({dataset:{act:"batchConfirm24"}});');assert(!run('state.box.some(p=>p.uid==="low")'));assert(run('state.box.some(p=>p.uid==="locked")&&state.box.some(p=>p.uid==="best")&&state.box.some(p=>p.uid==="only")'));
run('tab="dex";dexTab24="shiny";');assert(run('dex().includes("Pokédex Shiny")&&dex().includes("Diário de capturas")'));assert(run('state.dexNew.length>0'));run('action({dataset:{act:"dexAck24"}})');assert(run('state.dexNew.length===0'));
run('state.caught=Array.from({length:10},(_,i)=>i+1);state.money=0;action({dataset:{act:"dexReward24",id:"normal10"}});action({dataset:{act:"dexReward24",id:"normal10"}});');assert(run('state.money===500'));
assert(run('settings().includes("0.39.0")&&settings().includes("restockUltraTarget")'));
run('state=normalize(JSON.parse(JSON.stringify(state)));');assert(run('state.version===1&&state.captureHistory24.length===1&&state.shinyCaught.includes(129)&&state.locked24.includes("locked")'));
console.log('0.24 integration: capture animation, IV preservation, shiny registry, master guard, ultra purchase, restock reserve, batch protection, dex reward, save migration PASS');
// Check actual capture policy for every catalog entry and variable odds.
run('state.battle=null;state.items.ball=3;state.items.great=3;state.items.ultra=3;state.items.master=0;state.captureSpecies24={always:[],great:[25],ultra:[133]};');
assert(run('allowedBalls24(make(4,5,true)).join(",")==="ball"'));
assert(run('allowedBalls24(make(25,5,false))[0]==="great"'));
assert(run('allowedBalls24(make(133,5,false))[0]==="ultra"'));
assert(run('speciesRate24(10)>speciesRate24(149)&&speciesRate24(149)>speciesRate24(150)'));
assert(run('Object.keys(DB).length===151&&Object.keys(DB).every(n=>{const e=make(+n,10);e.hp=1;return ["ball","great","ultra"].every(k=>Number.isFinite(captureChance24(e,k))&&captureChance24(e,k)>0&&captureChance24(e,k)<=.95)})'));
run('state.captureSpecies24={always:[],great:[],ultra:[]};state.caught=[4,25];state.battle={kind:"wild",enemy:make(25,5),paused:false,captureAttempts24:3};state.battle.enemy.ivs={atk:31,def:31,hp:31};state.battle.enemy.hp=1;');assert(!run('shouldAutoCapture16(state.battle.enemy)'));
run('tab="adventure";state.battle={kind:"wild",enemy:make(10,5),paused:false};state.battle.enemy.hp=1;state.items.ball=0;state.items.great=0;state.items.ultra=0;state.money=0;busy=false;schedule();');assert(run('state.battle.paused&&state.journey.paused&&state.captureRules16.awaitingStock'));
run('action({dataset:{act:"skipCapture24"}})');assert(run('!state.battle.paused&&!state.journey.paused&&!state.captureRules16.awaitingStock&&!shouldAutoCapture16(state.battle.enemy)'));
console.log('151 species odds, per-species ball restrictions, attempt cap, no-stock pause and skip recovery: PASS');
// reset deterministic RNG (the regression tests forced Math.random to zero)
run('Math.random=()=>0.37;state.battle=null;state=blank();let starter27=make(4,10);state.team=[starter27];state.active=starter27.uid;state.money=10000;state.settings.chain=true;tab="adventure";');
assert(run('Object.values(DB).every(d=>{let p=make(d.num,10);return ABILITY27[p.ability27]&&NATURES27[p.nature27]&&["female","male","none"].includes(p.gender27)})'));
assert(run('mult("T",make(92,5))===0'));
assert(run('state.journey.nodes.length===31&&state.journey.nodes.some(n=>n.event==="boss")'));
run('state.journey.progress=2;state.journey.nodes[0].done=true;state.journey.nodes[1].done=true;const frozen27=JSON.stringify(state.journey.nodes.map(n=>[n.index,n.type,n.event,n.routeId,n.done]));ensureJourney13();');assert(run('frozen27===JSON.stringify(state.journey.nodes.map(n=>[n.index,n.type,n.event,n.routeId,n.done]))'));
run('state.campaign.badges=1;state.journey=freshJourney13(state);state.journey.progress=0;state.journey.nodes[0]={index:0,done:false,type:"battle",event:"legend",routeId:"celeste"};addBattleNode13(state.journey.nodes[0]);');assert(run('LEGENDARY_IDS_13.has(state.battle.enemy.n)&&!state.battle.journeyTrainer&&state.depth27.legendSeen===1'));
run('state.items.master=1;');assert(run('chooseCaptureBall16(state.battle.enemy)==="master"&&shouldAutoCapture16(state.battle.enemy)'));
run('state.battle=null;state.journey.nodes[0].event="treasure";state.journey.nodes[0].type="event";eventNode13(state.journey.nodes[0]);');assert(run('state.journey.progress===1&&state.depth27.treasures===1'));
run('state.journey.nodes[1]={index:1,done:false,type:"battle",event:"boss",routeId:"celeste"};addBattleNode13(state.journey.nodes[1]);');assert(run('state.battle.journeyTrainer&&state.battle.journeyEvent==="boss"&&!shouldAutoCapture16(state.battle.enemy)'));
run('state.battle.enemy.hp=0;endBattle(true);');assert(run('state.depth27.bossWins===1&&state.journey.progress===2'));
run('state.battle=null;const a27=make(4,10),b27=make(5,20);a27.uid="male27";b27.uid="female27";a27.gender27="male";b27.gender27="female";a27.ivs={atk:31,def:31,hp:31};b27.ivs={atk:30,def:30,hp:30};state.box=[a27,b27];state.nursery.pairs[0].parents=[a27.uid,b27.uid];');assert(run('nurseryChild(a27,b27)===4&&nurseryChild(a27,a27)===0'));
run('b27.gender27="male"');assert(run('nurseryChild(a27,b27)===0'));run('b27.gender27="female";action({dataset:{act:"nurseryBreed",id:"0"}});');assert(run('state.nursery.pairs[0].job.genetic27===true&&Object.values(state.nursery.pairs[0].job.ivs).filter(x=>x>=30).length>=2'));
run('state.nursery.pairs[0].job.end=Date.now()-1;action({dataset:{act:"nurseryCollect",id:"0"}});const egg27=JSON.stringify(state.nursery.incubators[0].ivs);state.nursery.incubators[0].end=Date.now()-1;action({dataset:{act:"nurseryHatch",id:"0"}});');assert(run('state.depth27.eggsGenetic===1&&JSON.stringify(state.box.at(-1).ivs)===egg27'));
run('state.items.powerCharm=2;state.box.at(-1).uid="child27";$("heldSelect27").value="powerCharm";action({dataset:{act:"equip27",uid:"child27"}});');assert(run('state.box.at(-1).held27==="powerCharm"&&state.items.powerCharm===1&&!sellable13(state.box.at(-1))'));
run('$("heldSelect27").value="";action({dataset:{act:"equip27",uid:"child27"}});');assert(run('state.items.powerCharm===2&&!state.box.at(-1).held27'));
run('const kad27=make(64,20);kad27.uid="kad27";state.box.push(kad27);state.items.linkCable=1;action({dataset:{act:"link27",uid:"kad27"}});');assert(run('kad27.n===65&&state.items.linkCable===0'));
assert(run('daycarePage().includes("Dois IVs")&&monCard(kad27,false).includes("Ficha / itens")&&adventure().includes("Descobertas do percurso")'));
run('state.items.speedCharm=3;state=normalize(JSON.parse(JSON.stringify(state)));');assert(run('state.items.speedCharm===3&&state.depth27.eggsGenetic===1&&state.box.some(p=>p.uid==="kad27"&&p.n===65)'));
console.log('0.27: 151 attributes, immunity, 31 nodes, legendary/master, boss, treasure, genetic egg, equip/unequip, evolution and migration PASS');
// reload using actual initial load path, not only direct normalization.
run('state.battle=null;state.settings.autoBattle=true;state.settings.autoCapture=true;state.settings.chain=false;state.team[0].uid="starter27";state.active="starter27";state.box.forEach((p,i)=>{if(!p.uid||p.uid===state.active)p.uid="box27"+i});state.items.guardCharm=4;state.box.at(-1).held27="speedCharm";save();');
assert(run('valid(state)'));
const saved27=localStore.get('pokemon-lacos-hibrido-01-v1');assert(saved27);
const ctx2={...ctx,window:{addEventListener(){}}};ctx2.global=ctx2;ctx2.globalThis=ctx2;vm.createContext(ctx2);
for(const f of ['species.js','daycare.js','campaign.js','moves10.js','battle11.js','game.js','battle12.js','expedition13.js','expedition14.js','expedition15.js','assets16.js','collection16.js','battle18.js','arena19.js','arena20.js','collection24.js','depth27.js','polish30.js','presentation33.js','progression37.js','tactics39.js'])vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx2,{filename:f});
assert(vm.runInContext('state.team[0].uid==="starter27"&&state.items.guardCharm===4&&state.depth27.eggsGenetic===1&&state.box.at(-1).held27==="speedCharm"&&state.journey.progress===2',ctx2));
console.log('Actual bootstrap with persisted save and equipment: PASS');
// Challenge progression: execute actual start and end pipeline (forced battle wins, not difficulty simulation).
run(`state=blank();let champ30=make(6,20);champ30.uid='champ30';state.team=[champ30];state.active=champ30.uid;state.settings.autoCapture=true;tab='adventure';busy=false;Math.random=()=>.37;`);
for(let i=0;i<13;i++){
 const type=i<8?'gym':'league',stage=i<8?i:i-8;
 run(`state.journey.progress=31;const d30_${i}=stageDescriptor13();d30_${i}.routes.forEach((id,k)=>state.routeWins[id]=d30_${i}.goals[k]);state.settings.chain=true;state.journey.paused=false;startCampaignChallenge13();`);
 assert(run(`state.battle.kind==='${type}'&&state.battle.stage===${stage}&&valid(state)`));
 assert(run('arena().includes("challenge-emblem30")&&arena().includes("data-battle-side")'));
 const count=run('campaignBattle(state.battle).team.length');
 for(let j=0;j<count;j++){assert(run(`state.battle.index===${j}&&valid(state)`));assert(run('state.battle.enemy.nature27===challengeMeta30(state.battle.kind,state.battle.stage)[1]'));run('state.battle.enemy.hp=0;endBattle(true)');}
 assert(run(`!state.battle&&state.campaign.badges===${Math.min(i+1,8)}&&state.campaign.league===${Math.max(0,i-7)}`));
 assert(run('state.journey.nodes.length===31&&state.journey.progress===0'));
}
assert(run('state.campaign.badges===8&&state.campaign.league===5&&state.journey.paused&&stageDescriptor13().type==="postgame"'));
assert(run('adventure().includes("Expedições pós-Liga")'));
run('action({dataset:{act:"postRun30"}});');assert(run('!state.journey.paused&&state.settings.chain&&state.route==="hidden"'));
run('state.journey.progress=31;const money30=state.money,ultra30=state.items.ultra;startCampaignChallenge13();startCampaignChallenge13();');assert(run('state.polish30.postRuns===1&&state.money===money30+2500&&state.items.ultra===ultra30+5&&state.journey.paused'));
run('action({dataset:{act:"postRun30"}});');assert(run('state.journey.progress===0&&!state.polish30.postPaid&&state.polish30.postRuns===1'));
// Missing requirement recovery replaces final node with a battle instead of endlessly replaying an event.
run('state.battle=null;state.campaign={badges:0,league:0};state.journey=freshJourney13(state);state.journey.progress=31;state.routeWins={};state.settings.chain=true;startCampaignChallenge13();');assert(run('state.journey.progress===30&&state.journey.nodes[30].type==="battle"&&state.journey.nodes[30].routeId==="forest"'));
// Defeat and automatic Center recovery, then restart from zero.
run('state.journey.progress=31;GYMS[0].routes.forEach((id,i)=>state.routeWins[id]=GYMS[0].goals[i]);state.settings.chain=true;startCampaignChallenge13();state.team[0].hp=0;endBattle(false);');assert(run('state.campaign.badges===0&&state.journey.progress===0&&tab==="center"&&centerVisit.resume'));
for(let i=0;i<2;i++){const t=run('timer');const f=timers.get(t);assert(f);timers.delete(t);f.fn();}
assert(run('tab==="adventure"&&state.settings.chain&&state.team[0].hp===maxhp(state.team[0])'));
// UI cache and save: capture preference, pause, and visual controls survive the actual load path.
run('state.settings.autoCapture=true;state.polish30.sound=true;state.polish30.reduced=true;state.journey.paused=true;state.settings.chain=false;state.battle=null;save();');assert(run('valid(state)'));
const ctx3={...ctx,window:{addEventListener(){}}};ctx3.global=ctx3;ctx3.globalThis=ctx3;vm.createContext(ctx3);
for(const f of ['species.js','daycare.js','campaign.js','moves10.js','battle11.js','game.js','battle12.js','expedition13.js','expedition14.js','expedition15.js','assets16.js','collection16.js','battle18.js','arena19.js','arena20.js','collection24.js','depth27.js','polish30.js','presentation33.js','progression37.js','tactics39.js'])vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx3,{filename:f});
assert(vm.runInContext('state.settings.autoCapture&&state.journey.paused&&!state.settings.chain&&state.polish30.sound&&state.polish30.reduced&&state.polish30.postRuns===1',ctx3));
console.log('0.30 actual campaign start/finish: 8 gyms, 5 league, postgame reward idempotency, missing requirement, defeat/recovery, persisted preferences PASS');
// Automatic turn loop: actual scheduled actions, no forced wins.
run('state=blank();Math.random=(()=>{let x=173;return ()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296}})();state.team=[make(7,12),make(4,12),make(1,12)];state.active=state.team[0].uid;state.settings.autoCapture=false;state.settings.chain=true;state.journey.paused=false;state.speed=3;tab="adventure";busy=false;centerVisit=null;state.money=3000;schedule();');
let ticks=0;for(;ticks<1200;ticks++){let t=run('busy?battleActionTimer12:timer');if(!timers.has(t)){t=run('captureTimer15');}let f=timers.get(t);if(!f){throw Error('scheduler stalled '+run('JSON.stringify({busy,tab,journey:state.journey.progress,paused:state.journey.paused,battle:state.battle?.kind,turn:state.battle?.turn})'));}timers.delete(t);f.fn();if(run('state.campaign.badges>0'))break;}
assert(run('state.stats.wins>0&&state.profile.metrics.battleTurns>0&&state.settings.autoCapture===false&&state.stats.captures===0'));
console.log('Automatic battle timer stress: '+(Math.min(ticks+1,1200))+' callbacks; '+run('state.stats.wins')+' wins; '+run('state.stats.defeats')+' defeats; '+run('state.campaign.badges')+' badges; capture-off respected PASS');
run('state.battle=null;state.journey.paused=true;state.settings.chain=false;save();');
const ctx4={...ctx,window:{addEventListener(){}}};ctx4.global=ctx4;ctx4.globalThis=ctx4;vm.createContext(ctx4);
for(const f of ['species.js','daycare.js','campaign.js','moves10.js','battle11.js','game.js','battle12.js','expedition13.js','expedition14.js','expedition15.js','assets16.js','collection16.js','battle18.js','arena19.js','arena20.js','collection24.js','depth27.js','polish30.js','presentation33.js','progression37.js','tactics39.js'])vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx4,{filename:f});assert(vm.runInContext('!state.settings.autoCapture&&state.journey.paused',ctx4));console.log('Capture OFF remains OFF after real reload PASS');
// New presentation: actual arena selection and unique files for every challenge.
const arenaFiles33=new Set();
for(let i=0;i<13;i++){
 const kind=i<8?'gym':'league',stage=i<8?i:i-8;
 run(`state.battle={kind:'${kind}',stage:${stage},index:0,enemy:make(25,20),turn:1};`);
 const scene=run('arenaScene20()');assert(fs.existsSync(path.join(root,scene.path)),scene.path);assert(!arenaFiles33.has(scene.path));arenaFiles33.add(scene.path);
 assert(run('arena().includes(arenaScene20().path)&&arena().includes("data-battle-side")'));
}
run('state.battle={kind:"wild",enemy:make(129,20),turn:1};state.route="lake";');assert(run('arenaScene20().path.endsWith("arena_riverside20.png")'));
run('state.polish30.reduced=false;state.presentation33.moveFx=true;state.settings.chain=true;state.journey.paused=false;tab="adventure";');
for(const [id,fx] of [['ember','flame'],['hydro-pump','beam'],['thunderbolt','bolt'],['earthquake','quake'],['razor-leaf','leaf'],['bubble-beam','bubble'],['shadow-ball','orb'],['recover','heal']]){
 run(`state.battle.enemy=make(134,50);current().hp=maxhp(current());const m33_${id.replaceAll('-','_')}=MOVE_DB_11['${id}'];hit(current(),state.battle.enemy,m33_${id.replaceAll('-','_')}.t,m33_${id.replaceAll('-','_')}.power,m33_${id.replaceAll('-','_')}.name,m33_${id.replaceAll('-','_')});`);
 assert(run(`arena().includes('fx-${fx}')`),id);
}
run('state.battle.enemy=make(129,20);hit(current(),state.battle.enemy,"F",.1,"Brasa",MOVE_DB_11.ember);');assert(run('arena().includes("move-fx33")'));
run('state.polish30.reduced=true');assert(!run('arena().includes("move-fx33")'));run('state.polish30.reduced=false;state.presentation33.moveFx=false');assert(!run('arena().includes("move-fx33")'));
run('state.presentation33.moveFx=true;state.presentation33.focus=false;const beforeFocus33=JSON.stringify([state.battle,state.journey,state.settings.chain,timer]);action({dataset:{act:"focus33"}});');assert(run('state.presentation33.focus&&beforeFocus33===JSON.stringify([state.battle,state.journey,state.settings.chain,timer])&&adventure().includes("Sair do foco")'));
run('state.dexNew=["species:25"];');assert(run('adventure().includes("dex-alert33")'));run('state=normalize(JSON.parse(JSON.stringify(state)));');assert(run('state.presentation33.focus&&state.presentation33.moveFx'));
console.log('0.33: 13 unique arena paths/files, route fallback, 8 move variants, visual toggle, focus without scheduler change, dex badge, save migration PASS');
// 0.34–0.37: actual actions and save round-trip, independent fixtures.
run(`state=blank();state.team=[{...make(4,5),uid:'lead37'}];state.active='lead37';state.box=[{...make(16,5),uid:'train37',ivs:{atk:2,def:2,hp:2}},{...make(16,6),uid:'offer37',ivs:{atk:1,def:1,hp:1}}];state.money=2000;state.battle=null;busy=false;tab='training';state.settings.chain=false;syncDay37();`);
assert(run('dailyValue37("wins")===0&&dailyValue37("captures")===0'));
run('state.stats.wins+=8;state.stats.captures+=3;');assert(run('quests().includes("Missões diárias")&&dailyValue37("wins")===8'));
run('action({dataset:{act:"mission37",kind:"daily",id:"wins"}});action({dataset:{act:"mission37",kind:"daily",id:"wins"}});');assert(run('state.money===2350&&state.progress37.daily.claimed.includes("wins")'));
run('action({dataset:{act:"mission37",kind:"daily",id:"captures"}});');assert(run('state.money===2600'));
run('$("trainMon37").value="train37";action({dataset:{act:"train37",id:"intensive"}});');assert(run('state.money===2400&&state.training.mode37==="intensive"&&state.training.end-state.training.start37===600000'));
run('action({dataset:{act:"claimTraining"}});');assert(run('state.training&&state.progress37.trainingCount===0'));
run('state=normalize(JSON.parse(JSON.stringify(state)));state.training.end=Date.now()-1;const iv37=ivPercent13(state.box[0]);const oldLevel37=state.box[0].lv;action({dataset:{act:"claimTraining"}});action({dataset:{act:"claimTraining"}});');assert(run('!state.training&&state.progress37.trainingCount===1&&state.box[0].bond===8&&state.box[0].lv>oldLevel37&&ivPercent13(state.box[0])===iv37'));
run('action({dataset:{act:"mission37",kind:"daily",id:"training"}});const beforeGreat37=state.items.great;action({dataset:{act:"dailyBonus37"}});action({dataset:{act:"dailyBonus37"}});');assert(run('state.money===2550&&state.items.great===beforeGreat37+2'));
run('state.depth27.bossWins=5;action({dataset:{act:"mission37",kind:"special",id:"boss"}});action({dataset:{act:"mission37",kind:"special",id:"boss"}});');assert(run('state.money===3550&&state.progress37.special.includes("boss")'));
run('state.progress37.daily.day="2000-01-01";syncDay37();');assert(run('dailyValue37("wins")===0&&dailyValue37("captures")===0&&state.progress37.daily.claimed.length===0&&state.progress37.special.includes("boss")'));
run('tab="team";action({dataset:{act:"trade37",uid:"offer37"}});');assert(run('state.progress37.trade.includes("offer37")&&!sellable13(state.box[1])&&!batchCandidates24(85).some(p=>p.uid==="offer37")&&team().includes("Lista de futuras trocas")'));
run('$("trainMon37").value="offer37";action({dataset:{act:"train37",id:"basic"}});');assert(run('!state.training'));
run('state=normalize(JSON.parse(JSON.stringify(state)));action({dataset:{act:"trade37",uid:"offer37"}});');assert(run('!state.progress37.trade.includes("offer37")&&sellable13(state.box[1])'));
run('state.training={uid:"train37",end:Date.now()-1};delete state.progress37;state=normalize(JSON.parse(JSON.stringify(state)));');assert(run('state.training.mode37==="basic"&&state.training.end-state.training.start37===120000'));run('action({dataset:{act:"claimTraining"}});');assert(run('state.progress37.trainingCount===1&&!state.training'));
assert(run('victoryBonus37({journeyNode:true,enemy:{lv:10}})===20&&victoryBonus37({journeyNode:true,enemy:{lv:100}})===60&&victoryBonus37({enemy:{lv:10}})===0&&catchup37({lv:5},{lv:9})===1.2&&catchup37({lv:6},{lv:9})===1'));
run('state.battle=null;state.journey.paused=true;state.settings.chain=false;state.settings.autoCapture=false;action({dataset:{act:"trade37",uid:"offer37"}});save();');assert(run('valid(state)'));
const ctx37={...ctx,window:{addEventListener(){}}};ctx37.global=ctx37;ctx37.globalThis=ctx37;vm.createContext(ctx37);for(const f of ['species.js','daycare.js','campaign.js','moves10.js','battle11.js','game.js','battle12.js','expedition13.js','expedition14.js','expedition15.js','assets16.js','collection16.js','battle18.js','arena19.js','arena20.js','collection24.js','depth27.js','polish30.js','presentation33.js','progression37.js','tactics39.js'])vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx37,{filename:f});assert(vm.runInContext('state.progress37.trade.includes("offer37")&&state.progress37.trainingCount===1&&!state.settings.autoCapture&&state.journey.paused',ctx37));
console.log('0.37: daily snapshot, single claim, rollover, unique challenge, paid training, time guard, IV preservation, old session migration, trade list and sale guard, actual reload, bounded balance functions PASS');
// Strategy and team presets, including invalid/busy operations, stage reset and migration.
run(`state=blank();state.team=[{...make(4,12),uid:'fire39'},{...make(7,12),uid:'water39'}];state.box=[{...make(25,12),uid:'electric39'},{...make(1,12),uid:'plant39'}];state.active='fire39';state.battle=null;busy=false;tab='team';state.settings.chain=false;state.journey.paused=true;`);
assert(run('team().includes("Planejamento de equipe")&&recommend39().length===4'));
run('action({dataset:{act:"savePreset39",id:"0"}});');assert(run('state.tactics39.presets[0].join(",")==="fire39,water39"'));
run('state.training={uid:"electric39",end:Date.now()+60000};state.progress37.trade=["plant39"];');assert(run('recommend39().length===2&&!applyPreset39(["electric39"])&&!applyPreset39(["plant39"])'));
run('state.training=null;state.progress37.trade=[];');assert(run('applyPreset39(["electric39","plant39"])&&state.team.length===2&&state.box.length===2'));
run('action({dataset:{act:"loadPreset39",id:"0"}});');assert(run('state.team.map(p=>p.uid).join(",")==="fire39,water39"&&state.box.length===2'));
run('state.battle={kind:"wild",enemy:make(95,12),turn:1,paused:false,stages:freshBattleStages12()};syncActive39();state.battle.stages.ally.atk=4;');assert(run('battleStages11(state.team[1]).atk===0&&battleStages11(current()).atk===4'));
assert(run('!applyPreset39(["electric39"])'));run('state.active="water39";syncActive39();');assert(run('state.battle.stages.ally.atk===0&&state.battle.activeUid39==="water39"'));
assert(run('mult(chooseAutoMove(current(),state.battle.enemy).t,state.battle.enemy)>1'));
run('state.battle=null;action({dataset:{act:"mode39",id:"safe"}});action({dataset:{act:"lead39"}});state=normalize(JSON.parse(JSON.stringify(state)));');assert(run('state.tactics39.mode==="safe"&&!state.tactics39.autoLead&&state.tactics39.presets[0].length===2'));
// pre-gym nurse: preserve progress, avoid repeated visit, then actual challenge.
run('state.team.forEach(p=>p.hp=Math.floor(maxhp(p)*.5));state.journey.progress=31;GYMS[0].routes.forEach((r,i)=>state.routeWins[r]=GYMS[0].goals[i]);state.settings.chain=true;state.journey.paused=false;tab="adventure";busy=false;centerVisit=null;startCampaignChallenge13();');assert(run('tab==="center"&&state.journey.progress===31&&centerVisit.resume'));
for(let i=0;i<3;i++){const t=run('timer');const f=timers.get(t);assert(f);timers.delete(t);f.fn();}
assert(run('state.battle?.kind==="gym"&&state.journey.progress===31&&state.team.every(p=>p.hp===maxhp(p))'));
console.log('0.39: saved team, training/trade guards, safe swap, recommendation, active stage reset, type selection, settings migration and pre-gym checkpoint PASS');
