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
run('state=blank();state.team=[make(25,20),make(4,25)];state.active=state.team[0].uid;state.box=[make(55,30)];state.aiItems95.autoRestock=false;state.settings.chain=true;busy=false;save();');
assert(run('navigate77("guides")&&tab==="guides"&&$("main").innerHTML.includes("Guias do treinador")&&GUIDES105.length===15&&($("main").innerHTML.match(/class="manual-card105"/g)||[]).length===15'));
assert(run('guidesPage105().includes("Hiper")&&guidesPage105().includes("Cura Total")&&guidesPage105().includes("1 em 512")'));
assert(run('navigate77("lab")&&tab==="lab"&&$("main").innerHTML.includes("Central de Pokébolas")'));
run('action({dataset:{act:"labSection117",id:"sim"}})');assert(run('$("main").innerHTML.includes("Projeção individual")'));
run('const labReal105=JSON.stringify(state.team);const labBox105=JSON.stringify(state.box);const labMoney105=state.money;const chosenLab105=state.team[0];const currentLab105=labProjection105(chosenLab105,chosenLab105.lv,"atk",chosenLab105.ivs.atk);');
assert(run('currentLab105.rows.every(x=>x.now===x.next)&&currentLab105.cpNow===currentLab105.cpNext'));
assert(run('labSelect105("labLevel105","100")&&labSelect105("labIV105","31")&&labPage105().includes("projeção Nv. 100")'));
assert(run('labSelect105("labMon105",state.box[0].uid)&&labPage105().includes("Golduck")&&labSelect105("labStat105","spe")'));
assert(run('labProjection105(state.box[0],101,"spe",100).projected.lv===100&&labProjection105(state.box[0],1,"spe",-99).ivNext===0'));
assert(run('JSON.stringify(state.team)===labReal105&&JSON.stringify(state.box)===labBox105&&state.money===labMoney105&&runtime77.errors.length===0'));
run('action({dataset:{act:"researchLab105"}});');assert(run('tab==="dex"&&$("main").innerHTML.includes("Pesquisa de Campo")'));
run('navigate77("lab");action({dataset:{act:"synergyOpen102"}});');assert(run('$("modal").innerHTML.includes("Sinergia da equipe")'));
assert(run('state.settings.chain===true&&runtime77.errors.length===0'));
console.log('PASS 105: 15 real guide articles, both navigation entries, lab projection with current stats, valid bounds and team+PC, no modification of roster, stats or money, actual research and synergy links, journey remains automatic.');
