'use strict';
// Achievement icons correspond only to exact matching local artwork; no new achievements or rewards.
const MEDALS58={shiny:'shiny1',veteran:'win50',rockbadge:'badge1'};
function medal58(id,earned){const name=MEDALS58[id];return art57(name?'assets/achievements/'+name+'.webp':null,earned?'✦':'◇','medal58');}
const profile58Base=profilePage;profilePage=function(){
 let h=profile58Base();
 return h.replace('Cartão do treinador</h1>','Credencial do treinador</h1>')
 .replace('<div class="profile-tabs">','<div class="profile-tabs profile-tabs58">')
 .replace('<div class="trainer-card"><div class="trainer-card-top">','<div class="trainer-card credential58"><div class="trainer-card-top">')
 .replace('<div class="trainer-card profile-back">','<div class="trainer-card profile-back records58">')
 .replace('<div class="card trainer-card"><div class="trainer-card-top">','<div class="card trainer-card medals58"><div class="trainer-card-top">')
 .replace('<h2>Trainer Card</h2>','<h2>Credencial do Vale dos Ecos</h2>');
};
function missionHero58(){
 const daily=DAILY37.filter(([k,,g])=>dailyValue37(k)>=g).length,unique=SPECIAL37.filter(([k,,g])=>counters37(state)[k]>=g).length;
 return '<section class="mission-hero58"><div><div class="eyebrow">GUILDA DO VALE · MURAL DE MISSÕES</div><h1>Diário de expedição</h1><p>Pequenas vitórias, novos laços e recompensas para continuar a jornada.</p></div><div class="mission-summary58"><div><span>HOJE</span><b>'+daily+'/3</b><small>metas cumpridas</small></div><div><span>ESPECIAIS</span><b>'+unique+'/'+SPECIAL37.length+'</b><small>metas alcançadas</small></div></div></section>';
}
const quest58Base=quests;quests=function(){
 const h=quest58Base().replace(title('Missões','Pequenas metas e recompensas para orientar sua jornada.','DIÁRIO'),'');
 return missionHero58()+'<div class="missions58">'+h.replace('<section class="card daily37">','<section class="card daily37 daily58">').replace('<section class="card"><div class="cardhead"><h2>Desafios especiais</h2>','<section class="card unique58"><div class="cardhead"><h2>Desafios especiais</h2>').replace('<div class="card"><div class="itemcard"','<div class="card story-missions58"><div class="itemcard"')+'</div>';
};
const settings58Base=settings;settings=function(){return settings58Base().replace(/Gameplay Híbrido 0\.57\.0[^<]*/,'Gameplay Híbrido 0.58.0 · perfil e missões.');};
if(state.team.length)render();
