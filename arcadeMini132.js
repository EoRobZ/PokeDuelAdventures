'use strict';
// Reusable paid recreational stage. Gameplay remains on its own clock; ticket is paid before start.
(function(){
 let shell=null,cleanup=null,game=null,receiptId='',paying=false,finished=false,prior=null;
 const asset=k=>({forest:'assets/scenery/ecos64_bosque.webp',meadow:'assets/scenery/ecos64_planicie.webp',berry:'assets/ui/icons65/berry.webp',star:'assets/ui/icons65/shiny.webp',rattata:'assets/ui/arcade132/rattata.png',snorlax:'assets/ui/arcade132/snorlax.png',lake:'assets/scenery/ecos64_lago.webp',clefairy:'assets/ui/arcade132/clefairy.png',ia:'assets/ui/arcade132/ia.webp'})[k]||'';
 window.arcadeMiniGames132=(window.prototypeGames132||[]).map(g=>g.id);
 const find=id=>(window.prototypeGames132||[]).find(g=>g.id===id);
 function show(text){const n=shell?.querySelector('[data-mini-result132]');if(n)n.textContent=text;}
 function leave(goHome=false){if(!shell)return;paying=false;receiptId='';finished=false;const old=shell;shell=null;game=null;if(cleanup){try{cleanup()}catch(_){}cleanup=null;}old.remove?.();if(prior?.isConnected)prior.focus?.({preventScroll:true});prior=null;if(goHome===true)window.arcadeReturnHub132?.();}
 function open(id){
  if(shell&&shell.isConnected)return true;
  const g=find(id);if(!g||typeof document.body?.appendChild!=='function')return false;
  prior=document.activeElement;game=g;finished=false;receiptId='';paying=false;shell=document.createElement('div');shell.className='mini132-overlay';shell.setAttribute('role','dialog');shell.setAttribute('aria-modal','true');shell.setAttribute('aria-label',g.title);shell.innerHTML='<section class="mini132-dialog"><header class="mini132-header"><div><span class="eyebrow">CENTRAL · '+esc(g.tag)+'</span><h2>'+esc(g.title)+'</h2></div><button data-mini-close132 aria-label="Fechar minigame">✕ Fechar</button></header>'+arcadeTip132(g.controls)+'<div class="mini132-tally"><span>Pontos <b data-mini-score132>0</b></span><span data-mini-time132>Pronto</span><span>Ingresso ₽ 1.000 · 1 ficha ao terminar</span></div><div class="mini132-mount" data-mini-mount132></div><div class="mini132-result" data-mini-result132 role="status" aria-live="polite"></div></section>';
  document.body.appendChild(shell);const owner=shell,root=shell.querySelector('[data-mini-mount132]');
  shell.querySelector('[data-mini-close132]')?.addEventListener('click',()=>leave(true));
  const ctx={asset,ticketCost:'1.000',begin(fn){if(paying||!shell||game!==g)return false;const id=arcadeTicketId132();paying=true;show('Conferindo ingresso…');
    const ok=arcadeBuyTicket132(g.id,id,()=>shell===owner&&paying,()=>{paying=false;receiptId=id;finished=false;show('Ingresso pago. Boa diversão!');fn();},msg=>{paying=false;show(msg);});if(!ok)paying=false;return ok;},
    update(score,label){if(shell!==owner)return;const a=shell.querySelector('[data-mini-score132]'),b=shell.querySelector('[data-mini-time132]');if(a)a.textContent=score;if(b)b.textContent=label;},
    finish(score,detail){if(shell!==owner||finished||!receiptId)return;finished=true;const code=arcadeComplete132(g.id,receiptId);show((detail||'Partida concluída')+' · '+(code==='credited'||code==='duplicate'?'+1 ficha registrada!':code==='pending'?'Ficha aguardando confirmação.':code==='full'?'Limite de fichas atingido.':'Não foi possível registrar a ficha.'));}
  };
  cleanup=g.mount(root,ctx);shell.querySelector('[data-mini-close132]')?.focus?.();return true;
 }
 window.arcadeMiniPanel132=id=>{const g=find(id);return g?'<section class="card"><h2>'+esc(g.title)+'</h2><p>'+esc(g.desc)+'</p><button class="primary" data-act="arcadeMiniOpen132" data-id="'+esc(id)+'">Abrir jogo · ₽ 1.000 por partida</button></section>':'';};
 window.arcadeMiniOpen132=open;window.arcadeMiniLeave132=leave;window.arcadeMiniRewardStatus132=(id,code)=>{if(shell&&id===receiptId&&finished&&code==='credited')show('Partida concluída · +1 ficha registrada!');};
 document.addEventListener('keydown',e=>{if(shell&&e.key==='Escape'){e.preventDefault?.();leave(true);}},true);
 window.addEventListener?.('pagehide',()=>leave(false));
})();
