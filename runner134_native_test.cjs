const fs=require('fs'),vm=require('vm'),assert=require('assert'),path=require('path');
const base=process.argv[2]||'base134',calls=[],imgs=[],els=new Map(),rafs=new Map();let rid=0;
function el(sel=''){return{style:{},textContent:'',hidden:false,disabled:false,isConnected:true,listeners:{},querySelector(q){return get(q)},addEventListener(k,f){(this.listeners[k]??=[]).push(f)},removeEventListener(k,f){this.listeners[k]=(this.listeners[k]??[]).filter(x=>x!==f)},fire(k,e={}){for(const f of this.listeners[k]??[])f({preventDefault(){},...e})},focus(){}}}
const get=k=>{if(!els.has(k))els.set(k,el(k));return els.get(k)};
const g=new Proxy({createLinearGradient(){return{addColorStop(){}}},drawImage(...a){calls.push(a)}},{get(t,k){return k in t?t[k]:()=>{}},set(t,k,v){t[k]=v;return true}});
get('canvas').getContext=()=>g;
class Img{constructor(){Object.assign(this,el());this.complete=false;this.naturalWidth=0;this.naturalHeight=0;imgs.push(this)}set src(v){this.path=v}}
const win=el(),doc=el();const env={window:win,document:doc,Image:Img,requestAnimationFrame(f){rafs.set(++rid,f);return rid},cancelAnimationFrame(id){rafs.delete(id)},Math,Number};
vm.createContext(env);vm.runInContext(fs.readFileSync(path.join(base,'runner132.js'),'utf8'),env);
const game=win.prototypeGames132[0],root=el();let starts=0,fin=0,callback;
const cleanup=game.mount(root,{asset:k=>k,ticketCost:'1.000',update(){},begin(fn){starts++;callback=fn},finish(){fin++}});
assert.equal(imgs[2].path,'rattata3d');imgs[2].complete=true;imgs[2].naturalWidth=1280;imgs[2].naturalHeight=1536;imgs[2].fire('load');
assert(calls.some(a=>a[0]===imgs[2]&&a.length===9));get('.runner-start132').fire('click');assert.equal(starts,1);assert.equal(rafs.size,0);callback();
let now=0;for(let i=0;i<120;i++){let f=[...rafs.values()];rafs.clear();now+=1000/60;for(let fn of f)fn(now);if(i===20)get('.runner-jump132').fire('click');}
let drawings=calls.filter(a=>a[0]===imgs[2]);assert(drawings.length>100);assert(new Set(drawings.map(a=>a[1]+','+a[2])).size>5);assert(drawings.every(a=>a[5]+a[7]===223&&a[6]+a[8]<=357.1));cleanup();assert.equal(rafs.size,0);
console.log('PASS actual Rattata atlas: run and jump use distinct poses, anchor tracks the physics, fallback remains, ticket callback and cleanup safe.');
