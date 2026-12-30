const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert');
const root=path.resolve(process.argv[2]),v=Number(path.basename(root).replace('base',''));
const els=new Map(),timers=new Map(),local=new Map(),listeners={};let timerId=1;
class FakeClassList{add(){}remove(){}toggle(){}contains(){return false}}
class FakeEl{constructor(id=''){this.id=id;this.innerHTML='';this.textContent='';this.dataset={};this.style={setProperty(){}};this.classList=new FakeClassList();this.value='';this.checked=false;this.disabled=false;this.files=[];this.scrollTop=0;this.selectionStart=0;this.selectionEnd=0;}addEventListener(){}focus(){}setSelectionRange(){}click(){}closest(){return null}setAttribute(){}getAttribute(){return null}removeAttribute(){}querySelector(){return null}querySelectorAll(){return []}}
const document={hidden:false,body:new FakeEl('body'),getElementById(id){if(!els.has(id))els.set(id,new FakeEl(id));return els.get(id)},querySelectorAll(){return []},querySelector(){return null},addEventListener(k,f){(listeners[k]??=[]).push(f)},createElement(){return new FakeEl()},};
class Image{set src(v){this._src=v;}get src(){return this._src}}
class Audio{constructor(src){this.src=src;this.paused=true;this.volume=1;}play(){this.paused=false;return Promise.resolve();}pause(){this.paused=true;}addEventListener(){}}
const ctx={console,document,window:{innerWidth:390,innerHeight:844,addEventListener(){},matchMedia(q){return {matches:this.innerWidth<=900||(this.innerWidth<=1200&&this.innerHeight<=600&&this.innerWidth>this.innerHeight)}}},Image,Audio,localStorage:{getItem:k=>local.get(k)||null,setItem:(k,v)=>local.set(k,v),removeItem:k=>local.delete(k)},setTimeout:(fn,delay=0)=>{const id=timerId++;timers.set(id,{fn,delay});return id},clearTimeout:id=>timers.delete(id),setInterval:()=>0,clearInterval:()=>{},Date,Math,JSON,Object,Array,Set,Map,Number,String,Boolean,RegExp,Error,Blob,URL,Intl,performance:{now:()=>0},confirm:()=>true};
ctx.global=ctx;ctx.globalThis=ctx;vm.createContext(ctx);
const scripts=[...fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
for(const f of scripts)vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx,{filename:f});
const run=s=>vm.runInContext(s,ctx);

const act=(a,id)=>run('action('+JSON.stringify({dataset:{act:a,id}})+')');
const preview=id=>act('labPreview117',id),start=id=>act('labStart117',id),claim=()=>act('labClaim117');
function finish(){assert(!claim(),'cannot claim early');assert(run('(()=>{const old=Date.now,end=state.lab117.job.end+1;Date.now=()=>end;try{return window.PokemonLacosLab117.claim()}finally{Date.now=old}})()'));assert(!claim(),'claim once');}
function task(id){assert(preview(id),'preview '+id);assert(start(id),'start '+id);finish();}




run('state=blank();state.team=[make(6,30),make(25,30)];state.active=state.team[0].uid;state.settings.autoCapture=true;state.journey=freshJourney13(state);busy=false;save();navigate77("adventure");');
assert(run('window.PokemonLacosMobile120.simple()&&document.body.dataset.mobileHud121==="simple"'));
assert(run('$("main").innerHTML.includes("mobileHud121")&&$("main").innerHTML.includes("Detalhes")'));
const before=run('JSON.stringify(state)'),t0=run('timer');
assert.equal(act('mobileHud121'),true);assert(run('!window.PokemonLacosMobile120.simple()&&document.body.dataset.mobileHud121==="detail"'));
assert.equal(act('mobileHud121'),false);assert(run('window.PokemonLacosMobile120.simple()&&document.body.dataset.mobileHud121==="simple"'));
assert.equal(run('JSON.stringify(state)'),before);assert.equal(run('timer'),t0);
const model=(id,left,bottom,width,height,enemy=false)=>{
 const saved={};return {dataset:{scale89:String(id),scaleMode89:'ground'},style:{setProperty:(k,v)=>saved[k]=v,getPropertyValue:k=>saved[k]||''},classList:{contains:k=>k==='enemy'&&enemy},getBoundingClientRect:()=>({left,top:bottom-height,width,height,bottom}),saved};
};
const hud=()=>{const saved={};return {saved,style:{setProperty:(k,v)=>saved[k]=v,removeProperty:k=>delete saved[k]},getBoundingClientRect:()=>({height:29,bottom:140})}};
for(const [w,h] of [[320,285],[390,320],[768,430],[844,350]]){
 const a=model(6,10,h-45,Math.floor(w*.46),Math.floor(h*.58)),b=model(143,Math.floor(w*.52),h-45,Math.floor(w*.46),Math.floor(h*.58),true),ha=hud(),hb=hud();
 const stage={getBoundingClientRect:()=>({top:0,left:0,width:w,height:h}),querySelectorAll:()=>[a,b],querySelector:s=>s.includes("opponent")?hb:ha};
 ctx.window.PokemonLacosScale89.apply(stage);
 for(const [actor,card] of [[a,ha],[b,hb]]){
   const top=parseFloat(card.saved['--mobile-hud-top121']),box=Number(actor.saved['--actual-scale89'])*64;
   assert(Number.isFinite(top)&&top>=36);assert(box>0);assert(top+29<=h-45-box+1,JSON.stringify({w,h,top,box}));
 }
 act('mobileHud121');ctx.window.PokemonLacosScale89.apply(stage);assert(!ha.saved['--mobile-hud-top121']&&!hb.saved['--mobile-hud-top121']);act('mobileHud121');
}
run('window.innerWidth=1366;window.innerHeight=768;window.PokemonLacosMobile120.sync()');assert(!run('window.PokemonLacosMobile120.simple()'));assert.equal(act('mobileHud121'),false);
assert(run('state.settings.chain&&runtime77.errors.length===0'));
const css=fs.readFileSync(path.join(root,'mobile120.css'),'utf8');for(const needle of ['--mobile-hud-top121','grid-template-rows:32px','[data-mobile-hud121="simple"]','visibility:hidden!important','top:calc(6px + var(--safe-top120))'])assert(css.includes(needle));
console.log('PASS 121: compact HUD default, reversible details no save or timing mutation, anchored HP bars above actual measured sprites in 4 viewport models, preserved desktop and semantic compact controls.');
