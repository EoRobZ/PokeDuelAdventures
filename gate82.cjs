const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert');
const root=path.resolve(process.argv[2]);
const files=[...fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]); const version=JSON.parse(fs.readFileSync(path.join(root,'version.json'),'utf8')).version;
const els=new Map(), timers=new Map();let timerId=1;
class FakeClassList{add(){}remove(){}toggle(){}contains(){return false}}
class FakeEl{constructor(id=''){this.id=id;this.innerHTML='';this.textContent='';this.dataset={};this.style={setProperty(){}};this.classList=new FakeClassList();this.value='';this.checked=false;this.disabled=false;this.files=[];this.scrollTop=0;this.selectionStart=0;this.selectionEnd=0;this.listeners={};this.hidden=false;}addEventListener(k,f){(this.listeners[k]??=[]).push(f);}focus(){document.activeElement=this;}fire(k,e={}){for(const f of this.listeners[k]||[])f({target:this,...e});}setSelectionRange(){}click(){}closest(){return null}setAttribute(){}getAttribute(){return null}querySelector(){return null}querySelectorAll(){return []}removeAttribute(){}}
const docEvents={};
const volNodes=new Map(),header=new FakeEl('header'),wrap=new FakeEl('wrap');
function volNode(id){if(!volNodes.has(id)){let el=new FakeEl(id);if(id==='volumePanel82')el.hidden=true;if(id.startsWith('volume82-')&&!id.startsWith('volume82-out-'))el.dataset.volume82=id.slice(9);volNodes.set(id,el);}return volNodes.get(id);}
wrap.querySelector=s=>volNode(s.slice(1));wrap.contains=(target)=>[...volNodes.values()].includes(target)||target===wrap;
header.querySelector=s=>s==='.volume-wrap82'?header.wrap:s==='#saveBtn'?volNode('saveBtn'):null;
header.insertBefore=(w)=>header.wrap=w;
const document={hidden:false,body:new FakeEl('body'),getElementById(id){if(!els.has(id))els.set(id,new FakeEl(id));return els.get(id)},querySelectorAll(){return []},querySelector(s){return s===".headright"?header:s===".volume-wrap82"?header.wrap:null},addEventListener(k,f){(docEvents[k]??=[]).push(f)},createElement(){return wrap},};
const localStore=new Map([['pokemon-lacos-audio71',JSON.stringify({music:true,musicVolume:.7,sfxVolume:1})]]);
const window={addEventListener(){}};
const ctx={console,document,window,Image:class{set src(x){}},Audio:class{constructor(src){this.src=src;this.v=1;this.paused=true;this.plays=0;}get volume(){return this.v}set volume(v){assert(v>=0&&v<=1);this.v=v}addEventListener(){}play(){this.paused=false;this.plays++;return Promise.resolve()}pause(){this.paused=true;}},localStorage:{getItem:k=>localStore.get(k)||null,setItem:(k,v)=>localStore.set(k,v),removeItem:k=>localStore.delete(k)},setTimeout:(fn,delay=0)=>{const id=timerId++;timers.set(id,{fn,delay});return id},clearTimeout:id=>timers.delete(id),setInterval:()=>0,clearInterval:()=>{},Date,Math,JSON,Object,Array,Set,Map,Number,String,Boolean,RegExp,Error,Blob,URL,Intl,performance:{now:()=>0},confirm:()=>true};
ctx.global=ctx;ctx.globalThis=ctx;vm.createContext(ctx);
for(const f of files){
  vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx,{filename:f});
}

const run=s=>vm.runInContext(s,ctx);
 
assert(run('volume82.master===.22&&audioPref71.musicVolume===.7&&audioPref71.sfxVolume===1'));
run('state=blank();let lead82=make(4,10);state.team=[lead82];state.active=lead82.uid;state.audio48.volume=1;state.polish30.sound=true;tab="adventure";render()');
assert(run('audioCache71.size===0&&!unlocked71&&!cryUnlocked48'));
run("let m82=clip71('caminhos-do-vale',true);m82.volume=.7;let f82=clip71('fx-hit',false);f82.volume=1;");
assert(run('Math.abs(m82.v-.7*.22*.30)<1e-8&&Math.abs(f82.v-.22*.22)<1e-8&&m82.volume===.7&&f82.volume===1'));
assert.equal(run('playCry48(4,true)'),false);
run('cryUnlocked48=true;unlocked71=true;playCry48(4,true);');
assert(run('Math.abs(cryAudio48.v-.22*.15)<1e-8&&cryAudio48.volume===1'));
const toggle=volNode('volumeToggle82'), panel=volNode('volumePanel82');
toggle.fire('click');assert(!panel.hidden);
let master=volNode('volume82-master');master.value='100';wrap.fire('input',{target:master});
assert(run('volume82.master===1&&Math.abs(m82.v-.21)<1e-8&&Math.abs(f82.v-.22)<1e-8&&Math.abs(cryAudio48.v-.15)<1e-8'));
assert(JSON.parse(localStore.get('pokemon-lacos-volume82')).master===1);
volNode('volumeMute82').fire('click');
assert(run('volume82.muted&&m82.v===0&&f82.v===0&&cryAudio48===null&&!playSound30("hit",true)&&!playCry48(4,true)'));
assert(JSON.parse(localStore.get('pokemon-lacos-volume82')).muted);
volNode('volumeMute82').fire('click');assert(run('!volume82.muted&&Math.abs(m82.v-.21)<1e-8'));
let fx=volNode('volume82-sfx');fx.value='55';wrap.fire('input',{target:fx});assert(run('audioPref71.sfxVolume===.55'));
let cr=volNode('volume82-cry');cr.value='25';wrap.fire('input',{target:cr});wrap.fire('change',{target:cr});
assert(run('state.audio48.volume===.25'));assert(JSON.parse(localStore.get('pokemon-lacos-hibrido-01-v1')).audio48.volume===.25);
for(const f of docEvents.keydown||[])f({key:'Escape',target:master,preventDefault(){}});
assert(panel.hidden);
run('render();musicUpdate71(true);let count82=audioCache71.size;let plays82=m82.plays;for(let i=0;i<80;i++){render();musicUpdate71();}');assert(run('audioCache71.size===count82&&m82.plays===plays82'));
console.log('PASS conservative master, old preference preservation, logical/native gain, mute, no autoplay, seek/range input, persistence, cry and FX gates, Escape, 80 renders no restart');
