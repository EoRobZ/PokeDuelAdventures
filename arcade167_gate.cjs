const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert');
const root=path.resolve(process.argv[2]);
const files=[...fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]); const version=JSON.parse(fs.readFileSync(path.join(root,'version.json'),'utf8')).version;
const els=new Map(), timers=new Map();let timerId=1;
class FakeClassList{add(){}remove(){}toggle(){}contains(){return false}}
class FakeEl{constructor(id=''){this.id=id;this.innerHTML='';this.textContent='';this.dataset={};this.style={setProperty(){}};this.classList=new FakeClassList();this.value='';this.checked=false;this.disabled=false;this.files=[];this.scrollTop=0;this.selectionStart=0;this.selectionEnd=0;}addEventListener(){}focus(){}setSelectionRange(){}click(){}closest(){return null}setAttribute(){}getAttribute(){return null}querySelector(){return null}querySelectorAll(){return []}removeAttribute(){}}
const document={hidden:false,body:new FakeEl('body'),getElementById(id){if(!els.has(id))els.set(id,new FakeEl(id));return els.get(id)},querySelectorAll(){return []},querySelector(){return null},addEventListener(){},createElement(){return new FakeEl()},};
const localStore=new Map();
const window={addEventListener(){}};
const ctx={console,document,window,Image:class{set src(x){}},Audio:class{addEventListener(){}play(){return Promise.resolve()}pause(){}},localStorage:{getItem:k=>localStore.get(k)||null,setItem:(k,v)=>localStore.set(k,v),removeItem:k=>localStore.delete(k)},setTimeout:(fn,delay=0)=>{const id=timerId++;timers.set(id,{fn,delay});return id},clearTimeout:id=>timers.delete(id),setInterval:()=>0,clearInterval:()=>{},Date,Math,JSON,Object,Array,Set,Map,Number,String,Boolean,RegExp,Error,Blob,URL,Intl,performance:{now:()=>0},confirm:()=>true};
ctx.global=ctx;ctx.globalThis=ctx;vm.createContext(ctx);
for(const f of files){
  vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx,{filename:f});
}

const run=s=>vm.runInContext(s,ctx);

const realNow=Date.now;let clock=realNow();Date.now=()=>clock;
const act=(a,id)=>run('action('+JSON.stringify({dataset:{act:a,id}})+')');
run('state=blank();state.team=[make(25,20)];state.active=state.team[0].uid;state.campaign.badges=1;state.money=1000000;state.captureRules16.restockReserve=500000;state.settings.autoCapture=false;busy=false;tab="minigames";save()');
assert(run('ARCADE_PRIZES130.length===24&&ARCADE_PRIZES130.every(p=>p.style?style96ById.has(p.style):ITEMS[p.item])')); // all actual inventory IDs
const list=JSON.parse(run('JSON.stringify(ARCADE_PRIZES130)'));for(const p of list)assert(fs.existsSync(path.join(root,p.image)),p.image);
assert(run('arcadeSkillReward167("memory",0)===1&&arcadeSkillReward167("memory",1000)===10&&arcadeSkillReward167("snack",450)===8&&arcadeSkillReward167("runner",40)===6&&arcadeSkillReward167("flight",35)===10&&arcadeSkillReward167("defense",360,3)===7&&arcadeSkillReward167("defense",30,3)===0'));
assert(run('arcadeSkillReward167("runner",-1)===0&&arcadeSkillReward167("flight",NaN)===0&&arcadeSkillReward167("snack",1.5)===0'));
for(const [kind,score,base,reward] of [['memory',600,1,7],['flight',14,1,6],['snack',320,1,6],['runner',30,1,5],['defense',360,3,7]]){
 clock+=13000;const id='score'+kind,b=run('state.money'),t=run('state.arcade130.tokens');
 assert(run('arcadeBuyTicket132('+JSON.stringify(kind)+','+JSON.stringify(id)+',()=>true,()=>{})'));assert.equal(run('state.money'),b-1000);
 assert(!run('arcadeTicketCan132("flight")'));assert.equal(run('arcadeComplete132('+JSON.stringify(kind)+','+JSON.stringify(id)+',99,{v:167,score:'+score+',base:'+base+'})'),'failed');
 const call='arcadeComplete132('+JSON.stringify(kind)+','+JSON.stringify(id)+','+reward+',{v:167,score:'+score+',base:'+base+'})';
 if(kind==='memory'){run('busy=true;battleActionTimer12=123');assert.equal(run(call),'pending');assert.equal(run('state.arcade130.tokens'),t);run('busy=false;battleActionTimer12=null;save();state=normalize(JSON.parse(localStorage.getItem(KEY)));arcadeFlush132()');}
 else assert.equal(run(call),'credited');
 assert.equal(run('state.arcade130.tokens'),t+reward);assert.equal(run(call),'duplicate');assert.equal(run('state.money'),b-1000);
}
run('state.arcade130.tickets.push({id:"legacy-test",kind:"runner"});save();');assert.equal(run('arcadeComplete132("runner","legacy-test",6,{v:167,score:40,base:1})'),'failed');assert.equal(run('arcadeComplete132("runner","legacy-test",1)'),'credited');
const prior=run('state.arcade130.tokens'),before=run('state.money');
for(let i=0;i<12;i++){assert(run('arcadeSpin130(()=>.01)'));assert.equal(run('arcadeRoll167().count'),i+1);assert(!run('arcadeSpin130(()=>.01)'));timers.get(run('arcadeAnimationTimer130')).fn();assert(!run('arcadeCanSpin130()'));clock+=21000;}
assert.equal(run('state.money'),before-30000);assert.equal(run('state.arcade130.tokens'),prior+36);assert(run('arcadeSpinReason165().includes("Limite diário")'));
run('save();state=normalize(JSON.parse(localStorage.getItem(KEY)));');assert(run('arcadeRoll167().count===12&&!arcadeCanSpin130()&&arcadeTicketCan132("flight")'));
clock+=86400000;assert(run('arcadeRoll167().count===0&&arcadeCanSpin130()'));assert(run('arcadeSpin130(()=>.01)'));timers.get(run('arcadeAnimationTimer130')).fn();clock+=21000;
run('state.arcade130.tokens=1000;save();navigate77("minigames");');act('arcadeSection130','prizes');
assert(run('arcadePrizes130().includes("Pavilhão dos Campeões")&&arcadePrizes130().includes("Jardim Lunar")&&arcadePrizes130().includes("IA · Mestre dos jogos")&&!arcadePrizes130().includes("Pedra da Lua")'));
const money=run('state.money');for(const [id,style,n] of [['ia','arcadeIA167',75],['jewel','arcadeJewel167',50],['fortress','arcadeFortress167',55],['champion167','arcadeChampion167',100]]){
 const bal=run('state.arcade130.tokens');assert(act('arcadeRedeem130',id));assert.equal(run('state.arcade130.tokens'),bal-n);assert(run('ownsStyle96(style96ById.get('+JSON.stringify(style)+'))'));assert(!act('arcadeRedeem130',id));
}
assert(run('styleEquip96("arcadeIA167")&&profileImagePath62("arcadeIA167").includes("ia.webp")'));assert(run('styleEquip96("arcadeJewel167")&&portrait().includes("frame-jewel167.svg")'));assert(run('styleEquip96("arcadeChampion167")&&portrait().includes("bg-arcadeChampion167")'));
assert(act('arcadePrizeFilter167','evolution'));assert(run('arcadePrizes130().includes("Pedra da Lua")&&!arcadePrizes130().includes("Pavilhão dos Campeões")'));
const stones=run('state.items.moonStone'),tokens=run('state.arcade130.tokens');assert(act('arcadeRedeem130','moon167'));assert.equal(run('state.items.moonStone'),stones+1);assert.equal(run('state.arcade130.tokens'),tokens-25);assert(act('arcadeRedeem130','moon167'));assert.equal(run('state.items.moonStone'),stones+2);assert.equal(run('state.money'),money);
run('save();state=normalize(JSON.parse(localStorage.getItem(KEY)));');assert(run('ownsStyle96(style96ById.get("arcadeChampion167"))&&state.profile88.background==="arcadeChampion167"&&valid(state)'));
let expected=0;const symbols=JSON.parse(run('JSON.stringify(ARCADE_SYMBOLS130)'));for(const a of symbols)for(const b of symbols)for(const c of symbols)expected+=(a.weight*b.weight*c.weight/1e6)*run('arcadePay130('+JSON.stringify([a.id,b.id,c.id])+')');assert(Math.abs(expected-1.705519)<1e-8);assert(expected*12<21&&ARCADE_SKILL_PROOF());
function ARCADE_SKILL_PROOF(){return run('arcadeSkillReward167("memory",70)/1000>1.705519/2500&&arcadeSkillReward167("snack",200)*60/35>1.705519*60/20')}
console.log('167 PASS: five score tariffs, zero-score participation, paid receipt, queued/reloaded proof, duplicate/forgery rejection, 12 daily rolls and delay, legacy ticket, 24 prizes and real equip/redemption.');
Date.now=realNow;
