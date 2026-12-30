'use strict';
// Voo dos Ecos — recreational flight, isolated from campaign and progression.
(function(){
 const W=800,H=460,X=166,R=18,GRAVITY=870,FLAP=-310,DT=1/120,PIPE=64,STORE=KEY+'-flight130';
 let overlay=null,canvas=null,g=null,image=null,selected='',picked=null,mode='closed',run=null,raf=null,last=0,acc=0,sequence=0,priorFocus=null,sessionBest=0,saveWarning=false,receipt='',pendingStart=false,runId='';
 const isFlying=n=>!!DB[n]&&typeof DB[n].code==='string'&&DB[n].code.includes('V');
 let bestInfo=readBest();
 function readBest(){
  try{const d=JSON.parse(localStorage.getItem(STORE)||'null');
   if(d&&d.version===1&&Number.isSafeInteger(d.score)&&d.score>=0&&d.score<=99999&&Number.isInteger(d.n)&&isFlying(d.n)&&typeof d.shiny==='boolean')return {version:1,score:d.score,n:d.n,shiny:d.shiny};
  }catch(_){}
  return {version:1,score:0,n:0,shiny:false};
 }
 function scoreBest(){
  if(!run||!picked)return;const latest=readBest();if(latest.score>bestInfo.score)bestInfo=latest;
  if(run.score<=Math.max(bestInfo.score,sessionBest))return;
  sessionBest=run.score;
  const next={version:1,score:Math.min(99999,run.score),n:picked.n,shiny:picked.shiny};
  try{const raw=JSON.stringify(next);localStorage.setItem(STORE,raw);if(localStorage.getItem(STORE)!==raw)throw Error('write verification');bestInfo=next;saveWarning=false;}
  catch(_){saveWarning=true;}
 }
 function displayedBest(){return Math.max(bestInfo.score,sessionBest);}
 function nextRandom(r){r.seed=(Math.imul(r.seed,1664525)+1013904223)>>>0;return r.seed/4294967296;}
 function gapFor(r){return Math.max(150,188-Math.min(38,r.score*1.6));}
 function addPipe(r,x){
  const gap=gapFor(r),min=gap/2+55,max=H-gap/2-55,center=min+nextRandom(r)*(max-min);
  r.pipes.push({x,center,gap,passed:false});
 }
 function createRun(seed){
  const r={seed:seed>>>0,y:H*.48,vy:0,pipes:[],score:0,elapsed:0,dead:false};
  addPipe(r,W+45);addPipe(r,W+345);return r;
 }
 function flap(r){if(r&&!r.dead)r.vy=FLAP;}
 function step(r,dt){
  if(!r||r.dead||!Number.isFinite(dt)||dt<=0)return r;
  // Clamp frame spikes; production uses a fixed step, not frame-dependent physics.
  dt=Math.min(dt,.05);r.elapsed+=dt;r.vy+=GRAVITY*dt;r.y+=r.vy*dt;
  if(r.y-R<=0||r.y+R>=H){r.dead=true;return r;}
  const speed=195+Math.min(80,r.score*3.5);
  for(const p of r.pipes){
   p.x-=speed*dt;const top=p.center-p.gap/2,bottom=p.center+p.gap/2;
   if(X+R>p.x&&X-R<p.x+PIPE&&(r.y-R<top||r.y+R>bottom)){r.dead=true;return r;}
   if(!p.passed&&p.x+PIPE<X-R){p.passed=true;r.score=Math.min(99999,r.score+1);}
  }
  r.pipes=r.pipes.filter(p=>p.x+PIPE>-10);
  const lastPipe=r.pipes.at(-1);if(!lastPipe||lastPipe.x<W+60)addPipe(r,lastPipe?lastPipe.x+300:W+50);
  return r;
 }
 function safeSeed(){
  try{const a=new Uint32Array(1);crypto.getRandomValues(a);return a[0];}catch(_){return (Date.now()^(++sequence*2654435761))>>>0;}
 }
 function pool(){
  return [...(state.team||[]),...(state.box||[])].filter(p=>p&&isFlying(p.n)&&typeof p.uid==='string').sort((a,b)=>Number(b.shiny)-Number(a.shiny)||DB[a.n].name.localeCompare(DB[b.n].name,'pt-BR')||b.lv-a.lv||a.uid.localeCompare(b.uid));
 }
 function nameOf(p){return typeof monName88==='function'?monName88(p):DB[p.n].name;}
 function norm(v){return String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();}
 function options(query=''){
  const all=pool(),q=norm(query),shown=all.filter(p=>!q||norm(nameOf(p)+' '+DB[p.n].name+' '+p.n).includes(q)),curr=all.find(p=>p.uid===selected);
  let h='<option value="">Escolha um companheiro…</option>';
  if(curr&&!shown.some(p=>p.uid===curr.uid))h+='<option selected value="'+esc(curr.uid)+'">'+esc(nameOf(curr))+' · seleção atual</option>';
  h+=shown.map(p=>'<option '+(p.uid===selected?'selected ':'')+'value="'+esc(p.uid)+'">'+(p.shiny?'✧ ':'')+esc(nameOf(p))+(nameOf(p)!==DB[p.n].name?' ('+esc(DB[p.n].name)+')':'')+' · Nv. '+p.lv+'</option>').join('');
  return {h,shown:shown.length,total:all.length};
 }
 function node(sel){return overlay?.querySelector(sel)||null;}
 function setText(sel,v){const e=node(sel);if(e)e.textContent=String(v);}
 function updateHUD(){
  setText('[data-flight-score]',run?.score||0);setText('[data-flight-best]',displayedBest());
  setText('[data-flight-save]',saveWarning?'Recorde desta sessão; armazenamento local indisponível.':'Recorde salvo neste navegador.');
  const hint=node('[data-flight-hint]');if(hint)hint.textContent=mode==='playing'?'Toque na pista ou pressione Espaço para subir.':mode==='paused'?'Pausa do minijogo; sua jornada continua.':mode==='over'?'Fim do voo! Tente novamente.':'Passe pelos arcos, sem tocar os limites. Cada arco vale 1 ponto.';
 }
 function showStatus(next){
  mode=next;const statePanel=node('[data-flight-status]'),titleEl=node('[data-flight-title]'),textEl=node('[data-flight-desc]'),btn=node('[data-flight="start"]');
  if(statePanel){statePanel.hidden=next==='playing';statePanel.classList?.toggle('flight-ready133',next==='ready');}
  const intro=node('[data-flight-intro133]');if(intro)intro.hidden=next!=='ready';
  if(titleEl)titleEl.textContent=next==='paused'?'Respire e volte a voar':next==='over'?'Voo concluído!':'Pronto para voar?';
  if(textEl)textEl.textContent=next==='paused'?'A campanha permanece automática.':next==='over'?'Você atravessou '+(run?.score||0)+' arco(s). '+(receipt==='credited'||receipt==='duplicate'?'+1 ficha registrada!':receipt==='pending'?'Ficha aguardando confirmação do save.':receipt==='full'?'Limite de fichas alcançado.':'Não foi possível registrar a ficha.'):'Escolha seu companheiro voador e confirme o ingresso.';
  if(btn){btn.textContent=next==='paused'?'Continuar voo':next==='over'?'Voar novamente · ₽ 1.000':'Começar voo · ₽ 1.000';btn.disabled=!picked||pendingStart;}
  const pauseBtn=node('[data-flight="pause"]');if(pauseBtn)pauseBtn.disabled=next!=='playing';
  updateHUD();
 }
 function stopFrame(){if(raf!==null&&typeof cancelAnimationFrame==='function')cancelAnimationFrame(raf);raf=null;last=0;acc=0;}
 function pause(){if(mode!=='playing')return;stopFrame();showStatus('paused');draw();if(!document.hidden)node('[data-flight="start"]')?.focus?.({preventScroll:true});}
 function loadSprite(){
  image=null;if(!picked)return;
  const im=new Image();image=im;
  im.onload=()=>{if(im===image&&mode!=='closed'&&mode!=='playing')draw();};
  im.src='assets/pokemon/'+picked.n+'.png';
 }
 function choose(uid){
  const p=pool().find(q=>q.uid===uid);selected=p?.uid||'';picked=p?{uid:p.uid,n:p.n,shiny:!!p.shiny,name:nameOf(p),lv:p.lv}:null;
  const slot=node('[data-flight-preview]');if(slot)slot.innerHTML=p?spr(p,.9)+'<span><b>'+esc(nameOf(p))+'</b><small>Nv. '+p.lv+(p.shiny?' · Shiny':'')+'</small></span>':'<small>Nenhum Pokémon escolhido.</small>';
  loadSprite();const b=node('[data-flight="start"]');if(b)b.disabled=!picked;draw();
 }
 function buildOptions(){
  const select=node('[data-flight-select]');if(!select)return;
  const v=options(node('[data-flight-search]')?.value||'');select.innerHTML=v.h;select.value=selected;
  setText('[data-flight-count]',v.shown+' de '+v.total+' Pokémon voadores');
 }
 function stone(x,y,w,h,top){
  if(!g||h<=0)return;
  const col=g.createLinearGradient(x,0,x+w,0);col.addColorStop(0,'#153f4d');col.addColorStop(.18,'#3f7c77');col.addColorStop(.65,'#284f58');col.addColorStop(1,'#102e3d');
  g.fillStyle=col;g.fillRect(x,y,w,h);g.strokeStyle='#b6d0a3';g.lineWidth=2;g.strokeRect(x+1,y+1,w-2,h-2);
  g.save();g.beginPath();g.rect(x,y,w,h);g.clip();
  g.strokeStyle='#91b2a05a';g.lineWidth=1;
  for(let yy=y+22;yy<y+h;yy+=27){g.beginPath();g.moveTo(x,yy);g.lineTo(x+w,yy);g.stroke();g.beginPath();g.moveTo(x+(Math.floor(yy/27)%2?.32:.68)*w,yy-27);g.lineTo(x+(Math.floor(yy/27)%2?.32:.68)*w,yy);g.stroke();}
  g.fillStyle='#92b68a';for(let i=0;i<8;i++){const yy=y+i*38;g.beginPath();g.ellipse(x+7,yy+6,5,9,i%2?.7:-.7,0,Math.PI*2);g.fill();}
  g.restore();
  const capY=top?y+h-12:y;
  g.fillStyle='#d3c18b';g.fillRect(x-3,capY,w+6,12);g.fillStyle='#7d9278';g.fillRect(x-3,capY+3,w+6,4);
 }
 function draw(){
  if(!g)return;
  g.clearRect(0,0,W,H);
  const r=run||{y:H*.48,pipes:[{x:W*.72,center:H*.5,gap:188}],vy:0};
  for(const p of r.pipes){const top=p.center-p.gap/2,bottom=p.center+p.gap/2;stone(p.x,0,PIPE,top,true);stone(p.x,bottom,PIPE,H-bottom,false);}
  g.save();g.translate(X,r.y);g.rotate(Math.max(-.26,Math.min(.42,r.vy/1100)));
  g.fillStyle='#fff4bd35';g.beginPath();g.ellipse(0,0,26,21,0,0,Math.PI*2);g.fill();
  if(image?.complete&&image.naturalWidth>=64){
   const size=66,frame=picked?.shiny?2:0;g.imageSmoothingEnabled=false;g.shadowColor='#0b2438';g.shadowBlur=7;
   // Sprite sheets use four 64px frames; choose the front normal/Shiny frame.
   g.scale(-1,1);g.drawImage(image,frame*64,0,64,64,-size/2,-size/2,size,size);
  }else{
   g.fillStyle='#f5d282';g.beginPath();g.arc(0,0,16,0,Math.PI*2);g.fill();
   g.fillStyle='#d6e7bb';g.beginPath();g.ellipse(-14,3,15,7,-.25,0,Math.PI*2);g.fill();
  }
  g.restore();
 }
 function tick(t){
  raf=null;
  if(mode!=='playing')return;if(!overlay?.isConnected){leave();return;}
  if(!last)last=t;acc+=Math.min(.05,Math.max(0,(t-last)/1000));last=t;
  const old=run.score;
  while(acc>=DT&&!run.dead){step(run,DT);acc-=DT;}
  if(run.score!==old){scoreBest();updateHUD();}
  draw();
  if(run.dead){scoreBest();stopFrame();receipt=window.arcadeAwardFlight132?.(runId,run.score)||'failed';showStatus('over');return;}
  raf=requestAnimationFrame(tick);
 }
 function start(){
  if(!picked||mode==='playing'||pendingStart)return false;
  if(typeof requestAnimationFrame!=='function'||!g){setText('[data-flight-hint]','Seu navegador não oferece o recurso de animação necessário.');return false;}
  if(!pool().some(p=>p.uid===picked.uid)){choose('');buildOptions();return false;}
  function launch(){stopFrame();showStatus('playing');draw();raf=requestAnimationFrame(tick);canvas?.focus?.({preventScroll:true});}
  if(mode==='paused'){launch();return true;}
  const owner=overlay,uid=picked.uid,id=window.arcadeTicketId132?.();if(!id)return false;
  pendingStart=true;const button=node('[data-flight="start"]');if(button){button.disabled=true;button.textContent='Aguardando ingresso…';}
  const guard=()=>overlay===owner&&!!overlay?.isConnected&&pendingStart&&picked?.uid===uid&&pool().some(p=>p.uid===uid);
  const ok=window.arcadeBuyTicket132?.('flight',id,guard,()=>{pendingStart=false;runId=id;receipt='';choose(uid);run=createRun(safeSeed());flap(run);launch();},msg=>{pendingStart=false;showStatus(mode);setText('[data-flight-hint]',msg);});
  if(!ok&&pendingStart){pendingStart=false;showStatus(mode);}return !!ok;
 }
 function hop(){if(!overlay)return;if(mode==='playing')flap(run);else if(mode==='ready'||mode==='paused'||mode==='over')start();}
 function leave(goHome=false){
  if(!overlay)return;pendingStart=false;scoreBest();stopFrame();const old=overlay;overlay=null;canvas=null;g=null;image=null;run=null;picked=null;mode='closed';old.remove?.();if(priorFocus?.isConnected)priorFocus.focus?.({preventScroll:true});priorFocus=null;if(goHome===true&&typeof window.arcadeReturnHub132==='function')window.arcadeReturnHub132();
 }
 function open(){
  if(overlay&&!overlay.isConnected)leave();
  if(overlay){node('[data-flight="close"]')?.focus?.();return true;}
  const available=pool();if(!available.length){notify('Capture um Pokémon do tipo Voador para participar, como Pidgey ou Spearow.');return true;}
  if(!document.body||typeof document.createElement!=='function')return true;
  priorFocus=document.activeElement;selected=available.some(p=>p.uid===selected)?selected:(available.find(p=>p.uid===current()?.uid)?.uid||available[0].uid);
  overlay=document.createElement('div');overlay.className='flight130-overlay';overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');overlay.setAttribute('aria-label','Voo dos Ecos');overlay.tabIndex=-1;
  overlay.innerHTML='<section class="flight130-shell"><header class="flight130-header"><div><span class="eyebrow">PASSATEMPOS · VOO DOS ECOS</span><h2>Entre as nuvens</h2></div><button type="button" data-flight="close" aria-label="Fechar minijogo">✕ Fechar</button></header><div class="flight130-tools"><div><label for="flightSearch130">Buscar voadores</label><input id="flightSearch130" data-flight-search type="search" placeholder="Nome ou número..." autocomplete="off"><small data-flight-count></small></div><div><label for="flightSelect130">Seu companheiro voador</label><select id="flightSelect130" data-flight-select></select></div><div class="flight130-preview" data-flight-preview></div></div><div class="flight130-score"><span>PONTOS <b data-flight-score>0</b></span><span>RECORDE <b data-flight-best>0</b></span><button type="button" data-flight="pause" disabled>Pausar voo</button></div><div class="flight130-stage"><canvas width="'+W+'" height="'+H+'" tabindex="0" aria-label="Pista de voo: toque ou pressione Espaço para subir"></canvas><div class="flight130-status" data-flight-status><div><div class="flight133-intro" data-flight-intro133><img src="assets/ui/arcade132/ia.webp" alt="IA"><div class="arcade-speech132"><b>IA · Mestre dos jogos</b><p>Oi, '+esc(state.profile?.name||'treinador')+'! Toque na pista ou use Espaço para subir. Passe pelos arcos sem bater.</p></div></div><h3 data-flight-title>Pronto para voar?</h3><p data-flight-desc></p><button type="button" class="primary" data-flight="start">Começar voo</button></div></div></div><footer class="flight130-foot"><span data-flight-hint aria-live="polite"></span><small data-flight-save></small><small>Ingresso: ₽ 1.000 · 1 ficha ao concluir (zero pontos também). Fechar antes de terminar não concede ficha.</small></footer></section>';
  document.body.appendChild(overlay);canvas=node('canvas');g=canvas?.getContext?.('2d')||null;run=null;mode='ready';
  overlay.addEventListener('click',e=>{const a=e.target?.closest?.('[data-flight]')?.dataset?.flight;if(a==='close'){e.stopPropagation?.();leave(true);}else if(a==='start'){e.stopPropagation?.();start();}else if(a==='pause'){e.stopPropagation?.();pause();}});
  node('[data-flight-search]')?.addEventListener('input',buildOptions);
  node('[data-flight-select]')?.addEventListener('change',e=>{pendingStart=false;if(mode==='playing')pause();choose(e.target.value);run=null;runId='';receipt='';showStatus('ready');draw();});
  canvas?.addEventListener('pointerdown',e=>{e.preventDefault?.();e.stopPropagation?.();hop();});
  buildOptions();choose(selected);showStatus('ready');(node('[data-flight="start"]')||node('[data-flight="close"]'))?.focus?.();return true;
 }
 document.addEventListener('keydown',e=>{
  if(!overlay)return;
  if(e.key==='Escape'){e.preventDefault?.();e.stopImmediatePropagation?.();leave(true);return;}
  if(e.key==='Tab'){
   const list=[...overlay.querySelectorAll('button:not(:disabled),input,select,canvas')].filter(x=>!x.closest?.('[hidden]'));
   if(list.length&&((e.shiftKey&&document.activeElement===list[0])||(!e.shiftKey&&document.activeElement===list.at(-1)))){e.preventDefault?.();(e.shiftKey?list.at(-1):list[0]).focus?.();}
   return;
  }
  if([' ','Spacebar','ArrowUp'].includes(e.key)){
   if(['INPUT','SELECT','TEXTAREA','BUTTON'].includes(e.target?.tagName))return;
   e.preventDefault?.();e.stopImmediatePropagation?.();if(!e.repeat)hop();
  }
 },true);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
 window.addEventListener?.('pagehide',()=>leave(false));
 window.flightPanel130=function(){
  const record=readBest();if(record.score>bestInfo.score)bestInfo=record;
  const available=pool().length;
  return '<section class="flight130-panel"><div><span class="eyebrow">MICROJOGO · 1 FICHA POR PARTICIPAÇÃO</span><h2>Voo dos Ecos</h2><p>Voe com um Pokémon do tipo Voador da sua coleção e desvie dos arcos antigos. Um toque para subir, uma aventura leve para relaxar.</p><div class="flight130-panel-actions"><button class="primary" data-act="flightOpen130" '+(available?'':'disabled')+'>'+icon65('play',25)+' Abrir minigame · ₽ 1.000/partida</button><span>'+icon65('trophy',27)+' Recorde pessoal: <b>'+displayedBest()+'</b></span></div>'+(available?'<p class="muted">'+available+' Pokémon do tipo Voador disponíveis.</p>':'<p class="muted">Capture um Pokémon do tipo Voador, como Pidgey, Spearow ou Zubat, para começar.</p>')+'</div></section>';
 };
 window.flightAction130=function(el){const a=el?.dataset?.act;if(a==='flightOpen130'){open();return true;}if(a==='flightClose130'){leave(true);return true;}return false;};
 window.flightLeave130=leave;window.flightRewardStatus132=(id,code)=>{if(id===runId&&mode==="over"){receipt=code;showStatus("over");}};
 // Read-only physics helpers support deterministic regression tests without the canvas.
 window.flightPhysics130=Object.freeze({createRun,flap,step,width:W,height:H,radius:R,playerX:X,pipeWidth:PIPE,record:()=>({...bestInfo,sessionBest,saveWarning}),status:()=>({mode,active:!!overlay,raf:raf!==null})});
})();
