const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert');
const root=path.resolve(process.argv[2]);
function boot(initial=null,sessionEntries=[]){
const els=new Map(),timers=new Map(),local=new Map(initial?[initial]:[]),listeners={},session=new Map(sessionEntries);let timerId=1;
class FakeClassList{add(){}remove(){}toggle(){}contains(){return false}}
class FakeEl{constructor(id=''){this.id=id;this.innerHTML='';this.textContent='';this.dataset={};this.style={setProperty(){}};this.classList=new FakeClassList();this.value='';this.checked=false;this.disabled=false;this.files=[];this.scrollTop=0;this.selectionStart=0;this.selectionEnd=0;this.events={};this.open=false;this.type='password';if(id==='login111'){this.showModal=()=>{this.open=true;};this.close=()=>{this.open=false;};}}addEventListener(k,f){(this.events[k]??=[]).push(f);}fire(k){for(const f of this.events[k]||[])f({preventDefault(){}});}focus(){}setSelectionRange(){}click(){}closest(){return null}setAttribute(){}getAttribute(){return null}removeAttribute(){}querySelector(){return null}querySelectorAll(){return []}}
const document={hidden:false,body:new FakeEl('body'),getElementById(id){if(!els.has(id))els.set(id,new FakeEl(id));return els.get(id)},querySelectorAll(){return []},querySelector(){return null},addEventListener(k,f){(listeners[k]??=[]).push(f)},createElement(){return new FakeEl()},};
class Image{set src(v){this._src=v;}get src(){return this._src}}
class Audio{constructor(src){this.src=src;this.paused=true;this.volume=1;}play(){this.paused=false;return Promise.resolve();}pause(){this.paused=true;}addEventListener(){}}
const ctx={console,document,sessionStorage:{getItem:k=>session.get(k)||null,setItem:(k,v)=>session.set(k,v)},window:{addEventListener(){}},Image,Audio,localStorage:{getItem:k=>local.get(k)||null,setItem:(k,v)=>local.set(k,v),removeItem:k=>local.delete(k)},setTimeout:(fn,delay=0)=>{const id=timerId++;timers.set(id,{fn,delay});return id},clearTimeout:id=>timers.delete(id),setInterval:()=>0,clearInterval:()=>{},Date,Math,JSON,Object,Array,Set,Map,Number,String,Boolean,RegExp,Error,Blob,URL,Intl,performance:{now:()=>0},confirm:()=>true};
ctx.global=ctx;ctx.globalThis=ctx;vm.createContext(ctx);
const scripts=[...fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
for(const f of scripts)vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx,{filename:f});
const run=s=>vm.runInContext(s,ctx);

return {run,timers,local,listeners,els,session};}


const t=boot();assert(t.els.get('login111').open);assert(t.run('window.PokemonLacosEntry111.pending()'));assert(!t.run('bootComplete77&&state.team.length'));assert.equal(t.run('timer'),null);
t.els.get('loginName111').value='Robs';t.els.get('loginPass111').value='';t.els.get('loginForm111').fire('submit');assert(t.els.get('login111').open);assert(t.els.get('loginError111').textContent.includes('Preencha'));
t.els.get('loginPass111').value='ONLY-DEMO-SECRET';t.els.get('loginForm111').fire('submit');
assert(!t.els.get('login111').open);assert(!t.run('window.PokemonLacosEntry111.pending()'));assert.equal(t.els.get('loginPass111').value,'');assert.equal(t.run('state.profile.name'),'Robs');assert(t.els.get('modal').innerHTML.includes('FINAL MUNDIAL')&&!t.els.get('modal').innerHTML.includes('storyMode97'));
t.run('action({dataset:{act:"storyMode97",id:"journal"}});action({dataset:{act:"starter",n:"4"}});');
assert.equal(t.run('state.profile.name'),'Robs');assert.equal(t.run('state.team[0].origin108.trainerName'),'Robs');assert.equal(t.els.get('trainerName').textContent,'Robs');assert(t.run('profilePage().includes("Robs")'));
const key='pokemon-lacos-hibrido-01-v1',save=t.local.get(key),id=t.run('state.profile.id'),uid=t.run('state.active'),money=t.run('state.money');assert(!save.includes('ONLY-DEMO-SECRET'));assert(!JSON.stringify([...t.session]).includes('ONLY-DEMO-SECRET'));
const r=boot([key,save]);assert(r.els.get('login111').open);assert.equal(r.els.get('loginName111').value,'Robs');assert(r.run('window.PokemonLacosEntry111.pending()'));assert.equal(r.run('timer'),null);r.run('watchRuntime77()');assert.equal(r.run('timer'),null);
r.els.get('loginName111').value='Robs Vale';r.els.get('loginPass111').value='test2';r.els.get('loginForm111').fire('submit');assert.equal(r.run('state.profile.name'),'Robs Vale');assert.equal(r.run('state.profile.id'),id);assert.equal(r.run('state.active'),uid);assert.equal(r.run('state.money'),money);assert(!r.els.get('login111').open);assert.notEqual(r.run('timer'),null);
const reload=boot([key,r.local.get(key)],[...r.session]);assert(!reload.els.get('login111').open);assert.equal(reload.run('state.profile.name'),'Robs Vale');
reload.run('tab="settings";render();action({dataset:{act:"loginEdit111"}});');assert(reload.els.get('login111').open);assert(!reload.run('window.PokemonLacosEntry111.pending()'));
reload.els.get('loginName111').value='Not Applied';reload.els.get('loginGuest111').fire('click');assert.equal(reload.run('state.profile.name'),'Robs Vale');assert(!reload.els.get('login111').open);
const guest=boot();guest.els.get('loginGuest111').fire('click');assert(!guest.els.get('login111').open);assert(guest.els.get('modal').innerHTML.includes('FINAL MUNDIAL')&&!guest.els.get('modal').innerHTML.includes('storyMode97'));
assert.equal(t.run('runtime77.errors.length'),0);assert.equal(r.run('runtime77.errors.length'),0);console.log('PASS login111: initial dialog, blank rejection, no password persistence, name card/header/origin, old UID and identity/money, same-tab reload, settings edit, guest, scheduler gated only at entry.');
