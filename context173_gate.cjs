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

run(`state=blank();state.team=[make(4,8)];state.box=[make(1,20),make(25,20)];state.active=state.team[0].uid;state.campaign.badges=2;save()`);
const wanted={bag:'pedras para evoluir',team:'use Mover',training:'treine nível (EXP)',expeditions:'inclusive Shiny',lab:'restaure fósseis encontrados nas patrulhas',patrols:'até três espécies diferentes',powers:'TMs compatíveis',projects:'após a conclusão da obra',daycare:'par compatível no PC',quests:'Resgata apenas as recompensas já conquistadas'};
for(const [page,phrase] of Object.entries(wanted)){
 const html=run(`tab=${JSON.stringify(page)};renderPage77(tab)`);assert(html.includes(phrase),page+' missing: '+phrase);assert(!html.includes('Esta tela não carregou por completo'),page+' fallback');
}
run('tab="dex"');const h=run('dex()');assert(h.includes('Como conseguir Pokémon'));assert(!h.includes('Recursos da coleção'));assert.equal((h.match(/data-act="dex137Open"/g)||[]).length,1);assert(h.includes('contém revelações'));
assert(!h.includes('PROFESSOR CARVALHO · PLANO DE COLEÇÃO'));const saved=run('JSON.stringify(state)');
run('action({dataset:{act:"dex137Open"}})');assert(run('dex().includes("Guia de obtenção")&&dex().includes("inclusive Pokémon ainda não avistados")'));
run('action({dataset:{act:"dex137Close"}})');assert(run('dex().includes("Como conseguir Pokémon")'));
// DEX guide and its back action must not alter balance, Pokémon, stock or campaign.
const prev=JSON.parse(saved),after=JSON.parse(run('JSON.stringify(state)'));for(const k of ['money','items','team','box','campaign','caught','seen'])assert.deepStrictEqual(after[k],prev[k],k);
console.log('PASS: contextual text on ten actual pages, visible existing Pokédex source-entry, spoiler indication, open/close actions, gameplay state unchanged.');
run('state=blank();state.team=[make(120,99),make(67,99),make(4,99)];state.active=state.team[0].uid;state.campaign.badges=8;state.campaign.league=4;state.journey=null;ensureJourney13();state.journey.progress=Math.floor(state.journey.total*.8);state.journey.attempts=2;state.items.waterStone=1;state.items.linkCable=1;');
assert(!run('journeyTrack13().includes("context-advice173")'));
run('state.journey.attempts=3');const advice=run('journeyTrack13()');assert(advice.includes('context-advice173')&&advice.includes('Staryu')&&advice.includes('Machoke')&&advice.includes('Rever equipe'));
run('state.items.waterStone=0;state.items.linkCable=0');assert(run('journeyTrack13().includes("revise tipos, golpes, equipamentos")'));
run('state.journey.progress=0');assert(!run('journeyTrack13().includes("context-advice173")'));
console.log('PASS: conditional challenge coaching after three stage attempts, only near challenge, available item advice uses actual party and stock.');
