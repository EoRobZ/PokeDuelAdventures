'use strict';
// 0.65 — Illustrated icon layer. Preserve every control, state, timer and save field.
const ICON_ROOT65='assets/ui/icons65/';
function icon65(key,size=24,cls=''){
 return '<img class="icon65 '+cls+'" src="'+ICON_ROOT65+key+'.webp" alt="" aria-hidden="true" width="'+size+'" height="'+size+'" decoding="async">';
}
const DECK_ICON65=Object.freeze({adventure:'adventure',progression:'progression',profile:'profile',team:'team',dex:'dex',bag:'bag',training:'training',daycare:'daycare',quests:'quests',settings:'settings',center:'center'});
function navigationIcon65(key){return '<span class="nav-icon55 nav-icon65" aria-hidden="true">'+icon65(key,40)+'</span>';}
updateDexBadge16=function(){
 const button=document.querySelector('.navbtn[data-tab="dex"]');
 if(!button)return;
 const count=state?.dexNew?.length||0,shown=count>99?'99+':String(count);
 if(button.dataset.dexCount55!==String(count)||!button.querySelector?.('.nav-icon65')){
  button.innerHTML=navigationIcon65('dex')+'<span class="nav-text55">Pokédex</span>'+(count?' <span class="dex-nav-badge16">'+shown+'</span>':'');
  button.dataset.dexCount55=String(count);
 }
 button.setAttribute('aria-label',count?'Pokédex, '+count+' novos registros':'Pokédex');
};
const ITEMS65=new Set(['ball','great','ultra','master','potion','superPotion','hyperPotion','fireStone','waterStone','thunderStone','leafStone','moonStone','linkCable','powerCharm','guardCharm','speedCharm','antidote','burnHeal','paralyzeHeal','awakening','iceHeal','fullHeal']);
for(const k of (typeof GEAR_KEYS156!=='undefined'?GEAR_KEYS156:[]))ITEMS65.add(k);
const iconBase65=icon46;
icon46=function(k){
 if(!ITEMS65.has(k))return iconBase65(k);
 const fallback=ITEM_ART46[k]?'assets/asset-library/items/'+ITEM_ART46[k]+'.png':'assets/ui/market46/'+k+'.svg';
 return '<div class="item-art46 illustrated-item65"><img alt="" width="76" height="76" src="'+ICON_ROOT65+k+'.webp" data-item-art46="'+fallback+'" decoding="async"></div>';
};
const badgeBase65=badgeArt57;
badgeArt57=function(i,fallback='◆'){
 const name=BADGES57[i],src=ICON_ROOT65+'badge-'+name+'.webp';
 return name&&!unavailableArt57.has(src)?art57(src,fallback,'badge57 badge65'):badgeBase65(i,fallback);
};
const MEDAL65={first:'ball',collector:'dex',shiny:'shiny',evo:'xp',veteran:'trophy',trainer:'duel',rockbadge:'badge-boulder',leaguechampion:'badge-league',bond:'hp'};
const medalBase65=medal58;
medal58=function(id,earned){return MEDAL65[id]?art57(ICON_ROOT65+MEDAL65[id]+'.webp',earned?'✦':'◇','medal58 medal65'):medalBase65(id,earned);};
const typeBase65=type;
type=function(p){
 if(!p||!DB[p.n])return typeBase65(p);
 return [...DB[p.n].code].map(t=>'<span class="type type65" style="color:'+colors[t]+'">'+icon65('type-'+t,18)+'<span>'+types[t]+'</span></span>').join('');
};
const statusBase65=statusBadge;
const STATUS_ICON65={poison:'type-P',burn:'type-F',paralysis:'type-E',sleep:'moon',freeze:'type-I',confusion:'type-S'};
statusBadge=function(p){
 const h=statusBase65(p),key=STATUS_ICON65[p?.status?.kind];
 return key?h.replace(/(<span class="status-chip [^"]+">)/,'$1'+icon65(key,13,'status-icon65')):h;
};
const JOURNEY_ICON65={wild:'wild',trainer:'duel',boss:'boss',rare:'shiny',legend:'legend',coins:'coins',supply:'supply',rest:'rest',cache:'treasure',mystery:'mystery',treasure:'treasure'};
const journeyIconBase65=journeyIcon13;
journeyIcon13=function(node){const key=JOURNEY_ICON65[node?.event];return key?icon65(key,28,'journey-icon65'):journeyIconBase65(node);};
const navSummaryBase65=navSummary;
navSummary=function(){
 const index=state.campaign.badges;return navSummaryBase65().replace('<b>','<b class="nav-progress65">'+(BADGES57[index]?badgeArt57(index):icon65('badge-league',39))+'<span>').replace('</b>','</span></b>');
};
function climateLabel65(label){
 const k={'☀ Dia':'sun','☾ Noite':'moon','☂ Chuva':'rain'}[label];
 return k?icon65(k,19,'climate65')+' '+label.slice(2).trim():label;
}
const encBase65=encounterGroup;
encounterGroup=function(label,arr,active){return encBase65(climateLabel65(label),arr,active);};
const atlasEncBase65=atlasEncounter60;
atlasEncounter60=function(g,key,label){return atlasEncBase65(g,key,climateLabel65(label));};
const arenaBase65=arena;
arena=function(){
 let h=arenaBase65();
 h=h.replaceAll('<span class="hud-ball">◉</span>','<span class="hud-ball hud-ball65">'+icon65('team',31)+'</span>');
 h=h.replace(/(<span class="arena-tag">)([☀☾]) (Dia|Noite) · (Sol|Nublado|Chuva)(<\/span>)/,(_,a,g,d,w,z)=>a+icon65(d==='Dia'?'sun':'moon',23,'climate65')+' '+d+' · '+icon65({Sol:'sun',Nublado:'cloud',Chuva:'rain'}[w],23,'climate65')+' '+w+z);
 h=h.replace('<span class="arena-tag">Interior · Abrigado</span>','<span class="arena-tag">'+icon65('defense',22)+' Interior · Abrigado</span>');
 h=h.replace('⚔ AUTO</span>',icon65('duel',20)+' AUTO</span>');
 return h;
};
const adventureBase65=adventure;adventure=function(){
 return adventureBase65().replace(/(<button[^>]+data-act="startExpedition"[^>]*>)▶\s*/g,'$1')
 .replace(/(<button[^>]+data-act="pauseExpedition"[^>]*>)[⏸Ⅱ]\s*/g,'$1');
};
const rightBase65=rightPanel;
rightPanel=function(){
 let h=rightBase65();
 for(const [k,symbol] of [['ball','◉'],['great','◈'],['potion','✚']]){
  const target='<div title="'+ITEMS[k].name+'"><b>'+symbol+'</b>';
  h=h.replace(target,'<div title="'+ITEMS[k].name+'"><b class="consumable65">'+icon65(k,38)+'</b>');
 }
 return h.replace('<h2>Meus companheiros</h2>','<h2>'+icon65('team',25)+' Meus companheiros</h2>')
 .replace('<h2>Suprimentos</h2>','<h2>'+icon65('supply',25)+' Suprimentos</h2>')
 .replace('<h2>Encontros da região</h2>','<h2>'+icon65('wild',25)+' Encontros da região</h2>')
 .replace('<h2>Minha jornada</h2>','<h2>'+icon65('quests',25)+' Minha jornada</h2>');
};
const bagBase65=bag;bag=function(){
 let h=bagBase65();
 for(const [symbol,k] of [['◉','ball'],['✚','medicine'],['❖','xp'],['◆','guardCharm']])h=h.replace('<span aria-hidden="true">'+symbol+'</span>',icon65(k,30,'section-icon65'));
 for(const [id,k] of [['all','bag'],['capture','ball'],['heal','medicine'],['evolution','xp'],['gear','guardCharm']]){
  h=h.replace(new RegExp('(<button data-act="marketFilter46" data-id="'+id+'"[^>]*>)'),'$1'+icon65(k,24));
 }
 return h;
};
const dexBase65=dex;dex=function(){
 const h=dexBase65();
 return h.replace('<div class="dex-emblem50"><span>◇</span>','<div class="dex-emblem50"><span>'+icon65(dexTab24==='shiny'?'shiny':'dex',43)+'</span>')
 .replace('✦ Pokédex Shiny</button>',icon65('shiny',21)+' Pokédex Shiny</button>');
};
const metricBase65=metric;
function metricKey65(label){
 if(/shiny|Crític/i.test(label))return 'shiny';
 if(/Lendári/i.test(label))return 'legend';
 if(/Vitória|Liga/i.test(label))return 'trophy';
 if(/Adversári|Batalha|Turno|Golpe|Desafio|Derrota/i.test(label))return 'duel';
 if(/Insígnia/i.test(label))return 'badge-boulder';
 if(/Evolu|nível/i.test(label))return 'xp';
 if(/Enfermeira|curado|Status/i.test(label))return 'medicine';
 if(/Ovo|Creche/i.test(label))return 'egg';
 if(/Tempo|desde/i.test(label))return 'hourglass';
 if(/Poké|Captura/i.test(label))return 'ball';
 if(/Troca|Fuga/i.test(label))return 'speed';
 return 'profile';
}
metric=function(label,value,icon){return metricBase65(label,value,icon65(metricKey65(label),33));};
const profileBase65=profilePage;profilePage=function(){return profileBase65().replace(/<span class="trainer-card-seal">[^<]*<\/span>/g,'<span class="trainer-card-seal">'+icon65('profile',44)+'</span>');};
const centerBase65=centerPage;centerPage=function(){return centerBase65().replace('<b>✚ Centro Pokémon</b>','<b>'+icon65('center',30)+' Centro Pokémon</b>').replace('<div class="center-nurse" aria-hidden="true">✚</div>','<div class="center-nurse nurse65" aria-hidden="true">'+icon65('center',85)+'</div>');};
const eggBase65=eggArt;eggArt=function(){return '<span class="nursery-egg-icon65" aria-hidden="true">'+icon65('egg',72)+'</span>';};
const monCardBase65=monCard;
monCard=function(p,inTeam){
 let h=monCardBase65(p,inTeam),favorite=state.favorites.includes(p.uid);
 h=h.replace(/(<button class="star mini" data-act="favorite"[^>]*)(>)[★☆](<\/button>)/,(_,a,z,end)=>a+' aria-pressed="'+favorite+'"'+z+icon65('favorite',22,'favorite65')+end);
 h=h.replace('🔒 Desbloquear</button>',icon65('lock',18)+' Desbloquear</button>')
    .replace('🔓 Proteger</button>',icon65('unlock',18)+' Proteger</button>')
    .replace('>PC</button>','>'+icon65('pc',18)+' PC</button>')
    .replace('♡ Primeiros laços</span>',icon65('hp',15)+' Primeiros laços</span>')
    .replace('<span>PV <b>','<span>'+icon65('hp',15)+' PV <b>')
    .replace('<span>EXP <b>','<span>'+icon65('xp',15)+' EXP <b>');
 return h;
};
const teamBase65=team;team=function(){
 return teamBase65().replace('▦ Galeria</button>',icon65('pc',20)+' Galeria</button>')
 .replace('<h2>PC · Reserva</h2>','<h2>'+icon65('pc',28)+' PC · Reserva</h2>')
 .replace('<h2>Equipe ativa</h2>','<h2>'+icon65('team',28)+' Equipe ativa</h2>');
};
const questBase65=quests;quests=function(){
 return questBase65().replace('<h2>Desafios especiais</h2>','<h2>'+icon65('trophy',29)+' Desafios especiais</h2>')
 .replace('<h2>Missões diárias</h2>','<h2>'+icon65('quests',28)+' Missões diárias</h2>');
};
const careBase65=daycarePage;daycarePage=function(){
 return careBase65().replaceAll('<span class="egg-outline">◌</span>','<span class="egg-outline egg-outline65">'+icon65('egg',48)+'</span>');
};
const progressBase65=progression;progression=function(){
 let h=progressBase65();
 for(const [t,label] of Object.entries(types))h=h.replaceAll('<span class="type" style="color:'+colors[t]+'">'+label+'</span>','<span class="type type65" style="color:'+colors[t]+'">'+icon65('type-'+t,18)+'<span>'+label+'</span></span>');
 return h;
};
const settingsBase65=settings;settings=function(){return settingsBase65().replace(/Gameplay Híbrido 0\.64\.0[^<]*/,'Gameplay Híbrido 0.65.0 · ícones ilustrados originais do Vale dos Ecos.');};
const renderBase65=render;render=function(){
 const result=renderBase65();
 const ball=$('ballCount'),world=$('worldtime');
 if(ball?.textContent?.startsWith('◉ '))ball.textContent=ball.textContent.slice(2);
 if(world&&state.team.length){world.dataset.climate65=weather()==='Chuva'?'rain':weather()==='Nublado'?'cloud':isNight()?'moon':'sun';if(/^[☀☾] /.test(world.textContent))world.textContent=world.textContent.slice(2);}
 return result;
};
if(state.team.length)render();else updateDexBadge16();
