'use strict';
// Only already-revealed Johto speakers, artwork from approved Danzetsu V2 dossier.
(function(){
 if(window.PokemonLacosJohtoSandbox221!==true)return;
 const portraits=Object.freeze({Valcor:'01_Valcor',Telara:'02_Telara',Kin:'03_Kin',Li:'09_Li'});
 const old=portrait106;
 portrait106=function(speaker,scene=''){
  const row=Object.hasOwn(portraits,speaker)&&portraits[speaker];
  if(!row||!/^g[1-8]$|^l[1-5]$/.test(scene))return old(speaker,scene);
  return '<aside class="story-portrait106 danzetsu244" aria-label="'+esc(speaker)+'"><div class="portrait-art106"><span class="portrait-fallback106" aria-hidden="true">'+icon65('profile',58)+'</span><div class="dossier-window244"><img src="assets/story72/danzetsu/'+row+'.png" alt="" decoding="async" onerror="this.parentElement.hidden=true"></div></div><div class="portrait-id106"><small>ENCONTRO</small><strong>'+esc(speaker)+'</strong></div></aside>';
 };
})();
