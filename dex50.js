'use strict';
// Only discovered species have interactive details; normal and shiny records stay separate.
const dex50Base=dex;
dex=function(){
 const shiny=dexTab24==='shiny',stats=regionDexStats181(state,'kanto',shiny),seen50=stats.seen,caught50=stats.caught,n=stats.count,pct=stats.percent;
 return '<section class="dex-hero50 '+(shiny?'dex-hero-shiny50':'')+'"><div><div class="eyebrow">ARQUIVO DA JORNADA · KANTO</div><h1>Pokédex '+(shiny?'Shiny':'')+'</h1><p>Uma coleção construída descoberta por descoberta.</p><div class="dex-progress50"><i style="width:'+pct+'%"></i></div><small>'+n+' de 151 espécies registradas · '+seen50.length+' vistas</small></div><div class="dex-emblem50"><span>◇</span><b>'+pct.toLocaleString('pt-BR')+'%</b><small>COMPLETUDE</small></div></section><div class="dex-content50">'+dex50Base()+'</div>';
};
function dexDetails50(num){
 const d=DB[num],shiny=dexTab24==='shiny',seen50=shiny?state.shinySeen24:state.seen,caught50=shiny?state.shinyCaught:state.caught;
 if(!d||!inRegion181(num,'kanto')||!seen50.includes(num))return false;
 const owned=allMons().filter(p=>p.n===num&&!!p.shiny===shiny);
 const best=owned.slice().sort((a,b)=>ivPercent13(b)-ivPercent13(a)||cp13(b)-cp13(a))[0];
 const label=caught50.includes(num)?'Registrado':'Visto';
 showModal('<section class="dex-sheet50"><div class="eyebrow">KANTO · #'+String(num).padStart(3,'0')+' · '+(shiny?'SHINY':'NORMAL')+'</div><div class="dex-sheet-top50"><div class="dex-sheet-art50">'+spr({n:num,shiny},2.1)+'</div><div><h2>'+esc(d.name)+(shiny?' ✧':'')+'</h2>'+type({n:num})+'<p class="dex-record50">'+label+'</p>'+(typeof dexBadge153==='function'&&caught50.includes(num)?'<div class="capture-proof153">'+badge153(dexBadge153(num,shiny),'',24)+'<span>'+esc(dexBadge153(num,shiny).label)+'</span></div>':'')+'</div></div><div class="dex-sheet-stats50"><div><small>Na sua coleção</small><b>'+owned.length+'</b></div><div><small>Melhor IV atual</small><b>'+(best?ivPercent13(best)+'%':'—')+'</b></div><div><small>CP desse exemplar</small><b>'+(best?cp13(best):'—')+'</b></div><div><small>Tipo</small><b>'+esc(d.code.split('').map(c=>types[c]||c).join(' / '))+'</b></div></div><p class="muted">'+(best?'Consulte sua Equipe / PC para equipar ou gerenciar este exemplar.':'O registro permanece na Pokédex mesmo sem um exemplar na coleção.')+'</p><button class="primary" data-act="cancel">Voltar ao catálogo</button></section>');
 return true;
}
const action50Base=action;action=function(el){if(el.dataset.act==='dexDetails50'){dexDetails50(Number(el.dataset.id));return;}return action50Base(el);};
const settings50Base=settings;settings=function(){return settings50Base().replace(/Gameplay Híbrido 0\.49\.0[^<]*/,'Gameplay Híbrido 0.50.0 · Pokédex cinematográfica.');};
if(state.team.length)render();
