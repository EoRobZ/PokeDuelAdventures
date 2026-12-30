const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert');
const root=path.resolve(process.argv[2]),v=Number(path.basename(root).replace('base',''));
const els=new Map(),timers=new Map(),local=new Map(),listeners={};let timerId=1;
class FakeClassList{add(){}remove(){}toggle(){}contains(){return false}}
class FakeEl{constructor(id=''){this.id=id;this.innerHTML='';this.textContent='';this.dataset={};this.style={setProperty(){}};this.classList=new FakeClassList();this.value='';this.checked=false;this.disabled=false;this.files=[];this.scrollTop=0;this.selectionStart=0;this.selectionEnd=0;}addEventListener(){}focus(){}setSelectionRange(){}click(){}closest(){return null}setAttribute(){}getAttribute(){return null}removeAttribute(){}querySelector(){return null}querySelectorAll(){return []}}
const document={hidden:false,body:new FakeEl('body'),getElementById(id){if(!els.has(id))els.set(id,new FakeEl(id));return els.get(id)},querySelectorAll(){return []},querySelector(){return null},addEventListener(k,f,capture){(listeners[k]??=[]).push({f,capture:!!capture})},createElement(){return new FakeEl()},};
class Image{set src(v){this._src=v;}get src(){return this._src}}
class Audio{constructor(src){this.src=src;this.paused=true;this.volume=1;}play(){this.paused=false;return Promise.resolve();}pause(){this.paused=true;}addEventListener(){}}
const ctx={console,document,window:{addEventListener(){}},Image,Audio,localStorage:{getItem:k=>local.get(k)||null,setItem:(k,v)=>local.set(k,v),removeItem:k=>local.delete(k)},setTimeout:(fn,delay=0)=>{const id=timerId++;timers.set(id,{fn,delay});return id},clearTimeout:id=>timers.delete(id),setInterval:()=>0,clearInterval:()=>{},Date,Math,JSON,Object,Array,Set,Map,Number,String,Boolean,RegExp,Error,Blob,URL,Intl,performance:{now:()=>0},confirm:()=>true};
ctx.global=ctx;ctx.globalThis=ctx;vm.createContext(ctx);
const scripts=[...fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
for(const f of scripts)vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx,{filename:f});
const run=s=>vm.runInContext(s,ctx);

run(`state=blank();state.team=[make(4,8)];state.box=[make(1,20),make(25,20)];state.active=state.team[0].uid;state.campaign.badges=2;save()`);

run(`state=blank();state.team=[6,65,68,130,149,143].map((n,i)=>{let p=make(n,99);p.uid='strong'+i;p.ivs=Object.fromEntries(STAT_KEYS73.map(k=>[k,25]));p.hp=maxhp(p);return p});state.box=[76,25,45,51].map((n,i)=>{let p=make(n,52);p.uid='weak'+i;p.hp=maxhp(p);return p});state.active=state.team[0].uid;state.campaign.badges=8;state.campaign.league=4;state.journey=null;ensureJourney13();`);
const before=run('JSON.stringify(state.team.map(p=>p.uid))');let chosen=run('recommend39()');assert.equal(chosen.length,6);assert(chosen.every(x=>x.startsWith('strong')));assert.equal(run('JSON.stringify(state.team.map(p=>p.uid))'),before);
// Eligible candidate in PC can still replace a significantly weaker party member;
// protected Pokémon cannot be recommended or moved through the real action.
run(`state.team[5].lv=20;state.team[5].hp=maxhp(state.team[5]);state.box[0].lv=98;state.box[0].hp=maxhp(state.box[0]);state.box[1].lv=100;state.box[1].hp=maxhp(state.box[1]);state.training={uid:state.box[1].uid,end:Date.now()+600000};`);
chosen=run('recommend39()');assert(chosen.includes('weak0')&&!chosen.includes('weak1'));assert.equal(chosen.length,6);assert.equal(new Set(chosen).size,6);
const money=run('state.money'),ids=run('allMons().map(p=>p.uid).sort().join(",")');run('busy=false;state.battle=null;tab="team";action({dataset:{act:"recommend39"}})');assert(run('state.team.some(p=>p.uid==="weak0")&&!state.team.some(p=>p.uid==="weak1")'));assert.equal(run('state.money'),money);assert.equal(run('allMons().map(p=>p.uid).sort().join(",")'),ids);console.log('PASS: optional recommendation preserves stronger combatants, includes valid upgrade, excludes reserved training, real voluntary apply, no lost Pokémon or debit.');
