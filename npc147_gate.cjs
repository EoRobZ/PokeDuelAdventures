const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert');
const root=path.resolve(process.argv[2]);
function boot(initial=null){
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


const t=boot(),run=t.run;run('action({dataset:{act:"storyMode97",id:"journal"}});action({dataset:{act:"starter",n:"4"}});ensureProfile();state.settings.chain=false;state.journey.paused=true;');
const free=['brunoPatrol147','pertile147','ia147','carvalho147'],rivals=['rivalExplorer147','rivalHiker147','rivalWater147','rivalBotanist147','rivalRocket147','rivalElite147'];const start=JSON.parse(run('JSON.stringify({id:state.profile.id,uid:state.active,money:state.money,companion:state.profile88.companionUid})'));
for(const look of [...free,...rivals]){const opt=JSON.parse(run('JSON.stringify(PROFILE_LOOKS.find(x=>x.id==='+JSON.stringify(look)+'))'));assert(opt.painted&&fs.existsSync(path.join(root,opt.path)));if(rivals.includes(look))continue;assert(run('chooseCosmetic88("look",'+JSON.stringify(look)+')'));assert(run('portrait().includes(profileImagePath62(state.profile.look))'));run('save()');let re=boot(['pokemon-lacos-hibrido-01-v1',t.local.get('pokemon-lacos-hibrido-01-v1')]);assert.equal(re.run('state.profile.look'),look);assert.equal(re.run('state.profile88.look'),look);assert.equal(re.run('state.active'),start.uid);}
assert(!run('chooseCosmetic88("look","rivalElite147")'));run('state.profile.unlocked.push("trainer")');for(const look of rivals)assert(run('chooseCosmetic88("look",'+JSON.stringify(look)+')'));run('save()');let re=boot(['pokemon-lacos-hibrido-01-v1',t.local.get('pokemon-lacos-hibrido-01-v1')]);assert.equal(re.run('state.profile.look'),'rivalElite147');assert.equal(re.run('state.profile.id'),start.id);assert.equal(re.run('state.active'),start.uid);assert.equal(re.run('state.money'),start.money);assert.equal(re.run('state.profile88.companionUid'),start.companion);assert(run('PROFILE_LOOKS.some(x=>x.id==="lia88")&&PROFILE_LOOKS.some(x=>x.id==="caio88")&&PROFILE_LOOKS.some(x=>x.id==="arcadeNara132")'));
console.log('PASS 147 NPC: four free portraits, six victory-unlocked route portraits, preserved previous characters, reload/identity/companion/money unchanged.');
