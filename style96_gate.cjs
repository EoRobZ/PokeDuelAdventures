const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert');
const root=path.resolve(process.argv[2]);function boot(initial=null){
const els=new Map(),timers=new Map(),local=new Map(initial?[initial]:[]),listeners={};let timerId=1;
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

return {run,timers,local,listeners};}
let {run,timers,local,listeners}=boot();
run('state=blank();state.team=[make(4,20),make(7,20)];state.team[0].uid="lead";state.team[1].uid="second";state.active="lead";state.money=15000;tab="adventure";save();render();');
assert(run('navigate77("style")&&tab==="style"&&$("main").innerHTML.includes("Loja de Estilo")'));
assert(run('window.PokemonLacosStyle96.list().length>=21&&!$("main").innerHTML.includes("Eclipse Impossível")'));
assert(run('styleInventory96().owned.length===0&&state.profile88.frame==="gold"'));
assert(run('!styleEquip96("ember96")&&!stylePreview96("eclipse96")&&!styleBuy96("frost96")'));
run('state.money=100;save()');
assert(run('stylePreview96("ember96")&&$("modal").innerHTML.includes("Saldo insuficiente")&&!styleBuy96("ember96")&&state.money===100'));
run('state.money=15000;save();const statBefore96=JSON.stringify(state.team),itemsBefore96=JSON.stringify(state.items),balance96=state.money;');
assert(run('stylePreview96("ember96")&&$("modal").innerHTML.includes("frame-ember.svg")&&state.profile88.frame==="gold"'));
assert(run('styleBuy96("ember96")&&state.money===balance96-2800&&ownsStyle96(style96ById.get("ember96"))'));
assert(run('!styleBuy96("ember96")&&state.money===balance96-2800'));
assert(run('styleEquip96("ember96")&&state.profile88.frame==="ember96"&&portrait().includes("frame-ember.svg")'));
assert(run('JSON.stringify(state.team)===statBefore96&&JSON.stringify(state.items)===itemsBefore96'));
assert(run('!styleEquip96("dragon96")&&!styleEquip96("eclipse96")'));
run('state.campaign.badges=8;state.quests80.claimed.push("badge8");state.stats.wins=100;state.caught.push(144);state.shinyCaught=[25];save();');
assert(run('["frost96","moon96","dragon96","wing96","ranger96"].every(id=>styleInventory96().owned.includes(id))&&!styleInventory96().owned.includes("eclipse96")'));
assert(run('styleEquip96("ranger96")&&portrait().includes("look-ranger-pintura.webp")'));
assert(run('styleBuy96("stars96")&&styleEquip96("stars96")&&portrait().includes("bg-stars96")'));
run('profileEdit();');assert(run('$("modal").innerHTML.includes("Brasa Imperial")&&!$("modal").innerHTML.includes("Eclipse Impossível")&&$("modal").innerHTML.includes("frame-ember.svg")'));
run('state.shinyCaught.push(144);save();render()');
assert(run('styleInventory96().owned.includes("eclipse96")&&stylePage96().includes("Eclipse Impossível")&&stylePreview96("eclipse96")&&styleEquip96("eclipse96")'));
run('state.shinyCaught=[];state.caught=[];save()');
assert(run('styleInventory96().owned.includes("eclipse96")&&state.profile88.frame==="eclipse96"'));
run('action({dataset:{act:"styleKind96",id:"frame"}});action({dataset:{act:"styleFilter96",id:"owned"}})');
assert(run('$("main").innerHTML.includes("Eclipse Impossível")&&!$("main").innerHTML.includes("Patrulheiro dos Ecos")&&!$("main").innerHTML.includes("Maré de Safira")'));
run('state.campaign=freshCampaign();state.stats.wins=0;state.money=5000;state.battle=null;state.route="forest";state.active="lead";busy=false;save()');
const saved=local.get(run('KEY')), reload=boot([run('KEY'),saved]);
assert(reload.run('valid(state)&&state.profile88.frame==="eclipse96"&&state.profile88.look==="ranger96"&&state.profile88.background==="stars96"&&ownsStyle96(style96ById.get("ember96"))&&state.money===5000'));
assert(reload.run('navigate77("style")&&$("main").innerHTML.includes("Eclipse Impossível")&&portrait().includes("frame-eclipse.svg")'));
assert(reload.run('chooseCosmetic88("frame","gold")&&chooseCosmetic88("frame","ember96")'));
run('const invalid=copy(state);invalid.style96={schema:1};invalid.profile88.frame="ember96";normalize(invalid)');
assert(run('Array.isArray(invalid.style96.owned)&&invalid.profile88.frame==="gold"'));
assert(run('navigate77("bag")&&!$("main").innerHTML.includes("Brasa Imperial")&&!(Object.hasOwn(ITEMS,"ember96"))'));
assert(run('navigate77("adventure")&&tab==="adventure"&&state.settings.autoBattle'));
assert(run('style96Items.filter(o=>o.kind==="frame").length>=15'));
const assetDir=path.join(root,'assets/ui/style96');
assert(fs.readdirSync(assetDir).filter(s=>s.endsWith('.svg')).length>=18);
console.log('PASS style96: actual script bootstrap and navigation, secret hiding, locked and insufficient-balance rejection, one debit/purchase, preview nonmutating, equip/render, no stat or inventory changes, real achievement/mission grants, filters and secret persistence, actual reboot, malformed save normalization, old frames, separate market, battle navigation.');

// Season relic is only unlocked after a genuine recorded finale victory.
assert(run('!ownsStyle96(style96ById.get("bond99"))&&!stylePage96().includes("Laço Inquebrável")'));
run('initStory97().finalWon=true;save();');
assert(run('ownsStyle96(style96ById.get("bond99"))&&stylePage96().includes("Laço Inquebrável")'));
console.log('PASS 99: secret season relic unlocks from final victory, not purchase.');
