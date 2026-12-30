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
run('state=blank();state.campaign={badges:8,league:1};state.team=[make(6,100),make(55,100)];state.active=state.team[0].uid;state.caught=Array.from({length:40},(_,i)=>i+1);state.money=10000;state.aiItems95.autoRestock=false;state.settings.autoCapture=false;state.settings.chain=false;state.journey=freshJourney13(state);busy=false;tab="expeditions";save();');
assert(run('!ownsStyle96(style96ById.get("cartographer106"))&&!stylePage96().includes("Cartógrafo dos Ecos")'));
assert(run('EXPEDITIONS106.every(a=>!ownsStyle96(style96ById.get(a.id+"106")))'));
run('migrateHistory108(state)');
const oldTeam=run('JSON.stringify(state.team)'),oldBox=run('JSON.stringify(state.box)');
run('const money106=state.money;const balls106={great:state.items.great,ultra:state.items.ultra};');
for(const [i,id] of ['safari','caverna','usina','arquipelago'].entries()){
 run('const aReward'+i+'=expArea106("'+id+'"), recReward'+i+'=expRecord106(aReward'+i+');recReward'+i+'.completions=1;recReward'+i+'.observed=expSpecies106(aReward'+i+').slice(0,aReward'+i+'.discovery);recReward'+i+'.captured=expSpecies106(aReward'+i+').slice(0,aReward'+i+'.capture);');
 assert(run('claimExp106("'+id+'","survey")&&ownsStyle96(style96ById.get("'+id+'106"))&&!claimExp106("'+id+'","survey")'));
 assert(run('claimExp106("'+id+'","capture")&&!claimExp106("'+id+'","capture")'));
 if(i<3)assert(run('!ownsStyle96(style96ById.get("cartographer106"))'));
}
assert(run('ownsStyle96(style96ById.get("cartographer106"))&&state.money===money106+3300&&state.items.great===balls106.great+4&&state.items.ultra===balls106.ultra+5&&expeditionPage106().includes("Cartógrafo dos Ecos conquistado")'));
assert(run('styleEquip96("cartographer106")&&styleEquip96("safari106")&&portrait().includes("frame-cartographer106.svg")&&portrait().includes("bg-safari106")'));
assert.equal(run('JSON.stringify(state.team)'),oldTeam);assert.equal(run('JSON.stringify(state.box)'),oldBox);
run('save();state=normalize(JSON.parse(localStorage.getItem(KEY)));');
assert(run('ownsStyle96(style96ById.get("cartographer106"))&&state.profile88.frame==="cartographer106"&&state.profile88.background==="safari106"&&EXPEDITIONS106.every(a=>!claimExp106(a.id,"survey")&&!claimExp106(a.id,"capture"))&&valid(state)'));
for(const file of ['safari','caverna','usina','arquipelago'])assert(fs.existsSync(path.join(root,'assets/scenery/ecos106_'+file+'.webp')));
assert(fs.existsSync(path.join(root,'assets/ui/style96/frame-cartographer106.svg')));
run('state.seen.push(104);researchDetails102(104);');assert(run('$("modal").innerHTML.includes("HABITATS OPCIONAIS")&&$("modal").innerHTML.includes("Caverna Âmbar")'));run('action({dataset:{act:"exp106OpenFromDex"}});');assert(run('tab==="expeditions"'));
console.log('PASS 106: actual Pokédex research habitat link and navigation.');
console.log('PASS 106: reward claims through game functions, four landscapes unlock only after each survey, all eight objectives unlock secret frame, no repeated reward, cosmetics persist/equip without changing stats or roster.');
