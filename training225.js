'use strict';
// Shared across city branches, stored inside the existing campaign save.
const Training225=(()=>{
 const plans={xp:{name:'Prática de combate',cost:40,ms:30*60*1000},iv:{name:'Treinamento de potencial',cost:180,ms:120*60*1000}};
 const labels=['HP','Ataque','Defesa','Ataque especial','Defesa especial','Velocidade'];
 const session=()=>S.training225||null;
 const cap=()=>Math.max(1,...S.team.filter(m=>m.hp>0).map(m=>m.lv));
 function eligible(m,kind){if(!m||m.hp<=0||!plans[kind]||S.story.stage!=='journey'||!S.team.some(q=>q.hp>0))return false;const team=S.team.includes(m);if(!team&&!S.reserve.includes(m))return false;if(team&&!S.team.some(q=>q!==m&&q.hp>0))return false;if(kind==='iv')return m.iv.some(v=>v<31);return m.lv<Math.min(100,cap());}
 function start(m,kind,now=Date.now()){const p=plans[kind];if(B||session()||!eligible(m,kind)||S.coins<p.cost)return false;
  const list=S.team.includes(m)?S.team:S.reserve,i=list.indexOf(m),wasActive=active(),oldActive=S.active,oldPartner=S.companionUid,oldCoins=S.coins;
  const ceiling=Math.min(100,cap(),m.lv+1); // at most one level, never beyond the team's current level
  const xp=Math.min(Math.max(0,xpNeeded(m.lv)-m.xp),Math.ceil(xpNeeded(m.lv)/2));
  const candidates=m.iv.map((v,i)=>v<31?i:-1).filter(i=>i>=0);
  list.splice(i,1);S.active=Math.max(0,S.team.indexOf(wasActive));if(active()?.hp<=0)S.active=S.team.findIndex(q=>q.hp>0);
  if(S.companionUid===m.friendUid)S.companionUid=null;
  S.coins-=p.cost;S.training225={m,kind,start:now,end:now+p.ms,ceiling,xp,ivIndex:kind==='iv'?candidates[Math.floor(Math.random()*candidates.length)]:null};
  if(!save()){delete S.training225;list.splice(i,0,m);S.active=oldActive;S.companionUid=oldPartner;S.coins=oldCoins;return false;}
  Companion16.resetTrail();update();clock();return true;
 }
 function finish(now=Date.now(),cancel=false){const q=session();if(B||!q||(!cancel&&now<q.end))return '';
  const m=q.m,snapshot=JSON.stringify(m),oldCaught=[...S.caught],before=species[m.id].name;let result='Sessão encerrada antes da conclusão. Sem recompensa ou reembolso.';
  if(!cancel){if(q.kind==='iv'){const i=q.ivIndex;if(Number.isInteger(i)&&i>=0&&i<6&&m.iv[i]<31){m.iv[i]++;syncHP(m);result=`${before}: +1 IV em ${labels[i]}!`;}else result='Treinamento concluído. Nenhum IV adicional disponível.';}
   else{const a=m.lv<q.ceiling?Math.min(q.xp,xpNeeded(m.lv)-m.xp):0;const r=gainXP(m,a);prepareMonster08(m);const ev=evolveLevel(m);if(!S.caught.includes(m.id))S.caught.push(m.id);result=`${before}: +${r.earned} XP${r.levels?' · Nível '+m.lv:''}${ev.length?' · '+ev.join(' '):''}.`;}}
  S.reserve.push(m);delete S.training225;if(!save()){S.reserve.pop();q.m=JSON.parse(snapshot);S.training225=q;S.caught=oldCaught;return '';}
  update();clock();msg(result+' Pokémon disponível na reserva.');return result;
 }
 let kind='xp',notice='';
 const duration=ms=>{const sec=Math.max(0,Math.ceil(ms/1000));return `${Math.floor(sec/3600)}h ${String(Math.floor(sec/60)%60).padStart(2,'0')}min ${String(sec%60).padStart(2,'0')}s`;};
 function clock(){const q=session(),el=document.getElementById('training-clock225'),status=document.getElementById('training-status225');if(status){status.textContent=q?species[q.m.id].name+' · '+(q.end>Date.now()?duration(q.end-Date.now()):'Pronto para retirar na Central'):'Nenhum Pokémon treinando. Centrais em Vila Aurora e Cidade Granito.';}if(!q||!el)return;const left=Math.max(0,q.end-Date.now());el.textContent=left?duration(left):'Pronto para retirar';const b=document.getElementById('training-collect225');if(b)b.disabled=left>0;const bar=document.getElementById('training-progress225');if(bar)bar.style.width=Math.max(0,Math.min(100,100*(1-left/(q.end-q.start))))+'%';}
 function render(c){const q=session();c.innerHTML=`<div class="training225"><header class="training-hero225"><small>VALE DOS ECOS · SERVIÇOS</small><h3>Central de Treinamento</h3><p>Um parceiro para sua jornada. Uma vaga compartilhada entre as cidades.</p><b>◈ ${S.coins} moedas</b></header><p role="status" class="training-notice225">${notice||'O treinamento ocorre enquanto você explora ou está fora do jogo. Retire seu Pokémon em qualquer Central.'}</p>${q?`<section class="training-session225"><img data-pokemon="${q.m.id}" class="${q.m.shiny?'shiny-sprite':''}" alt="${species[q.m.id].name}"><div><small>EM TREINAMENTO</small><h4>${species[q.m.id].name} · Nv. ${q.m.lv}</h4><p>${plans[q.kind].name}</p><b id="training-clock225"></b><div class="training-bar225"><i id="training-progress225"></i></div></div><button id="training-collect225">Retirar Pokémon</button><button id="training-cancel225">Encerrar sem recompensa</button></section>`:`<div class="training-plans225">${Object.entries(plans).map(([k,p])=>`<button data-training-plan="${k}" aria-pressed="${kind===k}"><small>${k==='xp'?'30 MINUTOS':'2 HORAS'}</small><strong>${p.name}</strong><span>${k==='xp'?'Até metade da XP de um nível · limite do nível da equipe':'+1 IV aleatório · máximo 31 por atributo'}</span><b>◈ ${p.cost}</b></button>`).join('')}</div><h4>Escolha um Pokémon</h4><div class="training-roster225">${[...S.team,...S.reserve].map((m,i)=>`<button data-training-mon="${i}" ${!eligible(m,kind)||S.coins<plans[kind].cost?'disabled':''}><img data-pokemon="${m.id}" class="${m.shiny?'shiny-sprite':''}" alt=""><span><b>${species[m.id].name}</b><small>Nv. ${m.lv} · ${S.team.includes(m)?'Equipe':'Reserva'}</small></span><span>Treinar</span></button>`).join('')}</div><p class="training-fine225">É preciso concluir a introdução, manter pelo menos um Pokémon consciente na equipe e pagar a sessão. O treinamento não se repete sozinho.</p>`}</div>`;
  refreshSprites();clock();c.querySelectorAll('[data-training-plan]').forEach(b=>b.onclick=()=>{kind=b.dataset.trainingPlan;notice='';render(c);});c.querySelectorAll('[data-training-mon]').forEach(b=>b.onclick=()=>{const m=[...S.team,...S.reserve][+b.dataset.trainingMon];if(!m||!confirm(`Deixar ${species[m.id].name} na Central por ${plans[kind].cost} moedas? Ele ficará indisponível até ser retirado.`))return;notice=start(m,kind)?'Sessão iniciada! Continue sua aventura.':'Não foi possível iniciar a sessão.';render(c);});if(q){$('training-collect225').onclick=()=>{notice=finish()||'A sessão ainda não terminou ou não pôde ser salva.';render(c);};$('training-cancel225').onclick=()=>{if(!confirm('Encerrar agora, sem recompensa e sem reembolso?'))return;notice=finish(Date.now(),true)||'Não foi possível encerrar.';render(c);};}}
 setInterval(clock,1000);
 return {plans,session,eligible,start,finish,render};
})();
