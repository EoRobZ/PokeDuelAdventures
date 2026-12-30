'use strict';
(function(){
 const nav=typeof document.getElementById==='function'?document.getElementById('mainNav120'):null;
 function reveal(next){
  const group=Array.from(nav?.querySelectorAll?.('.nav-fold129')||[]).find(g=>Array.from(g.querySelectorAll('.navbtn[data-tab]')).some(b=>b.dataset.tab===next));
  if(group)group.open=true;
 }
 const oldNavigate=navigate77;
 navigate77=function(next){const result=oldNavigate(next);if(result!==false&&tab===next)reveal(next);return result;};
 reveal(typeof tab==='string'?tab:'adventure');
})();
