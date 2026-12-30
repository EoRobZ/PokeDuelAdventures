const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert');
const root=path.resolve(process.argv[2]);
let sim=1700000000000,seq=0,mainView='adventure',reduced=false,scene=null,hero=null,marker=null;
class D extends Date{static now(){return sim;}}
class ClassList{constructor(){this.values=new Set()}add(x){this.values.add(x)}remove(x){this.values.delete(x)}contains(x){return this.values.has(x)}toggle(x,on){if(on??!this.contains(x))this.add(x);else this.remove(x);}}
class El{
 constructor(id=''){this.id=id;this.dataset={};this.children=[];this.classList=new ClassList();this.style={values:new Map(),setProperty(k,v){this.values.set(k,v)}};this.innerHTML='';this.textContent='';this.animations=[];this.value='';this.checked=false;this.disabled=false;this.files=[];this.scrollTop=0;}
 appendChild(e){this.children.push(e);return e;}
 setAttribute(k,v){this[k]=v;}getAttribute(){return null;}removeAttribute(){}
 querySelector(s){return this.children.find(e=>e.className===s.slice(1))||null}querySelectorAll(){return []}
 animate(a,b){this.animations.push([a,b]);}addEventListener(){}focus(){}click(){}closest(){return null}
}
const els=new Map(),timers=new Map(),local=new Map(),listeners={};
const document={hidden:false,body:new El('body'),getElementById(id){if(!els.has(id))els.set(id,new El(id));return els.get(id)},createElement(){return new El()},querySelector(){return null},querySelectorAll(sel){
 if(sel==='.arena[data-arena-file20]')return scene?[scene]:[];
 if(sel.startsWith('.journey68,'))return hero?[hero]:[];
 if(sel.startsWith('.journey-mode68.auto i,'))return marker?[marker]:[];
 return [];
},addEventListener(k,f){(listeners[k]??=[]).push(f)}};
class Image{set src(v){this._src=v;}get src(){return this._src;}}
class Audio{play(){return Promise.resolve()}pause(){}addEventListener(){}}
const ctx={console,document,window:{addEventListener(){},matchMedia(){return {matches:reduced}}},Image,Audio,localStorage:{getItem:k=>local.get(k)||null,setItem:(k,v)=>local.set(k,v),removeItem:k=>local.delete(k)},setTimeout:(fn,delay=0)=>{const id=++seq;timers.set(id,{fn,delay});return id},clearTimeout:id=>timers.delete(id),setInterval:()=>0,clearInterval(){},Date:D,Math,JSON,Object,Array,Set,Map,Number,String,Boolean,RegExp,Error,Blob,URL,Intl,performance:{now:()=>0},confirm:()=>true};
ctx.global=ctx;ctx.globalThis=ctx;vm.createContext(ctx);
const scripts=[...fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
for(const f of scripts)vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx,{filename:f});
const run=s=>vm.runInContext(s,ctx);run('action({dataset:{act:"storyMode97",id:"journal"}});action({dataset:{act:"starter",n:"1"}});tab="adventure";render();schedule();');
function arena(k,weather='Sol',night='0'){const e=new El();e.dataset={arenaKey20:k,arenaFile20:'assets/scenery/'+k+'.webp',arenaWeather18:weather,arenaNight18:night};e.appendChild(Object.assign(new El(),{className:'weather-layer'}));return e;}
scene=arena('forest','Sol','1');hero=new El();marker=new El();
const before=run('state.journey.progress');run('render()');
assert.equal(scene.children.length,2);assert.equal(scene.querySelector('.ambient110').dataset.motionMood110,'fireflies');assert.equal(hero.children.length,1);assert.equal(marker.dataset.motionClock110,'1');
sim+=400;const ambient=scene.querySelector('.ambient110'),clock=ambient.style.values.get('--mist-clock110');run('render()');assert.strictEqual(ambient,scene.querySelector('.ambient110'));assert.equal(clock,ambient.style.values.get('--mist-clock110'));assert.equal(hero.children.length,1);
scene=arena('forest','Sol','1');sim+=600;run('render()');const nextClock=scene.querySelector('.ambient110').style.values.get('--mist-clock110');assert.notEqual(nextClock,clock);assert.equal(parseFloat(nextClock)-parseFloat(clock),-1000);assert.equal(run('state.journey.progress'),before);
const mood={lake:'water',volcano:'embers',expedition106_usina:'energy',ecos64_deserto:'dust',ecos99_sanctuary:'echoes',ecos64_cristais:'crystal'};
for(const [k,v] of Object.entries(mood)){scene=arena(k);run('render()');assert.equal(scene.querySelector('.ambient110').dataset.motionMood110,v);}
scene=arena('forest','Chuva');run('render()');assert.equal(scene.querySelector('.ambient110').dataset.motionMood110,'rain');
const oldMainAnimations=els.get('main').animations.length;run('tab="bag";render();');assert.equal(els.get('main').animations.length,oldMainAnimations+1);run('render()');assert.equal(els.get('main').animations.length,oldMainAnimations+1);
run('state.polish30.reduced=true;render();');assert(document.body.classList.contains('motion-disabled110'));scene=arena('forest');run('render()');assert(!scene.querySelector('.ambient110'));run('state.polish30.reduced=false;render();');assert(scene.querySelector('.ambient110'));assert(!document.body.classList.contains('motion-disabled110'));
reduced=true;run('render()');assert(document.body.classList.contains('motion-disabled110'));reduced=false;run('render()');assert(!document.body.classList.contains('motion-disabled110'));
assert.equal(run('runtime77.errors.length'),0);assert.equal(run('state.journey.progress'),before);
console.log('PASS 110 motion: actual index scripts, continuous phase through recreated DOM, idempotent decorative mounting, contextual biomes, reduced-motion game/OS preferences, tab transition only on changed view, no journey progress or runtime changes.');
