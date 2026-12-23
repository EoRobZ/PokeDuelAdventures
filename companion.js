'use strict';
// Friendship is stored on each individual monster, not on the species or team slot.
const Companion16=(()=>{
 const STEPS_PER_POINT=20,MAX=100,MAX_STEPS=STEPS_PER_POINT*MAX;
 let trail=null,lastPartner=null,lastMap=-1,lastPlayer=null,serial=0,markup='',horizontal='left';
 const clamp=m=>Math.max(0,Math.min(MAX_STEPS,Math.floor(Number(m?.friendSteps)||0)));
 const points=m=>Math.floor(clamp(m)/STEPS_PER_POINT);
 const tier=m=>points(m)>=100?'Vínculo máximo':points(m)>=75?'Inseparáveis':points(m)>=50?'Leais':points(m)>=25?'Amigos':'Primeiros passos';
 function identify(){const ids=new Set();for(const m of [...S.team,...S.reserve]){if(typeof m.friendUid!=='string'||!m.friendUid||ids.has(m.friendUid)){do{m.friendUid='p-'+Date.now().toString(36)+'-'+(++serial).toString(36)}while(ids.has(m.friendUid));}ids.add(m.friendUid);m.friendSteps=clamp(m);}}
 function partner(){return S.team.find(m=>m.friendUid===S.companionUid)||null;}
 function isPartner(m){return !!m&&m===partner();}
 function resetTrail(){trail=null;lastMap=-1;lastPlayer=null;if(S.facing==='left'||S.facing==='right')horizontal=S.facing;}
 function reconcile(){identify();let m=partner();if(!m&&S.companionUid!==null){m=S.team[S.active]||S.team[0]||null;if(m)S.companionUid=m.friendUid;}if(lastPartner!==m?.friendUid){resetTrail();lastPartner=m?.friendUid;}return m;}
 function face(dx){if(dx)horizontal=dx>0?'right':'left';facePokemon($('companion-sprite16'),horizontal);}
 function place(x,y,animate=true){const el=$('companion-layer16');if(!el)return;el.classList.toggle('snap16',!animate);el.style.left=`${(x+.5)/W*100}%`;el.style.top=`${(y+.94)/H*100}%`;if(!animate){void el.offsetWidth;el.classList.remove('snap16');}}
 function initial(){const d={up:[0,1],down:[0,-1],left:[1,0],right:[-1,0]}[S.facing]||[0,-1];for(const [dx,dy] of [d,[0,1],[-1,0],[1,0],[0,-1]])if(pass(S.x+dx,S.y+dy))return{x:S.x+dx,y:S.y+dy};return null;}
 function visible(){return !!(S.mode&&S.team.length&&!B&&$('starter').hidden&&$('interior').hidden&&$('rpg-overlay').hidden&&$('evolution').hidden);}
 function frame(){const el=$('companion-layer16');if(!el)return;const m=partner();const show=!!m&&visible();if(!show){el.hidden=true;return;}if(lastMap!==S.map||!trail||lastPlayer&&Math.abs(lastPlayer.x-S.x)+Math.abs(lastPlayer.y-S.y)>1){trail=initial();lastMap=S.map;if(trail){face(S.x-trail.x);place(trail.x,trail.y,false);}}lastPlayer={x:S.x,y:S.y};el.hidden=!trail;}
 function step(x,y){const m=reconcile();if(!m)return;m.friendSteps=Math.min(MAX_STEPS,clamp(m)+1);const old=trail;face(old?x-old.x:S.x-x);trail={x,y};lastMap=S.map;lastPlayer={x:S.x,y:S.y};place(x,y,!!old&&Math.abs(old.x-x)+Math.abs(old.y-y)<=1);}
 function cross(){const m=reconcile();if(m)m.friendSteps=Math.min(MAX_STEPS,clamp(m)+1);resetTrail();}
 function update(){const select=$('companion-select16');if(!select)return;const m=reconcile(),html='<option value="">Sem companheiro</option>'+S.team.map((q,i)=>`<option value="${i}">${q.shiny?'✦ ':''}${species[q.id].name} · Nv. ${q.lv} · ${points(q)}/100</option>`).join('');if(html!==markup){select.innerHTML=html;markup=html;}select.value=m?String(S.team.indexOf(m)):'';select.disabled=!!B||!S.team.length;const score=points(m);$('friend-tier16').textContent=m?tier(m):'Sem parceiro';$('friend-score16').textContent=score+' / 100';$('friend-meter16').setAttribute('aria-valuenow',String(score));$('friend-meter16').firstElementChild.style.width=(clamp(m)/MAX_STEPS*100)+'%';$('friend-detail16').textContent=m?score===MAX?'Vínculo máximo alcançado!':`${clamp(m)%STEPS_PER_POINT}/${STEPS_PER_POINT} passos até o próximo ponto. Caminhadas contam apenas para este Pokémon.`:'Escolha um Pokémon da equipe para acompanhar você.';
 const img=$('companion-sprite16');if(m){img.dataset.pokemon=m.id;img.classList.toggle('shiny-sprite',!!m.shiny);setSprite(img,m.id);face(0);}else{delete img.dataset.pokemon;img.removeAttribute('src');}frame();
 }
 document.getElementById('companion-select16').addEventListener('change',e=>{if(B)return;const m=e.target.value===''?null:S.team[Number(e.target.value)];S.companionUid=m?m.friendUid:null;resetTrail();updateGame16();});
 function updateGame16(){ // Invoke the existing game HUD and save, not a separate state store.
  if(typeof window.update==='function')window.update();
  if(typeof window.save==='function')window.save();
 }
 return {points,isPartner,update,step,cross,frame,resetTrail};
})();
