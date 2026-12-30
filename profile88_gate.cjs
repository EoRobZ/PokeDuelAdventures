const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert');
const root=path.resolve(process.argv[2]);function boot(initial=null){
const els=new Map(),timers=new Map(),local=new Map(initial?[initial]:[]),listeners={};let timerId=1;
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

return {run,timers,local,listeners};}
let {run,timers,local,listeners}=boot();
run('let seed88=77;Math.random=()=>{seed88=(seed88*1664525+1013904223)>>>0;return seed88/4294967296};state=blank();state.team=[make(4,20),make(7,20)];state.team[0].uid="lead";state.team[1].uid="second";state.active="lead";state.box=[make(25,10),make(25,11)];state.box[0].uid="pikaone";state.box[1].uid="pikatwo";state.settings.chain=false;state.journey.paused=true;state.battle=null;busy=false;tab="profile";save();render();');
assert(run('chosenMon().uid==="lead"&&state.profile88.companionUid==="lead"&&state.profile88.chosen'));
run('state.active="second";save();ensureProfile();');assert(run('chosenMon().uid==="lead"'));
assert(run('chooseCompanion88("pikaone")&&chosenMon().uid==="pikaone"'));
run('state.active="lead";save();state.active="second";save();');
assert(run('chosenMon().uid==="pikaone"&&profilePage().includes("COMPANHEIRO DO RETRATO")'));
assert(!run('chooseCosmetic88("look","lia88")'));assert(!run('chooseCosmetic88("frame","campeao88")'));
run('state.caught=Array.from({length:25},(_,i)=>i+1);state.stats.wins=100;state.depth27.bossWins=10;state.team[0].bond=150;syncAchievements();');
assert(run('chooseCosmetic88("look","lia88")&&chooseCosmetic88("background","lagoNoite88")&&chooseCosmetic88("frame","cristal88")'));
assert(run('portrait().includes("assets/story72/lia.webp")&&portrait().includes("bg-lagoNoite88")&&portrait().includes("frame-cristal88")'));
run('updateProfileField({dataset:{profileField:"trainerX"},value:"63"});updateProfileField({dataset:{profileField:"monSize"},value:"340"});updateProfileField({dataset:{profileField:"flipMon"},type:"checkbox",checked:true});updateProfileField({dataset:{profileField:"layer"},value:"behind"});');
assert(run('portrait().includes("--tx88:63%")&&portrait().includes("--ms88:3.4")&&portrait().includes("behind flip")'));
run('profileEdit()');assert(run('$("modal").innerHTML.includes("Companheiro permanente")&&$("modal").innerHTML.includes("Lia · pesquisadora")&&$("modal").innerHTML.includes("Caverna dos cristais")&&$("modal").innerHTML.includes("Ouro do campeão")&&$("modal").innerHTML.includes("geometry88-trainerX")'));
run('state.battle=null;busy=false;tab="team";openNickname88("pikaone");$("monNickname88").value="Lúmen & \'Lux\'";action({dataset:{act:"saveNickname88",uid:"pikaone"}});');
assert(run('state.box[0].nickname88==="Lúmen & \'Lux\'"&&$("modal").innerHTML.includes("Lúmen &amp; &#39;Lux&#39;")&&$("modal").innerHTML.includes("Espécie: Pikachu")'));
assert(run('monCard(state.box[0],false).includes("Lúmen &amp; &#39;Lux&#39;")&&monCard(state.box[0],false).includes("species88")'));
run('teamQuery="lumen";teamFilter="all";pcPage46=0;');assert(run('team().includes("data-mon=\\"pikaone\\"")&&!team().includes("data-mon=\\"pikatwo\\"")'));
run('teamSafe63=true;teamSafeQuery63="lumen";safeTeam63();');assert(run('safeTeam63().includes("data-mon=\\"pikaone\\"")&&!safeTeam63().includes("data-mon=\\"pikatwo\\"")'));
run('teamSafe63=false;teamQuery="Pikachu";');assert(run('team().includes("data-mon=\\"pikaone\\"")&&team().includes("data-mon=\\"pikatwo\\"")'));
run('state.team.push(state.box.shift());state.active="pikaone";tab="adventure";state.battle={kind:"wild",enemy:make(16,5),turn:1,paused:false};');
assert(run('arena().includes("Lúmen &amp; &#39;Lux&#39;")&&rightPanel().includes("Lúmen &amp; &#39;Lux&#39;")'));
run('state.battle=null;tab="profile";profileSide="front";save();');
assert(run('profilePage().includes("Lúmen &amp; &#39;Lux&#39;")&&profilePage().includes("Pikachu")&&portrait().includes("Lúmen &amp; &#39;Lux&#39;")'));
assert(run('!dex().includes("Lúmen")'));
run('save()');const saved=local.get(run('KEY')), reload=boot([run('KEY'),saved]);assert(reload.run('chosenMon().uid==="pikaone"&&state.profile88.look==="lia88"&&state.profile88.frame==="cristal88"&&state.profile88.background==="lagoNoite88"&&state.profile88.geometry.trainerX===63&&state.profile88.geometry.monSize===340&&state.team.find(p=>p.uid==="pikaone").nickname88==="Lúmen & \'Lux\'"&&valid(state)'));
run('state.team=state.team.filter(q=>q.uid!=="pikaone");state.active="second";save();');
assert(run('chosenMon()===null&&state.profile88.companionUid==="pikaone"&&portrait().includes("Escolha um Pokémon")'));
run('profileEdit()');assert(run('$("modal").innerHTML.includes("selecione outro")'));
assert(run('chooseCompanion88("second")&&chosenMon().uid==="second"'));
run('setNickname88("second","<img src=x onerror=evil> & \'");');
assert(run('!$("modal").innerHTML.includes("<img src=x onerror")&&$("modal").innerHTML.includes("&amp;")&&state.team.find(p=>p.uid==="second").uid==="second"'));
run('setNickname88("second","");');assert(run('!state.team.find(p=>p.uid==="second").nickname88'));
run('const legacyProfile88=copy(state);delete legacyProfile88.profile88;legacyProfile88.profile.favorite="lead";const migrated88=normalize(legacyProfile88);');
assert(run('migrated88.profile88.companionUid==="lead"&&migrated88.profile88.chosen'));
for(const f of ['assets/story72/lia.webp','assets/story72/caio.webp','assets/scenery/ecos64_bosque_noite.webp','assets/scenery/ecos64_lago_noite.webp','assets/scenery/ecos70_colecao.webp','assets/scenery/ecos66_guilda.webp','assets/scenery/ecos72_lance.webp'])assert(fs.existsSync(path.join(root,f)),f);
console.log('PASS profile88: fixed chosen Pokémon across leader changes and sale, real achievement gates and art, persisted geometry/look/frame/scenery and actual reboot, nickname input/escape/reset/species display, same-species filter normal and fallback, arena/HUD/party and trainer card, unchanged Dex, legacy migration and save validity.');
