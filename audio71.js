'use strict';
// Original offline score. Independent preference, never alters combat/save timers.
const AUDIO71_ROOT='assets/audio/vale71/';
const AUDIO71_TRACKS={journey:'caminhos-do-vale',battle:'guardioes-da-trilha',center:'santuario-dos-lacos'};
const AUDIO71_NAMES={journey:'Caminhos do Vale',battle:'Guardiões da Trilha',center:'Santuário dos Laços'};
const AUDIO71_KEY='pokemon-lacos-audio71';
let audioPref71={music:false,musicVolume:.32,sfxVolume:.4};
try{const a=JSON.parse(localStorage.getItem(AUDIO71_KEY)||'{}');const clamp=v=>Math.max(0,Math.min(1,v));audioPref71={music:a.music===true,musicVolume:Number.isFinite(a.musicVolume)?Math.min(.7,clamp(a.musicVolume)):.32,sfxVolume:Number.isFinite(a.sfxVolume)?clamp(a.sfxVolume):.4};}catch(_){}
const audioCache71=new Map(),audioBad71=new Set();
let unlocked71=false,activeTrack71='',desiredTrack71='',candidate71='',candidateSince71=0,fadeTimer71=null,sceneTimer71=null,sfxPlaying71=null,lastSfx71=0,musicBlocked71=false;
let seenBattle71=null,seenCapture71='',seenCenter71='',seenRoster71=null,lastRare71='';
function storeAudio71(){try{localStorage.setItem(AUDIO71_KEY,JSON.stringify(audioPref71));}catch(_){}}
function clip71(key,loop){
 if(audioBad71.has(key)||typeof Audio!=='function')return null;
 if(audioCache71.has(key))return audioCache71.get(key);
 try{const a=new Audio(AUDIO71_ROOT+key+'.ogg');a.preload='none';a.loop=loop;a.volume=0;a.addEventListener('error',()=>{audioBad71.add(key);try{a.pause();}catch(_){}if(activeTrack71===key)activeTrack71='';},{once:true});audioCache71.set(key,a);return a;}catch(_){audioBad71.add(key);return null;}
}
function clearFade71(){if(fadeTimer71!==null){clearTimeout(fadeTimer71);fadeTimer71=null;}}
function clearScene71(){if(sceneTimer71!==null){clearTimeout(sceneTimer71);sceneTimer71=null;}}
function stopMusic71(){
 clearFade71();clearScene71();for(const key of Object.values(AUDIO71_TRACKS)){const a=audioCache71.get(key);if(a)try{a.pause();a.volume=0;}catch(_){}}
 activeTrack71='';desiredTrack71='';candidate71='';candidateSince71=0;
}
function stopSfx71(){if(sfxPlaying71){try{sfxPlaying71.pause();sfxPlaying71.currentTime=0;}catch(_){}sfxPlaying71=null;}}
function playClip71(a,key){try{const p=a.play();if(p&&typeof p.catch==='function')p.catch(()=>{if(activeTrack71===key){activeTrack71='';musicBlocked71=true;}try{a.pause();}catch(_){}});return true;}catch(_){if(activeTrack71===key){activeTrack71='';musicBlocked71=true;}return false;}}
function scene71(){if(tab==='center'||tab==='daycare'||tab==='training')return 'center';if(tab==='adventure'&&state?.battle)return 'battle';return 'journey';}
function fadeTo71(key){
 if(!audioPref71.music||audioPref71.musicVolume<=0||!unlocked71||document.hidden){stopMusic71();return;}
 if(activeTrack71===key){const a=audioCache71.get(key);if(a&&fadeTimer71===null)a.volume=audioPref71.musicVolume;return;}
 const target=clip71(key,true);if(!target){return;}
 clearFade71();
 const prev=activeTrack71;activeTrack71=key;desiredTrack71=key;
 const tracks=Object.values(AUDIO71_TRACKS).map(k=>({key:k,a:audioCache71.get(k)})).filter(x=>x.a);
 const initial=new Map(tracks.map(x=>[x.key,x.a.volume]));
 if(target.paused!==false){if(!playClip71(target,key)){activeTrack71=prev;return;}}
 let step=0;
 function frame(){if(!audioPref71.music||document.hidden||!unlocked71){stopMusic71();return;}
  step++;const u=Math.min(1,step/14),k=Math.sin(u*Math.PI/2),old=Math.cos(u*Math.PI/2);
  for(const t of tracks)try{t.a.volume=Math.max(0,Math.min(1,t.key===key?(initial.get(t.key)*(1-k)+audioPref71.musicVolume*k):(initial.get(t.key)*old)));}catch(_){}
  if(u===1){for(const t of tracks)if(t.key!==key)try{t.a.pause();t.a.volume=0;}catch(_){}fadeTimer71=null;}
  else fadeTimer71=setTimeout(frame,45);
 }
 frame();
}
function musicUpdate71(force=false){
 if(!state?.team?.length||!audioPref71.music||audioPref71.musicVolume<=0||!unlocked71||document.hidden||musicBlocked71){if(activeTrack71||fadeTimer71!==null)stopMusic71();return;}
 const key=AUDIO71_TRACKS[scene71()],now=Date.now();
 if(key!==candidate71){candidate71=key;candidateSince71=now;clearScene71();}
 // Do not re-trigger the battle score during sub-second automatic encounters.
 const delay=key===AUDIO71_TRACKS.center?0:key===AUDIO71_TRACKS.battle?450:1650;
 if(force||!activeTrack71||key===activeTrack71||now-candidateSince71>=delay){clearScene71();fadeTo71(key);}
 else if(sceneTimer71===null){sceneTimer71=setTimeout(()=>{sceneTimer71=null;if(candidate71===key&&AUDIO71_TRACKS[scene71()]===key)musicUpdate71(true);},Math.max(1,delay-(now-candidateSince71)));}
}
function sfx71(kind,force=false){
 if(!unlocked71||document.hidden||(!force&&!state?.polish30?.sound)||audioPref71.sfxVolume<=0)return false;
 const allowed=['ui','hit','win','throw','impact','shake','capture','escape','heal','rare','faint','evolve'];if(!allowed.includes(kind))return false;
 const now=Date.now();if(kind==='hit'&&now-lastSfx71<155)return false;
 const key='fx-'+kind,a=clip71(key,false);if(!a)return false;
 if(sfxPlaying71&&sfxPlaying71!==a&&sfxPlaying71.paused===false){
  // Ordinary hits should never interrupt a rare encounter, capture or evolution fanfare.
  if(kind==='hit'||kind==='ui')return false;
  stopSfx71();
 }
 if(a.paused===false){if(kind==='hit'||kind==='ui')return false;try{a.pause();}catch(_){}}
 try{a.currentTime=0;a.volume=Math.max(0,Math.min(1,audioPref71.sfxVolume*(kind==='hit'?.76:1)));sfxPlaying71=a;lastSfx71=now;return playClip71(a,key);}catch(_){return false;}
}
// Preserve the existing sound switch, test action and cries; update only the cue rendering.
playSound30=function(kind,force=false){return sfx71(kind,force);};
function watchSfx71(){
 const b=state?.battle,fx=(typeof captureFx15!=='undefined'?captureFx15:null),center=(typeof centerVisit!=='undefined'?centerVisit:null);
 if(!state?.team?.length){seenBattle71=null;seenCapture71='';seenCenter71='';seenRoster71=null;return;}
 if(b!==seenBattle71){
  if(seenBattle71&&!b&&!fx&&center?.phase==='travel')sfx71('faint');
  seenBattle71=b;
 }
 if(b&&b.enemy){const rare=b.enemy.shiny||b.journeyEvent==='legend';const id=rare?(b.enemy.uid||String(b.enemy.n)):'';
  if(id&&id!==lastRare71){lastRare71=id;if(tab==='adventure')sfx71('rare');}
  if(!id)lastRare71='';
 }else lastRare71='';
 const cap=fx?.phase||'';if(cap!==seenCapture71){seenCapture71=cap;
  if(cap&&tab==='adventure')sfx71({throw:'throw',impact:'impact',shake:'shake',success:'capture',escape:'escape'}[cap]||'ui');
 }
 const cen=center?.phase||'';if(cen!==seenCenter71){seenCenter71=cen;if(cen==='healed'&&tab==='center')sfx71('heal');}
 // A changed species on the same uid is an actual evolution, including stone/link events.
 const all=[...(state.team||[]),...(state.box||[])], roster=new Map(all.map(p=>[p.uid,p.n]));
 if(seenRoster71&&all.some(p=>seenRoster71.has(p.uid)&&seenRoster71.get(p.uid)!==p.n))sfx71('evolve');
 seenRoster71=roster;
}
const audioRenderBase71=render;render=function(){const r=audioRenderBase71();try{musicUpdate71();watchSfx71();}catch(_){}return r;};
function unlockAudio71(e){if(e?.isTrusted===false)return;if(!unlocked71||musicBlocked71){unlocked71=true;musicBlocked71=false;musicUpdate71(true);} }
document.addEventListener('click',unlockAudio71,true);
document.addEventListener('keydown',unlockAudio71,true);
document.addEventListener('visibilitychange',()=>{if(document.hidden){stopMusic71();stopSfx71();}else musicUpdate71(true);});
window.addEventListener('pagehide',()=>{stopMusic71();stopSfx71();});
const audioSettingsBase71=settings;settings=function(){
 const h=audioSettingsBase71();
 return h+'<section class="card audio-card71"><div class="cardhead"><div><span class="eyebrow">IDENTIDADE SONORA · VALE DOS ECOS</span><h2>Trilha original</h2></div><span class="audio-pill71">3 temas instrumentais</span></div><p class="muted">Caminhos do Vale, Guardiões da Trilha e Santuário dos Laços. A música acompanha a aventura, os combates e o descanso, sem reiniciar a cada turno. Os sons individuais dos Pokémon continuam nas opções acima.</p><div class="audio-control71"><label><input type="checkbox" id="musicToggle71" '+(audioPref71.music?'checked':'')+'> Ativar música ambiente</label><label for="musicVolume71">Volume da música <output id="musicValue71">'+Math.round(audioPref71.musicVolume*100)+'%</output></label><input type="range" id="musicVolume71" min="0" max="70" step="2" value="'+Math.round(audioPref71.musicVolume*100)+'"><label for="sfxVolume71">Volume dos efeitos (sons de batalha) <output id="sfxValue71">'+Math.round(audioPref71.sfxVolume*100)+'%</output></label><input type="range" id="sfxVolume71" min="0" max="100" step="5" value="'+Math.round(audioPref71.sfxVolume*100)+'"><button type="button" data-act="soundPreview71">Ouvir efeito de captura</button></div><small class="muted">Composições e efeitos originais, locais e opcionais. A reprodução só começa após uma interação; nenhuma música é baixada da internet.</small></section>';
};
const audioActionBase71=action;action=function(el){if(el?.dataset?.act==='soundPreview71'){unlocked71=true;sfx71('capture',true);return;}return audioActionBase71(el);};
function updateVolume71(t){
 if(t?.id!=='musicVolume71'&&t?.id!=='sfxVolume71')return;
 const v=Math.max(0,Math.min(t.id==='musicVolume71'?.7:1,(Number(t.value)||0)/100));
 if(t.id==='musicVolume71'){audioPref71.musicVolume=v;const out=$('musicValue71');if(out)out.textContent=Math.round(v*100)+'%';if(v<=0)stopMusic71();else musicUpdate71(true);}
 else{audioPref71.sfxVolume=v;const out=$('sfxValue71');if(out)out.textContent=Math.round(v*100)+'%';if(v<=0)stopSfx71();else if(sfxPlaying71)sfxPlaying71.volume=v;}
 storeAudio71();
}
document.addEventListener('input',e=>updateVolume71(e.target));
document.addEventListener('change',e=>{const t=e.target;if(t?.id==='musicToggle71'){unlocked71=true;musicBlocked71=false;audioPref71.music=!!t.checked;storeAudio71();if(audioPref71.music)musicUpdate71(true);else stopMusic71();}else if(t?.id==='musicVolume71'||t?.id==='sfxVolume71')updateVolume71(t);else if(t?.dataset?.polish30==='sound'&&!t.checked)stopSfx71();});
if(state.team.length)render();
