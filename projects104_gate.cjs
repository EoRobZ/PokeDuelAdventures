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
const action=(act,id,n)=>run('action('+JSON.stringify({dataset:{act,id,n:String(n??'')}})+')');
function claimCampus(){assert(!run('window.PokemonLacosCampus166.claim()'));assert(run('(()=>{const old=Date.now,end=state.campus166.job.end+1;Date.now=()=>end;try{return window.PokemonLacosCampus166.claim()}finally{Date.now=old}})()'));}
function claimLab(){assert(run('!window.PokemonLacosLab117.claim()'));assert(run('(()=>{const old=Date.now,end=state.lab117.job.end+1;Date.now=()=>end;try{return window.PokemonLacosLab117.claim()}finally{Date.now=old}})()'));}
run('state=blank();state.team=[make(25,25)];state.active=state.team[0].uid;state.box=[make(4,20),make(1,10),make(132,10)];state.box[0].ivs.atk=25;state.box[0].hp=maxhp(state.box[0]);state.money=1250000;state.journey=freshJourney13(state);busy=false;state.settings.autoCapture=false;state.settings.chain=false;save();');
assert(run('projectCount104()===0&&projectTotal104()===923000&&projectInvested104()===0&&ITEMS.ball.cost===100&&ivPrice81(25)===22575&&ivDuration81(25)===ivMinutes81(25)*60000'));
assert(run('navigate77("projects")&&tab==="projects"&&$("main").innerHTML.includes("Construa o futuro")&&$("main").innerHTML.includes("Laboratório dos Laços")&&$("main").innerHTML.includes("Estufa do Recanto")&&$("main").innerHTML.includes("Oficina de Expedições")'));
assert(!action('projectPreview104','lab')); assert(run('state.money===1250000&&projectCount104()===0'));
run('state.campaign.badges=8;state.campaign.league=5;save();const initialRoster104=JSON.stringify(state.team);const initialJourney104=JSON.stringify(state.journey);const initialBox104=JSON.stringify(state.box);');
assert(action('projectPreview104','lab')); assert(run('$("#modal")!==null&&$("modal").innerHTML.includes("25.000")')); action('projectCancel104','lab'); assert(!action('projectPurchase104','lab',1)); assert(run('state.money===1250000&&projectCount104()===0'));
assert(action('projectPreview104','lab'));run('busy=true;');assert(!action('projectPurchase104','lab',1));run('busy=false;');
assert(action('projectPurchase104','lab',1));assert(run('projectLevel104("lab")===0&&state.lab117.job.id==="tier1"'));claimLab();assert(run('state.money===1225000&&projectLevel104("lab")===1&&projectInvested104()===25000&&state.projects104.receipts.length===1&&state.ledger103.rows.at(-1).category==="Projetos do Vale"&&state.ledger103.rows.at(-1).delta===-25000'));
assert(!action('projectPurchase104','lab',1));assert(run('state.money===1225000&&projectLevel104("lab")===1'));
assert(run('JSON.stringify(state.team)===initialRoster104&&JSON.stringify(state.journey)===initialJourney104&&JSON.stringify(state.box)===initialBox104'));
assert(run('ivPrice81(25)===20318&&ivDuration81(25)===Math.ceil(ivMinutes81(25)*60*.9)*1000'));
run('const p104=state.box[0];const beforeTrain104=state.money;');
assert(run('startIVTraining81(p104.uid,"atk")'));assert(run('state.training.iv81.projectTier104===1&&state.training.iv81.cost===20318&&state.money===beforeTrain104-20318&&ivPlan81(state.training)'));
run('const oldSession104=JSON.stringify(state.training);');
assert(action('projectPreview104','lab'));assert(action('projectPurchase104','lab',2));assert(run('projectLevel104("lab")===1'));claimLab();assert(run('JSON.stringify(state.training)===oldSession104&&ivPlan81(state.training)&&ivPrice81(25)===19189'));
assert(action('projectPreview104','lab'));assert(action('projectPurchase104','lab',3));assert(run('projectLevel104("lab")===2'));claimLab();assert(run('JSON.stringify(state.training)===oldSession104&&ivPlan81(state.training)&&ivPrice81(25)===16932'));
assert(run('state.training.iv81.cost===20318&&state.training.end-state.training.start37===ivDuration81(25,1)'));
run('const realNow104=Date.now;const future104=state.training.end+100;Date.now=()=>future104;');
assert(run('claimIVTraining81()&&p104.ivs.atk===26'));assert(!run('claimIVTraining81()'));run('Date.now=realNow104;');
console.log('PASS 104: real project navigation, gating, cancel, stale and duplicate receipt, busy guard; discounts and legacy/snapshot training validity across upgrades; actual +1 IV.');
// Nursery: preserve job created before the upgrade; new cycles use actual duration, not a visual-only quote.
run('state.nursery.pairs[0].parents=[state.box[1].uid,state.box[2].uid];action({dataset:{act:"nurseryBreed",id:"0"}});const eggBefore104=JSON.stringify(state.nursery.pairs[0].job);');
assert(run('state.nursery.pairs[0].job.end-state.nursery.pairs[0].job.start===90000'));
assert(action('projectPreview104','nursery'));assert(action('projectPurchase104','nursery',1));claimCampus();assert(run('JSON.stringify(state.nursery.pairs[0].job)===eggBefore104'));
run('state.nursery.pairs[0].job.start=Date.now()-90100;state.nursery.pairs[0].job.end=Date.now()-100;action({dataset:{act:"nurseryCollect",id:"0"}});const incubBefore104=JSON.stringify(state.nursery.incubators[0]);');
assert(run('state.nursery.incubators[0].end-state.nursery.incubators[0].start===108000'));
assert(action('projectPreview104','nursery'));assert(action('projectPurchase104','nursery',2));claimCampus();
assert(action('projectPreview104','nursery'));assert(action('projectPurchase104','nursery',3));claimCampus();
assert(run('JSON.stringify(state.nursery.incubators[0])===incubBefore104'));
run('action({dataset:{act:"nurseryBreed",id:"0"}});');
assert(run('state.nursery.pairs[0].job.end-state.nursery.pairs[0].job.start===63000&&projectNurseryTime104(NURSERY_HATCH_MS)===84000'));
assert(run('daycarePage().includes("63s")===false&&daycarePage().includes("Estufa do Recanto")'));
console.log('PASS 104: original egg and incubator deadlines preserved after upgrade; newly created sessions use real shorter times.');
// Workshop: exact unified price, no Master Ball or stones discount, no discount on earlier prices.
assert(action('projectPreview104','workshop'));assert(action('projectPurchase104','workshop',1));claimCampus();assert(run('ITEMS.ball.cost===570&&ITEMS.great.cost===1368&&ITEMS.potion.cost===684&&ITEMS.fireStone.cost===15600&&ITEMS.master.cost===0'));
assert(action('projectPreview104','workshop'));assert(action('projectPurchase104','workshop',2));claimCampus();assert(run('ITEMS.ball.cost===540'));
assert(action('projectPreview104','workshop'));assert(action('projectPurchase104','workshop',3));claimCampus();
assert(run('ITEMS.ball.cost===510&&ITEMS.potion.cost===612&&projectCount104()===9&&projectInvested104()===923000&&state.projects104.receipts.length===9&&ownsStyle96(style96ById.get("patron104"))'));
run('const moneyBeforeBuy104=state.money;const ballsBefore104=state.items.ball;action({dataset:{act:"buy",item:"ball",count:"5"}});');
assert(run('state.money===moneyBeforeBuy104-2550&&state.items.ball===ballsBefore104+5&&ITEMS.ball.cost===510'));
assert(run('marketItem46("ball").includes("5.100")&&bag().includes("Oficina de Expedições")'));
run('state.captureRules16.autoRestock=true;state.captureRules16.restockReserve=1000;state.captureRules16.restockBallTrigger=3;state.captureRules16.restockBallTarget=3;state.items.ball=0;const beforeRestock104=state.money;');
assert(run('restockItems24(["ball"])===3&&state.money===beforeRestock104-1530&&state.items.ball===3'));
assert(run('styleEquip96("patron104")&&portrait().includes("bg-patron104")'));
run('save();');const money=run('state.money'),receipt=run('JSON.stringify(state.projects104)'),train=run('JSON.stringify(state.team)');
const ctx2={...ctx,window:{addEventListener(){}}};ctx2.global=ctx2;ctx2.globalThis=ctx2;vm.createContext(ctx2);for(const f of scripts)vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx2,{filename:f});const r2=s=>vm.runInContext(s,ctx2);
assert(r2('projectCount104()===9&&ITEMS.ball.cost===510&&ownsStyle96(style96ById.get("patron104"))&&state.profile88.background==="patron104"&&valid(state)'));
assert.equal(r2('state.money'),money);assert.equal(r2('JSON.stringify(state.projects104)'),receipt);assert.equal(r2('JSON.stringify(state.team)'),train);
assert(r2('navigate77("projects")&&$("main").innerHTML.includes("Campus dos Patronos")&&!$("main").innerHTML.includes("Esta tela não carregou")&&runtime77.errors.length===0'));
console.log('PASS 104: actual purchases and restock use workshop price; nine unique receipts, completion reward, reload preserves money, grants, gear and roster.');
// Independent failure test with fresh save whose storage refuses writes.
r2('state=blank();state.team=[make(25,15)];state.active=state.team[0].uid;state.campaign.badges=4;state.money=100000;busy=false;save();projectPreview104("lab");');
const oldSet=ctx2.localStorage.setItem;ctx2.localStorage.setItem=(k,v)=>{if(k==='pokemon-lacos-hibrido-01-v1')throw Error("mock disk failure");oldSet(k,v)};
assert(!r2('projectBuy104("lab",1)'));assert(r2('state.money===100000&&projectLevel104("lab")===0&&state.projects104.receipts.length===0'));ctx2.localStorage.setItem=oldSet;
console.log('PASS 104: simulated storage failure rolls back purchase, no loss of balance.');
