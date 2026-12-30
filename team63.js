'use strict';
// Team PC recovery: no reset of the save, team, or battle. The compatible UI only opens on failure or explicit choice.
let teamSafe63=false,teamError63='',teamSafePage63=0,teamSafeQuery63='',pendingSwap63=null;
function teamErrorLabel63(err){return String(err?.message||err||'Falha de renderização').slice(0,180);}
function canManage63(){return !state.battle&&!busy&&!(typeof recoveryEditBlocked90==='function'&&recoveryEditBlocked90());}
function canReserve63(p){return !!p&&state.box.some(x=>x.uid===p.uid)&&!nurseryHas(p.uid)&&state.training?.uid!==p.uid&&!state.progress37?.trade?.includes(p.uid);}
function teamNotice63(){
 const locked=!!state.battle||busy,stock=!!state.battle&&state.captureRules16?.awaitingStock;
 return '<section class="team-notice46 team-guard63"><div><b>'+(locked?'Confronto em andamento':'Equipe pronta para editar')+'</b><p>'+(locked?'Encerre o confronto atual antes de alterar a equipe. Nenhum Pokémon ou progresso será apagado.':'Você pode trocar, retirar ou depositar Pokémon.')+'</p></div>'+
 (locked?'<div class="controls">'+(stock?'<button class="primary" data-act="finishSkip63" '+(busy?'disabled':'')+'>Dispensar captura e concluir confronto</button><button data-tab="bag">Reabastecer</button>':'<button class="primary" data-act="finishForTeam46">Concluir confronto e voltar à equipe</button>')+'</div>':'')+'</section>';
}
function safeMon63(p,active){
 const disabled=!canManage63(),ret=!active&&!canReserve63(p);
 return '<article class="safe-mon63"><div class="safe-mon-art63">'+spr(p,1.1)+'</div><div><b>'+esc(DB[p.n]?.name||'Pokémon')+(p.shiny?' ✧':'')+'</b><small>Nv. '+p.lv+' · '+p.hp+'/'+maxhp(p)+' PV · IV '+ivPercent13(p)+'%</small>'+hp(p)+'</div><div class="safe-mon-controls63">'+
 (active?'<button data-act="active" data-uid="'+esc(p.uid)+'" '+(disabled||state.active===p.uid||p.hp<=0?'disabled':'')+'>Líder</button><button data-act="deposit" data-uid="'+esc(p.uid)+'" '+(disabled||state.team.length<=1||state.box.length>=1000?'disabled':'')+'>Depositar</button>':'<button data-act="withdraw" data-uid="'+esc(p.uid)+'" '+(disabled||ret||state.team.length>=6?'disabled':'')+'>Adicionar</button><button data-act="swap63" data-uid="'+esc(p.uid)+'" '+(disabled||ret?'disabled':'')+'>Trocar</button>')+
 '<button data-act="details" data-uid="'+esc(p.uid)+'">Ficha</button></div></article>';
}
function safeTeam63(){
 const query=teamSafeQuery63.trim().toLowerCase(),ctx92=typeof pcContext92==="function"?pcContext92():null,pool=state.box.filter(p=>DB[p.n]&&(typeof matchesName88==="function"?matchesName88(p,query):DB[p.n].name.toLowerCase().includes(query))&&(!ctx92||pcMatch92(p,ctx92,true)));if(ctx92)pcSort92(pool,teamSort,ctx92);const pages=Math.max(1,Math.ceil(pool.length/12));teamSafePage63=Math.max(0,Math.min(pages-1,teamSafePage63));if(ctx92)ctx92.visible140=pool.slice(teamSafePage63*12,teamSafePage63*12+12).map(p=>p.uid);
 return '<div class="safe-team63"><section class="safe-head63"><div><div class="eyebrow">EQUIPE / PC · MODO COMPATÍVEL</div><h1>Organizar companheiros</h1><p>Acesso alternativo, preservando o mesmo save.</p></div><button data-act="teamNormal63">Tentar visual completo</button></section>'+teamNotice63()+
 (teamError63?'<p class="safe-diagnostic63">Diagnóstico: '+esc(teamError63)+'</p>':'')+
 '<section class="card"><div class="cardhead"><h2>Equipe ativa</h2><span class="pill">'+state.team.length+'/6</span></div><div class="safe-grid63">'+state.team.map(p=>safeMon63(p,true)).join('')+'</div></section><section class="card"><div class="cardhead"><h2>PC · Reserva</h2><span class="pill">'+state.box.length+'</span></div><form id="safeSearchForm63"><label>Pesquisar Pokémon <input id="safeSearch63" value="'+esc(teamSafeQuery63)+'" placeholder="Nome do Pokémon"></label><button type="submit">Buscar</button></form>'+(ctx92?pcControls92(ctx92,pool.length,true):'')+'<div class="safe-grid63">'+(pool.slice(teamSafePage63*12,teamSafePage63*12+12).map(p=>safeMon63(p,false)).join('')||'<p>Nenhum Pokémon encontrado.</p>')+'</div><div class="controls"><button data-act="safePage63" data-n="-1" '+(teamSafePage63===0?'disabled':'')+'>Anterior</button><span>'+String(teamSafePage63+1)+' / '+pages+'</span><button data-act="safePage63" data-n="1" '+(teamSafePage63+1>=pages?'disabled':'')+'>Próxima</button></div></section></div>';
}
const team63Base=team;team=function(){
 if(teamSafe63)return safeTeam63();
 try{
  let h=team63Base();
  if(typeof h!=='string'||!h.includes('data-drop="team"'))throw new Error('Painel de equipe incompleto');
  h=h.replace(/<section class="team-notice46">[\s\S]*?<\/section>/,teamNotice63());
  return '<div class="team-tools63"><button data-act="teamSafe63">Modo compatível</button><small>Se o painel não carregar, use o modo alternativo.</small></div>'+h;
 }catch(err){teamError63=teamErrorLabel63(err);teamSafe63=true;return safeTeam63();}
};
function openTeam63(){
 if(!state?.team?.length)return false;
 teamReturn46=false;clearTimeout(teamReturnTimer46);teamReturnTimer46=null;clearTimeout(timer);timer=null;state.settings.chain=false;state.journey.paused=true;tab='team';
 // Save the existing state with normal pause semantics; no reset or new data.
 try{save();}catch(err){teamError63=teamErrorLabel63(err);}
 try{render();}catch(err){teamError63=teamErrorLabel63(err);teamSafe63=true;document.body.dataset.view='team';const main=$('main');if(main)main.innerHTML=safeTeam63();const right=$('right');if(right)right.innerHTML='';document.querySelectorAll('.navbtn').forEach(b=>b.classList.toggle('active',b.dataset.tab==='team'));}
 if((state.battle||typeof recoveryActive90==='function'&&recoveryActive90())&&typeof resumeJourney66==='function')schedule();
 return true;
}
document.addEventListener('click',e=>{
 const target=e.target?.closest?.('[data-tab="team"]');
 if(!target||target.disabled)return;
 e.preventDefault();e.stopImmediatePropagation();openTeam63();
},true);
document.addEventListener('submit',e=>{if(e.target?.id!=='safeSearchForm63')return;e.preventDefault();teamSafeQuery63=String($('safeSearch63')?.value||'').slice(0,80);teamSafePage63=0;openTeam63();});
const reserveCard63Base=monCard;monCard=function(p,inTeam){
 const h=reserveCard63Base(p,inTeam);if(inTeam)return h;
 return h.replace('<div class="mon-actions">','<div class="mon-actions"><button class="swap-button63" data-act="swap63" data-uid="'+esc(p.uid)+'" '+(!canManage63()||!canReserve63(p)?'disabled':'')+'>Trocar</button>');
};
function swapPrompt63(uid){
 const p=state.box.find(x=>x.uid===uid);if(!canManage63()||!canReserve63(p))return false;pendingSwap63=uid;
 showModal('<section class="swap63"><h2>Trocar '+esc(DB[p.n].name)+'</h2><p>Escolha o Pokémon da equipe que irá para o PC. Ambos mantêm nível, itens, PV e atributos.</p><div class="safe-grid63">'+state.team.map(q=>'<button data-act="swapConfirm63" data-uid="'+esc(q.uid)+'">'+spr(q,.9)+'<b>'+esc(DB[q.n].name)+'</b><small>Nv. '+q.lv+' · '+q.hp+' PV</small></button>').join('')+'</div><button data-act="cancel">Cancelar</button></section>');return true;
}
function swapConfirm63(uid){
 if(!canManage63()||!pendingSwap63)return false;
 const ti=state.team.findIndex(p=>p.uid===uid),bi=state.box.findIndex(p=>p.uid===pendingSwap63),incoming=state.box[bi],outgoing=state.team[ti];
 if(ti<0||bi<0||!canReserve63(incoming))return false;
 state.team[ti]=incoming;state.box[bi]=outgoing;if(state.active===outgoing.uid)state.active=(incoming.hp>0?incoming:state.team.find(p=>p.hp>0)||incoming).uid;
 pendingSwap63=null;closeModal();commit();return true;
}
const schedule63Base=schedule;schedule=function(){
 const result=schedule63Base();
 // If finishing an encounter interrupted by a priority capture without stock, return to PC with an explicit choice instead of leaving the player stranded.
 if(teamReturn46&&state.battle?.paused&&state.captureRules16?.awaitingStock&&!busy){teamReturn46=false;clearTimeout(timer);timer=null;tab='team';state.settings.chain=false;state.journey.paused=true;save();render();}
 return result;
};
const action63Base=action;action=function(el){
 const a=el.dataset.act;
 if(a==='teamSafe63'||a==='teamNormal63'){teamSafe63=a==='teamSafe63';if(!teamSafe63)teamError63='';openTeam63();return;}
 if(a==='safePage63'){teamSafePage63+=Number(el.dataset.n)||0;openTeam63();return;}
 if(a==='swap63'){swapPrompt63(el.dataset.uid);return;}
 if(a==='swapConfirm63'){swapConfirm63(el.dataset.uid);return;}
 if(a==='finishSkip63'){
  if(!state.battle||busy||!state.captureRules16.awaitingStock)return;
  if(!confirm('Você vai dispensar a captura deste Pokémon para concluir o confronto. Deseja continuar?'))return;
  state.battle.skipCapture24=true;state.battle.paused=false;state.captureRules16.awaitingStock=false;
  return action63Base({dataset:{act:'finishForTeam46'}});
 }
 if(a==='finishForTeam46'&&!state.battle&&!busy){state.captureRules16.awaitingStock=false;return openTeam63();}
 if(a==='cancel')pendingSwap63=null;
 // Keep the fallback stable when edits invoke commit/render.
 return action63Base(el);
};
const settings63Base=settings;settings=function(){return settings63Base().replace(/Gameplay Híbrido 0\.62\.0[^<]*/,'Gameplay Híbrido 0.63.0 · acesso à Equipe/PC e modo compatível.');};
if(state.team.length)render();
