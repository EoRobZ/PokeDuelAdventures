'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert'),crypto=require('crypto');const {createCanvas,loadImage}=require('@napi-rs/canvas');const root=path.resolve(process.argv[2]);
async function main(){
 const atlas=await loadImage(fs.readFileSync(path.join(root,'assets/fx147/atlas.png'))),raf=new Map();let id=0,now=100000,reduced=false;
 // A native Canvas Image object is used exactly as in production; only the local file request is mocked.
 Object.defineProperty(atlas,'src',{configurable:true,set(){this.onload?.()}});
 class FakeDate extends Date{static now(){return now}}
 function style(){const m=new Map();return {getPropertyValue:k=>m.get(k)||'',getPropertyPriority:()=>'',setProperty:(k,v)=>m.set(k,String(v)),removeProperty:k=>m.delete(k)}}
 function element(){const c=new Set();return {style:style(),isConnected:true,children:[],classList:{add:k=>c.add(k),remove:k=>c.delete(k),contains:k=>c.has(k)},appendChild(x){x.parent=this;this.children.push(x)},remove(){this.isConnected=false}}}
 const document={hidden:false,addEventListener(){},createElement(tag){assert.equal(tag,'canvas');let cv=createCanvas(32,32);cv.setAttribute=()=>{};cv.remove=function(){if(this.parent)this.parent.children=this.parent.children.filter(z=>z!==this)};return cv}};
 const ctx=vm.createContext({console,document,Image:function(){return atlas},state:{polish30:{reduced:false},presentation33:{moveFx:true},visual45:{mode:'compact'}},devicePixelRatio:2,matchMedia:()=>({matches:reduced}),requestAnimationFrame:f=>{raf.set(++id,f);return id},cancelAnimationFrame:n=>raf.delete(n),Date:FakeDate});
 for(const file of ['battlefx147data.js','battlefx147.js'])vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),ctx,{filename:file});const api=vm.runInContext('BattleFX147',ctx);assert(api.available());assert.equal(Object.keys(api.recipes).length,149);
 const canvas=createCanvas(1000,465),c=canvas.getContext('2d'),hashes=new Set(),styles=new Set();function hash(cx){return crypto.createHash('sha256').update(cx.getImageData(0,0,1000,465).data).digest('hex')}
 const geo={source:{x:210,y:281,ground:376,width:150,offset:48},target:{x:790,y:265,ground:357,width:145,offset:24},direction:1,self:false};const rev={source:geo.target,target:geo.source,direction:-1,self:false};const selfGeo={...geo,target:geo.source,self:true};
 for(const m of Object.values(api.recipes)){let g=m.target==='ally'?selfGeo:geo,seen=new Set();styles.add(m.style);for(const q of [.2,.4,.57,.72,.9]){c.clearRect(0,0,1000,465);const motion=api.paintForTest(c,m,q,g);for(const n of Object.values(motion))assert(Number.isFinite(n));const h=hash(c);seen.add(h);if(q===.57)hashes.add(h)}assert(seen.size>=2,`No visible changes ${m.id}`);c.clearRect(0,0,1000,465);api.paintForTest(c,m,.52,m.target==='ally'?selfGeo:rev);}
 assert(styles.size>=45);assert(hashes.size>=140,`${hashes.size} distinct frames`);
 function stage(w,h){return {getBoundingClientRect:()=>({width:w,height:h})}}function point(x,y,w=100,h=110){const sprite=element();return{actor:element(),sprite,x,y,w,h}}function pump(ms){now+=ms;let pending=[...raf.entries()];raf.clear();for(const [,cb] of pending)cb(now)}
 for(const [w,h] of [[1000,465],[390,310],[844,280]])for(const speed of [1,2,3])for(const source of ['ally','enemy']){
   const a=point(source==='ally'?w*.23:w*.77,h*.62,w*.14,h*.32),b=point(source==='ally'?w*.77:w*.23,h*.58,w*.14,h*.32),ov=element(),frame={moveId:'fire-punch',type:'F',source,target:source==='ally'?'enemy':'ally',tactical:false,m:1,speed,until:now+Math.round(610/speed)};let ok=true;
   assert(api.mount(ov,stage(w,h),frame,a,b,()=>ok));assert(ov.classList.contains('fx147-ready'));assert.equal(raf.size,1);assert(ov.children[0].width*ov.children[0].height<=1060000);assert(api.mount(ov,stage(w,h),frame,a,b,()=>true));assert.equal(raf.size,1);
   pump(Math.round(250/speed));assert(api.stats().active);assert(a.sprite.style.getPropertyValue('translate'));pump(Math.round(450/speed));assert(!api.stats().active);assert.equal(raf.size,0);assert.equal(a.sprite.style.getPropertyValue('translate'),'');assert.equal(b.sprite.style.getPropertyValue('translate'),'');
   // stale battle/overlay and visibility never leave motion or RAF behind
   frame.until=now+700;assert(api.mount(ov,stage(w,h),frame,a,b,()=>ok));ok=false;pump(40);assert(!api.stats().active);assert.equal(raf.size,0);
 }
 let a=point(180,230),b=point(740,230),f={moveId:'thunderbolt',type:'E',source:'ally',target:'enemy',tactical:false,m:0,speed:1,until:now+600};assert(!api.mount(element(),stage(1000,465),f,a,b,()=>true));f.m=1;reduced=true;assert(!api.mount(element(),stage(1000,465),f,a,b,()=>true));reduced=false;
 f.until=now+600;let ov=element();assert(api.mount(ov,stage(1000,465),f,a,b,()=>true));ov.isConnected=false;pump(40);assert(!api.stats().active);assert.equal(raf.size,0);
 assert(api.stats().tints<=144);console.log(`PASS 147: ${Object.keys(api.recipes).length} Canvas recipes / ${styles.size} families / ${hashes.size} distinct rendered frames; both directions; 3 aspect sizes × 3 speeds; stale/duplicate/immune/reduced safeguards; bounded atlas tint cache and animation frames.`);
}
main().catch(e=>{console.error(e);process.exit(1)});
