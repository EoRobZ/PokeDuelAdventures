const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert');
const root=path.resolve(process.argv[2]);
const files=[...fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]); const version=JSON.parse(fs.readFileSync(path.join(root,'version.json'),'utf8')).version;
const els=new Map(), timers=new Map();let timerId=1;
class FakeClassList{add(){}remove(){}toggle(){}contains(){return false}}
class FakeEl{constructor(id=''){this.id=id;this.innerHTML='';this.textContent='';this.dataset={};this.style={setProperty(){}};this.classList=new FakeClassList();this.value='';this.checked=false;this.disabled=false;this.files=[];this.scrollTop=0;this.selectionStart=0;this.selectionEnd=0;}addEventListener(){}focus(){}setSelectionRange(){}click(){}closest(){return null}setAttribute(){}getAttribute(){return null}querySelector(){return null}querySelectorAll(){return []}removeAttribute(){}}
const document={hidden:false,body:new FakeEl('body'),getElementById(id){if(!els.has(id))els.set(id,new FakeEl(id));return els.get(id)},querySelectorAll(){return []},querySelector(){return null},addEventListener(){},createElement(){return new FakeEl()},};
const localStore=new Map();
const window={addEventListener(){}};
const ctx={console,document,window,Image:class{set src(x){}},Audio:class{addEventListener(){}play(){return Promise.resolve()}pause(){}},localStorage:{getItem:k=>localStore.get(k)||null,setItem:(k,v)=>localStore.set(k,v),removeItem:k=>localStore.delete(k)},setTimeout:(fn,delay=0)=>{const id=timerId++;timers.set(id,{fn,delay});return id},clearTimeout:id=>timers.delete(id),setInterval:()=>0,clearInterval:()=>{},Date,Math,JSON,Object,Array,Set,Map,Number,String,Boolean,RegExp,Error,Blob,URL,Intl,performance:{now:()=>0},confirm:()=>true};
ctx.global=ctx;ctx.globalThis=ctx;vm.createContext(ctx);
for(const f of files){
  vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx,{filename:f});
}

const run=s=>vm.runInContext(s,ctx);

run(`state=blank(); let e85lead=make(4,15); state.team=[e85lead]; state.active=e85lead.uid; tab='adventure';`);
assert(run('!eligible85(EVENT_QUEST_MAP85.get(144))&&!questActivate85(144)'));
run('state.campaign.badges=1;state.seen=Array.from({length:12},(_,i)=>i+1);state.journey=freshJourney13();');
assert(run('eligible85(EVENT_QUEST_MAP85.get(144))&&questActivate85(144)&&questRoute85(EVENT_QUEST_MAP85.get(144))==="celeste"'));
assert(run('questChance85(EVENT_QUEST_MAP85.get(144),{event:"trainer",routeId:"celeste"})===0&&questChance85(EVENT_QUEST_MAP85.get(144),{event:"wild",routeId:"forest"})===0'));
assert(run('questChance85(EVENT_QUEST_MAP85.get(144),{event:"wild",routeId:"celeste"})===1/90'));
run('Math.random=()=>0;addBattleNode13({event:"wild",routeId:"celeste",type:"battle"});');
assert(run('!state.battle&&raidCurrent124().enemy.n===144&&raidCurrent124().enemy.shiny&&raidCurrent124().phase==="ready"&&state.depth27.legendSeen===1'));
assert(run('record85(144).found===1&&record85(144).coolUntil>Date.now()&&questChance85(EVENT_QUEST_MAP85.get(144),{event:"wild",routeId:"celeste"})===0'));
assert(run('shinyChance85(144,"celeste")===1/1024'));
const persisted=run('JSON.stringify(state.events85)');
run('state=normalize(JSON.parse(JSON.stringify(state)));');
assert.strictEqual(run('JSON.stringify(state.events85)'),persisted);
run('state.battle=null;Math.random=()=>0;addBattleNode13({event:"legend",routeId:"celeste",type:"battle"});');
assert(run('!LEGENDARY_IDS_13.has(state.battle.enemy.n)'));
run('state.battle=null;raidState124().current=null;state.events85.active=0;state.journey=freshJourney13();state.journey.nodes[2].event="legend";ensureJourney13();');
assert(run('state.journey.nodes[2].event!=="legend"'));
run('let nr85=newsReport85();let original85=JSON.stringify(state.events85.news);');
assert(run('nr85.active&&shinyChance85(nr85.n,nr85.route)===1/48&&shinyChance85(nr85.n,nr85.route==="forest"?"lake":"forest")===1/128'));
assert(run('!newsReport85(state,nr85.ends+1).active&&shinyChance85(nr85.n,nr85.route,state,nr85.ends+1)===1/128'));
assert(run('JSON.stringify(state.events85.news)===original85'));
run('let next85=newsReport85(state,nr85.nextAt+1);');
assert(run('next85.period===nr85.period+1&&next85.active'));
assert(run('dex().includes("REDE DE PESQUISA")&&quests().includes("Segredos do Vale")'));
run('state.campaign.badges=8;state.campaign.league=5;state.seen=Array.from({length:151},(_,i)=>i+1);state.journey=freshJourney13();');
assert(run('EVENT_QUESTS85.every(q=>eligible85(q)&&questRoute85(q)===q.route&&questLocation85(q).includes("todos os habitats"))'));
run('questActivate85(151);let node85={event:"wild",routeId:"hidden",type:"battle"};Math.random=()=>0.5;state.battle=null;addBattleNode13(node85);');
assert(run('state.battle.enemy.n!==151&&!LEGENDARY_IDS_13.has(state.battle.enemy.n)'));
run('state.battle=null;Math.random=()=>0;addBattleNode13(node85);');
assert(run('!state.battle&&raidCurrent124().enemy.n===151&&raidCurrent124().phase==="ready"'));
console.log('PASS missions, gates, route odds, 1/1024 legend shiny, forced trace, cooldown/save, no legacy random legend, news seed/window/odds, no guaranteed event, navigation');
