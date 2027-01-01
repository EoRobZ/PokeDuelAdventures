'use strict';
// Candidate and active-private effects, no changes to existing move meanings.
(function(){
 const trial=m=>!!m&&(window.PokemonLacosDev184Enabled===true||window.PokemonLacosJohtoMoves234===true)&&Object.hasOwn(JOHTO_MOVE_CANDIDATES199,m.id)&&(!MOVE_DB_12[m.id]||m.johtoOnly234===true);
 function hazeBenefit(a,e){const u=battleStages11(a),v=battleStages11(e);return Object.keys(freshBattleStages12().ally).reduce((n,k)=>n+(Number(v[k])||0)-(Number(u[k])||0),0);}
 function weatherAvailable(w){return !!state.battle&&state.battle.weather!==w;}
 function weatherFor(m){return m.id==='sandstorm'?'Areia':m.id==='sunny-day'?'Sol':'Chuva';}
 function weatherMove(m){return ['rain-dance','sunny-day','sandstorm'].includes(m.id);}
 const oldCan=canUseMove11;canUseMove11=function(a,e,m){
  if(trial(m)&&m.id==='haze')return !!state.battle&&hazeBenefit(a,e)>0;
  if(trial(m)&&weatherMove(m))return weatherAvailable(weatherFor(m));
  return oldCan(a,e,m);
 };
 const oldScore=score39;score39=function(a,e,m,mode,c){
  if(trial(m)&&m.id==='haze')return canUseMove11(a,e,m)?Math.min(.85,hazeBenefit(a,e)*.12):0;
  if(trial(m)&&weatherMove(m)){if(!weatherAvailable(weatherFor(m)))return 0;if(m.id==='sandstorm'){const immune=p=>/[RTM]/.test(DB[p.n].code);return immune(a)&&!immune(e)&&a.hp>maxhp(a)*.5?.38:0;}const type=m.id==='sunny-day'?'F':'W',w=getMoves(a).filter(x=>x.category!=='status'&&x.t===type),op=getMoves(e).filter(x=>x.category!=='status'&&x.t===type);return w.length>op.length&&a.hp>maxhp(a)*.55?.36:0;}
  const v=oldScore(a,e,m,mode,c);return trial(m)&&m.id==='rest'&&v>0?v*.62:v;
 };
 function expire(b){
  if(!b?.weather235)return false;
  if(b.turn>=b.weather235.until){b.weather=b.weather235.prior;delete b.weather235;return true;}
  return false;
 }
 const beforeSchedule=schedule;schedule=function(...a){if(state.battle&&!busy&&expire(state.battle))addLog('O clima invocado terminou.');return beforeSchedule(...a);};
 const beforeAttack=attack;attack=function(...a){
  if(state.battle&&!busy&&expire(state.battle))addLog('O clima invocado terminou.');
  return beforeAttack(...a);
 };
 const before=hit;hit=function(a,e,t,power,name,m,...rest){
  if(!trial(m))return before(a,e,t,power,name,m,...rest);
  if(m.id==='haze'){
   if(state.battle){state.battle.stages=freshBattleStages12();addLog('A névoa negra dissipou todas as alterações de atributos.');}
   return {d:0,m:1,critical:false};
  }
  if(weatherMove(m)){
   const target=weatherFor(m);if(weatherAvailable(target)){const b=state.battle;b.weather235={prior:b.weather235?.prior||b.weather||weather(),until:(b.turn||0)+4,kind:target};b.weather=target;addLog(target==='Areia'?'Uma tempestade de areia tomou a arena por cinco rodadas.':target==='Sol'?'O sol se intensificou por cinco rodadas.':'Começou a chover! A chuva dura cinco rodadas.');}
   return {d:0,m:1,critical:false};
  }
  const hp=a.hp,priorStatus=a.status?.kind,out=before(a,e,t,power,name,m,...rest);
  if(m.id==='rest'&&a.hp>hp){a.status={kind:'sleep',turns:2};ensureProfile();if(priorStatus&&priorStatus!=='sleep')state.profile.metrics.statusCured++;state.profile.metrics.statusApplied++;addLog(DB[a.n].name+' adormeceu para se recuperar.');}
  if(m.id==='constrict'&&out?.d>0&&out.m>0&&e.hp>0&&Math.random()<.1)applyStages11(a,e,{stages:{target:'foe',spe:-1}});
  return out;
 };
 const norm=normalize;normalize=function(s){const out=norm(s),b=out.battle,x=b?.weather235;
  if(x&&(!['Sol','Nublado','Chuva'].includes(x.prior)||!Number.isInteger(x.until)||x.until<0||x.until>(b.turn||0)+4||!['Chuva','Sol','Areia'].includes(b.weather)||(x.kind&&x.kind!==b.weather)))delete b.weather235;
  return out;
 };
})();
