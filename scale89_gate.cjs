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

const manifest=JSON.parse(fs.readFileSync(path.join(__dirname,'sizeFacts89.json'),'utf8'));
assert.equal(manifest.length,151);
const f=n=>JSON.parse(run('JSON.stringify(sizeFacts89('+n+'))'));
assert.equal(f(25).metres,.4);assert.equal(f(95).metres,8.8);assert.equal(f(130).metres,6.5);assert.equal(f(131).metres,2.5);
for(const row of manifest){const out=f(row.n);assert(out.metres===row.height/10&&out.kg===row.weight/10);assert(out.ratio>=.37&&out.ratio<=1);assert(out.mode);}
for(const slot of [[70,35],[180,165],[330,280],[1000,900]]) {
 for(let n=1;n<=151;n++){const box=run('sizeBox89('+n+','+slot[0]+','+slot[1]+')');assert(box>=1&&box<=Math.min(...slot,320));}
 const p=run('sizeBox89(25,'+slot[0]+','+slot[1]+')'),o=run('sizeBox89(95,'+slot[0]+','+slot[1]+')');if(Math.min(...slot)>100)assert(o/p>=1.95);
}
run('state=blank();state.team=[make(25,16)];state.active=state.team[0].uid;state.battle={kind:"wild",enemy:make(95,16),turn:2,weather:"Nublado",stages:freshBattleStages12()};busy=false;tab="adventure";render()');
const a=run('arena()');assert(a.includes('data-scale-stage89="1"')&&a.includes('data-scale89="25"')&&a.includes('data-scale89="95"'));
assert(/stage-actor ally[^>]+data-battle-side="player"[^>]+data-scale89="25"/.test(a));
assert(/stage-actor enemy[^>]+data-battle-side="opponent"[^>]+data-scale89="95"/.test(a));
assert(run('statSheet73(current()).includes("0,4 m")&&speciesGuide76(95).includes("8,8 m")&&speciesGuide76(95).includes("Medida (corpo alongado)")'));
const model=(id,left,top,width,height,enemy=false,mode='ground')=>{
 const saved={};
 return {dataset:{scale89:String(id),scaleMode89:mode},style:{setProperty:(k,v)=>{saved[k]=v},getPropertyValue:k=>saved[k]||''},classList:{contains:k=>k==='enemy'&&enemy},getBoundingClientRect:()=>({left,top,width,height,bottom:top+height}),saved};
};
const a1=model(25,50,170,230,260),a2=model(95,515,170,230,260,true);
const stage={getBoundingClientRect:()=>({top:0,left:0,width:800,height:490}),querySelectorAll:()=>[a1,a2],querySelector:()=>({getBoundingClientRect:()=>({bottom:184})})};
ctx.window.PokemonLacosScale89.apply(stage);assert(+a2.saved['--actual-scale89']>2*+a1.saved['--actual-scale89']);
assert(+a2.saved['--actual-scale89']*64<=230-14);
const b1=model(25,22,150,143,164),b2=model(95,186,150,143,164,true);
stage.getBoundingClientRect=()=>({top:0,left:0,width:350,height:376});stage.querySelectorAll=()=>[b1,b2];stage.querySelector=()=>({getBoundingClientRect:()=>({bottom:146})});
ctx.window.PokemonLacosScale89.apply(stage);assert(+b2.saved['--actual-scale89']>1.8*+b1.saved['--actual-scale89']);
assert(+b2.saved['--actual-scale89']*64<=143-14);
const same=model(25,186,150,143,164,true);stage.querySelectorAll=()=>[b1,same];ctx.window.PokemonLacosScale89.apply(stage);assert(b1.saved['--actual-scale89']===same.saved['--actual-scale89']);
assert.equal(run('state.battle.enemy.n'),95);
console.log('PASS 89: 151 source rows, species body measures, bounded arena sizes, Onix vs Pikachu >2x desktop and compressed mobile, same species same scale, markup, direction and non-mutating details.');
