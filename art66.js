'use strict';
// 0.66 — Continuous adventure, protected edit/capture windows, illustrated recovery, reversible themes.
function postgameStop66(){
 const j=state.journey;
 return !state.battle&&state.campaign.badges===8&&state.campaign.league>=5&&j?.paused&&(j.progress===0||j.progress>=j.total);
}
function readyStock66(){
 const b=state.battle;
 return !b||!state.settings.autoCapture||b.skipCapture24||!shouldAutoCapture16(b.enemy)||((state.team.length<6||state.box.length<1000)&&!!chooseCaptureBall16(b.enemy));
}
function releaseStock66(){
 if((typeof hoennRevisitState286==='function'&&hoennRevisitState286(state)||typeof hoennFieldActive290==='function'&&hoennFieldActive290(state)))return false;
 if(!state.captureRules16?.awaitingStock||!readyStock66())return false;
 state.captureRules16.awaitingStock=false;
 if(state.battle)state.battle.paused=false;
 if(state.journey)state.journey.paused=tab==='team'||teamReturn46;
 state.settings.chain=tab!=='team'&&!teamReturn46;
 addLog('Suprimentos disponíveis. Jornada retomada automaticamente.');
 save();render();return true;
}
// DEV332: the actual region-arrival checkpoint is paused, with no encounter,
// zero progression, no badge and untouched route wins. Auto-resume is not
// user intent at this boundary. Once started explicitly, ordinary idle resumes.
function johtoArrivalWait332(s=state){return !!(window.PokemonLacosJohtoBoot332===true&&sandboxRegion221(s)&&!s.battle&&s.campaign?.badges===0&&s.campaign?.league===0&&s.journey?.stageKey==='gym:0'&&s.journey.progress===0&&s.journey.paused===true&&s.settings.chain===false&&Object.values(s.routeWins||{}).every(x=>x===0));}
function resumeJourney66(){
 if(johtoArrivalWait332())return;
 if(window.PokemonLacosDuel298===true&&(state?.hoenn260?.chapter299?.duel298||(state?.hoenn260?.chapter299?.gymClear?.format==='double-2x2'&&!(typeof hoennWallace301==='function'&&hoennWallace301(state)))))return;
 if((typeof hoennRevisitState286==='function'&&hoennRevisitState286(state)||typeof hoennFieldActive290==='function'&&hoennFieldActive290(state)))return;
 if(!state?.team?.length||tab==='center'||tab==='team'||teamReturn46||postgameStop66())return;
 if(state.captureRules16?.awaitingStock&&!readyStock66())return;
 if(state.captureRules16?.awaitingStock)releaseStock66();
 state.settings.chain=true;state.journey.paused=false;if(state.battle)state.battle.paused=false;
}
const scheduleBase66=schedule;
schedule=function(){
 if((typeof hoennRevisitState286==='function'&&hoennRevisitState286(state)||typeof hoennFieldActive290==='function'&&hoennFieldActive290(state)))return scheduleBase66();
 if(!state?.team?.length||busy)return scheduleBase66();
 if(state.captureRules16?.awaitingStock&&readyStock66()&&canRunJourney66())releaseStock66();
 if(state?.battle?.paused&&!state.captureRules16?.awaitingStock&&canRunJourney66())state.battle.paused=false;
 return scheduleBase66();
};
const adventureBase66=adventure;
adventure=function(){
 let h=adventureBase66();
 h=h.replace(/<button[^>]*data-act="(?:startExpedition|pauseExpedition|toggleBattlePause)"[^>]*>[\s\S]*?<\/button>/g,'');
 h=h.replace('Percurso pausado',state.captureRules16?.awaitingStock?'Proteção de captura ativa':postgameStop66()?'Campanha concluída':'Preparando próxima etapa');
 if(johtoArrivalWait332())h='<section class="card"><h2>Uma nova jornada em Johto</h2><p>Seu novo companheiro está pronto. Inicie quando quiser; o combate seguirá automaticamente.</p><button class="primary" data-act="johtoArrivalStart332">Começar jornada de Johto</button></section>'+h;
 return h;
};
const teamBase66=team;team=function(){
 const h=teamBase66();if(teamSafe63)return h;return h.replace('Encerre o confronto atual antes de alterar a equipe. Nenhum Pokémon ou progresso será apagado.','O confronto atual será concluído automaticamente. A próxima etapa aguarda a edição da equipe; ao sair, a jornada continua.')
 .replace('Você pode trocar, retirar ou depositar Pokémon.','Você pode trocar, retirar ou depositar Pokémon. A jornada será retomada assim que sair desta tela.').replace('Concluir confronto e voltar à equipe','Acompanhar confronto');
};
// Recovery uses a fixed 3:2 scene and slots anchored in its coordinate system.
// The old center-scene selectors cannot enlarge the icons or crop the station.
function centerPage66(){
 const healed=centerVisit?.phase==='healed',count=state.team.length;
 const time=Math.max(2800,Math.round(3600/state.speed));
 const xs=[67.05,70.12,73.24,76.43,79.69,82.94];
 const balls=state.team.map((p,i)=>'<span class="recovery-ball66" style="--slot-x:'+xs[i]+'%;--slot-y:51.1%;--delay:'+(180+i*145)+'ms" aria-hidden="true">'+icon65('ball',48)+'</span>').join('');
 const totalHp=state.team.reduce((n,p)=>n+p.hp,0),maxHp=state.team.reduce((n,p)=>n+maxhp(p),0);
 const cards=state.team.map(p=>'<article class="itemcard recovery-mon66">'+spr(p,1.3)+'<b>'+esc(DB[p.n].name)+'</b>'+statusBadge(p)+hp(p)+'<small>'+p.hp+'/'+maxhp(p)+' PV</small></article>').join('');
 return '<section class="card center-card center61 center66 '+(healed?'healed66':'healing66')+'" style="--recovery-time:'+time+'ms;--glow-delay:'+(count*145+650)+'ms">'+
 '<div class="center-header66"><div>'+icon65('center',43)+'<div><span class="eyebrow">POSTO DE RECUPERAÇÃO · VALE DOS ECOS</span><h1>Centro Pokémon</h1></div></div><span class="center-free66">'+icon65('check',20)+' Atendimento gratuito</span></div>'+
 '<div class="center-layout66"><div class="center-machine66" role="img" aria-label="Máquina de recuperação recebendo as Pokébolas"><img class="center-background66" src="assets/scenery/ecos66_centro_maquina.webp" alt="">'+balls+
 '<div class="healing-aura66" aria-hidden="true"></div><div class="machine-wave66" aria-hidden="true"></div><div class="center-phase66">'+icon65(healed?'check':'medicine',24)+' <b>'+(healed?'Cura concluída':'Pokébolas em recuperação')+'</b></div></div>'+
 '<div class="center-info66"><div class="recovery-copy66"><span class="eyebrow">'+(healed?'ATENDIMENTO FINALIZADO':'ATENDIMENTO AUTOMÁTICO')+'</span><h2>'+(healed?'Equipe recuperada!':'Restaurando seus companheiros')+'</h2><p>'+(healed?'Todos os PV foram restaurados e os status removidos. Retomando a jornada…':'As Pokébolas são conectadas à máquina. A energia de cura restaura a equipe sem custo.')+'</p><div class="center-health66">'+icon65('hp',23)+' <b>'+totalHp+' / '+maxHp+' PV</b><span>'+count+' Pokémon</span></div><div class="recovery-progress66" role="progressbar" aria-label="Recuperação da equipe"><i></i></div></div>'+
 '<div class="center-team recovery-team66">'+cards+'</div><div class="center-return66" role="status">'+icon65(healed?'play':'hourglass',24)+(healed?' Retomando automaticamente…':' O percurso continuará após a recuperação')+'</div></div></div></section>';
}
centerPage=centerPage66;
let theme66='night';
try{const saved=localStorage.getItem('pokemon-lacos-theme66');if(['classic','night','crimson'].includes(saved))theme66=saved;}catch(_){}
function applyTheme66(){
 document.body.dataset.theme66=theme66;
 const sheet=$('themeSheet66');if(sheet&&sheet.disabled!==(theme66!=='night'))sheet.disabled=theme66!=='night';
 const red=$('themeSheet152');if(red&&red.disabled!==(theme66!=='crimson'))red.disabled=theme66!=='crimson';
 const button=$('themeToggle66');if(button){const label={night:'Azul',classic:'Verde',crimson:'Rubi'}[theme66];button.textContent='Tema: '+label;button.title='Alternar tema visual · '+label;button.setAttribute?.('aria-label','Tema atual: '+label+'. Alternar tema visual');}
}
function setTheme66(choice){if(!['night','classic','crimson'].includes(choice))return;theme66=choice;try{localStorage.setItem('pokemon-lacos-theme66',choice);}catch(_){}applyTheme66();render();}
const settingsBase66=settings;settings=function(){
 return '<section class="card theme-panel66"><div><span class="eyebrow">IDENTIDADE VISUAL</span><h2>Escolha seu ambiente</h2><p>Mesmas ilustrações e ícones. Escolha a paleta que combina com a sua jornada.</p></div><div class="theme-choices66"><button data-act="themeChoice66" data-id="night" aria-pressed="'+(theme66==='night')+'" class="'+(theme66==='night'?'selected':'')+'"><span class="theme-swatch66 night"></span><b>Azul noturno</b><small>Azul profundo · ouro suave</small></button><button data-act="themeChoice66" data-id="classic" aria-pressed="'+(theme66==='classic')+'" class="'+(theme66==='classic'?'selected':'')+'"><span class="theme-swatch66 classic"></span><b>Verde clássico</b><small>Verde-petróleo · dourado</small></button><button data-act="themeChoice66" data-id="crimson" aria-pressed="'+(theme66==='crimson')+'" class="'+(theme66==='crimson'?'selected':'')+'"><span class="theme-swatch66 crimson"></span><b>Rubi imperial</b><small>Vermelho profundo · dourado</small></button></div></section>'+settingsBase66().replace(/Gameplay Híbrido 0\.65\.0[^<]*/,'Gameplay Híbrido 0.76.0 · atributos, dano, estratégia e atlas de tipos.');
};
const actionBase66=action;action=function(el){
 const a=el.dataset.act;
 if(a==='johtoArrivalStart332'){
  if(!johtoArrivalWait332()||busy||centerVisit||SAVE99.blocked||modalOpen128()||!valid(state))return false;
  const before=copy(state),raw=readRaw99(KEY),logs=log.slice();if(!raw||!parseSave99(raw)||!beforeReplace99())return false;
  state.settings.chain=true;state.journey.paused=false;
  try{save();const saved=parseSave99(readRaw99(KEY));if(!saved||!valid(state)||saved.settings.chain!==true||saved.journey.paused!==false||saved.journey.progress!==0||saved.battle||saved.active!==before.active)throw Error('Falha ao iniciar jornada');}
  catch(_){state=before;ledgerObject103=before;log=logs;clearTimeout(timer);timer=null;if(readRaw99(KEY)!==raw&&!preserve99(KEY,raw)){SAVE99.blocked=true;SAVE99.detail='Não foi possível preservar o progresso inicial.';}render();return false;}
  render();schedule();return true;
 }
 if(a==='themeChoice66'){setTheme66(el.dataset.id);return;}
 if(a==='themeCycle66'){setTheme66(({night:'classic',classic:'crimson',crimson:'night'})[theme66]);return;}
 if(['startExpedition','pauseExpedition','toggleBattlePause'].includes(a)){resumeJourney66();save();render();schedule();return;}
 return actionBase66(el);
};
const updateBase66=updatePanel30;updatePanel30=function(el,html,cache=true){
 const active=document.activeElement,main=el?.id==='main',restore=main&&tab!=='adventure'&&tab!=='team'&&tab!=='center'&&active?.id&&el.contains?.(active)&&/^(INPUT|TEXTAREA|SELECT)$/.test(active.tagName||'');
 const saved=restore?{id:active.id,start:active.selectionStart,end:active.selectionEnd}:null;
 const result=updateBase66(el,html,cache);
 if(saved&&active!==document.activeElement){const next=$(saved.id);next?.focus?.({preventScroll:true});if(Number.isInteger(saved.start)&&next?.setSelectionRange)try{next.setSelectionRange(saved.start,saved.end);}catch(_){}}
 return result;
};
const renderBase66=render;render=function(){
 applyTheme66();
 const result=renderBase66(),label=$('liveText66');
 if(label&&state.team.length){
  const j=state.journey,b=state.battle;
  const status=state.captureRules16?.awaitingStock?'Captura protegida · reabasteça para continuar':tab==='team'&&!b?'Edição segura da equipe · jornada continua ao sair':postgameStop66()?'Campanha concluída':b?'Jornada em andamento · '+DB[b.enemy.n].name+' · turno '+(b.turn||1):'Jornada automática · preparando próxima etapa';
  label.textContent=status+' · '+(j?.progress||0)+'/'+(j?.total||journeyLength86(stageDescriptor13()));
 }
 return result;
};
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&state?.team?.length&&tab!=='team'&&tab!=='center'){resumeJourney66();schedule();}});
if(state.team.length){resumeJourney66();save();render();schedule();}else applyTheme66();
