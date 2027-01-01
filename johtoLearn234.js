'use strict';
(function(){
 if(window.PokemonLacosJohtoSandbox221!==true||window.PokemonLacosJohtoMoves234!==true)return;
 // New naturally earned powers enter the learned list for existing Johto
 // companions at their actual permitted level. Never overwrite selected slots.
 const before=ensureMonMoves79;ensureMonMoves79=function(p){
  const r=before(p);if(!r||sketchSpecies270(p)||p.n<152||!johtoRow199(p.n))return r;
  const ids=johtoRow199(p.n).levelUp.filter(x=>MOVE_DB_12[x.id]?.johtoOnly234&&x.level<=p.lv&&naturalAllowed158(p,x.id)).map(x=>x.id);
  for(const id of ids)if(!r.learned.includes(id))r.learned.push(id);return r;
 };
 // Explicit equip still uses the existing slot, compatibility and reservation
 // guards. Existing Kanto profiles do not receive generic new abilities.
})();
