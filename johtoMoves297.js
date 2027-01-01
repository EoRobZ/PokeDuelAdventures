'use strict';
(function(){
 if(window.PokemonLacosJohtoSandbox221!==true||window.PokemonLacosJohtoMoves234!==true)return;
 const rev=m=>m?.johtoOnly234===true&&m.revenge297===true&&m.id==='revenge';
 const pain=m=>m?.johtoOnly234===true&&m.pain297===true&&m.id==='pain-split';
 const sun=m=>m?.johtoOnly234===true&&m.morning297===true&&m.id==='morning-sun';
 const glare=m=>m?.johtoOnly234===true&&m.glare297===true&&m.id==='glare';
 const egg=m=>m?.johtoOnly234===true&&m.egg297===true&&m.id==='egg-bomb';
 const scoped=(b,a,e)=>!!b&&b===state.battle&&b.region188==='johto'&&!b.raid124Token&&!!a&&!!e&&((a.uid===current()?.uid&&e.uid===b.enemy?.uid)||(e.uid===current()?.uid&&a.uid===b.enemy?.uid));
 const side=(a,b)=>a.uid===b.enemy?.uid?'enemy':'ally';
 const protect=(e,b)=>b.defense242?.[side(e,b)]?.protect?.until===b.turn;
 const taunt=(a,b)=>window.PokemonLacosControl250?.taunted(a,b);
 function power(a,e,b=state.battle){
  if(!scoped(b,a,e))return 60;
  window.PokemonLacosTactical249?.sync(b);
  const h=b.tactics249?.hits?.[side(a,b)];
  return h?.turn===b.turn&&h.from===e.uid&&h.to===a.uid&&h.damage>0?120:60;
 }
 function rmove(a,e,m,opts={}){const n=opts.ignoreStages?60:power(a,e);return {...m,basePower:n,power:n/100};}
 const dsetup=damageSetup74;damageSetup74=function(a,e,m,opts={}){return dsetup(a,e,rev(m)&&a&&e?rmove(a,e,m,opts):m,opts);};
 const dpreview=damagePreview74;damagePreview74=function(a,e,m,opts={}){return dpreview(a,e,rev(m)&&a&&e?rmove(a,e,m,opts):m,opts);};
 function split(a,e){const avg=Math.max(1,Math.floor((a.hp+e.hp)/2));return {a:Math.min(maxhp(a),avg),e:Math.min(maxhp(e),avg)};}
 function painLegal(a,e,b){if(!scoped(b,a,e)||a.hp<=0||e.hp<=0||taunt(a,b))return false;const q=split(a,e);return (q.a!==a.hp||q.e!==e.hp)&&(q.a<=a.hp||count125(b,'heals',a.uid)<RECOVERY_LIMIT125);}
 const can=canUseMove11;canUseMove11=function(a,e,m){return pain(m)&&scoped(state.battle,a,e)?painLegal(a,e,state.battle):can(a,e,m);};
 const score=score39;score39=function(a,e,m,mode,c){
  const b=state.battle;if(scoped(b,a,e)&&sun(m))return score(a,e,{...m,drain:-window.PokemonLacosMoves290.fraction(b.weather)},mode,c);
  if(scoped(b,a,e)&&pain(m)){if(!painLegal(a,e,b))return 0;const q=split(a,e),heal=q.a-a.hp,loss=e.hp-q.e;if(heal<0||loss<0||(heal===0&&loss===0))return 0;return Math.min(1.8,2*heal/maxhp(a)+2*loss/Math.max(1,e.hp));}
  return score(a,e,m,mode,c);
 };
 const choose=chooseAutoMove;chooseAutoMove=function(a,e,s='ally'){const m=choose(a,e,s);if(m?.id==='emergency-bite'&&scoped(state.battle,a,e))return getMoves(a).find(rev)||getMoves(a).find(egg)||m;return m;};
 const priorHit=hit;hit=function(a,e,t,p,name,m,...rest){
  const b=state.battle;if(!scoped(b,a,e))return priorHit(a,e,t,p,name,m,...rest);
  if(sun(m))return priorHit(a,e,t,p,name,{...m,drain:-window.PokemonLacosMoves290.fraction(b.weather)},...rest);
  if(pain(m)){
   if(protect(e,b)){addLog(DB[e.n].name+' bloqueou '+name+' com Proteção.');return {d:0,m:0,critical:false};}
   if(!painLegal(a,e,b)){addLog(DB[a.n].name+' não conseguiu usar '+name+'.');return {d:0,m:1,critical:false};}
   const q=split(a,e),oldA=a.hp;a.hp=q.a;e.hp=q.e;if(q.a>oldA)increment125(b,'heals',a.uid,RECOVERY_LIMIT125);
   addLog(DB[a.n].name+' dividiu os PV com '+DB[e.n].name+'.');return {d:0,m:1,critical:false};
  }
  const had=e.status,v=priorHit(a,e,t,p,name,m,...rest);
  return glare(m)&&!had&&e.status?.kind==='paralysis'?{...v,m:1}:v;
 };
 window.PokemonLacosMoves297=Object.freeze({power,split});
})();
