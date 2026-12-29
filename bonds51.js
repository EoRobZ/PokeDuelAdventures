'use strict';
// Visualizes existing friendship values and EXP multipliers; no changes to combat or economy.
function bondTier51(p){const b=bondValue108(p);return b>=230?{label:'Laço eterno',bonus:10,next:null}:b>=150?{label:'Companheiro fiel',bonus:5,next:230}:b>=75?{label:'Confiança',bonus:0,next:150}: {label:'Primeiros laços',bonus:0,next:75};}
const card51Base=monCard;monCard=function(p,inTeam){
 const t=bondTier51(p);return card51Base(p,inTeam).replace('<div class="bond47">','<div class="bond-label51"><span>♡ '+t.label+'</span>'+(t.bonus?'<b>+'+t.bonus+'% EXP</b>':'')+'</div><div class="bond47">');
};
function bondsPanel51(){
 const active=state.team,all=allMons(),top=all.slice().sort((a,b)=>b.bond-a.bond||b.lv-a.lv).slice(0,3);
 return '<section class="card bonds51"><div class="cardhead"><div><div class="eyebrow">O QUE NOS UNE</div><h2>Laços da jornada</h2><p class="muted">Amizade é mais do que força. O companheiro cresce junto com o treinador.</p></div><span class="pill">'+all.filter(p=>p.bond>=150).length+' laços fortes</span></div><div class="bond-story51">'+top.map(p=>{const t=bondTier51(p);return '<article><div class="bond-art51">'+spr(p,1.35)+'</div><div><b>'+esc(DB[p.n].name)+(p.shiny?' ✧':'')+'</b><span>'+t.label+'</span><div class="bond-meter47"><i style="width:'+bondProgress108(p)+'%"></i></div><small>'+bondText108(p)+' laços · '+(t.bonus?'+'+t.bonus+'% EXP':'Sem bônus ainda')+'</small></div></article>';}).join('')+'</div><div class="bond-milestones51"><div><small>75</small><b>Confiança</b></div><div><small>150</small><b>+5% EXP</b></div><div><small>230</small><b>+10% EXP</b></div><div><small>255</small><b>Marco de conquista</b></div></div><p class="muted small">Os Laços aumentam sem teto de jogo. Os bônus permanecem limitados: +5% EXP aos 150, +10% EXP aos 230. O marco de 255 mantém a conquista original, não limita o total.</p><div class="controls"><button data-tab="team">Ver companheiros</button><button data-tab="daycare">Visitar creche</button><button data-tab="training">Treinamento</button></div></section>';
}
const profile51Base=profilePage;profilePage=function(){return profile51Base()+bondsPanel51();};
const settings51Base=settings;settings=function(){return settings51Base().replace(/Gameplay Híbrido 0\.50\.0[^<]*/,'Gameplay Híbrido 0.51.0 · laços de amizade.');};
if(state.team.length)render();
