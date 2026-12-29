'use strict';
// One independent, conservative mixer. The source volumes stay logical (0..1),
// so the existing score's fades and saved channel preferences never compound.
const VOLUME82_KEY='pokemon-lacos-volume82';
const VOLUME82_LIMITS=Object.freeze({music:.30,sfx:.22,cry:.15});
const limit82=v=>Math.max(0,Math.min(1,Number(v)||0));
let volume82={master:.22,muted:false};
try{const a=JSON.parse(localStorage.getItem(VOLUME82_KEY)||'{}');volume82={master:Number.isFinite(a.master)?limit82(a.master):.22,muted:a.muted===true};}catch(_){}
const volumeMeta82=new WeakMap();
function storeVolume82(){try{localStorage.setItem(VOLUME82_KEY,JSON.stringify(volume82));}catch(_){}}
function effective82(channel,logical){return volume82.muted?0:limit82(logical)*volume82.master*VOLUME82_LIMITS[channel];}
// Only the game-owned audio instances are decorated, never the browser's Audio prototype.
function attenuate82(a,channel){
 if(!a||volumeMeta82.has(a))return a;
 let d=Object.getOwnPropertyDescriptor(a,'volume'),p=Object.getPrototypeOf(a);
 while(!d&&p){d=Object.getOwnPropertyDescriptor(p,'volume');p=Object.getPrototypeOf(p);}
 let logical=limit82(a.volume),native=0;
 const write=d?.set?v=>d.set.call(a,v):v=>{native=v;};
 try{
  write(0);
  const m={refresh(){write(effective82(channel,logical));},physical(){return d?.get?d.get.call(a):native;}};
  Object.defineProperty(a,'volume',{configurable:true,enumerable:true,get(){return logical;},set(v){logical=limit82(v);m.refresh();}});
  volumeMeta82.set(a,m);m.refresh();return a;
 }catch(_){try{a.volume=0;a.muted=true;}catch(_e){}return null;}
}
function refreshMixer82(){
 for(const a of audioCache71.values())volumeMeta82.get(a)?.refresh();
 if(cryAudio48)volumeMeta82.get(cryAudio48)?.refresh();
}
const clipBase82=clip71;
clip71=function(key,loop){return attenuate82(clipBase82(key,loop),loop?'music':'sfx');};
for(const [key,a] of audioCache71)attenuate82(a,key.startsWith('fx-')?'sfx':'music');
// Existing voices retain their original asset paths, one-per-enemy behavior,
// preview switch, save option, and browser interaction requirement.
playCry48=function(n,preview=false){
 if(volume82.muted||volume82.master<=0||!cryUnlocked48||document.hidden||!state.audio48.cries||state.audio48.volume<=0||(!preview&&!state.polish30.sound))return false;
 const src=CRIES48[n];if(!src||cryMissing48.has(n))return false;
 stopCry48();
 try{
  const a=attenuate82(new Audio(src),'cry');if(!a)return false;
  cryAudio48=a;a.volume=state.audio48.volume;a.preload='none';
  a.addEventListener('error',()=>{cryMissing48.add(n);if(cryAudio48===a)stopCry48();},{once:true});
  const promise=a.play();if(promise?.catch)promise.catch(()=>{if(cryAudio48===a)stopCry48();});return true;
 }catch(_){stopCry48();return false;}
};
const sfxBase82=sfx71;
sfx71=function(kind,force=false){if(volume82.muted||volume82.master<=0)return false;return sfxBase82(kind,force);};
// polish30's original oscillator path was superseded in 0.71 by the local
// effect engine. All existing beeps/preview/attack calls use this same mixer.
playSound30=function(kind,force=false){return sfx71(kind,force);};
function masterChange82(){
 refreshMixer82();
 if(volume82.muted||volume82.master<=0){stopSfx71();stopCry48();}
 storeVolume82();syncVolume82();
}
const volSvg82=(muted)=>'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9h4l5-4v14l-5-4H3z"/>'+(muted?'<path d="m16 9 5 6m0-6-5 6"/>':'<path d="M16 9a4.5 4.5 0 0 1 0 6m3-9a8.5 8.5 0 0 1 0 12"/>')+'</svg>';
let uiStamp82='';
function syncVolume82(){
 const w=document.querySelector('.volume-wrap82');if(!w)return;
 const stamp=[volume82.master,volume82.muted,audioPref71.musicVolume,audioPref71.sfxVolume,state.audio48.volume,audioPref71.music,state.polish30.sound,state.audio48.cries].join('|');if(stamp===uiStamp82)return;uiStamp82=stamp;
 const quiet=volume82.muted||volume82.master<=0;
 const b=w.querySelector('#volumeToggle82');
 b.innerHTML=volSvg82(quiet)+'<span>'+ (quiet?'Mudo':Math.round(volume82.master*100)+'%')+'</span>';
 b.setAttribute('aria-label',quiet?'Áudio: silenciado. Abrir controle de volume':'Áudio: '+Math.round(volume82.master*100)+'%. Abrir controle de volume');
 const m=w.querySelector('#volumeMute82');m.innerHTML=volSvg82(quiet)+(volume82.muted?' Reativar som':' Silenciar tudo');
 m.setAttribute('aria-pressed',String(volume82.muted));
 const pairs=[['master',volume82.master],['music',audioPref71.musicVolume],['sfx',audioPref71.sfxVolume],['cry',state.audio48.volume]];
 for(const [k,v] of pairs){const el=w.querySelector('#volume82-'+k),out=w.querySelector('#volume82-out-'+k);if(document.activeElement!==el)el.value=Math.round(v*100);out.textContent=Math.round(v*100)+'%';}
 w.querySelector('#volumeMusicOn82').checked=audioPref71.music;
 w.querySelector('#volumeSfxOn82').checked=state.polish30.sound;
 w.querySelector('#volumeCryOn82').checked=state.audio48.cries;
}
function mountVolume82(){
 const h=document.querySelector('.headright');if(!h)return;
 if(h.querySelector('.volume-wrap82'))return;
 const w=document.createElement('div');w.className='volume-wrap82';
 const slider=(k,title,max=100)=>'<label class="volume-label82" for="volume82-'+k+'"><span>'+title+'</span><output id="volume82-out-'+k+'"></output></label><input type="range" id="volume82-'+k+'" data-volume82="'+k+'" min="0" max="'+max+'" step="1">';
 w.innerHTML='<button type="button" id="volumeToggle82" class="mini volume-toggle82" aria-expanded="false" aria-controls="volumePanel82" title="Controle de volume"></button><section class="volume-panel82" id="volumePanel82" aria-label="Controle de áudio" hidden><div class="volume-title82"><div><small>LAÇOS · MIXER</small><strong>Controle de áudio</strong></div><button type="button" id="volumeClose82" aria-label="Fechar controle de áudio">×</button></div><button type="button" id="volumeMute82" class="volume-mute82" aria-pressed="false"></button>'+slider('master','Volume geral')+'<p class="volume-note82">Começa baixo para maior conforto com fones. Ajuste também no dispositivo.</p><div class="volume-channels82"><label class="volume-check82"><input type="checkbox" id="volumeMusicOn82"> Trilha sonora</label>'+slider('music','Música',70)+'<label class="volume-check82"><input type="checkbox" id="volumeSfxOn82"> Sons de batalha</label>'+slider('sfx','Efeitos')+'<label class="volume-check82"><input type="checkbox" id="volumeCryOn82"> Vozes dos Pokémon</label>'+slider('cry','Vozes')+'</div></section>';
 const before=h.querySelector('#saveBtn');h.insertBefore(w,before||null);uiStamp82='';
 const button=w.querySelector('#volumeToggle82'),panel=w.querySelector('#volumePanel82');
 function open(v,focus=false){panel.hidden=!v;button.setAttribute('aria-expanded',String(v));if(v)syncVolume82();if(focus)button.focus();}
 button.addEventListener('click',()=>open(panel.hidden));
 w.querySelector('#volumeClose82').addEventListener('click',()=>open(false,true));
 w.querySelector('#volumeMute82').addEventListener('click',()=>{volume82.muted=!volume82.muted;masterChange82();});
 w.addEventListener('input',e=>{
  const t=e.target,k=t.dataset?.volume82;if(!k)return;const v=limit82(Number(t.value)/100);
  if(k==='master'){volume82.master=v;masterChange82();}
  else if(k==='music'){audioPref71.musicVolume=Math.min(.7,v);storeAudio71();if(!v)stopMusic71();else musicUpdate71(true);}
  else if(k==='sfx'){audioPref71.sfxVolume=v;storeAudio71();if(!v)stopSfx71();else if(sfxPlaying71)sfxPlaying71.volume=v;}
  else if(k==='cry'){state.audio48.volume=v;if(cryAudio48)cryAudio48.volume=v;if(!v)stopCry48();}
  syncVolume82();
 });
 w.addEventListener('change',e=>{
  const t=e.target;
  if(t.id==='volumeMusicOn82'){audioPref71.music=t.checked;storeAudio71();if(t.checked)musicUpdate71(true);else stopMusic71();}
  else if(t.id==='volumeSfxOn82'){state.polish30.sound=t.checked;if(!t.checked){stopSfx71();stopCry48();}save();}
  else if(t.id==='volumeCryOn82'){state.audio48.cries=t.checked;if(!t.checked)stopCry48();save();}
  else if(t.dataset?.volume82==='cry')save();
  syncVolume82();
 });
 document.addEventListener('click',e=>{if(!panel.hidden&&!w.contains(e.target))open(false);});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden){e.preventDefault();open(false,true);}});
 syncVolume82();
}
const renderBase82=render;render=function(){const r=renderBase82();try{mountVolume82();syncVolume82();}catch(_){}return r;};
document.addEventListener('change',()=>syncVolume82());
document.addEventListener('input',e=>{if(!e.target?.dataset?.volume82)syncVolume82();});
mountVolume82();
