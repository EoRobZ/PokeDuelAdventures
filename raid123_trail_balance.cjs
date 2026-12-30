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




const results=run(`(()=>{
const rosters={elite:[6,9,3,65,130,149],mixed:[6,18,26,95,54,51],low:[25,16,19,10,13,23],electric:[26,82,101,135,76,130],ice:[131,91,124,9,87,143],rock:[76,112,142,95,65,9],psychic:[143,97,65,123,127,130],bug:[123,127,12,49,15,47],high:[143,65,130,149,6,9]};
const rows=[];
for(const [name,ids] of Object.entries(rosters)){
 if(ids.some(n=>!DB[n]))continue;
 const party=ids.map((n,i)=>{const p=make(n,100);p.uid=name+i;p.ivs=Object.fromEntries(['hp','atk','def','spa','spd','spe'].map(k=>[k,name==='low'?10:31]));p.evs=evsFor73(name==='high'?{hp:252,spa:252,spd:6}:{});p.nature27='neutral';p.hp=maxhp(p);return p});
 for(const id of Object.keys(RAID122_PRESETS)){
 let wins=0,rounds=0,survivors=0,hp=0;
 for(let seed=1;seed<=20;seed++){
 let z=seed*9137;const rng=()=>((z=(Math.imul(z,1664525)+1013904223)>>>0)/4294967296),r=raidCreate122(Number(id),party,true);
 while(!r.result)raidStep122(r,rng);
 if(r.result==='Vitória')wins++;rounds+=r.round;survivors+=raidAlive122(r).length;hp+=r.boss.hp/r.totalHP;
 }
 rows.push({name,id,wins,rounds:(rounds/20).toFixed(1),survivors:(survivors/20).toFixed(1),hp:(hp/20).toFixed(2)});
 }
}
return JSON.stringify(rows);
})()`);
console.table(JSON.parse(results));
