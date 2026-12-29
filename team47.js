'use strict';
// 0.47: presentation only. Retains existing cards, data-act, drag-and-drop and ownership checks.
const team47Base=team,card47Base=monCard;
function teamMetrics47(p,inTeam){
 const hpNow=Math.max(0,Math.min(maxhp(p),p.hp)),hmax=maxhp(p);
 const level=Math.max(1,p.lv),exp=Math.max(0,p.xp||0),need=xpNeed(p);
 return '<div class="mon-vitals47"><span>PV <b>'+hpNow+' / '+hmax+'</b></span><span>EXP <b>'+exp+' / '+need+'</b></span></div>'+
 '<div class="bond47"><span>Laços</span><div class="bond-meter47" role="progressbar" aria-label="Bônus de lealdade" aria-valuemin="0" aria-valuemax="230" aria-valuenow="'+Math.min(230,bondValue108(p))+'" aria-valuetext="'+bondText108(p)+' laços · bônus '+bondBonus108(p)+'% EXP"><i style="width:'+bondProgress108(p)+'%"></i></div><b>'+bondText108(p)+'</b></div>';
}
monCard=function(p,inTeam){
 let html=card47Base(p,inTeam);
 return html.replace('class="mon-card ','class="mon-card mon-card47 ')
 .replace('<button class="mon-portrait"', '<button class="mon-portrait" aria-label="Abrir detalhes de '+esc(DB[p.n].name)+'"')
 .replace('<div class="depth-meta27">',teamMetrics47(p,inTeam)+'<div class="depth-meta27">');
};
team=function(){
 const owned=allMons(),healthy=state.team.filter(p=>p.hp>0).length,shiny=owned.filter(p=>p.shiny).length;
 return '<div class="team-hero47"><div><div class="eyebrow">VALE DOS ECOS · SEUS COMPANHEIROS</div><h1>Equipe &amp; coleção</h1><p>Organize os companheiros que vão escrever sua história.</p></div><div class="team-stats47"><div><b>'+state.team.length+'/6</b><small>Equipe</small></div><div><b>'+healthy+'</b><small>Prontos</small></div><div><b>'+state.box.length+'</b><small>Reserva</small></div><div><b>'+shiny+'</b><small>Shiny</small></div></div></div><div class="team-content47">'+team47Base()+'</div>';
};
const settings47Base=settings;settings=function(){return settings47Base().replace(/Gameplay Híbrido 0\.46\.0[^<]*/,'Gameplay Híbrido 0.47.0 · fichas da equipe e reserva.');};
if(state.team.length)render();
