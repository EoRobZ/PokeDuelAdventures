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


const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const css=fs.readFileSync(path.join(root,'route92.css'),'utf8');
assert(html.includes('route92.css')&&html.includes('assets/ui/brand92/favicon.ico'));
run('state=blank();state.team=[make(7,20),make(4,20)];state.active=state.team[0].uid;state.campaign.badges=8;state.campaign.league=1;state.journey=freshJourney13();state.journey.progress=4;state.journey.nodes.slice(0,4).forEach(n=>n.done=true);tab="adventure";render()');
const before=run('JSON.stringify(state)');
const s=run('journeyRead68()');assert.equal(s.j.total,78);
const h=run('journeyMap68()');assert(h.includes('Liga Pokémon · Bruno'));
assert.equal((h.match(/data-event92=/g)||[]).length,s.j.total+1);
assert.equal((h.match(/aria-current="step"/g)||[]).length,1);
assert.equal((run('journey68()').match(/data-event92=/g)||[]).length,s.j.total+5);
assert.equal(run('JSON.stringify(state)'),before);
for(const event of Object.keys(run('EVENT68'))){
 const node={index:4,event,routeId:s.j.nodes[0].routeId};
 ctx.node=node;
 for(const status of [3,4,5]){
  ctx.p=status;
  const card=run('journeyChip68(node,{d:stageDescriptor13(),p},true)');
  assert(card.includes('data-event92="'+event+'"'));
  assert(card.includes('style="--scene68:url('));
  assert(card.includes('aria-label=')&&card.includes('chip-status68'));
  assert(card.includes(status===3?'upcoming':status===4?'current':'done'));
 }
 assert(css.includes('[data-event92="'+event+'"]'));
}
for(const m of css.matchAll(/url\('([^']+)'\)/g))assert(fs.existsSync(path.join(root,m[1])),m[1]);
assert(run('journeyEventKey92({event:"__proto__"})==="mystery"'));
run('action({dataset:{act:"journeyDetails42"}})');assert(els.get('modal').innerHTML.includes('data-event92='));
run('action({dataset:{act:"journeyRefresh68"}})');assert(els.get('modal').innerHTML.includes('data-event92='));
assert.equal(run('JSON.stringify(state)'),before);
console.log('PASS 92: 78-node Bruno atlas + destination, preview and track, all 12 distinct category styles and status variants, intact label/ARIA and location art, refresh, no save mutation, icon and assets.');
