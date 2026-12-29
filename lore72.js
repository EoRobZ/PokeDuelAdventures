'use strict';
// O Chamado do Silêncio · fictional narrative vignettes, optional and progressively unlocked.
// No new gameplay requirements, XP, items, encounter rules, tickets, or timers.
const LEAGUE_ILLUSTRATION72=Object.freeze({
 Lorelei:'ecos72_lorelei.webp',Bruno:'ecos72_bruno.webp',Agatha:'ecos72_agatha.webp',Lance:'ecos72_lance.webp',Rival:'ecos72_rival.webp'
});
const arenaSceneBase72=arenaScene20;
arenaScene20=function(){
 const s=arenaSceneBase72(),b=state.battle,g=campaignBattle(b),file=b?.kind==='league'&&LEAGUE_ILLUSTRATION72[g?.leader];
 return file?{...s,path:'assets/scenery/'+file,indoor:true}:s;
};
const stageArtBase72=stageArt42;stageArt42=function(d){
 const file=LEAGUE_ILLUSTRATION72[d?.leader];return file?'assets/scenery/'+file:stageArtBase72(d);
};
const arenaBase72=arena;arena=function(){
 const h=arenaBase72(),s=arenaScene20();
 if(!s.path?.includes('ecos72_'))return h;
 if(/<div class="arena [^"]*illustrated64/.test(h))return h;
 return h.replace(/<div class="arena ([^"]*)"/,'<div class="arena $1 illustrated64 league-art72" data-illustrated64="day"');
};
const STORY_CHARACTERS72=Object.freeze({
 Lia:{role:'Pesquisadora de campo',image:'assets/story72/lia.webp'},
 Caio:{role:'Cartógrafo do Vale',image:'assets/story72/caio.webp'},
 Narrador:{role:'Caderno de Ecos',image:'assets/scenery/ecos64_emblema.webp'}
});
const STORY72=Object.freeze([
 {id:'chamado',title:'O Chamado do Silêncio',art:'chamado.webp',require:'Começar a jornada',available:s=>s.team.length>0,
  subtitle:'O primeiro relatório',beats:[
   ['Lia','Os relatos estão chegando de todo o Vale dos Ecos. Alguns Pokémon saíram de suas casas e não voltaram. O Professor Carvalho pediu que reuníssemos informações antes de tirar conclusões.'],
   ['Lia','Não sabemos se estão fugindo de algo ou procurando alguma coisa. Faça sua jornada normalmente. Cada pequeno detalhe pode nos ajudar a entender o que está acontecendo.'],
   ['Narrador','O Vale parece tranquilo. Mas, em algum lugar além das montanhas, uma inquietação silenciosa está começando.']]},
 {id:'rastros',title:'Rastros no vale',art:'rastros.webp',require:'Vencer 8 batalhas',available:s=>(s.stats?.wins||0)>=8,
  subtitle:'Uma pista na mata',beats:[
   ['Lia','Encontrei pegadas perto da antiga trilha. Elas seguem em uma direção, sem sinais de luta. É como se os Pokémon estivessem indo ao encontro de alguma coisa.'],
   ['Lia','Uma Poké Bola vazia foi encontrada nas imediações. Ainda não sabemos a quem pertence. O importante é investigar antes de assumir o pior.'],
   ['Narrador','Entre folhas e pedras, um brilho azulado desaparece tão rápido quanto surgiu. O silêncio do Vale se torna mais estranho.']]},
 {id:'ruinas',title:'O eco das ruínas',art:'ruinas.webp',require:'Conquistar a Insígnia da Rocha',available:s=>(s.campaign?.badges||0)>=1,
  subtitle:'O sinal desconhecido',beats:[
   ['Caio','Estas inscrições são mais antigas que os primeiros mapas do Vale. As marcas se repetem em lugares muito distantes entre si. Talvez as ruínas estejam ligadas.'],
   ['Lia','O equipamento registrou um pulso onde não havia nenhuma fonte de energia conhecida. Por enquanto, vou chamá-lo de eco. Não sabemos o que o produz.'],
   ['Narrador','Uma onda de luz percorre o cristal. Por um instante, as ruínas parecem responder a um chamado que ninguém consegue ouvir.']]},
 {id:'sinais',title:'Entre sinais',art:'sinais.webp',require:'Conquistar 3 insígnias',available:s=>(s.campaign?.badges||0)>=3,
  subtitle:'Evidências contraditórias',beats:[
   ['Lia','Achamos equipamentos de transmissão abandonados. Há sinais de que a Equipe Rocket pode ter passado por aqui, mas não há prova de que esteja por trás dos desaparecimentos.'],
   ['Caio','Marquei as origens dos ecos no mapa. Curiosamente, todos parecem convergir para a costa. O equipamento encontrado pode estar tentando medir ou interferir no sinal, em vez de produzi-lo.'],
   ['Narrador','Algo maior liga essas pistas. Quanto mais o treinador avança, menos simples parece a explicação para o silêncio.']]},
 {id:'ilha',title:'Além dos ecos',art:'ilha.webp',require:'Conquistar 6 insígnias',available:s=>(s.campaign?.badges||0)>=6,
  subtitle:'O refúgio distante',beats:[
   ['Caio','Além da costa existe uma ilha que quase nunca aparece nos mapas. O sinal mais forte parece vir de lá, mas precisamos entender o que ele significa antes de seguir.'],
   ['Lia','Talvez os Pokémon não estejam desaparecendo à força. Talvez estejam ouvindo algo que nós não conseguimos perceber. O respeito ao vínculo com eles precisa guiar a investigação.'],
   ['Narrador','No horizonte, a luz pulsa sobre a ilha. A próxima etapa do mistério está se aproximando; o destino dos laços ainda não foi decidido.']]}
]);
let storyOpen72=null,storyBeat72=0;
function storyRead72(s=state){return Array.isArray(s.story72?.read)?s.story72.read.filter(id=>STORY72.some(x=>x.id===id)):[]}
function storyUnlocked72(s=state){return STORY72.filter(c=>c.available(s))}
function storyUnread72(s=state){const read=storyRead72(s);return storyUnlocked72(s).filter(c=>!read.includes(c.id))}
function storyArt72(c){return 'assets/story72/'+c.art}
function storyTeaser72(c){
 const read=storyRead72(),index=STORY72.indexOf(c)+1,open=c.available(state),isRead=read.includes(c.id);
 const label=open?(isRead?'Lida':'Nova cena'):c.require;
 return '<button class="story-tile72 '+(open?(isRead?'read72':'new72'):'locked72')+'" data-act="story72Open" data-id="'+c.id+'" '+(!open?'disabled':'')+
 ' style="--story-art72:url(\''+storyArt72(c)+'\')" aria-label="'+esc(open?c.title+' · '+label:'Capítulo '+index+' · '+label)+'">'+
 '<span class="story-tile-image72"><span class="story-number72">'+String(index).padStart(2,'0')+'</span><span class="story-badge72">'+icon65(open?(isRead?'check':'shiny'):'lock',19)+' '+(open?label:'Bloqueado')+'</span></span>'+
 '<span class="story-tile-copy72"><b>'+esc(open?c.title:'Capítulo '+String(index).padStart(2,'0'))+'</b><small>'+esc(open?c.subtitle:label)+'</small></span></button>';
}
function storyPanel72(){
 const unlocked=storyUnlocked72(),unread=storyUnread72(),current=unread[0]||unlocked.at(-1)||STORY72[0];
 return '<section class="card story-panel72" aria-label="História da temporada">'+
 '<div class="story-banner72" style="--story-art72:url(\''+storyArt72(current)+'\')"><div class="story-banner-copy72">'+
 '<span class="eyebrow">TEMPORADA 01 · CADERNO DE ECOS</span><h2>O Chamado do Silêncio</h2><p>Descubra o que está acontecendo com os Pokémon do Vale. As cenas aparecem conforme a sua jornada avança.</p>'+
 '<button class="primary" data-act="story72Open" data-id="'+current.id+'">'+icon65('quests',22)+' '+(unread.length?'Ler cena disponível':'Rever último capítulo')+'</button></div>'+
 '<div class="story-count72"><b>'+unlocked.length+'/'+STORY72.length+'</b><small>CENAS LIBERADAS</small></div></div>'+
 '<div class="story-grid72">'+STORY72.map(storyTeaser72).join('')+'</div><p class="muted small">História opcional. A jornada e as batalhas não são interrompidas por estas cenas.</p></section>';
}
const questsBase72=quests;quests=function(){
 const h=questsBase72(),section=storyPanel72();
 return h.includes('<div class="missions58">')?h.replace('<div class="missions58">','<div class="missions58">'+section):section+h;
};
function showStory72(){
 const c=STORY72.find(x=>x.id===storyOpen72);
 if(!c||!c.available(state))return;
 const n=storyBeat72,beat=c.beats[n],speaker=STORY_CHARACTERS72[beat[0]],last=n===c.beats.length-1;
 const person=beat[0]!=='Narrador';
 const content='<section class="story-dialog72"><header class="story-head72"><div><span class="eyebrow">O CHAMADO DO SILÊNCIO · CENA '+String(STORY72.indexOf(c)+1).padStart(2,'0')+'</span><h2>'+esc(c.title)+'</h2></div><button class="mini" data-act="cancel" aria-label="Fechar cena">'+icon65('close',27)+'</button></header>'+
 '<div class="story-scene72" style="--story-art72:url(\''+storyArt72(c)+'\')"><div class="story-scene-shade72"></div>'+(person?'<img class="story-person72" src="'+speaker.image+'" alt="" decoding="async">':'')+'<span class="story-caption72">'+esc(c.subtitle)+'</span></div>'+
 '<div class="story-dialogue72 '+(person?'person-dialogue72':'')+'">'+(person?'':'<div class="story-speaker72 narrator72"><img src="'+speaker.image+'" alt="" decoding="async"></div>')+'<div class="story-text72"><span class="eyebrow">'+esc(speaker.role)+'</span><h3>'+esc(beat[0])+'</h3><p>'+esc(beat[1])+'</p></div></div>'+
 '<div class="story-controls72"><button class="mini" data-act="story72Prev" '+(n===0?'disabled':'')+'>Anterior</button><span class="story-beat72">'+c.beats.map((_,i)=>'<i class="'+(i<=n?'on72':'')+'"></i>').join('')+'<small>'+String(n+1).padStart(2,'0')+'/'+String(c.beats.length).padStart(2,'0')+'</small></span><button class="primary" data-act="'+(last?'story72Read':'story72Next')+'">'+(last?icon65('check',22)+' Concluir cena':'Continuar '+icon65('play',21))+'</button></div></section>';
 showModal(content);
}
const closeModalBase72=closeModal;closeModal=function(){storyOpen72=null;storyBeat72=0;return closeModalBase72()};
const actionBase72=action;action=function(el){
 const a=el.dataset.act;
 if(a==='story72Open'){
  const c=STORY72.find(x=>x.id===el.dataset.id);if(!c||!c.available(state))return;
  storyOpen72=c.id;storyBeat72=0;showStory72();return;
 }
 if(['story72Next','story72Prev','story72Read'].includes(a)){
  const c=STORY72.find(x=>x.id===storyOpen72);if(!c||!c.available(state))return;
  if(a==='story72Prev'){storyBeat72=Math.max(0,storyBeat72-1);showStory72();return;}
  if(a==='story72Next'){storyBeat72=Math.min(c.beats.length-1,storyBeat72+1);showStory72();return;}
  if(storyBeat72!==c.beats.length-1)return;
  const read=new Set(storyRead72());read.add(c.id);state.story72={read:[...read]};save();closeModal();render();return;
 }
 return actionBase72(el);
};
const renderBase72=render;render=function(){
 const r=renderBase72(),button=document.querySelector('.navbtn[data-tab="quests"]');
 if(button&&state.team.length){
  const count=storyUnread72().length;if(count){button.dataset.storyUnread72=String(count);button.setAttribute('aria-label','Missões, '+count+' novas cenas de história');}
  else{delete button.dataset.storyUnread72;button.setAttribute('aria-label','Missões');}
 }
 return r;
};
const settingsBase72=settings;settings=function(){return settingsBase72().replace(/Gameplay Híbrido 0\.66\.0[^<]*/,'Gameplay Híbrido 0.72.0 · evolução cinematográfica, coleção, áudio e Caderno de Ecos.');};
if(state.team.length)render();
