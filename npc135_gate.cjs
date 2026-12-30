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

const act=(a,id)=>run('action('+JSON.stringify({dataset:{act:a,id}})+')');

run('state=blank();state.profile={name:"<Robson>"};state.team=[make(25,18)];state.active=state.team[0].uid;state.money=10000;state.journey=freshJourney13(state);busy=false;save();navigate77("lab");');
for(const [id,word] of [['ball','tecnologias de captura'],['dextech','scanner'],['build','bancada'],['research','pesquisa'],['equipment','receita'],['blueprints','oito fragmentos'],['sim','Bruno']]){
 act("labSection117",id);const html=run('$("main").innerHTML');assert(html.includes('Pertile · Cientista inventor')&&html.includes('assets/ui/npc135/pertile.webp')&&html.includes(word),id);assert(!html.includes('<Robson>'));assert(html.includes('&lt;Robson&gt;'));assert.equal(run('state.money'),10000);
}
run('navigate77("patrols")');
const html=run('$("main").innerHTML');assert(html.includes('Bruno · Patrulheiro arqueólogo')&&html.includes('assets/ui/npc135/bruno.webp')&&html.includes('Pertile')&&html.includes('patrol157')&&html.includes('patrolSend157'));assert(html.includes('&lt;Robson&gt;'));assert.equal(run('state.money'),10000);
for(const f of ['bruno','pertile'])assert(fs.statSync(path.join(root,'assets/ui/npc135/'+f+'.webp')).size>10000);
assert(fs.readFileSync(path.join(root,'index.html'),'utf8').includes('npc135.css'));
console.log('135 PASS: actual navigation, named/escaped character dialogues, seven lab sectors, patrol selection, art references, no money change.');
