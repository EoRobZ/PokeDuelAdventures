const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert');
const root=process.argv[2]||path.resolve(__dirname,'..'); const seed=Number(process.argv[3]||173);
const els=new Map(), timers=new Map();let timerId=1;
class FakeClassList{add(){}remove(){}toggle(){}contains(){return false}}
class FakeEl{constructor(id=''){this.id=id;this.innerHTML='';this.textContent='';this.dataset={};this.style={setProperty(){}};this.classList=new FakeClassList();this.value='';this.checked=false;this.disabled=false;this.files=[];this.scrollTop=0;this.selectionStart=0;this.selectionEnd=0;}addEventListener(){}focus(){}setSelectionRange(){}click(){}closest(){return null}setAttribute(){}getAttribute(){return null}removeAttribute(){}}
const document={hidden:false,body:new FakeEl('body'),getElementById(id){if(!els.has(id))els.set(id,new FakeEl(id));return els.get(id)},querySelectorAll(){return []},querySelector(){return null},addEventListener(){},createElement(){return new FakeEl()},};
const localStore=new Map();
const window={addEventListener(){}};
const FixedDate=class extends Date {constructor(...a){super(...(a.length?a:[2026,11,29,12,0,0]));}static now(){return new Date(2026,11,29,12,0,0).getTime();}};
const ctx={console,document,window,localStorage:{getItem:k=>localStore.get(k)||null,setItem:(k,v)=>localStore.set(k,v),removeItem:k=>localStore.delete(k)},setTimeout:(fn,delay=0)=>{const id=timerId++;timers.set(id,{fn,delay});return id},clearTimeout:id=>timers.delete(id),setInterval:()=>0,clearInterval:()=>{},Date:FixedDate,Math,JSON,Object,Array,Set,Map,Number,String,Boolean,RegExp,Error,Blob,URL,Intl,performance:{now:()=>0},confirm:()=>true};
ctx.global=ctx;ctx.globalThis=ctx;vm.createContext(ctx);
for(const f of ['species.js','daycare.js','campaign.js','moves10.js','battle11.js','game.js','battle12.js','expedition13.js','expedition14.js','expedition15.js','assets16.js','collection16.js','battle18.js','arena19.js','arena20.js','collection24.js','depth27.js','polish30.js','presentation33.js','progression37.js',...(fs.existsSync(path.join(root,'tactics39.js'))?['tactics39.js']:[])]){
  vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx,{filename:f});
}

const run=s=>vm.runInContext(s,ctx);

run(`Math.random=(()=>{let x=${seed};return ()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296}})();state=blank();state.team=[make(7,12),make(4,12),make(1,12)];state.active=state.team[0].uid;state.settings.autoCapture=false;state.settings.chain=true;state.journey.paused=false;state.speed=3;tab="adventure";busy=false;centerVisit=null;state.money=3000;schedule();`);
let ticks=0;for(;ticks<6000;ticks++){let t=run('busy?battleActionTimer12:timer');if(!timers.has(t))t=run('captureTimer15');let f=timers.get(t);if(!f)throw Error('scheduler stalled '+run('JSON.stringify({busy,tab,journey:state.journey.progress,paused:state.journey.paused,battle:state.battle?.kind,turn:state.battle?.turn})'));timers.delete(t);f.fn();if(run('state.campaign.badges>0'))break;}
console.log(JSON.stringify({seed,ticks:Math.min(ticks+1,6000),wins:run('state.stats.wins'),defeats:run('state.stats.defeats'),badges:run('state.campaign.badges'),progress:run('state.journey.progress'),levels:run('state.team.map(p=>p.lv)')}));
