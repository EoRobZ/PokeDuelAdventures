'use strict';
// Private Johto Wobbuffet: counterattacks require actual direct damage.
// No new enemy loader; no fake Tackle, generic fallback or invented raid damage.
(function(){
 if(window.PokemonLacosJohtoSandbox221!==true||window.PokemonLacosJohtoMoves234!==true)return;
 const scoped=(a,e)=>!!state.battle&&state.battle.region188==='johto'&&!state.battle.raid124Token&&reactiveWobb264(a)&&ownsMon79(a)&&a.uid===current()?.uid&&e.uid===state.battle.enemy.uid;
 const prior=chooseAutoMove;
 chooseAutoMove=function(a,e,side='ally'){
  const m=prior(a,e,side);
  if(!scoped(a,e)||m?.id!=='emergency-bite')return m;
  const installed=getMoves(a);
  // Never peek at the opponent's current chosen action. Prefer the response
  // matching its highest known attack; a failed prediction does no damage.
  const probable=getMoves(e).filter(x=>x.category!=='status'&&movePower74(x)>0&&mult(x.t,a)>0).map(x=>({m:x,d:estimatedDamage11(e,a,x)})).sort((x,y)=>y.d-x.d)[0];
  const preferred=probable?.m.category==='special'?'mirror-coat':'counter';
  const ready=installed.find(x=>x.id==='destiny-bond'&&canUseMove11(a,e,x)&&probable?.d>=a.hp);
  return ready||installed.find(x=>x.id===preferred)||installed.find(x=>['counter','mirror-coat','destiny-bond'].includes(x.id))||installed[0]||m;
 };
 // The damage-only raid engine already skips a participant without direct
 // damage; the isolated doubles rehearsal must likewise not invent attacks.
 const duoBase=duoAct98;
 duoAct98=function(order){
  if(reactiveWobb264(order?.a)){if(order.a.hp>0)duoLog98(duoName98(order.a)+' · golpes de resposta não disponíveis neste ensaio de duplas.');return;}
  return duoBase(order);
 };
 const pageBase=powers79;
 powers79=function(){
  const p=selectedPowerMon79(),h=pageBase();
  if(!reactiveWobb264(p))return h;
  return h.replace('</header><section class="power-guide92','</header><aside class="power-note79"><div><b>Especialista em contra-ataques</b><p>Contra-ataque devolve dano físico; Manto espelhado devolve dano especial. Sem dano direto compatível no turno, o golpe falha. As respostas funcionam em combate comum de Johto, não nas simulações de duplas ou raids atuais.</p></div></aside><section class="power-guide92');
 };
})();
