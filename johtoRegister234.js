'use strict';
// Private second flag for the actual new-move engine trial. Public and regular
// sandbox builds stay unchanged. No TM, old Kanto natural list or player slots
// are changed by loading the candidate catalogue.
(function(){
 if(window.PokemonLacosJohtoSandbox221!==true||window.PokemonLacosJohtoMoves234!==true)return;
 for(const id of Object.keys(JOHTO_MOVE_CANDIDATES199)){
  if(MOVE_DB_12[id])throw Error('New Johto move collides with existing move '+id);
  MOVE_DB_12[id]={...johtoMove199(id),johtoOnly234:true};
 }
})();
