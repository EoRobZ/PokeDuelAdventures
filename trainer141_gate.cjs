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


run('state=blank();state.team=[make(6,60),make(25,45)];state.active=state.team[0].uid;state.settings.autoCapture=false;state.settings.chain=true;state.campaign.badges=3;state.journey=freshJourney13(state);state.speed=1;busy=false;tab="adventure";ensureProfile();save();render();');
function html(){return run('arena()')}
function noFlash(h){assert(!h.includes('trainer-field61'),'no idle-only portrait in battle field');}
noFlash(html());assert(!html().includes('duelStrip112'));
run('state.journey.progress=1;state.journey.nodes[1]={index:1,type:"battle",event:"wild",routeId:stageDescriptor13().routes[0],done:false};addBattleNode13(state.journey.nodes[1]);');
assert(run('state.battle?.kind==="wild"&&!state.battle.journeyTrainer'));
for(let i=0;i<4;i++){run('state.battle.turn++');noFlash(html());assert(!html().includes('duelStrip112'));}
run('state.battle.enemy.hp=0;endBattle(true);');noFlash(html());assert(!html().includes('duelStrip112'));
run('state.journey.progress=2;state.journey.nodes[2]={index:2,type:"battle",event:"trainer",routeId:stageDescriptor13().routes[0],done:false};addBattleNode13(state.journey.nodes[2]);');
assert(run('!!state.battle.routeTrainer86&&state.battle.journeyTrainer'));
function keys(h){return [...h.matchAll(/id="(duel(?:Strip112|PlayerPortrait141|PlayerImage141|RivalPortrait141|RivalImage141))"/g)].map(m=>m[1]);}
const expected=['duelStrip112','duelPlayerPortrait141','duelPlayerImage141','duelRivalPortrait141','duelRivalImage141'];
assert.deepEqual(keys(html()),expected);
const originalPaths=[...html().matchAll(/id="duel(?:Player|Rival)Image141" src="([^"]+)"/g)].map(m=>m[1]);
assert(originalPaths.length===2&&originalPaths.every(p=>fs.existsSync(path.join(root,p))));
for(let n=0;n<5;n++){
 run('state.battle.turn++;state.team[0].hp=Math.max(1,state.team[0].hp-2);');
 const h=html();noFlash(h);assert.deepEqual(keys(h),expected);
 assert.deepEqual([...h.matchAll(/id="duel(?:Player|Rival)Image141" src="([^"]+)"/g)].map(m=>m[1]),originalPaths);
 assert(h.includes('decoding="sync" loading="eager"'));
}
assert(run('nodeKey45({nodeType:1,id:"duelPlayerImage141"})==="#duelPlayerImage141"'));
assert(run('nodeKey45({nodeType:1,id:"duelRivalImage141"})==="#duelRivalImage141"'));
const stable=run('JSON.stringify(state)');html();html();assert.equal(run('JSON.stringify(state)'),stable);
let stop=0;while(run('!!state.battle')&&stop++<8)run('state.battle.enemy.hp=0;endBattle(true);');
assert(run('!state.battle'));noFlash(html());assert(!html().includes('duelStrip112'));
const css=fs.readFileSync(path.join(root,'rivals141.css'),'utf8'),index=fs.readFileSync(path.join(root,'index.html'),'utf8');
assert(css.includes('animation:none;transition:none')&&css.includes('clamp(38px,11vw,54px)')&&css.includes('width:40px!important'));
assert(index.indexOf('rivals141.css')>index.indexOf('mobile120.css'));
assert(fs.readFileSync(path.join(root,'portrait112.css'),'utf8').includes('.arena .trainer-field61{display:none!important}'));
assert(!fs.readFileSync(path.join(root,'activities61.js'),'utf8').includes('class="trainer-field61"'));
assert(run('runtime77.errors.length===0&&state.settings.chain&&state.speed===1'));
console.log('PASS 141: idle/wild/KO gaps do not flash; human route duel maintains two keyed portraits through multiple turns, eager/sync assets valid; no mutation or timing change; duel closes after final KO; scoped mobile and stale-cache guards.');
