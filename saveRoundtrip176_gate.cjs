const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert');
const root=path.resolve(process.argv[2]),v=Number(path.basename(root).replace('base',''));
const els=new Map(),timers=new Map(),local=new Map(),listeners={};let timerId=1,failKey=null,exported=null;
class FakeClassList{add(){}remove(){}toggle(){}contains(){return false}}
class FakeEl{constructor(id=''){this.id=id;this.innerHTML='';this.textContent='';this.dataset={};this.style={setProperty(){}};this.classList=new FakeClassList();this.value='';this.checked=false;this.disabled=false;this.files=[];this.scrollTop=0;this.selectionStart=0;this.selectionEnd=0;}addEventListener(){}focus(){}setSelectionRange(){}click(){}closest(){return null}setAttribute(){}getAttribute(){return null}removeAttribute(){}querySelector(){return null}querySelectorAll(){return []}}
const document={hidden:false,body:new FakeEl('body'),getElementById(id){if(!els.has(id))els.set(id,new FakeEl(id));return els.get(id)},querySelectorAll(){return []},querySelector(){return null},addEventListener(k,f){(listeners[k]??=[]).push(f)},createElement(){return new FakeEl()},};
class Image{set src(v){this._src=v;}get src(){return this._src}}
class Audio{constructor(src){this.src=src;this.paused=true;this.volume=1;}play(){this.paused=false;return Promise.resolve();}pause(){this.paused=true;}addEventListener(){}}
const ctx={console,document,window:{addEventListener(){}},Image,Audio,localStorage:{getItem:k=>local.get(k)||null,setItem:(k,v)=>{if(k===failKey)throw Error('QuotaExceededError');local.set(k,v)},removeItem:k=>local.delete(k)},setTimeout:(fn,delay=0)=>{const id=timerId++;timers.set(id,{fn,delay});return id},clearTimeout:id=>timers.delete(id),setInterval:()=>0,clearInterval:()=>{},Date,Math,JSON,Object,Array,Set,Map,Number,String,Boolean,RegExp,Error,Blob,URL:{createObjectURL:b=>{exported=b;return "blob:test"},revokeObjectURL(){}},Intl,performance:{now:()=>0},confirm:()=>true};
ctx.global=ctx;ctx.globalThis=ctx;vm.createContext(ctx);
const scripts=[...fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
for(const f of scripts)vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx,{filename:f});
const run=s=>vm.runInContext(s,ctx);


// Complete simulated campaign snapshots are produced by the actual journey motor; no player files.
const fixtures=process.argv.slice(3).map(file=>JSON.parse(fs.readFileSync(file)).save);
assert(fixtures.length>=2,"provide two complete campaign snapshots");
run('action({dataset:{act:"storyMode97",id:"journal"}});action({dataset:{act:"starter",n:"7"}});save()');
const key=run('KEY'),previous=run('SAVE99.replaced'),backup=run('SAVE99.backup');
const importFile=async (data)=>{const target={id:'importFile',dataset:{},value:'test.json',files:[{text:()=>Promise.resolve(typeof data==='string'?data:JSON.stringify(data))}]};for(const fn of listeners.change||[])fn({target});await new Promise(r=>setImmediate(r));return run('$("toast").textContent')};
const signature=s=>({team:s.team,box:s.box,battle:s.battle,profile88:s.profile88,pcTags140:s.pcTags140,style96:s.style96,nursery:s.nursery,training:s.training,events85:{...s.events85,news:null},raid124:s.raid124,companion136:s.companion136,postgame126:{...s.postgame126,appearances:s.postgame126?.appearances||{}},active:s.active,money:s.money,items:s.items,caught:s.caught,shinyCaught:s.shinyCaught,campaign:s.campaign,journey:s.journey,story97:s.story97,patrol129:s.patrol129,fossil129:s.fossil129,arcade130:s.arcade130,lab117:s.lab117,guild169:s.guild169});
(async()=>{
 for(const f of fixtures){
  const old=local.get(key);
  const message=await importFile(f);
  assert(message.includes("Save importado"),message);
  const saved=JSON.parse(local.get(key));
  assert.equal(local.get(previous),old);
  assert.deepStrictEqual(signature(saved),signature(f),"campaign data changed at import");
  run('action({dataset:{act:"export"}})');
  assert(exported instanceof Blob);
  const round=JSON.parse(await exported.text());
  assert.deepStrictEqual(signature(round),signature(saved));
  assert((await importFile(round)).includes("Save importado"));
  assert.deepStrictEqual(signature(JSON.parse(local.get(key))),signature(saved));
  console.log("PASS campaign export+reimport: "+f.team.length+" team / "+f.box.length+" PC; campaign and story, money, inventory, UID, shiny, bonds preserved");
 }
 const old=local.get(key),memory=run('JSON.stringify(state)'),oldBackup=local.get(backup);
 assert(!(await importFile("{not json")).includes("Save importado"));
 assert.equal(local.get(key),old);assert.equal(run('JSON.stringify(state)'),memory);
 const duplicate=JSON.parse(old); duplicate.box.push(duplicate.team[0]);assert(!(await importFile(duplicate)).includes("Save importado"));assert.equal(local.get(key),old);
 failKey=key;
 const failure=await importFile(fixtures[0]); 
 assert(!failure.includes("Save importado"),"False success despite primary write failure: "+failure);
 assert.equal(local.get(key),old);assert.equal(run('JSON.stringify(state)'),memory,"live state replaced despite failed write"); 
 failKey=null;
 assert((await importFile(fixtures[0])).includes("Save importado"));
 console.log("PASS corrupt JSON, duplicate UID, simulated storage quota failure, successful retry");
})().catch(e=>{console.error(e);process.exitCode=1});
