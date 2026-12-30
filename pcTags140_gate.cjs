const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert');
const root=path.resolve(process.argv[2]),v=Number(path.basename(root).replace('base',''));
const els=new Map(),timers=new Map(),local=new Map(),listeners={};let timerId=1;
class FakeClassList{add(){}remove(){}toggle(){}contains(){return false}}
class FakeEl{constructor(id=''){this.id=id;this.innerHTML='';this.textContent='';this.dataset={};this.style={setProperty(){}};this.classList=new FakeClassList();this.value='';this.checked=false;this.disabled=false;this.files=[];this.scrollTop=0;this.selectionStart=0;this.selectionEnd=0;}addEventListener(){}focus(){}setSelectionRange(){}click(){}closest(){return null}setAttribute(){}getAttribute(){return null}removeAttribute(){}querySelector(){return null}querySelectorAll(){return []}}
const document={hidden:false,body:new FakeEl('body'),getElementById(id){if(!els.has(id))els.set(id,new FakeEl(id));return els.get(id)},querySelectorAll(){return []},querySelector(){return null},addEventListener(k,f,capture){(listeners[k]??=[]).push({f,capture:!!capture})},createElement(){return new FakeEl()},};
class Image{set src(v){this._src=v;}get src(){return this._src}}
class Audio{constructor(src){this.src=src;this.paused=true;this.volume=1;}play(){this.paused=false;return Promise.resolve();}pause(){this.paused=true;}addEventListener(){}}
const ctx={console,document,window:{addEventListener(){}},Image,Audio,localStorage:{getItem:k=>local.get(k)||null,setItem:(k,v)=>local.set(k,v),removeItem:k=>local.delete(k)},setTimeout:(fn,delay=0)=>{const id=timerId++;timers.set(id,{fn,delay});return id},clearTimeout:id=>timers.delete(id),setInterval:()=>0,clearInterval:()=>{},Date,Math,JSON,Object,Array,Set,Map,Number,String,Boolean,RegExp,Error,Blob,URL,Intl,performance:{now:()=>0},confirm:()=>true};
ctx.global=ctx;ctx.globalThis=ctx;vm.createContext(ctx);
const scripts=[...fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
for(const f of scripts)vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx,{filename:f});
const run=s=>vm.runInContext(s,ctx);
// Dispatch real registered handlers with DOM-style capture-before-bubble ordering.
function event(type,target,transfer=null,extra={}){
 const e={target,dataTransfer:transfer,prevented:false,stopped:false,preventDefault(){this.prevented=true},stopImmediatePropagation(){this.stopped=true},...extra};
 const handlers=listeners[type]||[];
 for(const {f} of [...handlers.filter(x=>x.capture),...handlers.filter(x=>!x.capture)]){f(e);if(e.stopped)break}
 return e;
}
function node(dataset={},ancestor=null,tag='div',extra={}){
 return {dataset,disabled:false,classList:new FakeClassList(),...extra,closest(sel){
  if(sel==='[data-power-move92]'&&this.dataset.powerMove92!==undefined||sel==='[data-power-slot92]'&&this.dataset.powerSlot92!==undefined||sel==='[data-act],[data-tab]'&&(this.dataset.act!==undefined||this.dataset.tab!==undefined)||sel.includes('data-tab="powers"')&&this.dataset.tab==='powers'||sel==='[data-tab]'&&this.dataset.tab!==undefined||sel==='button,a,input,select,label,[data-act]'&&(tag==='button'||this.dataset.act!==undefined))return this;
  return ancestor?.closest(sel)||null;
 }};
}
function click(act,data={}){event('click',node({act,...data},null,'button'))}
function transfer(){const d=new Map();return{effectAllowed:'',dropEffect:'',setData(k,v){d.set(k,v)},getData:k=>d.get(k)||''}}
function drag(uid,id,slot){const from=node({powerUid92:uid,powerMove92:id}),to=node({powerUid92:uid,powerSlot92:String(slot)}),dt=transfer(),a=event('dragstart',from,dt),b=event('dragover',to,dt);if(!a.prevented&&b.prevented)event('drop',to,dt);event('dragend',from,dt);return {a,b,dt}}
function change(id,value){event('change',node({},null,'select',{id,value}))}
function visible(){return [...run('team()').matchAll(/data-mon="([^"]+)" data-origin="box"/g)].map(m=>m[1])}

run('state=blank();state.team=[make(4,20),make(1,15)];state.team[0].uid="starter140";state.team[1].uid="team140";state.active="starter140";state.box=Array.from({length:62},(_,i)=>{let p=make([25,16,7,74,19,92][i%6],i%80+5);p.uid="box"+i;p.shiny=i===1||i===20;return p});state.settings.chain=false;state.journey.paused=true;state.battle=null;busy=false;tab="team";save();render();save();const ownedBefore140=JSON.stringify(state.team.concat(state.box));');
assert(run('tagState140().labels.length===4&&tagState140().labels[0].name==="Treinar"'));
assert(run('team().includes("Etiquetas da coleção")&&team().includes("Etiquetar página (18)")&&team().includes("Shiny primeiro")'));
click('tagManage140');
assert(run('$("modal").innerHTML.includes("Gerenciar etiquetas")'));
run('$("tagName140").value="Raid & Liga";$("tagColor140").value="violet"');
click('tagSave140');assert(run('tagState140().labels.some(x=>x.name==="Raid & Liga")'));
assert(run('$("modal").innerHTML.includes("Raid &amp; Liga")'));
assert(!run('tagCreate140(" raid & LIGA ","jade")'));
click('cancel');
click('tagEdit140',{uid:'box0'});assert(run('$("modal").innerHTML.includes("Pikachu")'));
click('tagPick140',{id:'t1'});click('tagPick140',{id:'t5'});
assert(run('tagIds140("box0").length===0'));
click('tagApply140');assert(run('tagIds140("box0").join()==="t1,t5"&&tagIds140("box1").length===0'));
click('tagFilter140',{id:'t5'});assert.deepEqual(visible(),['box0']);
change('pc92-lvMin','25');assert.deepEqual(visible(),[]);
click('pcReset92');assert(run('pcFilter92.tag140==="all"'));
change('teamSort','shinyfirst');assert.deepEqual(visible().slice(0,2).sort(),['box1','box20']);
change('teamSort','recent');
const currentPage=visible();assert.equal(currentPage.length,18);
click('tagBatch140');assert(run('$("modal").innerHTML.includes("Organizar 18 Pokémon")'));
click('tagPick140',{id:'t3'});click('tagApply140');
assert.deepEqual(Array.from(run('state.box.filter(p=>tagIds140(p.uid).includes("t3")).map(p=>p.uid)')).sort(),currentPage.sort());
assert(run('JSON.stringify(state.team.concat(state.box))===ownedBefore140'));
click('tagFilter140',{id:'t3'});assert.equal(visible().length,18);
click('pcReset92');
run('teamSafe63=true;teamSafePage63=0;');
const safeHtml=run('team()');assert(safeHtml.includes('Etiquetar página (12)'));
click('tagBatch140');assert(run('$("modal").innerHTML.includes("Organizar 12 Pokémon")'));click('tagPick140',{id:'t2'});click('tagApply140');
assert(run('state.box.filter(p=>tagIds140(p.uid).includes("t2")).length===12'));
run('teamSafe63=false;');
click('tagManage140',{id:'t5'});run('$("tagName140").value="Liga Elite";$("tagColor140").value="gold"');
click('tagSave140');assert(run('tagLabel140("t5").name==="Liga Elite"&&tagIds140("box0").includes("t5")'));
click('tagDelete140',{id:'t5'});assert(run('!tagLabel140("t5")&&tagIds140("box0").join()==="t1"&&state.box.length===62'));
click('cancel');
assert(run('tagApply140(["starter140"],["t4"])'));
assert(run('executeMove78("box0","team","team140")&&tagIds140("box0").includes("t1")&&tagIds140("starter140").includes("t4")'));
run('save();state=normalize(JSON.parse(localStorage.getItem(KEY)));');
assert(run('tagIds140("box0").includes("t1")&&tagIds140("starter140").includes("t4")&&tagState140().labels.length===4&&valid(state)'));
// Existing saved tags survive temporary removal of the initial into story escrow.
assert(run('(()=>{const sample=copy(state);const i=sample.team.findIndex(p=>p.uid==="starter140");const mon=sample.team.splice(i,1)[0];sample.story97.absent={mon};normalizeTags140(sample);return tagIds140("starter140",sample).includes("t4")})()'));
assert(run('(()=>{const sample=copy(state);delete sample.pcTags140;normalizeTags140(sample);return sample.pcTags140.labels.length===4&&!Object.keys(sample.pcTags140.byUid).length})()'));
assert(run('(()=>{const sample=copy(state);sample.pcTags140.labels.push({id:"t9",name:"<script>alert(1)</script>",color:"bad"});sample.pcTags140.byUid.box1=["t9","t9","invalid"];sample.pcTags140.byUid.ghost=["t9"];normalizeTags140(sample);return sample.pcTags140.byUid.box1.join()==="t9"&&!sample.pcTags140.byUid.ghost&&tagLabel140("t9",sample).color==="silver"&&tagChip140(tagLabel140("t9",sample)).includes("&lt;script&gt;")})()'));
const before=run('JSON.stringify(tagState140())'),originalSet=ctx.localStorage.setItem;
ctx.localStorage.setItem=()=>{throw Error("test storage failure")};
assert(!run('tagApply140(["box1"],["t1"],"add")'));assert.equal(run('JSON.stringify(tagState140())'),before);
ctx.localStorage.setItem=originalSet;
run('busy=true');assert(!run('tagApply140(["box1"],["t1"],"add")'));run('busy=false');
assert(run('tagApply140(["box1"],["t1"],"add")&&tagIds140("box1").includes("t1")'));
click('tagEdit140',{uid:'box1'});run('state=normalize(JSON.parse(localStorage.getItem(KEY)))');click('tagPick140',{id:'t2'});click('tagApply140');assert(run('!tagIds140("box1").includes("t2")'));
assert(run('valid(state)&&state.team.length===2&&state.box.length===62&&state.money===JSON.parse(localStorage.getItem(KEY)).money'));
console.log("PASS 140: labels, custom name/color, safe HTML, multiple tags, filter conjunction, shiny-first order, exact 18/12 visible batch, rename/delete only labels, movement UID, migration/escrow, reload, failed save rollback, stale import rejection, no economic or ownership mutation.");
