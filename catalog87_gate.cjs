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


run('state=blank();state.team=[make(4,20),make(7,20),make(25,20)];state.active=state.team[0].uid;state.box=[make(92,18)];state.battle=null;tab="adventure";busy=false;state.settings.autoCapture=false;save();render();');
assert(run('CATALOG_ROWS87.length===920&&CATALOG_BY_ID87.size===920&&CATALOG_PLAYABLE87===149'));
assert(run('CATALOG_ROWS87.every((m,i)=>m.number===i+1&&m.en&&types[m.type]&&CATALOG_CATEGORY87[m.category]&&Number.isInteger(m.priority)&&m.generation>=1&&m.generation<=9)'));
assert(run('Object.keys(MOVE_DB_12).length===149&&Object.keys(MOVE_DB_12).every(id=>CATALOG_BY_ID87.has(id))'));
assert(run('Object.entries(MOVE_FACTS74).every(([id,[power,accuracy,category,priority,type]])=>{const m=CATALOG_BY_ID87.get(id);return m&&m.power===power&&m.accuracy===accuracy&&m.category===category&&m.priority===priority&&m.type===type})'));
assert(run('catalogResults87({query:"soco de fogo"}).some(m=>m.id==="fire-punch")&&catalogResults87({query:"fire punch"}).some(m=>m.id==="fire-punch")'));
assert(run('catalogResults87({query:"psystrike"}).length===1&&catalogResults87({query:"psystrike"})[0].number===540'));
assert.equal(run('catalogResults87({availability:"playable"}).length'),149);
assert.equal(run('catalogResults87({availability:"documented"}).length'),771);
assert(run('catalogResults87({gen:"9"}).length===70&&catalogResults87({gen:"1"}).length===165'));
assert(run('catalogResults87({type:"F",category:"physical",gen:"1"}).every(m=>m.type==="F"&&m.category==="physical"&&m.generation===1)'));
assert(run('catalogResults87({availability:"mission"}).length>10&&catalogResults87({availability:"mission"}).every(m=>!catalogPlayable87(m))'));
assert(run('catalogResults87({availability:"known"}).length>0&&catalogResults87({availability:"known"}).every(m=>catalogPlayable87(m))'));
const before=run('JSON.stringify(state)');
run('openPowers79();action({dataset:{act:"catalogOpen87"}})');
assert(run('catalogActive87&&$("main").innerHTML.includes("catalog-grid87")&&$("main").innerHTML.includes("920")'));
assert.equal(run('($("main").innerHTML.match(/class="catalog-card87"/g)||[]).length'),24);
assert(run('$("main").innerHTML.includes("Pound")'));
run('action({dataset:{act:"catalogPage87",n:"1"}})');
assert.equal(run('catalogPage87'),1);
assert(run('!$("main").innerHTML.includes("Pound")'));
run('catalogSetFilter87("catalogSearch87","psystrike");render()');
assert.equal(run('($("main").innerHTML.match(/class="catalog-card87"/g)||[]).length'),1);
assert(run('$("main").innerHTML.includes("Missão futura")'));
run('action({dataset:{act:"catalogDetail87",id:"psystrike"}})');
assert(run('$("modal").innerHTML.includes("Psystrike")&&$("modal").innerHTML.includes("Não existe forma de obtê-lo")&&!$("modal").innerHTML.includes("catalogToWorkshop87")'));
run('action({dataset:{act:"cancel"}});catalogResetFilters87();catalogSetFilter87("catalogSearch87","soco de fogo");render();action({dataset:{act:"catalogDetail87",id:"fire-punch"}})');
assert(run('$("modal").innerHTML.includes("catalogToWorkshop87")&&$("modal").innerHTML.includes("assets/ui/skills159/fire-punch.webp")'));
run('action({dataset:{act:"catalogToWorkshop87"}})');
assert(run('!catalogActive87&&$("main").innerHTML.includes("catalog-entry87")'));
assert(run('!moveKnown79("psystrike")&&!equipMove79(state.team[0].uid,"psystrike",0)&&!learnTM79(state.team[0].uid,"psystrike")'));
assert(run('state.team.every(p=>getMoves(p).every(m=>Object.hasOwn(MOVE_DB_12,m.id)))'));
assert.deepEqual(JSON.parse(run('JSON.stringify(state.team.map(p=>p.moves79))')),JSON.parse(before).team.map(p=>p.moves79));
run('save();state=normalize(JSON.parse(localStorage.getItem(KEY)));');
assert(run('!state.catalog87&&Object.keys(MOVE_DB_12).length===149'));
assert(run('catalogSetFilter87("catalogSearch87","zzzzzzz")&&catalogResults87({query:catalogQuery87}).length===0'));
console.log('PASS 920 records, 149 playable facts equal, English/Portuguese search, all filters/pagination, mission detail separate, no locked equip, no save/AI mutations, real index/menus.');
