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


run(`state=blank();Math.random=()=>.5;state.team=[make(1,20)];state.active=state.team[0].uid;state.settings.autoCapture=false;state.items.potion=5;state.battle={kind:"wild",enemy:make(19,17),turn:2,paused:false,stages:freshBattleStages12(),weather:"Nublado"};current().hp=Math.floor(maxhp(current())*.30);state.battle.enemy.hp=maxhp(state.battle.enemy);tab="adventure";busy=false;save();render();`);
const inspect=()=>JSON.parse(run('JSON.stringify({hp:current().hp,max:maxhp(current()),enemyHP:state.battle.enemy.hp,plan:chooseAiItem95("ally",state.battle,current(),state.battle.enemy,null,null,state.battle.turn+1),atk:aiBest75(current(),state.battle.enemy),threat:aiBest75(state.battle.enemy,current())})'));
console.log('player scenario',inspect());
const initial=run('current().hp'),pot=run('state.items.potion');
assert(run('chooseAiItem95("ally",state.battle,current(),state.battle.enemy,null,null,state.battle.turn+1)?.key==="potion"'));
run('attack()');
assert(run('state.items.potion===4&&current().hp>' +initial+'&&state.battle.aiItemLedger95.allyUsed===1'));
assert(run('state.history.some(x=>x.includes("usou Poção"))&&arena().includes("ai-item-event95 ally")'));
assert(run('JSON.parse(localStorage.getItem(KEY)).items.potion===4&&JSON.parse(localStorage.getItem(KEY)).battle.aiItemLedger95.allyUsed===1'));
function settleVisualTurn95(){let n=0;while(run('battleActionTimer12')!=null){const id=run('battleActionTimer12'),cb=timers.get(id);assert(cb,'missing actor/visual callback');timers.delete(id);cb.fn();assert(++n<=3,'visual phase did not settle');}}assert(timers.has(run('battleActionTimer12')));settleVisualTurn95();
assert(run('!busy'));
run('state.battle.enemy.hp=maxhp(state.battle.enemy);current().hp=Math.floor(maxhp(current())*.3);state.aiItems95.maxPerFight=1;');
assert(run('!chooseAiItem95("ally",state.battle,current(),state.battle.enemy,null,null,state.battle.turn+1)'));
run('state.aiItems95.maxPerFight=2;state.aiItems95.potionReserve=4;');
assert(run('!chooseAiItem95("ally",state.battle,current(),state.battle.enemy,null,null,state.battle.turn+1)'));
run('state.aiItems95.potionReserve=0;state.aiItems95.enabled=false;');
assert(run('!chooseAiItem95("ally",state.battle,current(),state.battle.enemy,null,null,state.battle.turn+1)'));
run('state.aiItems95.enabled=true;state.items.potion=0;');
assert(run('!chooseAiItem95("ally",state.battle,current(),state.battle.enemy,null,null,state.battle.turn+1)'));
assert(run('!chooseAiItem95("enemy",state.battle,state.battle.enemy,current(),null,null,state.battle.turn+1)'));
run('current().hp=maxhp(current());current().status={kind:"freeze",turns:null};state.items.iceHeal=1;');
assert(run('chooseAiItem95("ally",state.battle,current(),state.battle.enemy,null,null,state.battle.turn+1)?.key==="iceHeal"'));
run('attack()');assert(run('!current().status&&state.items.iceHeal===0'));
settleVisualTurn95();
run('state.battle={kind:"trainer",enemy:make(1,20),turn:2,paused:false,stages:freshBattleStages12(),weather:"Nublado"};state.team=[make(19,17)];state.active=state.team[0].uid;state.battle.enemy.hp=Math.floor(maxhp(state.battle.enemy)*.25);busy=false;state.items.potion=5;state.aiItems95.enabled=false;');
console.log('npc scenario',JSON.parse(run('JSON.stringify({hp:state.battle.enemy.hp,plan:chooseAiItem95("enemy",state.battle,state.battle.enemy,current(),null,null,state.battle.turn+1),npc:npcSupplies95(state.battle)})')));
assert(run('chooseAiItem95("enemy",state.battle,state.battle.enemy,current(),null,null,state.battle.turn+1)?.key==="potion"'));
run('attack()');assert(run('state.items.potion===5&&state.battle.aiItemLedger95.enemyUsed===1&&state.battle.aiItemLedger95.enemyLeft.potion===0&&arena().includes("ai-item-event95 enemy")'));
settleVisualTurn95();
run('state.battle.enemy.hp=Math.floor(maxhp(state.battle.enemy)*.25)');
assert(run('!chooseAiItem95("enemy",state.battle,state.battle.enemy,current(),null,null,state.battle.turn+1)'));
run('save();var saved95=JSON.parse(localStorage.getItem(KEY));state=normalize(saved95);');assert(run('state.battle.aiItemLedger95.enemyLeft.potion===0&&state.battle.aiItemLedger95.enemyUsed===1&&state.items.potion===5'));
run('state.battle={kind:"wild",enemy:make(25,15),turn:3,paused:false,stages:freshBattleStages12(),weather:"Nublado"};state.settings.autoCapture=true;state.captureRules16.alwaysNew=true;state.battle.enemy.hp=1;state.items.ball=5;state.items.potion=5;state.aiItems95.enabled=true;current().hp=5;');
assert(run('captureFirst95("ally",state.battle,state.battle.enemy)'));
assert(run('!chooseAiItem95("ally",state.battle,current(),state.battle.enemy,null,null,state.battle.turn+1)'));
assert(run('settings().includes("Suprimentos automáticos")&&rightPanel().includes("Suprimentos táticos")'));
console.log('PASS player potion and cure actual turns/debit/log/FX, reserve/limit/enable/no stock, NPC finite distinct inventory, reload ledger, capture priority, settings.');
run('state.settings.autoCapture=false;state.battle={kind:"gym",stage:4,index:0,enemy:makeCampaignOpponent30(GYMS[4].team[0][0],GYMS[4].team[0][1],"gym",4),turn:4,paused:false,stages:freshBattleStages12(),weather:"Nublado"};var l95=ledgerItems95(state.battle);l95.enemyUsed=1;l95.enemyLeft.potion--;l95.lastEnemyTurn=4;var expectedNpc95=l95.enemyLeft.potion;var oldEnemy95=state.battle.enemy;var roster95=aiRoster75(state.battle);');
assert(run('roster95.reserve.some(p=>p&&p.hp>0)'));
run('var reserveIndex95=roster95.reserve.findIndex(p=>p&&p.hp>0);aiSendOut75(state.battle,reserveIndex95);');
assert(run('state.battle.enemy.uid!==oldEnemy95.uid&&ledgerItems95(state.battle).enemyLeft.potion===expectedNpc95'));
run('state.battle={kind:"wild",enemy:make(19,17),turn:2,paused:false,stages:freshBattleStages12(),weather:"Nublado"};state.team=[make(1,20)];state.active=state.team[0].uid;current().hp=maxhp(current());current().status={kind:"freeze",turns:null};state.items.iceHeal=0;state.items.fullHeal=1;state.aiItems95.medicines=true;state.aiItems95.enabled=true;');
assert(run('chooseAiItem95("ally",state.battle,current(),state.battle.enemy,null,null,3)?.key==="fullHeal"'));
run('state.aiItems95.medicines=false');assert(run('!chooseAiItem95("ally",state.battle,current(),state.battle.enemy,null,null,3)'));
console.log('PASS NPC supply persists across gym reserve switch; specific-med/full-heal fallback and toggle.');
