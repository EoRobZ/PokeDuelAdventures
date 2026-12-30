'use strict';
// Collect only explicitly secondary notices. Active raids, save failures,
// queued departures, story protection, timed bulletin, and capture controls
// remain untouched. No new state, timer or gameplay dependency.
let noticeQueue142=null,noticeOpen142=false;
function notice142(markup,label){
 if(!noticeQueue142)return markup;
 if(markup)noticeQueue142.push({markup,label});return '';
}
function noticePanel142(entries){
 return '<details id="diario142" class="diary142" '+(noticeOpen142?'open':'')+'><summary>'+icon65('quests',29)+'<div><b>Diário do Vale</b><small>'+esc(entries.map(x=>x.label).join(' · '))+'</small></div><span class="diary-count142">'+entries.length+'</span><span class="diary-chevron142" aria-hidden="true">⌄</span></summary><div class="diary-items142">'+entries.map(x=>'<div class="diary-item142">'+x.markup+'</div>').join('')+'</div></details>';
}
const adventureBefore142=adventure;
adventure=function(...args){
 // Nested or preview calls still receive the original content outside the collector.
 if(noticeQueue142)return adventureBefore142.apply(this,args);
 let entries=[],html;
 noticeQueue142=entries;
 try{html=adventureBefore142.apply(this,args);}finally{noticeQueue142=null;}
 if(!entries.length){noticeOpen142=false;return html;}
 const panel=noticePanel142(entries);
 // Arena-first: predictable position just after the actual stage and before
 // utility links. If the view has no normal arena, append without moving it.
 const at=html.indexOf('<div class="journey-quick-actions"');
 html=at>=0?html.slice(0,at)+panel+html.slice(at):html+panel;
 // Desktop shortcut, hidden along with the compact title in mobile layout.
 return html.replace('<div class="pagehead adventure-heading55">','<div class="pagehead adventure-heading55"><button type="button" class="diary-jump142 mini" data-act="openDiary142" aria-controls="diario142">'+icon65('quests',18)+' Diário <span>'+entries.length+'</span></button>');
};
document.addEventListener('toggle',e=>{if(e.target?.id==='diario142')noticeOpen142=!!e.target.open;},true);
const noticeAction142=action;
action=function(el){
 if(el?.dataset?.act==='openDiary142'){
  noticeOpen142=true;const target=$('diario142');if(target){target.open=true;target.scrollIntoView?.({block:'nearest'});}return;
 }
 return noticeAction142(el);
};
