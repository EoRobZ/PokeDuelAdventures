'use strict';
// In the initial load, game.js creates state before the later module overrides
// blank(). Its own default is now ON. Existing explicit OFF is never migrated to ON.
function catchStatus109(){
 if(!state?.team?.length)return '';
 const r=state.captureRules16||{},enabled=state.settings.autoCapture===true,acceptNew=r.captureNew!==false;
 if(enabled&&acceptNew&&state.team.length>=6&&!r.awaitingStock)return '';
 const title=!enabled?'Captura automática desligada':!acceptNew?'Captura de novas espécies desativada':r.awaitingStock?'Captura protegida · reabastecimento':'Formando sua equipe';
 const info=!enabled?'O combate continua normalmente, mas nenhuma Poké Bola é lançada automaticamente. Ative a captura para reunir companheiros.':!acceptNew?'A regra de espécies inéditas está desligada. Novos Pokémon só serão capturados se outra prioridade permitir.':r.awaitingStock?'O encontro prioritário está protegido. Reponha as Poké Bolas permitidas para a jornada continuar.':'Ao enfraquecer um Pokémon selvagem, seu treinador tenta capturá-lo de acordo com as regras, a chance da espécie e o estoque. Até seis Pokémon entram na equipe.';
 return '<section class="catch-status109 '+(!enabled||!acceptNew||r.awaitingStock?'alert109':'')+'" aria-label="Estado da captura">'+icon65('ball',42)+'<div><small>COLEÇÃO · CAPTURA</small><h3>'+title+'</h3><p>'+info+'</p></div><span class="pill">Equipe '+state.team.length+'/6</span>'+(!enabled?'<button class="primary mini" data-act="captureEnable109">Ativar captura automática</button>':!acceptNew?'<button class="primary mini" data-act="captureNew109">Permitir novas espécies</button>':r.awaitingStock?'<button class="mini" data-tab="bag">Repor suprimentos</button>':'<button class="mini" data-tab="settings">Regras de captura</button>')+'</section>';
}
const catchAdventureBase109=adventure;
adventure=function(...args){
 const h=catchAdventureBase109(...args),panel=catchStatus109();if(!panel)return h;
 if(!panel.includes("alert109"))return h+panel;
 const at=h.indexOf('<div class="card stage-card');return at>=0?h.slice(0,at)+panel+h.slice(at):panel+h;
};
const catchActionBase109=action;
action=function(el){
 const a=el?.dataset?.act;
 if((a==='captureEnable109'||a==='captureNew109')&&state.team.length){
  if(a==='captureEnable109')state.settings.autoCapture=true;
  else state.captureRules16.captureNew=true;
  addLog(a==='captureEnable109'?'Captura automática ativada.':'Captura de espécies inéditas ativada.');
  save();render();schedule();return;
 }
 return catchActionBase109(el);
};
window.PokemonLacosCapture109={status:()=>({automatic:state.settings.autoCapture===true,newSpecies:state.captureRules16?.captureNew!==false,team:state.team.length,protected:!!state.captureRules16?.awaitingStock}),panel:catchStatus109};
