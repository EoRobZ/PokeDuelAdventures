'use strict';
// Accessibility enhancements avoid changing game flow or keyboard during battles.
let modalReturn54=null;
const modalShow54=showModal;showModal=function(html){
 const modal=$('modal'),already=modal&&!modal.classList.contains('hidden')&&modal.innerHTML.trim();
 if(!already)modalReturn54=document.activeElement||null;
 modalShow54(html);modal?.setAttribute('role','dialog');modal?.setAttribute('aria-modal','true');
 if(modal){const h=modal.querySelector?.('h1,h2');if(h){h.id='modalHeading54';modal.setAttribute('aria-labelledby',h.id);}else {modal.removeAttribute('aria-labelledby');modal.setAttribute('aria-label','Janela de ação');}}
 const first=modal?.querySelector?.('button:not([disabled]),input:not([disabled]),select:not([disabled]),a[href]');
 if(first?.focus)first.focus({preventScroll:true});
};
const modalClose54=closeModal;closeModal=function(){
 const old=modalReturn54,m=$('modal'),wasOpen=m&&!m.classList.contains('hidden')&&m.innerHTML.trim();modalReturn54=null;modalClose54();m?.removeAttribute('aria-modal');m?.removeAttribute('aria-labelledby');m?.removeAttribute('aria-label');
 if(!wasOpen)return;
 if(old?.isConnected&&old.focus)old.focus({preventScroll:true});
 else {const nav=document.querySelector('.navbtn.active');if(nav?.focus)nav.focus({preventScroll:true});}
};
function modalKeys54(e){
 const m=$('modal');if(!m||m.classList.contains('hidden')||!m.innerHTML.trim())return;
 if(e.key==='Escape'){const exit=m.querySelector?.('[data-act="cancel"]:not([disabled]),[data-act="close"]:not([disabled])');if(exit){e.preventDefault();exit.click();}return;}
 if(e.key!=='Tab')return;
 const focusables=Array.from(m.querySelectorAll?.('button:not([disabled]),input:not([disabled]):not([type="hidden"]),select:not([disabled]),textarea:not([disabled]),a[href]')||[]).filter(el=>el.getClientRects?.().length!==0);
 if(!focusables.length)return;const first=focusables[0],last=focusables.at(-1),active=document.activeElement;
 if(e.shiftKey&&(active===first||!m.contains?.(active))){e.preventDefault();last.focus();}else if(!e.shiftKey&&(active===last||!m.contains?.(active))){e.preventDefault();first.focus();}
}
document.addEventListener('keydown',modalKeys54);
const render54Base=render;render=function(){const result=render54Base();document.querySelectorAll('.navbtn[data-tab]').forEach(b=>{if(b.dataset.tab===tab)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});return result;};
const settings54Base=settings;settings=function(){return settings54Base().replace(/Gameplay Híbrido 0\.53\.0[^<]*/,'Gameplay Híbrido 0.54.0 · navegação e teclado.');};
if(state.team.length)render();
