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
assert(run(`(()=>{const counts=[];for(let i=0;i<13;i++){
 state=blank();state.campaign={badges:Math.min(8,i),league:Math.max(0,i-8)};
 const d=stageDescriptor13(),j=freshJourney13(state);
 if(j.total>100||j.nodes.length!==j.total||j.pacing106!==1)return false;
 if(j.nodes.filter(n=>n.event==='rest').length!==Math.floor(j.total/(d.type==='league'?5:6)))return false;
 if(!j.nodes.some(n=>n.event==='rare')||!j.nodes.some(n=>n.event==='boss')||j.nodes.some(n=>n.event==='legend'))return false;
 for(let a=0;a<d.routes.length;a++)if(j.nodes.filter(n=>n.routeId===d.routes[a]&&['trainer','boss'].includes(n.event)).length<d.goals[a])return false;
 if(pacingLegs106(j).at(-1).to!==j.total)return false;
 counts.push(j.total);
 }return counts.join(',')==='48,56,64,70,76,82,88,94,72,78,84,90,96';})()`));
console.log('PASS 106: 13 unique new chapter lengths, guaranteed rest, sufficient trainer route wins even on wild flee, rare and elite, valid leg totals.');
run('state=blank();state.campaign={badges:8,league:1};state.route="victory";state.team=[make(6,100),make(55,100)];state.active=state.team[0].uid;state.journey=freshJourney13(state);state.journey.nodes=state.journey.nodes.slice(0,47);state.journey.total=47;state.journey.progress=20;state.journey.nodes.forEach((n,i)=>n.done=i<20);delete state.journey.pacing106;state.routeWins.victory=14;const savedNodes106=JSON.stringify(state.journey.nodes);state=normalize(JSON.parse(JSON.stringify(state)));');
assert(run('state.journey.total===47&&state.journey.progress===20&&state.journey.nodes.every((n,i)=>Object.keys(n).every(k=>n[k]===JSON.parse(savedNodes106)[i][k]))&&state.routeWins.victory===14&&state.team.every(p=>p.lv===100)'));
console.log('PASS 106: existing 47-node active save preserved on normalize, no level downgrade.');
run('state=blank();state.campaign={badges:0,league:0};state.journey=freshJourney13(state);state.journey.progress=state.journey.total;state.journey.nodes.forEach(n=>n.done=true);state.routeWins.granite=4;leaderRetry105();');
assert(run('state.journey.progress===32&&state.routeWins.granite===4&&state.journey.nodes.slice(0,32).every(n=>n.done)&&state.journey.nodes.slice(32).every(n=>!n.done)&&state.settings.chain'));
assert(run('pacingPanel106().includes("Trechos da campanha")&&pacingPanel106().includes("Nv. 15–19")'));
run('state.campaign={badges:8,league:1};state.journey=freshJourney13(state);state.journey.progress=state.journey.total;state.journey.nodes.forEach(n=>n.done=true);leaderRetry105();');
assert(run('state.journey.progress===58&&state.journey.total===78&&state.settings.chain'));
console.log('PASS 106: final-leg checkpoint at gym 32/48, League 58/78; UI displays recommended levels.');
run('state.campaign={badges:8,league:5};state.journey=freshJourney13(state);');
assert(run('state.journey.total===48&&state.journey.pacing106!==1&&pacingPanel106()===""'));
console.log('PASS 106: postgame unchanged.');
run('state=blank();state.journey.nodes=state.journey.nodes.slice(0,22);state.journey.total=22;delete state.journey.pacing106;tab="adventure";busy=false;centerVisit=null;action({dataset:{act:"storyMode97",id:"journal"}});action({dataset:{act:"starter",n:"1"}});render();');
assert(run('state.team.length===1&&state.journey.total===48&&state.journey.pacing106===1&&adventure().includes("Trechos da campanha")&&$("main").innerHTML.includes("Trechos da campanha")'));
console.log('PASS 106: actual beginner starter action builds 48-step campaign and rendered Adventure contains leg panel.');
