'use strict';
// Interface preferences are separate from campaign data.
const focus10=$('focus-map');let expanded10=false;
focus10.onclick=()=>{expanded10=!expanded10;document.body.classList.toggle('map-expanded',expanded10);focus10.setAttribute('aria-pressed',String(expanded10));focus10.textContent=expanded10?'Voltar ao painel':'Tela ampla';};
// Escape restores the original interface (unless another overlay is open).
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&expanded10&&$('interior').hidden&&$('starter').hidden&&$('evolution').hidden&&$('rpg-overlay').hidden){focus10.click()}});

