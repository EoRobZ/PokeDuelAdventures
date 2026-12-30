'use strict';
// Uses only the existing local asset inventory. Missing file retains its original symbol.
const BADGES57=['boulder','cascade','thunder','rainbow','soul','marsh','volcano','earth'];
const LEADERS57={'Brock':'brock','Misty':'misty','Lt. Surge':'ltsurge','Erika':'erika','Koga':'koga','Sabrina':'sabrina','Blaine':'blaine','Giovanni':'giovanni','Lorelei':'lorelei','Bruno':'bruno','Agatha':'agatha','Lance':'lance','Rival':'blue'};
const unavailableArt57=new Set();
function art57(src,fallback,kind){
 if(!src||unavailableArt57.has(src))return '<span class="asset57 '+kind+'"><span class="fallback57">'+esc(fallback)+'</span></span>';
 return '<span class="asset57 has-art57 '+kind+'"><span class="fallback57" aria-hidden="true">'+esc(fallback)+'</span><img alt="" data-art57="'+esc(src)+'" src="'+esc(src)+'" loading="lazy" decoding="async" width="64" height="64"></span>';
}
function badgeArt57(i,fallback='◆'){return art57(BADGES57[i]?'assets/badges/kanto/'+BADGES57[i]+'.png':null,fallback,'badge57');}
function leaderArt57(name,fallback='◇'){return art57(LEADERS57[name]?'assets/trainers/kanto/'+LEADERS57[name]+'.png':null,fallback,'leader57');}
document.addEventListener('load',e=>{const im=e.target;if(im?.dataset?.art57&&im.naturalWidth>0)im.parentElement?.classList?.add('loaded57');},true);
document.addEventListener('error',e=>{const im=e.target;if(im?.dataset?.art57){unavailableArt57.add(im.dataset.art57);im.parentElement?.classList?.remove('loaded57','has-art57');im.remove?.();}},true);
badgeRow=function(){return '<div class="profile-badges campaign-badges badges57">'+GYMS.map((g,i)=>'<div class="'+(i<state.campaign.badges?'earned':'')+'" style="--badge-color:'+colors[g.type]+'" title="Insígnia da '+esc(g.badge)+' · '+(i<state.campaign.badges?'conquistada':'bloqueada')+'" aria-label="'+esc(g.badge)+'">'+badgeArt57(i,g.symbol)+'<small>'+esc(g.badge)+'</small></div>').join('')+'</div>';};
const ITEM_TONES160=Object.freeze({ball:'#d67a72',great:'#679bdc',ultra:'#d7b967',master:'#b087e4',potion:'#d67aa6',superPotion:'#6abac9',hyperPotion:'#e6a35d',antidote:'#a18bd7',burnHeal:'#d78e75',paralyzeHeal:'#d7b76a',awakening:'#88b6ce',iceHeal:'#82c7df',fullHeal:'#9dc7a2',fireStone:'#db8a6c',waterStone:'#6aa5d8',thunderStone:'#d4c26a',leafStone:'#8abc84',moonStone:'#9ba3ce',linkCable:'#b3acdb',powerCharm:'#d39a65',guardCharm:'#71b5ad',speedCharm:'#96addc'});
function itemTone160(k){const type=typeof GEAR156!=='undefined'?GEAR156[k]?.typeBoost:null;return ITEM_TONES160[k]||(type?colors[type]:null)||'#c6a56f';}
const marketItem57Base=marketItem46;marketItem46=function(k){const group=ITEM_GROUPS46.find(g=>g[2].includes(k))?.[1]||'all';return marketItem57Base(k).replace(/class="market-item46 ([^"]*)"/,'class="market-item46 $1 item57-'+group+'" data-item160="'+esc(k)+'" style="--item-tone160:'+itemTone160(k)+'"');};
const bag57Base=bag;bag=function(){return bag57Base().replace('<div class="market46">','<div class="market46 market57">').replace('<div class="market-heading46"><h2>Captura</h2>','<div class="market-heading46"><h2><span aria-hidden="true">◉</span> Captura</h2>').replace('<div class="market-heading46"><h2>Recuperação</h2>','<div class="market-heading46"><h2><span aria-hidden="true">✚</span> Recuperação</h2>').replace('<div class="market-heading46"><h2>Evolução</h2>','<div class="market-heading46"><h2><span aria-hidden="true">❖</span> Evolução</h2>').replace('<div class="market-heading46"><h2>Equipamentos</h2>','<div class="market-heading46"><h2><span aria-hidden="true">◆</span> Equipamentos</h2>');};
const prog57Base=progression;progression=function(){
 let h=prog57Base();const d=stageDescriptor13();
 const g=d.type==='gym'?GYMS[d.index]:d.type==='league'?LEAGUE[d.index]:null;
 if(g){const hero='<div class="chapter-showcase57"><div class="chapter-leader57">'+leaderArt57(g.leader,g.symbol)+'</div><div><span class="eyebrow">PRÓXIMO DESAFIO · '+(d.type==='gym'?'GINÁSIO':'LIGA')+'</span><h2>'+esc(g.leader)+'</h2><p>'+esc(types[g.type])+' · '+g.team.length+' Pokémon</p><small>Recompensa prevista: ₽ '+fmt(g.reward)+'</small></div></div>';
 h=h.replace('<div class="chapter-hero campaign-hero">','<div class="chapter-hero campaign-hero chapter57" style="--chapter-art57:url(\''+stageArt42(d)+'\')">'+hero);}
 return h.replace('<div class="campaign-layout">','<div class="campaign-layout campaign57">');
};
const settings57Base=settings;settings=function(){return settings57Base().replace(/Gameplay Híbrido 0\.56\.0[^<]*/,'Gameplay Híbrido 0.57.0 · mercado e insígnias.');};
if(state.team.length)render();
