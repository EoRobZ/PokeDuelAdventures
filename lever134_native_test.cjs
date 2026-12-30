const fs=require('fs'),vm=require('vm'),assert=require('assert'),path=require('path');
const root=path.resolve(process.argv[2]||path.join(__dirname,'../base134'));
let now=1000,node=null,rafId=0,paid=0,triggers=0,reduced=false,approve=true,docEvents={},rafs=new Map();
class El{
 constructor(anim=false,disabled=false,waiting=false){this.isConnected=true;this.disabled=disabled;this.dataset={leverAnim134:String(anim),leverWait134:String(waiting),act:'arcadeSpin130'};this.nodes=new Map();this.attrs={};this.listeners={};this.capture=null;const s=new Set();this.classList={add:x=>s.add(x),remove:x=>s.delete(x),contains:x=>s.has(x)}}
 querySelector(s){if(!this.nodes.has(s))this.nodes.set(s,new El());return this.nodes.get(s)}
 addEventListener(k,f){this.listeners[k]=f}removeEventListener(k,f){if(this.listeners[k]===f)delete this.listeners[k]}
 setAttribute(k,v){this.attrs[k]=v}
 setPointerCapture(id){this.capture=id}hasPointerCapture(id){return this.capture===id}releasePointerCapture(id){if(this.capture===id)this.capture=null}
 getBoundingClientRect(){return {height:300}}
}
const document={querySelector:s=>node,addEventListener(k,f,cap){(docEvents[k]??=[]).push({f,cap})}};
const window={matchMedia:()=>({matches:reduced})};
const ctx={console,document,window,Intl,Number,Math,Date,performance:{now:()=>now},requestAnimationFrame:f=>{rafs.set(++rafId,f);return rafId},cancelAnimationFrame:id=>rafs.delete(id)};
function mount(anim=false,disabled=false,waiting=false){if(node)node.isConnected=false;node=new El(anim,disabled,waiting);window.arcadeLeverBind134();return node}
window.arcadeLeverTrigger134=el=>{triggers++;if(!approve)return false;paid++;mount(true,true);return true};
vm.createContext(ctx);vm.runInContext(fs.readFileSync(path.join(root,'lever134.js'),'utf8'),ctx);
const markup=window.arcadeLeverMarkup134({cost:2500}),ids=[...markup.matchAll(/id="([^"]+)"/g)].map(x=>x[1]);
assert(ids.length>=9&&new Set(ids).size===ids.length&&ids.every(x=>x.startsWith('arcadeLever134-')));assert(markup.includes('data-act="arcadeSpin130"')&&markup.includes('2.500')&&markup.includes('VALOR DA RODADA'));
for(const m of markup.matchAll(/url\(#([^)]*)\)/g))assert(ids.includes(m[1]),'SVG reference missing');
assert(window.arcadeLeverMarkup134({waiting:true}).includes('disabled'));
const physics=window.arcadeLeverPhysics134;const p0=physics.project(0),p1=physics.project(112);assert.equal(p0.pivotX,p1.pivotX);assert.equal(p0.pivotY,p1.pivotY);assert.notEqual(p0.path,p1.path);assert(p1.scale>p0.scale);
const ev=(y,x=0)=>({pointerId:1,clientY:y,clientX:x,pointerType:'mouse',button:0,detail:1,preventDefault(){}});
function click(detail=1){let stopped=false;const e={detail,target:{closest:s=>node},preventDefault(){},stopImmediatePropagation(){stopped=true},stopPropagation(){}};for(const x of docEvents.click)x.f(e);if(!stopped&&!node.disabled){paid++;mount(true,true);}return stopped}
let lever=mount();const initial=lever.querySelector('#arcadeLever134-shaftRod').attrs.d;lever.listeners.pointerdown(ev(50));assert(window.arcadeLeverDragging134());lever.listeners.pointermove(ev(85));assert.notEqual(lever.querySelector('#arcadeLever134-shaftRod').attrs.d,initial);lever.listeners.pointerup(ev(85));assert.equal(paid,1);assert.equal(triggers,1);assert(!window.arcadeLeverDragging134());assert(physics.status().angle>0,'carry pose into paid render');assert(click(),'synthetic duplicate suppressed');assert.equal(paid,1);
now+=1200;lever=mount();lever.listeners.pointerdown(ev(50));lever.listeners.pointermove(ev(59));lever.listeners.pointerup(ev(59));assert(click());assert.equal(paid,1,'short drag must not debit');
now+=800;lever=mount();lever.listeners.pointerdown(ev(50));lever.listeners.pointermove(ev(90));lever.listeners.pointercancel(ev(90));assert(click());assert.equal(paid,1,'cancel must not debit');
now+=800;lever=mount();approve=false;lever.listeners.pointerdown(ev(50));lever.listeners.pointermove(ev(85));lever.listeners.pointerup(ev(85));assert.equal(triggers,2);assert.equal(paid,1);assert(click());assert.equal(paid,1,'denied debit cannot trigger native click');
now+=800;lever=mount(false,true,true);lever.listeners.pointerdown(ev(50));lever.listeners.pointermove(ev(90));lever.listeners.pointerup(ev(90));assert.equal(triggers,2);
now+=800;approve=true;lever=mount();lever.listeners.pointerdown(ev(50));lever.listeners.pointerup(ev(50));assert(!click());assert.equal(paid,2,'native tap works');
now+=800;lever=mount();assert(!click(0));assert.equal(paid,3,'keyboard native click works');
now+=800;lever=mount();reduced=true;lever.listeners.pointerdown(ev(50));lever.listeners.pointermove(ev(85));lever.listeners.pointerup(ev(85));assert.equal(paid,4);assert.equal(rafs.size,0,'reduced motion no RAF');
let prior=node;window.arcadeLeverLeave134();assert(!physics.status().bound&&!Object.keys(prior.listeners).length&&rafs.size===0);
console.log('134 PASS: exact SVG refs/price, rigid fixed-pivot projection, drag one debit through core, duplicate suppression, short drag/cancel/denied no debit, native tap and keyboard, reduced motion, cleanup.');
