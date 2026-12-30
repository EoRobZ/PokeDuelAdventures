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

const clickNav=(name)=>{const el={dataset:{tab:name},disabled:false};const event={target:{closest:(sel)=>sel.includes('data-tab="team"')?name==="team"?el:null:sel.includes('data-tab="powers"')?name==="powers"?el:null:sel.includes("data-tab")?el:null},preventDefault(){},stopImmediatePropagation(){this.stopped=true}};for(const fn of listeners.click||[]){fn(event);if(event.stopped)break;}};

run('weather=()=>"Nublado";state=blank();Math.random=(()=>{let x=337;return ()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296}})();state.team=[make(7,5)];state.active=state.team[0].uid;state.settings.autoCapture=true;state.settings.chain=true;state.journey.paused=false;state.speed=3;tab="adventure";busy=false;centerVisit=null;state.money=3000;state.items.ball=250;state.items.great=100;state.items.ultra=20;schedule()');
const pages=['quests','training','bag','powers','dex','settings','progression','profile','daycare','guides','lab','expeditions','adventure'];
let clicks=0,ticks=0;
for(;ticks<8000;ticks++){
 if(ticks%5===0){clickNav(pages[clicks++%pages.length]);}
 let t=run('busy?battleActionTimer12:timer');if(!timers.has(t))t=run('captureTimer15');
 if(!timers.has(t)){run('watchRuntime77()');t=run('busy?battleActionTimer12:timer');if(!timers.has(t))t=run('captureTimer15');}
 const f=timers.get(t);assert(f,'missing callback '+run('JSON.stringify(window.PokemonLacosRuntime77.status())'));timers.delete(t);f.fn();
 if(run('state.campaign.badges>0'))break;
}
assert(run('state.campaign.badges>0&&state.stats.wins>0&&state.stats.captures>0&&valid(state)'),run('JSON.stringify({campaign:state.campaign,j:state.journey.progress,attempts:state.journey.attempts,team:state.team.map(p=>[p.n,p.lv,p.hp]),wins:state.stats.wins,captures:state.stats.captures,errors:runtime77.errors})'));
console.log('PASS',clicks,'menu clicks,',ticks+1,'callbacks with captures; reached Brock badge; valid/persistent state. '+run('JSON.stringify({wins:state.stats.wins,defeats:state.stats.defeats,captures:state.stats.captures,errors:runtime77.errors.length})'));
