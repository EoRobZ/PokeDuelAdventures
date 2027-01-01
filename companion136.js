'use strict';
// Narrative expedition reward checkpoints. The original habitat quests keep their own four rewards.
(function(){
 const oldBlank=blank,oldNorm=normalize;
 function ensure(s=state){
  const old=s.companion136||{},d={schema:1,initial:initialChoice136(s),claimed:{},research:{}};
  for(const a of COMPANION_EXP136){
   const c=old.claimed?.[a.id];
   if(c&&typeof c.uid==='string'&&/^[a-z0-9]{1,100}$/.test(c.uid)&&c.n===a.n)d.claimed[a.id]={uid:c.uid,n:c.n};
   // Redundant witness protects recovered older checkpoints without inventing an ownership entry.
   const owned=historyOwned108(s).find(p=>p.companionOrigin136===a.id&&initialRoot136(p.n)===a.n||p.companionOrigin136===a.id&&!a.initial);
   if(owned&&!d.claimed[a.id])d.claimed[a.id]={uid:owned.uid,n:a.n};
  }
  for(const [n,r] of Object.entries(old.research||{}))if(DB[n])d.research[n]={level:Math.max(0,Math.min(100,Math.floor(Number(r?.level)||0))),bond:Math.max(0,Math.min(50,Math.floor(Number(r?.bond)||0)))};
  for(const p of historyOwned108(s))if(DB[p.n]){const r=d.research[p.n]||(d.research[p.n]={level:0,bond:0});r.level=Math.max(r.level,Math.min(100,p.lv||0));r.bond=Math.max(r.bond,Math.min(50,p.bond||0));}
  s.companion136=d;return d;
 }
 blank=function(){const s=oldBlank();ensure(s);return s;};
 normalize=function(s){const out=oldNorm(s);ensure(out);return out;};
 ensure(state);
 const previousSave=save;save=function(...args){ensure(state);return previousSave(...args);};
 ORIGIN_METHOD108.companion='Laço de expedição';
 const previousStamp=stampOrigin108;
 stampOrigin108=function(p,method,s=state){const out=previousStamp(p,method,s);if(method==='companion'&&out?.origin108?.method==='companion')out.origin108.verified=true;return out;};
 function received(a,s=state){return !!s.companion136?.claimed?.[a.id];}
 function complete(a,s=state){return (s.expedition106?.records?.[a.id]?.completions||0)>0;}
 function pending(a,s=state){return companionEligible136(a,s)&&complete(a,s)&&!received(a,s);}
 function step136(x,a){return Math.min(2,Math.floor(3*x.resolved/a.limit));}
 function card(a){
  const r=expRecord106(a),unlocked=expUnlocked106(a),done=received(a),ready=pending(a),active=expeditionActive106()?.id===a.id,queued=expState106().queued===a.id;
  const status=done?'LAÇO CONQUISTADO':ready?'REENCONTRO DISPONÍVEL':active?'EM EXPEDIÇÃO':queued?'PARTIDA RESERVADA':unlocked?'DISPONÍVEL':'BLOQUEADA';
  return '<article class="link136-card'+(unlocked?'':' link136-locked')+'" style="--link136-color:'+a.color+'"><div class="link136-art" style="--link136-art:url('+expArt136(a)+')"><span class="link136-badge">'+status+'</span><div class="link136-title"><small>'+a.tag+'</small><h3>'+esc(a.name)+'</h3></div></div><div class="link136-body"><div class="link136-info"><div><span class="eyebrow">COMPANHEIRO DA HISTÓRIA</span><b>'+esc(DB[a.n].name)+'</b></div>'+spr({n:a.n,shiny:false},1.3)+'</div><p>'+esc(a.description)+'</p><div class="link143-unlock"><b>'+(done?'Habitat selvagem liberado':'Habitat selvagem bloqueado')+'</b><small>'+(done?'Revisite esta expedição ou procure nas etapas raras: '+STORY_HABITATS143[a.n].map(id=>esc(routeTitle85(id))).join(' · '):'Conclua o percurso e acolha o companheiro para liberar a busca de novos exemplares e Shinies.')+'</small></div><div class="link136-meta"><span>'+a.badges+' insígnia'+(a.badges===1?'':'s')+'</span><span>'+a.limit+' encontros</span><span>Nv. '+a.levels.join('–')+'</span></div><div class="link136-meta"><span>Melhor percurso '+r.best+'/'+a.limit+'</span><span>'+(done?'Recompensa já recebida':ready?'Recompensa preservada':'Parceiro único ao concluir')+'</span></div><div class="link136-buttons">'+(ready||done?'<button class="primary" data-act="companionScene136" data-id="'+a.id+'">'+(ready?'Ver desfecho e acolher':'Rever história')+'</button>':'')+'<button '+(!ready&&!done?'class="primary" ':'')+'data-act="companionIntro136" data-id="'+a.id+'" '+(!unlocked||active||queued||expSelected106()||expConflict106()?'disabled':'')+'>'+(active?'Em percurso':queued?'Aguardando saída':unlocked?(r.completions?'Revisitar expedição':'Ver missão'):'Ainda bloqueada')+'</button></div></div></article>';
 }
 const priorPage=expeditionPage106;
 expeditionPage106=function(){
  const list=COMPANION_EXP136.filter(a=>companionEligible136(a));
  const count=list.filter(a=>received(a)).length;
  return '<section class="link136-section"><header class="link136-header"><div><span class="eyebrow">'+(sandboxRegion221(state)?'JOHTO · CRÔNICAS DOS ENCONTROS':'VALE DOS ECOS · CRÔNICAS DOS ENCONTROS')+'</span><h1>Expedições de Laços</h1><p>Histórias especiais, não capturas aleatórias. Proteja os habitats, percorra o caminho e permita que um novo amigo escolha viajar com você.</p></div><div class="link136-score"><b>'+count+'/'+list.length+'</b><small>Laços conquistados</small></div></header><div class="link136-grid">'+list.map(card).join('')+'</div><p class="muted small">As expedições do seu inicial original ficam ocultas, mesmo que ele esteja evoluído, no PC ou protegido pela história. Repetir uma visita não concede outro parceiro.</p></section>'+priorPage();
 };
 let open=null;
 function scene(a,kind,idx=0){
  if(!a||!companionEligible136(a)||kind==='end'&&!complete(a)||kind==='intro'&&!expUnlocked106(a))return false;
  open={id:a.id,kind,idx,owner:state};
  const end=kind==='end',lines=end?a.ending:[[a.intro.split(':')[0],a.intro.split(':').slice(1).join(':').trim()]];
  const [speaker,copyText]=lines[idx],last=idx===lines.length-1;
  showModal('<section class="link136-scene"><div class="link136-scene-art" style="--link136-color:'+a.color+';--link136-art:url('+expArt136(a)+')"><span class="link136-scene-kicker">'+(end?'CRÔNICA CONCLUÍDA':'CHAMADO DO VALE')+'</span><h2>'+esc(a.name)+'</h2><div class="link136-scene-mon">'+spr({n:a.n,shiny:false},2.4)+'</div><span class="link136-scene-label">'+esc(DB[a.n].name)+'</span></div><div class="link136-dialog"><b>'+esc(speaker)+'</b><p>'+esc(copyText)+'</p></div><div class="link136-scene-controls"><small>'+(end?'Cena '+(idx+1)+' de '+lines.length:a.limit+' encontros · jornada preservada')+'</small><div><button data-act="companionClose136">Fechar</button>'+(end?(!last?'<button class="primary" data-act="companionNext136">Continuar ›</button>':received(a)?'<button class="primary" data-act="companionClose136">Concluir lembrança</button>':'<button class="primary" data-act="companionClaim136" data-id="'+a.id+'">Acolher '+esc(DB[a.n].name)+'</button>'):'<button class="primary" data-act="companionStart136" data-id="'+a.id+'">Partir em expedição ›</button>')+'</div></div></section>');
  if(typeof recordExpMemory170==='function')recordExpMemory170(a,kind,idx,last);
  return true;
 }
 function claim(a){
  if(!a||!pending(a)||!open||open.owner!==state||open.id!==a.id||open.kind!=='end'||open.idx!==a.ending.length-1)return false;
  if(busy||SAVE99.blocked||!valid(state)){notify('Aguarde o fim da ação atual. O parceiro permanece à sua espera.');return false;}
  const teamSpace=state.team.length<6;if(!teamSpace&&state.box.length>=1000){notify('Equipe e PC cheios. Libere uma vaga; o laço está preservado.');return false;}
  const old=readRaw99(KEY),before=copy(state);before.battle=state.battle;
  const p=make(a.n,Math.min(a.giftLv,levelCap()),false);
  p.companionOrigin136=a.id;stampOrigin108(p,'companion',state);
  const target=teamSpace?state.team:state.box;
  try{
   target.push(p);const isNew=!state.caught.includes(p.n);caught(p.n);
   if(isNew)pushDexNotice16('species',p.n);
   state.companion136.claimed[a.id]={uid:p.uid,n:p.n};save();
   const after=parseSave99(readRaw99(KEY));
   if(!after||after.companion136?.claimed?.[a.id]?.uid!==p.uid||[...after.team,...after.box].filter(q=>q.uid===p.uid&&q.n===p.n).length!==1)throw Error('checkpoint');
  }catch(_){Object.assign(state,before);if(old&&parseSave99(old)&&readRaw99(KEY)!==old)preserve99(KEY,old);notify('Não foi possível salvar. O parceiro continua disponível.');return false;}
  open=null;closeModal();addLog(DB[p.n].name+' escolheu viajar com você · '+a.name+'.');notify(DB[p.n].name+' se uniu a você! '+(teamSpace?'Novo membro da equipe.':'Enviado ao PC.'));render();schedule();return true;
 }
 const previousFinish=finishExp106;
 finishExp106=function(){
  const x=expeditionActive106(),a=companionArea136(x?.id),out=previousFinish();
  if(out&&a&&complete(a)&&pending(a)&&expState106().last?.id===a.id&&expState106().last?.complete){
   notify(a.name+' · Novo laço disponível!');if(tab==='adventure'&&!modalOpen128())scene(a,'end');
  }
  return out;
 };
 const previousHud=expHUD106;expHUD106=function(x){
  const a=companionArea136(x?.id),h=previousHud(x);if(!a)return h;
  return h.replace('</h2>','</h2><p class="link136-objective">'+esc(a.steps[step136(x,a)])+'</p>').replace('encontros resolvidos','etapas de campo');
 };
 const previousAction=action;action=function(el){
  const d=el?.dataset||{},a=companionArea136(d.id);
  switch(d.act){
   case 'companionIntro136':return a&&!expSelected106()&&!expConflict106()&&scene(a,'intro');
   case 'companionScene136':return scene(a,'end');
   case 'companionStart136':if(!a||open?.owner!==state||open.id!==a.id||open.kind!=='intro'||!expUnlocked106(a))return false;open=null;closeModal();return requestExp106(a.id);
   case 'companionNext136':if(open?.owner!==state||open.kind!=='end')return false;{const b=companionArea136(open.id);return open.idx<b.ending.length-1&&scene(b,'end',open.idx+1);}
   case 'companionClaim136':return claim(a);
   case 'companionClose136':open=null;closeModal();schedule();return true;
   default:return previousAction(el);
  }
 };
 // Species dossier: two legitimate, permanent observations for companions
 // that cannot be captured in the wild (including restored fossils).
 const previousTasks=researchTasks102;researchTasks102=function(n,s=state){
  const tasks=previousTasks(n,s),r=s.companion136?.research?.[n]||{};
  const own=historyOwned108(s).filter(p=>p.n===n);
  const level=Math.max(r.level||0,...own.map(p=>p.lv||0)),bond=Math.max(r.bond||0,...own.map(p=>p.bond||0));
  return tasks.concat([{label:'Vivência',desc:'Crie ou treine um exemplar até Nv. 20',v:Math.min(level,20),goal:20,points:1,done:level>=20,icon:'training'},{label:'Laços',desc:'Construa 50 pontos de vínculo com um exemplar',v:Math.min(bond,50),goal:50,points:2,done:bond>=50,icon:'favorite'}]);
 };
 const priorHint=expHabitatHint106;expHabitatHint106=function(n){
  const h=priorHint(n),a=COMPANION_EXP136.find(a=>a.n===Number(n));if(!a||!companionEligible136(a))return h;
  return h+'<section class="exp106-dex-hint"><span class="eyebrow">CRÔNICA DE COMPANHEIRO</span><h3>'+esc(a.name)+'</h3><p>Conclua a expedição após '+a.badges+' insígnia'+(a.badges===1?'':'s')+'. Um parceiro por jornada.</p><button class="mini primary" data-act="exp106OpenFromDex">Ver expedições ›</button></section>';
 };
 window.PokemonLacosCompanion136={initial:initialChoice136,eligible:companionEligible136,claimed:received,pending,complete,scene};
})();
