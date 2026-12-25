'use strict';
// Friendship is stored on each individual monster, not on the species or team slot.
const Companion16=(()=>{
 const STEPS_PER_POINT=20;
 const labels=["HP","Ataque","Defesa","Ataque especial","Defesa especial","Velocidade"];
 let toastTimer;
 let trail=null,lastPartner=null,lastMap=-1,lastPlayer=null,serial=0,markup='',horizontal='left';
 const clamp=m=>Math.max(0,Math.min(Number.MAX_SAFE_INTEGER,Math.floor(Number(m?.friendSteps)||0)));
 const points=m=>Math.floor(clamp(m)/STEPS_PER_POINT);
 const tier=m=>points(m)>=3000?'Laço eterno':points(m)>=1000?'Inseparáveis':points(m)>=500?'Lealdade profunda':points(m)>=100?'Amigos fiéis':points(m)>=25?'Amigos':'Primeiros passos';
 function nextMark(m){if(!Number.isSafeInteger(m.bondNext225)||m.bondNext225<1)m.bondNext225=800+Math.floor(Math.random()*401);return m.bondNext225;}
 function notify(text){let e=document.getElementById('bond-toast225');if(!e){e=document.createElement('div');e.id='bond-toast225';e.className='bond-toast225';e.setAttribute('role','status');document.body.append(e);}e.textContent=text;e.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>e.hidden=true,6000);if(typeof Audio222!=='undefined')Audio222.play('level');}
 function advance(m){if(!m||m.hp<=0)return;const next=nextMark(m);const previous=points(m);m.friendSteps=clamp(m)+1;if(points(m)!==previous)Memories25.bond(m,previous,points(m));if(points(m)<next)return;const choices=m.iv.map((v,i)=>v<31?i:-1).filter(i=>i>=0);m.bondLast225=points(m);m.bondMilestones225=(Number(m.bondMilestones225)||0)+1;m.bondNext225=points(m)+800+Math.floor(Math.random()*401)+Math.min(1200,(m.bondMilestones225-1)*150);if(!choices.length)return;const i=choices[Math.floor(Math.random()*choices.length)];m.iv[i]++;syncHP(m);Memories25.iv(m,i,'Laço de amizade');notify(`♥ Vínculo fortalecido! ${species[m.id].name} ganhou +1 IV em ${labels[i]} (${m.iv[i]}/31).`);}
 function progress(m){if(!m)return 0;const next=nextMark(m),last=Number(m.bondLast225)||0;return Math.max(0,Math.min(100,100*(points(m)-last)/Math.max(1,next-last)));}
 function refreshReadout(m){const score=points(m),pct=progress(m),select=$('companion-select16');const optionMarkup='<option value="">Sem companheiro</option>'+S.team.map((q,i)=>`<option value="${i}">${q.shiny?'✦ ':''}${species[q.id].name} · Nv. ${q.lv} · ${points(q).toLocaleString('pt-BR')} pts</option>`).join('');if(optionMarkup!==markup){select.innerHTML=optionMarkup;markup=optionMarkup;}const selected=m?String(S.team.indexOf(m)):'';if(select.value!==selected)select.value=selected;$('friend-tier16').textContent=m?tier(m):'Sem parceiro';$('friend-score16').textContent=score.toLocaleString('pt-BR')+' pts';$('friend-meter16').setAttribute('aria-valuenow',String(Math.round(pct)));$('friend-meter16').firstElementChild.style.width=pct+'%';$('friend-detail16').textContent=m?`${clamp(m)%STEPS_PER_POINT}/${STEPS_PER_POINT} passos até o próximo ponto. ${m.iv.every(v=>v>=31)?'Potencial perfeito!':'Vínculo pode fortalecer um atributo.'}`:'Escolha um Pokémon da equipe para acompanhar você.';}
 function identify(){const ids=new Set();for(const m of [...S.team,...S.reserve,...(S.training225?.m?[S.training225.m]:[])]){if(typeof m.friendUid!=='string'||!m.friendUid||ids.has(m.friendUid)){do{m.friendUid='p-'+Date.now().toString(36)+'-'+(++serial).toString(36)}while(ids.has(m.friendUid));}ids.add(m.friendUid);m.friendSteps=clamp(m);nextMark(m);}}
 function partner(){return S.team.find(m=>m.friendUid===S.companionUid)||null;}
 function isPartner(m){return !!m&&m===partner();}
 function resetTrail(){trail=null;lastMap=-1;lastPlayer=null;if(S.facing==='left'||S.facing==='right')horizontal=S.facing;}
 function reconcile(){identify();let m=partner();if(!m&&S.companionUid!==null){m=S.team[S.active]||S.team[0]||null;if(m)S.companionUid=m.friendUid;}if(lastPartner!==m?.friendUid){resetTrail();lastPartner=m?.friendUid;}return m;}
 function face(dx){if(dx)horizontal=dx>0?'right':'left';facePokemon($('companion-sprite16'),horizontal);}
 function place(x,y,animate=true){const el=$('companion-layer16');if(!el)return;el.classList.toggle('snap16',!animate);el.style.left=`${(x+.5)/W*100}%`;el.style.top=`${(y+.94)/H*100}%`;if(!animate){void el.offsetWidth;el.classList.remove('snap16');}}
 function initial(){const d={up:[0,1],down:[0,-1],left:[1,0],right:[-1,0]}[S.facing]||[0,-1];for(const [dx,dy] of [d,[0,1],[-1,0],[1,0],[0,-1]])if(pass(S.x+dx,S.y+dy))return{x:S.x+dx,y:S.y+dy};return null;}
 function visible(){return !!(S.mode&&S.team.length&&!B&&$('starter').hidden&&$('interior').hidden&&$('rpg-overlay').hidden&&$('evolution').hidden);}
 function frame(){const el=$('companion-layer16');if(!el)return;const m=partner();const show=!!m&&visible();if(!show){el.hidden=true;return;}if(lastMap!==S.map||!trail||lastPlayer&&Math.abs(lastPlayer.x-S.x)+Math.abs(lastPlayer.y-S.y)>1){trail=initial();lastMap=S.map;if(trail){face(S.x-trail.x);place(trail.x,trail.y,false);}}lastPlayer={x:S.x,y:S.y};el.hidden=!trail;}
 function step(x,y){const m=reconcile();if(!m)return;advance(m);refreshReadout(m);const old=trail;face(old?x-old.x:S.x-x);trail={x,y};lastMap=S.map;lastPlayer={x:S.x,y:S.y};place(x,y,!!old&&Math.abs(old.x-x)+Math.abs(old.y-y)<=1);}
 function cross(){const m=reconcile();if(m)advance(m);resetTrail();}
 function update(){const select=$('companion-select16');if(!select)return;const m=reconcile(),html='<option value="">Sem companheiro</option>'+S.team.map((q,i)=>`<option value="${i}">${q.shiny?'✦ ':''}${species[q.id].name} · Nv. ${q.lv} · ${points(q).toLocaleString('pt-BR')} pts</option>`).join('');if(html!==markup){select.innerHTML=html;markup=html;}select.value=m?String(S.team.indexOf(m)):'';select.disabled=!!B||!S.team.length;refreshReadout(m);
 const img=$('companion-sprite16');if(m){PokemonScale231.map($('companion-layer16'),m,W,H);img.dataset.pokemon=m.id;img.classList.toggle('shiny-sprite',!!m.shiny);setSprite(img,m.id);face(0);}else{delete img.dataset.pokemon;img.removeAttribute('src');}frame();
 }
 function choose(m){if(B||(m!==null&&!S.team.includes(m)))return false;identify();S.companionUid=m?m.friendUid:null;resetTrail();updateGame16();return true;}
 document.getElementById('companion-select16').addEventListener('change',e=>{const m=e.target.value===''?null:S.team[Number(e.target.value)];choose(m);});
 function updateGame16(){ // Invoke the existing game HUD and save, not a separate state store.
  if(typeof window.update==='function')window.update();
  if(typeof window.save==='function')window.save();
 }
 return {points,tier,progress,advance,isPartner,choose,update,step,cross,frame,resetTrail};
})();
