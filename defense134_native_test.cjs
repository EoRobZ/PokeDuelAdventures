const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const raf=new Map(),nodes=new Map(),created=[],no=()=>{};let serial=0,t=0,goldCreates=0;
const context=new Proxy({}, {get(o,k){if(k==='createLinearGradient'||k==='createRadialGradient')return()=>({addColorStop:no});return k in o?o[k]:no},set(o,k,v){o[k]=v;return true}});
class Node{
 constructor(sel=''){this.sel=sel;this.listeners={};this.textContent='';this.hidden=sel.includes('"result"')||sel.includes('"pausePanel"');this.disabled=sel.includes('"pause"')||sel.includes('"hold"');this.style={};this.classList={toggle(){}};this.tagName='DIV';this.complete=false;this.naturalWidth=0;this.naturalHeight=0;}
 getContext(){return context} addEventListener(k,fn){(this.listeners[k]??=[]).push(fn)} removeEventListener(k,fn){this.listeners[k]=(this.listeners[k]||[]).filter(x=>x!==fn)} fire(k,e={}){for(const fn of (this.listeners[k]||[]).slice())fn(e)} focus(){}setPointerCapture(){}
}
const doc=new Node('document');doc.hidden=false;doc.createElement=k=>{if(k==='canvas')goldCreates++;return new Node(k)};
const win=new Node('window');win.devicePixelRatio=1;win.innerWidth=390;win.innerHeight=844;win.prototypeGames132=[];
const root=new Node('root');root.clientWidth=375;root.querySelector=q=>nodes.get(q)||nodes.set(q,new Node(q)).get(q);
class Img extends Node{constructor(){super('img');created.push(this)}}
const sandbox={document:doc,window:win,Image:Img,requestAnimationFrame(fn){raf.set(++serial,fn);return serial},cancelAnimationFrame(k){raf.delete(k)},console,Math,Number,Map,Array,Date};
vm.createContext(sandbox);vm.runInContext(fs.readFileSync(process.argv[2],'utf8'),sandbox);
const game=win.prototypeGames132[0],by=id=>root.querySelector('[data-def134="'+id+'"]');
assert.equal(game.id,'defense');let tickets=0,paying=false,callback=null,finished=[],updates=[];
const cleanup=game.mount(root,{ticketCost:'1.000',asset:()=>'',begin(fn){if(paying)return false;paying=true;tickets++;callback=()=>{paying=false;fn()};return true},update(...x){updates.push(x)},finish(...x){finished.push(x)}});
assert.equal(by('game').width,500);assert.equal(by('game').height,475);assert.equal(tickets,0);assert.equal(raf.size,0);
by('play').fire('click');by('play').fire('click');assert.equal(tickets,1);assert.equal(raf.size,0);callback();assert.equal(by('intro').hidden,true);
by('play').fire('click');assert.equal(tickets,1);
const step=()=>{const [k,fn]=raf.entries().next().value;raf.delete(k);fn(t+=1000/60)};
for(let i=0;i<180;i++){step();if(i===60){for(const im of created){im.complete=true;im.naturalWidth=1600;im.naturalHeight=1600;im.fire('load')}}}
const hold=by('hold');hold.fire('pointerdown',{currentTarget:hold,pointerId:1,preventDefault(){}});for(let i=0;i<25;i++)step();assert(goldCreates>=1);let before=goldCreates;for(let i=0;i<10;i++)step();assert.equal(goldCreates,before);hold.fire('pointerup',{});
win.innerWidth=844;win.innerHeight=390;root.clientWidth=740;win.fire('resize');assert.equal(by('game').width,760);assert.equal(by('game').height,420);
by('pause').fire('click');assert.equal(by('pausePanel').hidden,false);assert.equal(raf.size,0);by('resume').fire('click');
for(let i=0;i<2700&&raf.size;i++)step();assert.equal(by('result').hidden,false);assert.equal(finished.length,1);assert(finished[0][2]>=1&&finished[0][2]<=3);assert.equal(tickets,1);assert.equal(raf.size,0);
by('retry').fire('click');assert.equal(tickets,2);callback();assert(raf.size>0);cleanup();assert.equal(raf.size,0);assert.equal(finished.length,1);assert.equal(doc.listeners.keydown.length,0);assert.equal(win.listeners.resize.length,0);assert.equal(hold.listeners.pointerdown.length,0);assert(created.every(im=>im.listeners.load.length===0));
console.log('PASS native mount: paid start exact receipt, no unpaid simulation, cached statue, pointer, mobile/landscape, pause, one reward, retry, abandon no finish, listeners/RAF cleanup.');
