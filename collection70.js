'use strict';
// Presentation-only extension. Existing collection renderers carry every action and rule.
const collectionCardBase70=monCard;
monCard=function(p,inTeam){
 const h=collectionCardBase70(p,inTeam),rank=rarityKey14(p);
 return h.replace('class="mon-card ','class="mon-card card70 rarity70-'+rank+' ')
  .replace(/(<button class="mon-portrait"[^>]*>)/,'$1<span class="mon-index70">#'+String(p.n).padStart(3,'0')+'</span>')
  .replace(/(<div class="mon-quality">[\s\S]*?<\/div>)/,'$1<div class="iv-meter70" role="progressbar" aria-label="IV individual" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+ivPercent13(p)+'"><i style="width:'+ivPercent13(p)+'%"></i></div>');
};
const collectionTeamBase70=team;
team=function(){
 const h=collectionTeamBase70();
 if(teamSafe63||h.includes('class="safe-team63"'))return h;
 return h.replace('class="team-hero47"','class="team-hero47 collection-hero70"')
 .replace('class="team-content47 collection-content56"','class="team-content47 collection-content56 collection-content70"')
 .replace('Galeria para localizar Pokémon rapidamente. Fichas para gerenciar todos os atributos.','Galeria para encontrar companheiros. Fichas para examinar vínculos, atributos e itens.');
};
const collectionDexBase70=dex;
dex=function(){
 return collectionDexBase70()
 .replace('class="dex-hero50 ','class="dex-hero50 collection-hero70 ')
 .replace('class="dex-content50 dex-content56"','class="dex-content50 dex-content56 dex-content70"')
 .replace(/class="dexcard /g,'class="dexcard dex-card70 ')
 .replace(/<small>✓ Registrado<\/small>/g,'<small class="dex-status70 caught70">✓ Registrado</small>')
 .replace(/<small>Visto<\/small>/g,'<small class="dex-status70 seen70">Visto</small>')
 .replace(/<small>Não visto<\/small>/g,'<small class="dex-status70 unknown70">Não visto</small>');
};
function styleCollectionModal70(m){
 if(!m)return;
 const card=m.querySelector?.(':scope > .card');
 // Preserve the live focused control and heading id; simulated DOM uses markup fallback.
 if(card?.classList?.add)card.classList.add('collection-modal70');
 else m.innerHTML=m.innerHTML.replace('<div class="card">','<div class="card collection-modal70">');
}
const collectionModalBase70=showModal;
showModal=function(html){
 const r=collectionModalBase70(html);
 if(typeof html==='string'&&(/class="(?:depth-sheet27|dex-sheet50|compare-sheet53)/.test(html))){
  const m=$('modal');
  styleCollectionModal70(m);
 }
 return r;
};
const collectionActionBase70=action;
action=function(el){
 const r=collectionActionBase70(el);
 if(el.dataset.act==='details'){
  const m=$('modal');
  if(m&&m.innerHTML.includes('iv-detail-panel'))styleCollectionModal70(m);
 }
 return r;
};
