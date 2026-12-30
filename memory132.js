window.prototypeGames132=window.prototypeGames132||[];
'use strict';
// Memória da Clefairy — standalone prototype, points are local to this session.
window.prototypeGames132.push({
  id:'memory',title:'Memória da Clefairy',tag:'MEMÓRIA',
  desc:'Siga as joias luminosas do jardim encantado e repita a sequência. A cada rodada, uma nova luz se junta ao desafio.',
  controls:'Toque nas quatro joias ou use as teclas 1, 2, 3 e 4. Não existe limite de tempo para responder.',
  art:'forest',
  mount(root,ctx){
    const symbols=[
      {name:'Lua',colour:'#e6d1ff',tone:'#7353bb',light:'#fff6ec',dark:'#4a2f8b',frame:'M60 8 76 14 91 25 103 43 108 60 101 80 90 96 73 106 60 112 43 106 25 96 15 79 8 60 16 39 30 21 43 13Z',
       jewel:'M76 20C48 23 37 49 45 69C54 91 77 96 94 79C83 105 48 105 29 83C13 63 24 34 43 24C53 17 65 17 76 20Z',
       facet:'M76 20C48 23 37 49 45 69C54 91 77 96 94 79C83 100 55 96 41 77C24 55 41 26 76 20Z',
       detail:'<path d="M79 25 82 34 91 37 82 40 79 49 76 40 67 37 76 34Z" fill="#fff3bb" stroke="#e9c28b" stroke-width="1.6"/><path d="M95 52 97 57 102 59 97 61 95 66 93 61 88 59 93 57Z" fill="#eacfff"/>'},
      {name:'Estrela',colour:'#ffe3a2',tone:'#b07827',light:'#fff9ca',dark:'#9f5718',frame:'M60 6 75 18 94 17 96 37 113 49 104 66 108 85 88 94 77 110 60 104 43 110 32 94 12 85 16 66 7 49 24 37 26 17 45 18Z',
       jewel:'M60 17 74 46 106 51 82 73 87 105 60 90 33 105 38 73 14 51 46 46Z',
       facet:'M60 17 60 63 46 46 14 51 60 63 38 73 33 105 60 63 60 90 87 105 60 63 82 73 106 51 60 63 74 46Z',
       detail:'<path d="M48 47 60 21 61 60 21 53Z" fill="#ffffff" opacity=".23"/><path d="M62 64 81 74 84 97 62 88Z" fill="#9c4c14" opacity=".3"/>'},
      {name:'Coração',colour:'#ffd0e7',tone:'#b6477c',light:'#fff1f3',dark:'#8c214d',frame:'M60 13C76 2 96 11 106 29C119 52 100 78 60 111C20 78 1 52 14 29C24 11 44 2 60 13Z',
       jewel:'M60 101 24 65C3 43 31 17 49 35L60 46 71 35C89 17 117 43 96 65Z',
       facet:'M60 101 58 66 24 65 44 44 60 46 76 44 96 65 62 66Z',
       detail:'<path d="M20 49C20 33 36 31 46 42" fill="none" stroke="#fff1f4" stroke-width="4.8" stroke-linecap="round" opacity=".9"/><path d="M60 47 58 67 60 97 76 81 78 65Z" fill="#8c214d" opacity=".24"/>'},
      {name:'Cristal',colour:'#b0fff0',tone:'#257d83',light:'#f1fff5',dark:'#154d64',frame:'M60 4 89 16 108 40 108 80 89 104 60 116 31 104 12 80 12 40 31 16Z',
       jewel:'M60 14 89 32 102 65 84 89 60 107 36 89 18 65 31 32Z',
       facet:'M60 14 70 41 102 65 72 76 60 107 48 76 18 65 50 41Z',
       detail:'<path d="M60 14 50 41 48 76 60 107 36 89 18 65 31 32Z" fill="#d7fff3" opacity=".26"/><path d="M70 41 89 32 102 65 72 76 60 107 84 89 102 65Z" fill="#154d64" opacity=".26"/><path d="M60 18 67 40 60 46 53 40Z" fill="#fff" opacity=".54"/>'}
    ];
    const icon=(s,i)=>{
      const p='mem132j'+i;
      return '<svg class="mem132-art" viewBox="0 0 120 120" aria-hidden="true" focusable="false"><defs>'+
       '<linearGradient id="'+p+'metal" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#664b31"/><stop offset=".22" stop-color="#fff0c0"/><stop offset=".38" stop-color="#b69154"/><stop offset=".55" stop-color="#f6db9b"/><stop offset=".78" stop-color="#765330"/><stop offset="1" stop-color="#edcd88"/></linearGradient>'+
       '<radialGradient id="'+p+'well" cx=".35" cy=".24" r=".85"><stop stop-color="'+s.tone+'"/><stop offset=".55" stop-color="#2d2948"/><stop offset="1" stop-color="#131b2c"/></radialGradient>'+
       '<linearGradient id="'+p+'gem" x1=".12" y1=".04" x2=".9" y2=".94"><stop stop-color="'+s.light+'"/><stop offset=".34" stop-color="'+s.colour+'"/><stop offset=".64" stop-color="'+s.tone+'"/><stop offset="1" stop-color="'+s.dark+'"/></linearGradient>'+
       '</defs><path d="'+s.frame+'" fill="#0e162c" stroke="#121828" stroke-width="7" stroke-linejoin="round"/>'+
       '<path d="'+s.frame+'" fill="url(#'+p+'well)" stroke="url(#'+p+'metal)" stroke-width="4.8" stroke-linejoin="round"/>'+
       '<circle cx="60" cy="60" r="43" fill="none" stroke="#fff2cf" stroke-opacity=".22" stroke-width="1.4" stroke-dasharray="2 7"/>'+
       '<path d="M60 10 63 16 60 22 57 16Z M60 98 63 104 60 110 57 104Z" fill="#ffdf9a" stroke="#6b472a" stroke-width=".8"/>'+
       '<path d="'+s.jewel+'" fill="url(#'+p+'gem)" stroke="#171b31" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"/>'+
       '<path d="'+s.jewel+'" fill="none" stroke="'+s.light+'" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>'+
       '<path d="'+s.facet+'" fill="none" stroke="#fff" stroke-opacity=".46" stroke-width="1.3" stroke-linejoin="round"/>'+s.detail+
       '<path d="M17 60 20 64 17 68 14 64Z M103 60 106 64 103 68 100 64Z" fill="#f0d197" opacity=".92"/>'+
       '<circle cx="34" cy="19" r="1.8" fill="#fff0cf" opacity=".85"/><circle cx="87" cy="101" r="1.8" fill="#fff0cf" opacity=".8"/></svg>';
    };
    const LIMIT=12,POINTS=20,bonus=r=>30+(r-1)*10;
    root.innerHTML='<section class="mem132" aria-label="Memória da Clefairy">'+
      '<div class="mem132-stage"><div class="mem132-shade"></div><div class="mem132-glow"></div><header class="mem132-head"><span class="mem132-kicker"><i></i> JARDIM DOS SONHOS</span><span class="mem132-level">RODADA <b data-m-round>—</b> / '+LIMIT+'</span></header>'+
      '<div class="mem132-character"><span class="mem132-halo"></span><img data-m-creature alt="Clefairy"><span class="mem132-dust a">✦</span><span class="mem132-dust b">✧</span><span class="mem132-dust c">✦</span></div>'+
      '<div class="mem132-dialog" role="status" aria-live="polite"><b data-m-title>Guia da Clefairy</b><span data-m-note>Dica da IA: memorize as cores e formas antes de tocar. Repita no seu ritmo; cada acerto vale pontos, mesmo se errar depois.</span></div></div>'+
      '<div class="mem132-progress"><div><span data-m-progress>Sequência inicial · 2 luzes</span><small data-m-feedback>20 pontos por símbolo certo + bônus por rodada</small></div><div class="mem132-dots" data-m-dots aria-hidden="true"></div></div>'+
      '<div class="mem132-board" role="group" aria-label="Quatro símbolos da sequência">'+symbols.map((s,i)=>
      '<button type="button" class="mem132-symbol" data-m-symbol="'+i+'" style="--mem-color:'+s.colour+';--mem-tone:'+s.tone+'" aria-label="'+s.name+', tecla '+(i+1)+'" disabled>'+
      '<span class="mem132-key">'+(i+1)+'</span><span class="mem132-gem">'+icon(s,i)+'</span><span class="mem132-symbol-name">'+s.name+'</span></button>').join('')+'</div>'+
      '<div class="mem132-controls"><button type="button" class="mem132-start" data-m-start>Começar desafio</button><button type="button" class="mem132-retry" data-m-retry hidden>Recomeçar</button><span>12 rodadas · sem limite de resposta</span></div></section>';
    const $=q=>root.querySelector(q),stage=$('.mem132-stage'),creature=$('[data-m-creature]'),roundEl=$('[data-m-round]'),title=$('[data-m-title]'),note=$('[data-m-note]'),progress=$('[data-m-progress]'),feedback=$('[data-m-feedback]'),dots=$('[data-m-dots]'),startBtn=$('[data-m-start]'),retryBtn=$('[data-m-retry]');
    const buttons=[...root.querySelectorAll('[data-m-symbol]')],forest=ctx.asset('forest'),pic=ctx.asset('clefairy');
    if(forest)stage.style.backgroundImage='url("'+forest+'")';if(pic)creature.src=pic;else creature.hidden=true;
    let disposed=false,phase='idle',sequence=[],position=0,round=0,score=0,completeRounds=0,epoch=0,finished=false,waitingVisibility=false;
    const pending=new Set();
    function after(ms,fn){const stamp=epoch,id=setTimeout(()=>{pending.delete(id);if(!disposed&&stamp===epoch)fn();},ms);pending.add(id);return id;}
    function clear(){epoch++;for(const id of pending)clearTimeout(id);pending.clear();for(const b of buttons)b.classList.remove('lit','wrong','correct');}
    function lock(active){for(const b of buttons)b.disabled=!active;}
    function setState(next){phase=next;lock(next==='input');}
    function speak(a,b){title.textContent=a;note.textContent=b;}
    function update(){ctx.update(score,round?'Rodada '+round+'/12':'Aguardando início');roundEl.textContent=round||'—';}
    function drawDots(){
      dots.innerHTML=sequence.map((_,i)=>'<i class="'+(i<position?'done':i===position&&phase==='input'?'next':'')+'"></i>').join('');
      progress.textContent=phase==='input'?'Repita: '+position+'/'+sequence.length:phase==='playing'?'Observe · '+sequence.length+' símbolos':phase==='idle'?'Sequência inicial · 2 luzes':position+'/'+sequence.length+' símbolos';
    }
    function randomSymbol(){return Math.floor(Math.random()*symbols.length);}
    function pulse(i,cls='lit',ms=310){const b=buttons[i];b.classList.remove('lit','correct','wrong');b.classList.add(cls);after(ms,()=>b.classList.remove(cls));}
    function play(){
      clear();position=0;setState('playing');drawDots();speak('Observe as luzes…','Memorize a ordem antes de tocar.');
      feedback.textContent='Rodada '+round+' · bônus de '+bonus(round)+' pontos';
      if(document.hidden){waitingVisibility=true;return;}waitingVisibility=false;
      const on=Math.max(390,650-(round-1)*28),gap=Math.max(125,240-(round-1)*7);let i=0;
      function beat(){
        if(document.hidden){waitingVisibility=true;clear();return;}
        if(i>=sequence.length){setState('input');drawDots();speak('Sua vez!','Toque nas joias na mesma ordem. Não há relógio.');return;}
        const id=sequence[i++];buttons[id].classList.add('lit');speak('Observe: '+symbols[id].name,'Passo '+i+' de '+sequence.length);
        after(on,()=>{buttons[id].classList.remove('lit');after(gap,beat);});
      }
      after(440,beat);
    }
    function finish(won){
      if(disposed||finished)return;finished=true;setState('complete');clear();drawDots();update();
      speak(won?'Memória perfeita!':'Quase lá!',won?'Clefairy celebra todas as rodadas com você!':'Você conserva os pontos de cada símbolo acertado.');
      feedback.textContent=completeRounds+' de '+LIMIT+' rodadas completas · '+score.toLocaleString('pt-BR')+' pontos';
      startBtn.hidden=false;startBtn.textContent=ctx.ticketCost?'Jogar novamente · ₽ '+ctx.ticketCost:'Jogar novamente';retryBtn.hidden=true;
      ctx.finish(score,completeRounds+' de '+LIMIT+' rodadas concluídas'+(won?' · sequência final de 13 luzes.':' · pontos dos acertos mantidos.'));
    }
    function select(i){
      if(phase!=='input'||disposed||!Number.isInteger(i)||i<0||i>=symbols.length)return;
      if(i!==sequence[position]){
        setState('miss');pulse(i,'wrong',500);speak('Ops! Era '+symbols[sequence[position]].name+'.','Seus pontos estão seguros.');feedback.textContent='Sequência interrompida · nenhum ponto perdido';
        after(900,()=>finish(false));return;
      }
      pulse(i,'correct',230);position++;score+=POINTS;update();drawDots();feedback.textContent='Acerto! +'+POINTS+' pontos';
      if(position<sequence.length)return;
      setState('between');completeRounds++;score+=bonus(round);update();speak('Muito bem!','Rodada completa · +'+bonus(round)+' de bônus.');
      feedback.textContent='+'+(sequence.length*POINTS+bonus(round))+' pontos nesta rodada';
      after(950,()=>{if(round===LIMIT){finish(true);return;}round++;sequence.push(randomSymbol());update();play();});
    }
    function reset(){if(typeof ctx.begin==='function')return ctx.begin(resetPaid);return resetPaid();}
    function resetPaid(){clear();finished=false;waitingVisibility=false;score=0;completeRounds=0;position=0;round=1;sequence=[randomSymbol(),randomSymbol()];startBtn.hidden=true;retryBtn.hidden=false;update();play();}
    function keydown(e){if(e.repeat||e.ctrlKey||e.altKey||e.metaKey||!['1','2','3','4'].includes(e.key)||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName||''))return;if(phase==='input'){e.preventDefault();select(Number(e.key)-1);}}
    function onVisibility(){if(document.hidden&&phase==='playing'){waitingVisibility=true;clear();lock(false);}else if(!document.hidden&&waitingVisibility&&phase==='playing')play();}
    const clickHandlers=buttons.map((b,i)=>{const fn=()=>select(i);b.addEventListener('click',fn);return fn;});
    if(ctx.ticketCost){startBtn.textContent='Começar · ₽ '+ctx.ticketCost;retryBtn.textContent='Recomeçar · ₽ '+ctx.ticketCost;}
    startBtn.addEventListener('click',reset);retryBtn.addEventListener('click',reset);document.addEventListener('keydown',keydown);document.addEventListener('visibilitychange',onVisibility);update();drawDots();
    return ()=>{disposed=true;clear();lock(false);document.removeEventListener('keydown',keydown);document.removeEventListener('visibilitychange',onVisibility);buttons.forEach((b,i)=>b.removeEventListener('click',clickHandlers[i]));startBtn.removeEventListener('click',reset);retryBtn.removeEventListener('click',reset);};
  }
});
