'use strict';
// Presentation layer only. The existing achievement and gym flags remain authoritative.
const Hall243=(()=>{
 const root='assets/hall243/';
 const gyms=[['rocha','Rocha','Brock','Cidade Granito'],['cascata','Cascata','Misty','Costa Celeste'],['trovao','Trovão','Lt. Surge'],['arcoiris','Arco-íris','Erika'],['alma','Alma','Koga'],['pantano','Pântano','Sabrina'],['vulcao','Vulcão','Blaine'],['terra','Terra','Giovanni']];
 const team=()=>[...S.team,...S.reserve];
 const max=(f)=>Math.max(0,...team().map(f));
 const earned=i=>Campaign35.hasBadge(S,gyms[i][0]);
 const badges=()=>Campaign35.badgeCount(S);
 const defs=[
 ['first','O Primeiro Vínculo','win1.webp','Receba seu primeiro Pokémon.',()=>S.team.length?1:0,1],
 ['shiny','Uma Estrela entre Mil','shiny1.webp','Capture um Pokémon shiny.',()=>Math.max(S.shinyCaptures23||0,team().some(m=>m.shiny)?1:0),1],
 ['friend','Amizade Inabalável','fusion1.webp','Alcance 5.000 pontos de amizade com um Pokémon.',()=>max(m=>Companion16.points(m)),5000],
 ['iv','Superando Limites','perfect.webp','Alcance 10 melhorias de IV por vínculo com um Pokémon.',()=>max(m=>m.bondMilestones225||0),10],
 ['brock','Mestre de Granito','rocha.svg','Vença Brock no Ginásio de Cidade Granito.',()=>+!!S.leader,1],
 ['misty','Guardião das Marés','cascata.svg','Vença Misty no Ginásio de Costa Celeste.',()=>+!!S.misty23,1],
 ['perfect','Além dos Limites','badge1.webp','Tenha um Pokémon com os seis IVs iguais a 31.',()=>max(m=>Array.isArray(m.iv)?m.iv.filter(v=>v===31).length:0),6],
 ['collector','Explorador do Vale','species25.webp','Registre 25 espécies capturadas na Pokédex.',()=>S.caught.length,25]
 ];
 let tab='achievements',selected=-1;
 const num=n=>Number(n).toLocaleString('pt-BR');
 function icon(g,i,mini=false){return `<img src="${root+g[0]}.svg" class="${earned(i)?'earned243':'locked243'}" alt="${g[1]} — ${earned(i)?'conquistada':i<2?'disponível nesta versão':'planejada'}" ${mini?'width="30" height="30"':''}>`;}
 function mount(){const el=document.createElement('section');el.className='panel hall-sidebar243';el.id='hall-side243';document.querySelector('aside .journey-extra23')?.after(el);el.innerHTML=`<div class="hall-sidehead243"><small>JORNADA DO TREINADOR</small><h3>Insígnias do Vale <span id="hall-badgecount243"></span></h3></div><div class="hall-mini243" id="hall-mini243"></div><button type="button" id="hall-open243">Abrir galeria de insígnias</button>`;$('hall-open243').onclick=()=>open('badges');$('ach-open23').onclick=()=>open('achievements');refresh();}
 function refresh(){const e=$('hall-mini243');if(!e)return;const n=badges(),k=String(n)+String(!!S.leader)+String(!!S.misty23);if(e.dataset.key!==k){e.dataset.key=k;e.innerHTML=gyms.map((g,i)=>icon(g,i,true)).join('');$('hall-badgecount243').textContent=`${n}/8`;}}
 function open(t){if(!$('rpg-overlay').hidden)return false;tab=t;selected=-1;return openRpg08('achievements');}
 function render(c){Achievement23.update();const n=badges(),done=defs.filter(d=>S.achievements23.includes(d[0])).length;const isB=tab==='badges';$('rpg-title').textContent='Salão da Jornada';$('rpg-kicker').textContent='POKÉMON LAÇOS · MEMÓRIAS DO VALE';
 c.innerHTML=`<div class="hall243"><section class="hall-hero243"><div class="hall-hero-inner243"><small>CRÔNICAS DO VALE DOS ECOS</small><h3>${isB?'Galeria de insígnias':'Salão de conquistas'}</h3><p>${isB?'Cada insígnia conta a história de um desafio superado.':'Cada vínculo, descoberta e vitória deixa uma marca na sua jornada.'}</p><div class="hall-total243"><strong>${isB?n:done}<span> / ${isB?8:defs.length}</span></strong><div><span>${isB?'Insígnias conquistadas':'Conquistas desbloqueadas'}</span><progress value="${isB?n:done}" max="${isB?8:defs.length}"></progress></div></div></div></section><nav class="hall-tabs243" aria-label="Galeria"><button data-hall-tab243="achievements" aria-pressed="${!isB}">Conquistas · ${done}/${defs.length}</button><button data-hall-tab243="badges" aria-pressed="${isB}">Insígnias · ${n}/8</button></nav>${isB?badgeMarkup():trophyMarkup()}<p class="hall-foot243">${isB?'As insígnias são registradas somente após vitórias reais. As próximas seis serão ativadas conforme a campanha for implementada.':'Conquistas reconhecidas pelo progresso real da campanha. Os critérios não foram alterados.'}</p></div>`;
 c.querySelectorAll('[data-hall-tab243]').forEach(b=>b.onclick=()=>{tab=b.dataset.hallTab243;selected=-1;render(c);c.querySelector(`[data-hall-tab243="${tab}"]`)?.focus({preventScroll:true});});
 c.querySelectorAll('[data-badge243]').forEach(b=>b.onclick=()=>{selected=+b.dataset.badge243;render(c);c.querySelector(`[data-badge243="${selected}"]`)?.focus({preventScroll:true});});
 }
 function badgeMarkup(){let detail=selected>=0?gyms[selected]:null;return `<div class="hall-sectionhead243"><h4>O caminho até a Liga</h4><small>8 desafios · campanha em expansão</small></div><div class="hall-badges243">${gyms.map((g,i)=>`<button class="hall-badge243 ${earned(i)?'won243':''}" data-badge243="${i}" aria-pressed="${selected===i}"><span class="hall-number243">${String(i+1).padStart(2,'0')}</span>${icon(g,i)}<strong>${g[1]}</strong><span>${g[2]}</span><small>${earned(i)?'Conquistada':i<2?'A conquistar':'Em breve'}</small></button>`).join('')}</div>${detail?`<div class="hall-badge-detail243"><strong>Insígnia ${detail[1]} · ${detail[2]}</strong><span>${selected<2?`${detail[3]} — ${earned(selected)?'Vitória registrada na sua jornada.':'Derrote o líder para receber esta insígnia.'}`:'Ginásio previsto para uma próxima expansão.'}</span></div>`:''}`;}
 function trophyMarkup(){return `<div class="hall-sectionhead243"><h4>Memórias e grandes feitos</h4><small>Progresso individual</small></div><div class="hall-trophies243">${defs.map(([id,name,img,description,progress,target])=>{const yes=S.achievements23.includes(id),v=yes?target:Math.min(target,progress());return `<article class="hall-trophy243 ${yes?'won243':''}"><div class="hall-medal243"><img class="${yes?'earned243':'locked243'}" src="${root+img}" alt=""><span>${yes?'CONQUISTADO':'EM PROGRESSO'}</span></div><div class="hall-trophy-copy243"><h4>${name}</h4><p>${description}</p><div class="hall-meter243"><progress value="${v}" max="${target}" aria-label="${name}"></progress><small>${num(v)} / ${num(target)}</small></div></div></article>`;}).join('')}</div>`;}
 return{mount,refresh,render,open};
})();
Achievement23.render=Hall243.render;
const updateBeforeHall243=update;update=function(){updateBeforeHall243();Hall243.refresh();};
Hall243.mount();
// The same design family on existing views, without changing interactions or battle dimensions.
const renderBefore243=renderRpg08;renderRpg08=function(){const o=$('rpg-overlay');o.dataset.view243=rpgView08;return renderBefore243();};
