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
// The game index and every script are executed; only DOM and audio/timers are simulated.
const modal=()=>run('$("modal").innerHTML'),act=(verb,id)=>run('action({dataset:{act:'+JSON.stringify(verb)+',id:'+JSON.stringify(id||'')+'}})');
const portraitAssets={ 'Professor Carvalho':'carvalho106.webp', Lia:'lia.webp', Caio:'caio.webp' };
let count=0;
assert(run('!openStory97("finale")&&!openStory97("epilogue")'));
act('storyMode97','cinematic');
assert(modal().includes('FINAL MUNDIAL'));
assert(modal().includes('final_mundial98.webp'));
assert(/left97[^>]*>[^<]*<span class="story-fixed-mon106 face-right106"/.test(modal()));
assert(/right97[^>]*>[^<]*<span class="story-fixed-mon106 face-left106"/.test(modal()));
act('story97Next');act('story97Next');
assert(modal().includes('halt97')&&!modal().includes('campeonato106.webp'));
act('story97Next');
assert(/left97[^>]*>[^<]*<span class="story-fixed-mon106 face-left106"/.test(modal()));
assert(/right97[^>]*>[^<]*<span class="story-fixed-mon106 face-right106"/.test(modal()));
act('story97Next');
assert(modal().includes('TRANSMISSÃO INTERROMPIDA'));
act('story97Next');
assert(modal().includes('carvalho106.webp')&&modal().includes('ecos64_laboratorio.webp'));
act('story97Finish');
assert(modal().includes('carvalho106.webp')&&modal().includes('starter-grid97'));
run('action({dataset:{act:"starter",n:"4"}});');
assert(run('state.team.length===1&&state.story97.mode==="cinematic"'));
run('state.team[0].lv=21;state.team.push(make(25,20));state.campaign.badges=8;state.campaign.league=5;state.stats.wins=100;state.journey=freshJourney13(state);state.battle=null;busy=false;centerVisit=null;tab="adventure";separate97();state.story97.finalWon=true;');
assert(run('state.story97.absent.mon.n===4'));
const stateSafe=()=>run('JSON.stringify([state.team,state.box,state.campaign,state.story97.absent,state.story97.returned,state.story97.finalWon,state.journey.progress])');
let before=stateSafe();
for(const mode of ['cinematic','journal']){
 if(mode==='journal'){run('state.story97.mode="journal";state.story97.absent=null;state.story97.separated=false;');before=stateSafe();}
 const ids=JSON.parse(run('JSON.stringify(CHAPTER97.map(c=>c.id))'));
 for(const id of ids){
  const beats=JSON.parse(run('JSON.stringify(beats97(chapter97('+JSON.stringify(id)+')))'));
  act('story97Open',id);
  for(let i=0;i<beats.length;i++){
   const html=modal(),[speaker,,phase]=beats[i];
   const updated=(id==='separation'&&mode==='cinematic'&&run('!!sceneSnapshot128()'));
   assert(html.includes(updated?'separation-cinema128':'story106')&&html.includes('aria-live="polite"'),id+' '+i);
   if(updated){assert(html.includes('assets/story127/'+['victory','silence','departure','absence','promise'][i]+'.webp'));assert.equal(html.includes('story-creature128'),i<3);}
   if(!updated&&portraitAssets[speaker]){
    assert(html.includes('assets/story72/'+portraitAssets[speaker]),id+' '+speaker);
    assert(html.includes('onerror=')&&html.includes('portrait-fallback106'),id+' fallback');
   }
   if(speaker==='Mewtwo')assert(html.includes('assets/pokemon/150.png')&&html.includes('psychic106'));
   if(speaker==='Giovanni')assert(html.includes('Giovanni')&&html.includes('assets/trainers/kanto/giovanni.png'));
   if(!updated&&speaker==='Professor Carvalho')assert(html.includes('professor106')&&html.includes('carvalho106.webp')&&!html.includes('carvalho-crop106'));
   if(!updated&&id==='separation'&&['halt','quiet','departure'].includes(phase))assert(html.includes('companion97')&&!html.includes('tv97'),id+' '+phase);
   if(id!=='prologue')assert(!html.includes('tv97'),id+' accidentally broadcast');
   const refs=[...html.matchAll(/(?:src=|url\()[\"'](assets\/[^"']+)[\"']/g)].map(m=>m[1]);
   for(const ref of refs)if(!ref.startsWith('assets/trainers/kanto/'))assert(fs.existsSync(path.join(root,ref)),id+' missing '+ref);
   assert.equal(stateSafe(),before,id+' dialogue must not mutate gameplay');
   count++;
   if(i===1){act('story97Prev');assert(modal().includes('1/'+beats.length));act('story97Next');}
   act(i===beats.length-1?'story97Finish':'story97Next');
  }
  assert(run('state.story97.read.includes('+JSON.stringify(id)+')'));
  assert.equal(stateSafe(),before,id+' read completion mutated gameplay');
 }
}
const css=fs.readFileSync(path.join(root,'story97.css'),'utf8');
assert(css.includes('prefers-reduced-motion:reduce')&&css.includes('.story-fixed-mon106.face-right106{transform:scaleX(-1)}'));
assert(css.includes('.tv-painting106[hidden]')&&css.includes('.portrait-art106 img[hidden]'));
if(process.argv.includes('--require-art'))for(const filename of ['final_mundial98.webp','carvalho106.webp','lia.webp','caio.webp'])assert(fs.existsSync(path.join(root,'assets/story72',filename)),filename);
console.log('PASS 106: '+count+' real scene renders through both narrative modes; fixed facing, departure, professor, no state mutations, chapter gating, prev/next, fallback assets and reduced motion CSS.');
