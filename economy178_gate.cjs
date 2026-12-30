const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert');
const root=path.resolve(process.argv[2]),KEY='pokemon-lacos-hibrido-01-v1',H=3600000;
const scripts=[...fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
let now=Date.UTC(2026,11,31,10);
class SimDate extends Date{constructor(...args){super(...(args.length?args:[now]))}static now(){return now}}
function boot(local=new Map(),initialFail=null){
 const els=new Map(),timers=new Map(),listeners={},winListeners={};let seq=1,failKey=initialFail;
 class FakeClassList{constructor(){this.x=new Set()}add(x){this.x.add(x)}remove(x){this.x.delete(x)}toggle(x,b){if(b===undefined)b=!this.x.has(x);if(b)this.x.add(x);else this.x.delete(x);return b}contains(x){return this.x.has(x)}}
 class FakeEl{constructor(id=''){this.id=id;this.innerHTML='';this.textContent='';this.dataset={};this.style={setProperty(){}};this.classList=new FakeClassList();this.value='';this.checked=false;this.disabled=false;this.files=[];this.scrollTop=0;this.selectionStart=0;this.selectionEnd=0;}addEventListener(){}focus(){}setSelectionRange(){}click(){}closest(){return null}setAttribute(){}getAttribute(){return null}removeAttribute(){}querySelector(){return null}querySelectorAll(){return []}}
 const document={hidden:false,body:new FakeEl('body'),getElementById(id){if(!els.has(id))els.set(id,new FakeEl(id));return els.get(id)},querySelectorAll(){return []},querySelector(){return null},addEventListener(k,f,c){(listeners[k]??=[]).push({f,c})},createElement(){return new FakeEl()},};
 class Image{set src(v){this._src=v}get src(){return this._src}}
 class Audio{constructor(src){this.src=src;this.paused=true;this.volume=1}play(){this.paused=false;return Promise.resolve()}pause(){this.paused=true}addEventListener(){}}
 let seed=299;const M=Object.create(Math);M.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const ctx={console,document,window:{addEventListener(k,f){(winListeners[k]??=[]).push(f)}},Image,Audio,localStorage:{getItem:k=>local.get(k)??null,setItem:(k,v)=>{if(k===failKey)throw Error('QuotaExceededError');local.set(k,v)},removeItem:k=>local.delete(k)},setTimeout:(fn,delay=0)=>{const id=seq++;timers.set(id,{fn,due:now+Math.max(0,+delay||0)});return id},clearTimeout:id=>timers.delete(id),setInterval:()=>0,clearInterval:()=>{},Date:SimDate,Math:M,JSON,Object,Array,Set,Map,Number,String,Boolean,RegExp,Error,Blob,URL,Intl,performance:{now:()=>0},confirm:()=>true};
 ctx.global=ctx;ctx.globalThis=ctx;vm.createContext(ctx);
 for(const f of scripts)vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx,{filename:f});
 const run=s=>vm.runInContext(s,ctx);
 const read=()=>JSON.parse(run('JSON.stringify(state)'));
 const act=(act,extra={})=>run('action({dataset:'+JSON.stringify({act,...extra})+'})');
 function pump(){let t=run('autoScene128?cinemaTimer128:busy?battleActionTimer12:timer');if(!timers.has(t))t=run('captureTimer15');let f=timers.get(t);if(!f){run('watchRuntime77()');t=run('autoScene128?cinemaTimer128:busy?battleActionTimer12:timer');if(!timers.has(t))t=run('captureTimer15');f=timers.get(t);}if(!f)return false;timers.delete(t);now=Math.max(now,f.due);f.fn();return true;}
 const close=()=>{for(const fn of winListeners.pagehide||[])fn({})};
 const visibility=hidden=>{document.hidden=hidden;for(const {f,c} of (listeners.visibilitychange||[]).slice().sort((a,b)=>Number(!!b.c)-Number(!!a.c)))f({})};
 const importFile=async data=>{const target={id:'importFile',dataset:{},value:'test.json',files:[{text:()=>Promise.resolve(JSON.stringify(data))}]};for(const {f} of listeners.change||[])f({target});await new Promise(r=>setImmediate(r));return run('$("toast").textContent')};
 return {run,read,act,pump,local,close,visibility,importFile,fail:key=>{failKey=key}};
}

function enterStarter(b,n=7){
 assert(!b.run('state.team.length'));
 assert.equal(b.run('state.aiItems95.autoRestock'),false);
 if(b.run('opened97')!=='prologue')b.run('starter()');
 while(b.run('opened97')==='prologue'){if(b.run('beat97>=beats97(chapter97(opened97)).length-1'))b.act('story97Finish');else b.act('story97Next');}
 b.act('starter',{n:String(n)});
 const s=b.read();assert.equal(s.money,800);assert.equal(s.items.ball,12);assert.equal(s.items.great,2);assert.equal(s.items.potion,5);
 assert.equal(s.aiItems95.autoRestock,false);assert.equal(s.aiItems95.enabled,true);assert.equal(s.aiItems95.potions,true);assert.equal(s.aiItems95.medicines,true);assert.equal(s.aiItems95.maxPerFight,2);assert.equal(s.captureRules16.autoRestock,true);
 assert(b.run('ledgerPanel103().includes("Ativar compras automáticas de cura")'));
}
let b=boot();enterStarter(b);
b.run('state.settings.chain=false;state.journey.paused=true;save()');
let c=boot(b.local);assert.equal(c.read().aiItems95.autoRestock,false,'New default survives actual reload.');
// Legacy explicit ON is preserved when imported/loaded. Existing explicit OFF stays off too.
b.act('aiHealRestock105');assert.equal(b.read().aiItems95.autoRestock,true);
b.close();c=boot(b.local);assert.equal(c.read().aiItems95.autoRestock,true);
c.act('healPurchaseStop178');assert.equal(c.read().aiItems95.autoRestock,false);
c.close();b=boot(c.local);assert.equal(b.read().aiItems95.autoRestock,false);
const legacy=new Map(b.local),old=JSON.parse(legacy.get(KEY));delete old.aiItems95;legacy.set(KEY,JSON.stringify(old));
// Missing field in an older active save preserves historical ON behavior.
assert.equal(boot(legacy).read().aiItems95.autoRestock,true);
console.log('PASS real starter and actual reload: purchases off, AI use and capture auto restock untouched; existing ON/OFF and older legacy fallback preserved.');
// Use actual purchase APIs in a late checkpoint to reproduce a material, low-wallet spend.
b.run('state.team=[make(143,100)];state.active=state.team[0].uid;state.campaign.badges=8;state.campaign.league=5;state.journey=freshJourney13(state);state.story97.mode="journal";state.story97.finalWon=true;state.money=4000;state.items.ball=20;state.items.great=8;state.items.ultra=0;state.items.potion=0;state.items.superPotion=0;state.items.hyperPotion=0;state.items.fullHeal=0;state.settings.chain=false;state.journey.paused=true;state.captureRules16.restockReserve=100;busy=false;centerVisit=null;tab="adventure";save();');
assert.equal(b.run('healingSpendAlert178()'),0);
b.run('state.settings.chain=true;state.journey.paused=false;');
const cash=b.read().money;assert.equal(b.run('healingRestock105()'),0);assert.equal(b.read().money,cash);
b.run('state.settings.chain=false;state.journey.paused=true;');b.act('aiHealRestock105');
assert.equal(b.read().aiItems95.autoRestock,true);
b.run('state.settings.chain=true;state.journey.paused=false;');b.run('healingRestock105()');assert.equal(b.read().money,1120);assert.equal(b.read().items.hyperPotion,1);
assert.equal(b.run('healingSpendAlert178()'),2880);assert(b.run('adventure().includes("Parar compras automáticas de cura")&&ledgerPanel103().includes("2.880")'));
b.act('healWarningDismiss178');assert.equal(b.run('healingSpendNotice178()'),'');
now+=31*60000;assert(b.run('healingSpendNotice178().includes("Parar compras automáticas de cura")'));
const s=b.read();b.act('healPurchaseStop178');const t=b.read();
assert.equal(t.money,s.money);assert.deepEqual(t.items,s.items);assert.deepEqual(t.captureRules16,s.captureRules16);assert.equal(t.aiItems95.autoRestock,false);assert.equal(t.aiItems95.enabled,true);assert.equal(t.aiItems95.potions,true);assert.equal(t.aiItems95.maxPerFight,2);
assert.equal(b.run('healingSpendNotice178()'),'');
assert(b.run('ledgerPanel103().includes("Ativar compras automáticas de cura")'));
b.act('healPurchaseStop178');assert.equal(b.read().aiItems95.autoRestock,false);// stop is idempotent
console.log('PASS exact ₽2.880 auto-purchase and low-balance notice; dismiss/reappear, extinguish after explicit stop; current items and policy untouched.');
// Manual market and capture supply remain independent. Lower reserve leaves money available.
// Buying a potion manually works even when auto purchases OFF.
b.run('state.settings.chain=false;state.journey.paused=true;state.money=10000;state.items.ball=20;state.items.great=8;state.items.potion=0;save()');
const p0=b.read();b.act('buy',{item:'potion',count:'1'});const p1=b.read();assert.equal(p1.money,p0.money-720);assert.equal(p1.items.potion,1);assert.equal(p1.aiItems95.autoRestock,false);
b.run('state.items.ball=0;');assert.equal(b.run('restockItems24(["ball"])'),15); // ₽9.280 - ₽100 reserve, ₽600 each
assert.equal(b.read().items.ball,15);assert.equal(b.read().money,280);assert.equal(b.read().captureRules16.autoRestock,true);
assert.equal(b.read().ledger103.rows.at(-1).source,'capture');
assert.equal(b.run('ledgerSpend173(ledgerState103().rows).healing'),2880);
b.close();c=boot(b.local);assert.equal(c.read().aiItems95.autoRestock,false);
assert.equal(c.read().money,280);assert.equal(c.read().items.ball,15);
console.log('PASS manual purchase, real capture restock, ledger split and reload; no direct price/reward changes.');
