'use strict';
// Local protection controls: all data stays in the player's browser.
function downloadRaw99(raw,name){
 if(!raw){notify('Não há cópia disponível.');return;}
 const u=URL.createObjectURL(new Blob([raw],{type:'application/json'}));
 const a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);
}
function protectedSavePanel99(){
 const check=parseSave99(readRaw99(SAVE99.backup)),rep=parseSave99(readRaw99(SAVE99.replaced));
 const raw=readRaw99(SAVE99.damaged)||(SAVE99.blocked?readRaw99(KEY):null);
 const recovered=SAVE99.status==='recovered',detail=SAVE99.detail||(recovered?'Checkpoint restaurado automaticamente após falha de leitura.':'O último progresso válido fica protegido quando ocorre uma falha durante o turno.');
 return '<section class="card save-panel99"><header>'+icon65('guardCharm',44)+'<div><span class="eyebrow">COFRE LOCAL · PROGRESSO</span><h2>Proteção da jornada</h2><p>'+esc(detail)+'</p></div></header><div class="save-grid99"><article><b>Save atual</b><small>Exportação compatível com esta versão.</small><button class="primary" data-act="export">Exportar progresso</button></article><article><b>Checkpoint anterior</b><small>'+(check?'Cópia válida · '+check.team.length+' titulares · '+check.box.length+' no PC':'Ainda não disponível')+'</small><button data-act="downloadBackup99" '+(!check?'disabled':'')+'>Baixar checkpoint</button></article><article><b>Antes de importar ou reiniciar</b><small>'+(rep?'Uma cópia do progresso substituído está guardada.':'Criado antes de uma substituição manual.')+'</small><button data-act="downloadReplaced99" '+(!rep?'disabled':'')+'>Baixar cópia anterior</button></article></div>'+(raw?'<aside class="save-alert99"><b>Arquivo anterior precisa de revisão.</b><p>O conteúdo original foi preservado. Baixe-o antes de tentar recuperar; não é necessário limpar seu navegador.</p><button data-act="downloadDamaged99">Baixar arquivo protegido</button></aside>':'')+'<p class="save-note99">Cópias locais não substituem o backup JSON em outro dispositivo. Use a importação nativa para restaurar uma cópia escolhida.</p></section>';
}
const saveSettings99=settings;settings=function(){return protectedSavePanel99()+saveSettings99();};
const saveAction99=action;action=function(el){
 const a=el?.dataset?.act;
 if(a==='export'){
  // An unfinished split turn is not portable; export the last verified durable state.
  const raw=!SAVE99.blocked&&!(busy&&battleActionTimer12!=null)&&valid(state)?JSON.stringify(state,null,2):readRaw99(KEY);
  if(!parseSave99(raw)){notify('Não há um save válido para exportar. Use a opção de recuperar o arquivo protegido.');return;}
  downloadRaw99(raw,'Pokemon_Lacos_Hibrido_save.json');if(busy&&battleActionTimer12!=null)notify('Exportado o último turno completo.');return;
 }
 if(a==='downloadBackup99'){downloadRaw99(readRaw99(SAVE99.backup),'Pokemon_Lacos_checkpoint.json');return;}
 if(a==='downloadReplaced99'){downloadRaw99(readRaw99(SAVE99.replaced),'Pokemon_Lacos_antes_da_substituicao.json');return;}
 if(a==='downloadDamaged99'){downloadRaw99(readRaw99(SAVE99.damaged)||readRaw99(KEY),'Pokemon_Lacos_entry_protegida.json');return;}
 if(a==='enableFresh99'&&SAVE99.blocked&&!state.team.length){
  if(!preserve99(SAVE99.damaged,readRaw99(KEY))){notify('Não foi possível preservar o arquivo anterior. Importe um backup ou baixe o arquivo para recuperar.');return;}
  if(!confirm('Começar uma nova jornada? O save antigo ficará guardado como arquivo protegido.'))return;
  SAVE99.blocked=false;SAVE99.status='normal';SAVE99.detail='';starter();return;
 }
 return saveAction99(el);
};
const saveStarter99=starter;starter=function(){
 if(SAVE99.blocked&&!state.team.length){showModal('<section class="starter97"><div class="starter-hero97"><span class="eyebrow">COFRE LOCAL</span><h1>Seu progresso merece proteção</h1><p>O save anterior não passou na verificação. Ele não será sobrescrito automaticamente.</p></div><div class="save-panel99"><p>Importe um backup JSON válido ou baixe o arquivo original para revisão. Iniciar uma nova jornada exige sua escolha.</p><div class="controls"><button class="primary" data-act="import">Importar backup</button><button data-act="downloadDamaged99">Baixar arquivo original</button><button data-act="enableFresh99">Nova jornada (preservar anterior)</button></div></div></section>');return;}
 return saveStarter99();
};
const saveRender99=render;render=function(){
 const out=saveRender99();
 if(SAVE99.blocked&&!state.team.length)starter();
 if(SAVE99.status==='recovered'&&state.team.length&&$('saveStatus'))$('saveStatus').textContent='Checkpoint restaurado · veja Configurações';
 return out;
};
window.PokemonLacosSave99={status:()=>({...SAVE99,checkpoint:!!parseSave99(readRaw99(SAVE99.backup)),previous:!!parseSave99(readRaw99(SAVE99.replaced))})};
