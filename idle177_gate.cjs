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
const same=(a,b,fields)=>{for(const field of fields)assert.deepStrictEqual(a[field],b[field],field+' unexpectedly changed');};
function last(b){return b.read().idle177.receipts.at(-1);}
function fixture(b,late=false){
 // A small deterministic fixture with actual game constructors, normal
 // already-known route adversaries and valid real save. No preexisting idle clock.
 b.run(`state=blank();state.team=[make(${late?6:1},${late?100:12}),make(${late?9:16},${late?100:10})];state.active=state.team[0].uid;state.campaign={badges:${late?8:0},league:${late?5:0}};state.journey=freshJourney13(state);state.route="${late?'hidden':'forest'}";state.caught=[1,16,19,10,13,21,43,6,9,24,25,26,28,36,38,40,45,57,59,62,65,68,71,76,80,82,85,89,91,94,97,99,101,103,105,110,112,115,119,121,123,125,126,127,128,130,131,132,133,134,135,136,137,143];state.seen=[...state.caught];state.settings.chain=true;state.journey.paused=false;tab='adventure';busy=false;centerVisit=null;closeModal();save();`);
 return b.read();
}
let b=boot(),f=fixture(b);assert(f.idle177.stamp.eligible,JSON.stringify(f.idle177.stamp));assert.equal(f.idle177.receipts.length,0);b.close();
const start=now,money0=f.money; now+=10*H;
let c=boot(b.local);
const r=last(c);assert(r&&r.elapsed>=10*H&&r.used===8*H&&r.attempts===160&&r.coins>0&&r.xp>0,JSON.stringify({receipt:r,pending:c.run('window.PokemonLacosIdle177.pending()'),stamp:c.read().idle177.stamp}));
const final=c.read();assert(final.money===money0+r.coins);same(f,final,['campaign','journey','stats','items','captureHistory24','box']);assert.strictEqual(final.team.length,f.team.length);assert.strictEqual(final.team[0].uid,f.team[0].uid);assert(final.team.every(p=>p.lv<=20));assert(final.ledger103.rows.some(x=>x.category==='Treinamento offline'&&x.delta===r.coins));
assert(c.run('adventure().includes("Bem-vindo de volta!")&&settings().includes("Histórico de treino offline")'));
console.log('BEGINNER',JSON.stringify({elapsed:r.elapsed,used:r.used,practices:r.attempts,completed:r.wins,xp:r.xp,coins:r.coins,levels:r.levels,team:final.team.map(p=>[p.n,p.lv]),stamp:final.idle177.stamp}));
const alreadyMoney=final.money;c=boot(c.local);assert.strictEqual(c.read().money,alreadyMoney);assert.strictEqual(c.read().idle177.receipts.length,1);
c.act('idleAck177',{id:r.id});assert(!c.run('adventure().includes("Bem-vindo de volta!")'));assert(c.run('settings().includes("Histórico de treino offline")'));assert(last(c).ack);
console.log('PASS one receipt per period/reload, acknowledged receipt remains in history');
// Importing an earlier real snapshot resets its clock/pending. Simulate the same
// identity replacement and commit that the async file import handler performs.
now+=H;c.run('state='+JSON.stringify(f)+';SAVE99.status="imported";save()');
assert.strictEqual(c.read().idle177.stamp.at,now);assert(!c.run('window.PokemonLacosIdle177.pending()'));
const cashAfterImport=c.read().money;c=boot(c.local);assert.strictEqual(c.read().money,cashAfterImport);
console.log('PASS earlier imported save does not collect previous offline window');
// Clock backwards must not generate or lower high-water.
const beforeRollback=c.read().idle177.stamp.at;now-=3*H;c.close();let d=boot(c.local);assert(d.read().idle177.stamp.at>=beforeRollback);assert.strictEqual(d.read().money,cashAfterImport);now=beforeRollback+1000;d=boot(d.local);assert.strictEqual(d.read().money,cashAfterImport);
console.log('PASS backward clock/reload and simulated day offset exclusion');
// Endgame cap: healthy ordinary known foes, no new species, no XP above Nv100.
b=boot();f=fixture(b,true);assert(f.idle177.stamp.eligible);b.close();const baselineLocal=new Map(b.local),baseRaw=JSON.parse(baselineLocal.get(KEY));delete baseRaw.idle177;baselineLocal.set(KEY,JSON.stringify(baseRaw));now+=8*H;const control=boot(baselineLocal).read();c=boot(b.local);const e=last(c);assert(e&&e.used===8*H&&e.coins>0&&e.coins<=20000&&e.xp===0,JSON.stringify({e,stamp:c.read().idle177.stamp}));assert.equal(c.read().journey.progress,control.journey.progress);assert.equal(c.read().journey.total,control.journey.total);same(control,c.read(),['campaign','stats','caught','seen','captureHistory24','box']); const post=c.read();const debit=post.ledger103.rows.filter(x=>x.at===now&&x.category==='Reposição automática'&&x.delta<0).reduce((v,x)=>v+x.delta,0);assert.equal(post.money,control.money+e.coins+debit,JSON.stringify({before:control.money,after:post.money,offline:e.coins,debit,ledger:post.ledger103.rows.slice(-5)}));assert(post.items.master===control.items.master&&post.items.ultra===control.items.ultra&&post.items.ball===control.items.ball&&post.items.great===control.items.great);assert(c.read().team.every(p=>p.lv===100));console.log('ENDGAME',JSON.stringify({elapsed:e.elapsed,used:e.used,attempts:e.attempts,completed:e.wins,xp:e.xp,coins:e.coins,levels:e.levels}));
// Priority encounter persists unchanged, a reason receipt bears zero gains.
b=boot();fixture(b);b.run('state.battle={enemy:make(19,7,true),kind:"wild",journeyNode:true,journeyIndex:state.journey.progress,journeyEvent:"wild",journeyTrainer:false,paused:true,turn:1,weather:"Nublado",stages:freshBattleStages12()};state.captureRules16.awaitingStock=true;state.settings.chain=false;state.journey.paused=true;save()');f=b.read();now+=8*H;c=boot(b.local);const blocked=last(c);assert(blocked&&blocked.coins===0&&blocked.xp===0);assert(c.read().battle.enemy.shiny&&c.read().battle.enemy.uid===f.battle.enemy.uid);assert.strictEqual(c.read().money,f.money);
console.log('PASS priority encounter protected (no reward / no lost encounter)');
// Same-tab background yields elapsed from last saved checkpoint, not wall time
// since open. Visibility return uses capture-phase handler before rescheduling.
b=boot();f=fixture(b);b.visibility(true);now+=H;b.visibility(false);const bg=last(b);assert(bg&&bg.elapsed===H&&bg.used===H&&bg.coins>0);const bgMoney=b.read().money;b.visibility(false);assert.strictEqual(b.read().money,bgMoney);assert.strictEqual(b.read().idle177.receipts.length,1);
console.log('PASS hidden/frozen tab catch-up once and no duplicate visibility credit');
// Normal route trainer: retain exact encounter across two reloads, store
// queued practice if the user refreshes before the fight can finish; run real battle.
b=boot();fixture(b);b.run('state.journey.nodes[0]={index:0,type:"battle",event:"trainer",routeId:"forest",done:false};state.journey.progress=0;addBattleNode13(currentNode13());save()');f=b.read();assert(f.battle.routeTrainer86&&f.idle177.stamp.eligible,JSON.stringify(f.idle177.stamp));b.close();now+=H;c=boot(b.local);assert(c.read().battle.enemy.uid===f.battle.enemy.uid&&c.read().money===f.money);assert(c.run('window.PokemonLacosIdle177.pending()')&&c.read().idle177.queued);const qr=c.read().idle177.queued;now+=1000;c=boot(c.local);assert(c.run('window.PokemonLacosIdle177.pending()')&&c.read().battle.enemy.uid===f.battle.enemy.uid&&c.read().idle177.queued.until===qr.until);let pumps=0;while(!last(c)&&pumps++<300){assert(c.pump(),'trainer stalled while waiting for receipt');}
const tr=last(c);assert(tr&&tr.wins>0&&tr.elapsed===H,JSON.stringify({receipt:tr,pending:c.run('window.PokemonLacosIdle177.pending()'),pumps}));assert(!c.read().idle177.queued);const trCash=c.read().money;c=boot(c.local);assert.strictEqual(c.read().money,trCash);assert.strictEqual(c.read().idle177.receipts.length,1);console.log('PASS ordinary trainer continues intact; queue survives refresh before real fight ends, only one earned receipt');
// Actual "time" UI changes the simulated weather, not offline clock.
b=boot();f=fixture(b);b.act('time',{hours:'6'});assert.strictEqual(b.read().clockOffset,6*H);b.close();c=boot(b.local);assert(!last(c));console.log('PASS artificial day/night clock controls do not earn offline credit');
// Feature off / disabled checkpoint, no retroactive credit on enable.
b=boot();fixture(b);b.act('idleToggle177');assert(!b.read().idle177.enabled);b.close();now+=8*H;c=boot(b.local);assert(!last(c));c.act('idleToggle177');assert(c.read().idle177.enabled);assert(!last(c));console.log('PASS opt-out does not accrue or back-credit');
// No known common enemies: no fake win, cash or EXP.
b=boot();fixture(b);b.run('state.team=state.team.slice(0,1);state.active=state.team[0].uid;state.seen=[1];state.caught=[1];save()');f=b.read();b.close();now+=H;c=boot(b.local);const none=last(c);assert(none&&!none.coins&&!none.xp&&!none.wins);assert.strictEqual(c.read().money,f.money);console.log('PASS unknown/rare-only route does not generate simulated encounters');
// Selected roaming legendary tracker (not encountered and no raid started) is
// an ordinary route preference. Practice never rolls encounters or advances it.
b=boot();f=fixture(b,true);b.run('state.events85.active=144;save()');f=b.read();assert(f.events85.active===144&&f.idle177.stamp.eligible,JSON.stringify(f.idle177.stamp));now+=H;c=boot(b.local);const tracked=last(c);assert(tracked&&tracked.coins>0&&c.read().events85.active===144);assert(Object.values(c.read().events85.records).every(r=>!r.attempts&&!r.found&&!r.shinyFound));assert(!c.read().raid124.current);console.log('PASS selected legendary tracker alone permits training; no track/capture/raid generated');
// Real starter entry and real scheduler, then close at a normal checkpoint.
b=boot();if(b.run('opened97')!=='prologue')b.run('starter()');
while(b.run('opened97')==='prologue'){if(b.run('beat97>=beats97(chapter97(opened97)).length-1'))b.act('story97Finish');else b.act('story97Next');}
b.act('starter',{n:'1'});b.act('speed',{n:'3'});b.act('startExpedition');let genuine=0;
for(;genuine<2000;genuine++){if(b.run('state.stats.wins>=5&&!state.battle&&state.idle177.stamp?.eligible'))break;if(!b.pump()){b.act('skipCapture24');assert(b.pump(),'fresh campaign scheduler stalled');}}
assert(genuine<2000);f=b.read();b.close();now+=H;c=boot(b.local);const live=last(c);assert(live&&live.wins>0&&live.coins>0&&live.xp>0);assert.equal(c.read().stats.wins,f.stats.wins);assert.equal(c.read().journey.progress,f.journey.progress);console.log('PASS real new starter/scheduler: '+genuine+' real callbacks before close; 1h returned +'+live.xp+' EXP and +₽ '+live.coins+', no actual route advance/capture');
// Storage journal failure must fail closed: no offline bonus when safe
// reservation cannot be verified, and existing save bytes remain parseable.
b=boot();f=fixture(b);b.close();now+=H;c=boot(b.local,KEY+'-idle177-clock');assert(!last(c));assert.strictEqual(c.read().money,f.money);assert(JSON.parse(c.local.get(KEY)).team.length===2);console.log('PASS unavailable clock journal prevents unverified reward');
b=boot();f=fixture(b);b.close();const original=b.local.get(KEY);now+=H;c=boot(b.local,KEY);assert(!last(c));assert.strictEqual(c.read().money,f.money);assert.strictEqual(c.local.get(KEY),original);c=boot(c.local);assert(!last(c));assert.strictEqual(c.read().money,f.money);console.log('PASS quota failure leaves previous save intact and cannot replay a reserved time window');
// Actual asynchronous file input import handler, not only direct state replacement.
(async()=>{
 let b=boot(),old=fixture(b);b.close();now+=2*H;
 let c=boot(b.local),r=last(c);assert(r&&r.coins>0);
 const imported=await c.importFile(old);assert(imported.includes('Save importado'),imported);
 const after=c.read();assert.strictEqual(after.money,old.money);assert(!after.idle177.queued);assert.strictEqual(after.idle177.stamp.at,now);assert(!c.run('window.PokemonLacosIdle177.pending()'));
 const reopened=boot(c.local);assert.strictEqual(reopened.read().money,after.money);assert(!last(reopened));console.log('PASS actual file-input import of earlier stamped save resets absence clock; old period cannot pay twice');
 // A new user upgrading old-version save without any offline clock must not
 // receive fabricated historical rewards.
 const older=new Map(reopened.local),raw=JSON.parse(older.get(KEY));delete raw.idle177;older.set(KEY,JSON.stringify(raw));
 now+=24*H;const upgraded=boot(older);assert(!last(upgraded));assert(upgraded.read().idle177.stamp);console.log('PASS previous-version save starts offline tracking on upgrade, no historical award');
})().catch(e=>{console.error(e);process.exitCode=1});
