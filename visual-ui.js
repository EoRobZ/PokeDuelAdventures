'use strict';
// Interface preferences are separate from campaign data.
const focus10=$('focus-map');let expanded10=false;
focus10.onclick=()=>{expanded10=!expanded10;document.body.classList.toggle('map-expanded',expanded10);focus10.setAttribute('aria-pressed',String(expanded10));focus10.textContent=expanded10?'Voltar ao painel':'Tela ampla';};
// Escape restores the original interface (unless another overlay is open).
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&expanded10&&$('interior').hidden&&$('starter').hidden&&$('evolution').hidden&&$('rpg-overlay').hidden){focus10.click()}});

// Imported artwork is a view preference, not part of the saved campaign.
const artToggle11=$('art-toggle');function artStatus11(){const n=ExternalArt11.count();artToggle11.disabled=!n;artToggle11.textContent=n&&ExternalArt11.enabled()?'Arte importada':'Arte original';artToggle11.title=n?`${n} PNGs disponíveis na biblioteca · clique para alternar`:'Execute BAIXAR_ASSETS_MAPA.bat para importar arte CC0';}
ExternalArt11.ready.then(artStatus11);artToggle11.onclick=()=>{ExternalArt11.toggle();artStatus11();paintMap();};
