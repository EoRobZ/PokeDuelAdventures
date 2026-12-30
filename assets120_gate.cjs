const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert');
const root=path.resolve(process.argv[2]);const hits=new Map(),delays=[];class FakeImage{
 set src(url){hits.set(url,(hits.get(url)||0)+1);const normal=/assets\/pokemon\/animated\/25\.gif$/.test(url),staticPic=/assets\/pokemon\/25\.png$/.test(url);
  this.naturalWidth=normal?100:staticPic?64:0;this.naturalHeight=normal?100:staticPic?64:0;
  setTimeout(()=>{if(normal||staticPic)this.onload?.();else this.onerror?.();},normal?25:1);
 }
}
const ctx={console,Image:FakeImage,DB:{25:{name:'Pikachu'}},window:{},document:{querySelectorAll(){return []},getElementById(){return null}},spr(){return '<span class="sprite"></span>'},render(){},showModal(){},setTimeout,Map,Set,WeakMap,WeakSet,Promise,Object,Number,String,Math};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root,'assets16.js'),'utf8'),ctx);
const api=ctx.window.PokemonLacosAssetManager16;
function n(){return{dataset:{pokemonAsset:'25',pokemonShiny:'0',pokemonBack:'0'},style:{setProperty(k,v){this[k]=v},getPropertyValue(k){return this[k]||''}},classList:{toggle(){}},isConnected:true,closest(){return true}}}
(async()=>{const a=n(),b=n();ctx.hydratePokemonSprite16(a);ctx.hydratePokemonSprite16(b);await new Promise(r=>setTimeout(r,9));assert.equal(a.dataset.assetSource16,'assets/pokemon/25.png');assert.equal(b.dataset.assetSource16,'assets/pokemon/25.png');assert.equal(hits.get('assets/pokemon/25.png'),1);await new Promise(r=>setTimeout(r,45));assert.equal(a.dataset.assetSource16,'assets/pokemon/animated/25.gif');assert.equal(b.dataset.assetSource16,'assets/pokemon/animated/25.gif');assert.equal(hits.get('assets/pokemon/animated/25.gif'),1);const c=n();ctx.hydratePokemonSprite16(c);await new Promise(r=>setTimeout(r,5));assert.equal(c.dataset.assetSource16,'assets/pokemon/animated/25.gif');assert.equal(hits.get('assets/pokemon/animated/25.gif'),1);console.log('PASS assets120: visible fast static fallback, preferred animation wins, coalesced in-flight/cache probes.');})().catch(e=>{console.error(e);process.exitCode=1});
