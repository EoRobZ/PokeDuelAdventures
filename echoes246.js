'use strict';
// Ecos do Vale: timed, independent local events, persisted with the campaign.
const Echoes246=(()=>{
 const routes=[1,2,3,4,5,7,8,9], mins=60000;
 const range=(a,b,rng=Math.random)=>Math.floor((a+(b-a)*rng())*mins);
 const eligible=()=>routes.filter(i=>(i<=5||S.leader)&&((S.visited23||[]).includes(i)||S.map===i)&&Object.keys(encounterAreas[i]||{}).length);
 const fmt=ms=>{const sec=Math.max(0,Math.ceil(ms/1000));return `${Math.floor(sec/60)}:${String(sec%60).padStart(2,'0')}`;};
 function state(){let s=S.echoes246;if(!s||s.v!==1||!Number.isFinite(s.wait)||s.wait<0||s.wait>90*mins){s=S.echoes246={v:1,wait:range(20,45),event:null};}
  if(s.event&&(!routes.includes(s.event.map)||!Number.isFinite(s.event.left)||s.event.left<=0||s.event.left>40*mins)){s.event=null;s.wait=range(45,90);}return s;}
 function event(){const e=state().event;return e&&eligible().includes(e.map)?e:null;}
 function boosted(map=S.map){return event()?.map===map;}
 function chance(mode,map=S.map){return (mode==='classic'?1/512:1/1024)*(boosted(map)?4:1);}
 // At most one event. Overshoot is not carried forward, so a suspended tab cannot chain events.
 function advance(ms,rng=Math.random){const s=state();if(!Number.isFinite(ms)||ms<=0)return false;const list=eligible();if(s.event){s.event.left-=ms;if(s.event.left<=0){s.event=null;s.wait=range(45,90,rng);return 'expired';}return false;}
  if(!list.length)return false;s.wait=Math.max(0,s.wait-ms);if(s.wait>0)return false;
  const map=list[Math.min(list.length-1,Math.floor(rng()*list.length))];s.event={map,left:range(20,40,rng)};s.wait=range(45,90,rng);return 'started';}
 function exploring(){return !document.hidden&&!document.documentElement.classList.contains('boot192')&&!Story20.blocked()&&!B&&!!S.mode&&S.team.length>0&&$('starter').hidden&&$('evolution').hidden&&$('rpg-overlay').hidden&&$('interior').hidden&&!TeamChoice227.visible();}
 const routeName=e=>Chapter20.names[e.map];
 function markup(e,atlas=false){return `<div class="echo-card246 ${e?'echo-active246':''}"><div class="echo-crest246" aria-hidden="true">✦</div><div class="echo-copy246"><small>POKÉDEX · ECOS DO VALE</small><h4>${e?'Relato de avistamento':'Comunicados regionais'}</h4>${e?`<p>Treinadores relatam um Pokémon de coloração incomum em <strong>${routeName(e)}</strong>. A espécie ainda não foi confirmada.</p><div class="echo-meta246"><span>Chance de shiny ×4 nesta rota</span><span>⌛ <b data-echo-time246>${fmt(e.left)}</b></span></div><p class="echo-note246">O relato não garante um encontro. O tempo corre durante a exploração.</p>`:'<p>Nenhum avistamento recente. Novos relatos surgem aleatoriamente conforme você explora o Vale.</p>'}</div>${e?`<button type="button" data-echo-atlas246="${e.map}">${atlas?'Localizar rota':'Consultar atlas'} ›</button>`:''}</div>`;}
 function go(map){if(!$('rpg-overlay').hidden)closeRpg08();if(openRpg08('atlas'))document.querySelector(`[data-atlas-row="${map}"]`)?.click();}
 function attach(el){el.querySelectorAll('[data-echo-atlas246]').forEach(b=>b.onclick=()=>{const m=+b.dataset.echoAtlas246;if(rpgView08==='atlas'&&!$('rpg-overlay').hidden){document.querySelector(`[data-atlas-row="${m}"]`)?.click();}else go(m);});}
 function notice(){const e=event(),bar=$('echo-bar246'),side=$('echo-side246');if(!bar||!side)return;
  const key=e?String(e.map):'none';bar.hidden=!e; if(bar.dataset.key!==key){bar.dataset.key=key;bar.innerHTML=e?`<span class="echo-barstar246" aria-hidden="true">✦</span><span><small>AVISTAMENTO · ECOS DO VALE</small><strong>${routeName(e)}</strong></span><span class="echo-bartime246" data-echo-time246>${fmt(e.left)}</span><button type="button" id="echo-read246">Ver relato ›</button>`:'';if(e)$('echo-read246').onclick=()=>openRpg08('dex');}
  if(side.dataset.key!==key){side.dataset.key=key;side.innerHTML=e?`<span aria-hidden="true">✦</span> ${routeName(e)} · <span data-echo-time246>${fmt(e.left)}</span>`:'Nenhum relato ativo';}
  document.querySelectorAll('[data-echo-time246]').forEach(el=>{if(e&&el.textContent!==fmt(e.left))el.textContent=fmt(e.left);});
 }
 function dex(c){const box=document.createElement('section');box.className='echo-inset246';box.innerHTML=markup(event());const header=c.querySelector('.atlas23 header');if(header)header.after(box);else c.prepend(box);attach(box);}
 function atlas(c){const e=event();if(!e)return;const root=c.querySelector('.atlas234');if(!root)return;const box=document.createElement('section');box.className='echo-inset246';box.innerHTML=markup(e,true);root.querySelector('.atlas234-head')?.after(box);attach(box);
  root.querySelectorAll(`[data-atlas-pin="${e.map}"],[data-atlas-row="${e.map}"]`).forEach(el=>{el.classList.add('echo-route246');el.setAttribute('aria-label',`${routeName(e)} · Relato de shiny ativo`);const mark=document.createElement('span');mark.className='echo-mapstar246';mark.setAttribute('aria-hidden','true');mark.textContent='✦';el.append(mark);});}
 function mount(){const bar=document.createElement('div');bar.id='echo-bar246';bar.className='echo-bar246';bar.hidden=true;bar.setAttribute('role','region');bar.setAttribute('aria-label','Relato de avistamento ativo');document.querySelector('.worldhead')?.after(bar);
  const panel=document.querySelector('.journey-extra23');if(panel){const b=document.createElement('div');b.className='echo-sidebox246';b.innerHTML='<small>ECOS DO VALE</small><p id="echo-side246"></p><button type="button" id="echo-news246">Notícias da Pokédex</button>';panel.append(b);$('echo-news246').onclick=()=>openRpg08('dex');}
  state();notice();let last=performance.now(),sinceSave=0,wasExploring=false;
  setInterval(()=>{const now=performance.now(),dt=Math.min(1500,Math.max(0,now-last));last=now;const enabled=exploring();if(enabled&&wasExploring){const result=advance(dt);sinceSave+=dt;if(result){save();sinceSave=0;if(result==='started'){msg('✦ Novo relato de avistamento na Pokédex!');Audio222.play('route');}}else if(sinceSave>=5000){save();sinceSave=0;}}else if(wasExploring&&!B&&sinceSave){save();sinceSave=0;}wasExploring=enabled;notice();},1000);
  const pause=()=>{last=performance.now();wasExploring=false;if(!B&&S.team.length)save();};document.addEventListener('visibilitychange',pause);window.addEventListener('pagehide',pause);
 }
 return{state,event,chance,boosted,eligible,advance,mount,dex,atlas,notice};
})();
// All ordinary encounter sources (walking, visible spawns, fishing) use the same probability.
shinyChance=function(mode){return Echoes246.chance(mode,S.map);};
const dexBefore246=renderDex23;renderDex23=function(c){dexBefore246(c);Echoes246.dex(c);};
const atlasBefore246=Atlas234.render;Atlas234.render=function(c){atlasBefore246(c);Echoes246.atlas(c);};
Echoes246.mount();
