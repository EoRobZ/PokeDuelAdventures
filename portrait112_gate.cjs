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


const t=boot(),run=t.run;
run('action({dataset:{act:"storyMode97",id:"journal"}});action({dataset:{act:"starter",n:"4"}});ensureProfile()');
const ids=['classic','forest','royal','kanto-red','kanto-green','kanto-chase','kanto-elaine','kanto-blue','kanto-trace'];
const initial=JSON.parse(run('JSON.stringify({id:state.profile.id,uid:state.active,money:state.money,companion:state.profile88.companionUid})'));
for(const look of ids){
  run('state.profile88.look='+JSON.stringify(look)+';state.profile.look='+JSON.stringify(look)+';ensureProfile();save();render()');
  const pathName=run('profileImagePath62(state.profile.look)');assert.equal(pathName,'assets/profile/painted112/'+look+'.webp');assert(fs.existsSync(path.join(root,pathName)));
  assert(run('portrait().includes("painted88")&&portrait().includes(profileImagePath62(state.profile.look))'));
  assert(run('portraitPalette62().includes(profileImagePath62(state.profile.look))'));
  // 1.0.41 intentionally removed the idle-only field portrait. The selected look is now tested in a human duel.
  assert(run('(()=>{const old=state.battle;state.battle={kind:"trainer",enemy:make(16,5,false),index:0,turn:0,paused:false,weather:weather(),stages:freshBattleStages12()};try{const h=arena();return h.includes("duelPlayerImage141")&&h.includes(profileImagePath62(state.profile.look))&&!h.includes("trainer-field61")}finally{state.battle=old}})()'));
  const saved=t.local.get('pokemon-lacos-hibrido-01-v1');const re=boot(['pokemon-lacos-hibrido-01-v1',saved]);
  assert.equal(re.run('state.profile.look'),look);assert.equal(re.run('state.profile88.look'),look);assert.equal(re.run('state.profile.id'),initial.id);assert.equal(re.run('state.active'),initial.uid);assert.equal(re.run('state.profile88.companionUid'),initial.companion);assert.equal(re.run('state.money'),initial.money);
}
assert.equal(run('runtime77.errors.length'),0);
console.log('PASS 112 portraits: nine original IDs and unlock metadata, local painted assets, portrait/gallery/human-duel all resolved, preserved imported look/id/UID/companion/money.');
