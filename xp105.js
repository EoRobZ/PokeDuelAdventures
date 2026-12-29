'use strict';
// Alpha 1.0.5: curve for future progression. Existing levels, stats, evolutions,
// IV/EV, HP, friendship, and relative EXP are never recalculated/downscaled in migration.
const XP_CURVE105=2;
function xpNeed105(p){
 const lv=Math.max(1,Math.min(100,Math.floor(Number(p?.lv)||1)));
 return Math.round(28+lv*18+lv*lv*.085+Math.pow(Math.max(0,lv-30),2)*.23);
}
function levelCap105(s=state){
 const badges=Math.max(0,Math.min(8,Math.floor(Number(s?.campaign?.badges)||0)));
 const league=Math.max(0,Math.min(5,Math.floor(Number(s?.campaign?.league)||0)));
 // Existing gym caps are retained; gradual headroom during the League.
 return badges<8?20+badges*10:95+league;
}
function migrateXP105(s){
 if(!s||s.xpCurve105===XP_CURVE105)return s;
 for(const p of [...(s.team||[]),...(s.box||[])]){
  // Preserve the exact fractional progress (rounded to the nearest EXP unit),
  // not the historical amount, which would silently devalue old EXP.
  const legacyNeed=20+Math.max(1,p.lv)*9;
  const ratio=Math.max(0,Math.min(1,(Number(p.xp)||0)/legacyNeed));
  p.xp=Math.min(xpNeed105(p)-1,Math.round(ratio*xpNeed105(p)));
 }
 s.xpCurve105=XP_CURVE105;
 return s;
}
function xpBattleFactor105(p,enemy){
 if(!p||!enemy||!Number.isFinite(enemy.lv))return 1;
 const gap=p.lv-enemy.lv;
 // Wild or trainer several levels below the player: increasingly low yield.
 // Catch-up remains available; the original +20% underlevel bonus is not replaced.
 if(gap>=0)return Math.max(.12,1/(1+gap*.12));
 return 1+Math.min(.42,(-gap)*.025);
}
const xp105NormalizeBase=normalize,xp105BlankBase=blank,xp105GainBase=gain,xp105AwardBase=awardTeamXP;
normalize=function(s){return migrateXP105(xp105NormalizeBase(s));};
blank=function(){const s=xp105BlankBase();s.xpCurve105=XP_CURVE105;return s;};
xpNeed=xpNeed105;
// levelCap is also read by the route enemy generator. In the League its
// maximum remains at least the strongest wild encounter (95).
levelCap=function(){return levelCap105(state);};
let xp105BattleContext=null;
awardTeamXP=function(p,amount){
 const prior=xp105BattleContext;
 xp105BattleContext=state?.battle?.enemy?{enemy:state.battle.enemy,leader:p}:null;
 try{return xp105AwardBase(p,amount);}finally{xp105BattleContext=prior;}
};
gain=function(p,amount){
 if(!p||!Number.isFinite(amount)||amount<=0)return;
 const context=xp105BattleContext,cap=levelCap();
 const oldXP=p.xp,oldLevel=p.lv;
 let scaled=amount;
 if(context){
  scaled*=xpBattleFactor105(p,context.enemy);
  // A low-level reserve receives modest catch-up, not full lead EXP.
  if(p.uid!==context.leader?.uid&&context.enemy.lv-p.lv>=4){
   scaled*=1+Math.min(.30,(context.enemy.lv-p.lv)*.015);
  }
 }
 const result=xp105GainBase(p,Math.max(1,Math.floor(scaled)));
 // Preserve existing fractional EXP even if a legacy mon is already at/above
 // the current chapter cap. No banked EXP is created when a cap is reached.
 if(oldLevel>=cap&&p.lv===oldLevel&&oldXP>0)p.xp=oldXP;
 return result;
};
// Same progression page shows the chapter cap and explains preserved legacy levels.
const xp105ProgressBase=progression;
progression=function(...args){
 const cap=levelCap(),legacy=[...(state.team||[]),...(state.box||[])].filter(p=>p.lv>cap).length;
 return '<section class="card"><div class="cardhead"><div><div class="eyebrow">CURVA DE EXPERIÊNCIA</div><h2>Treine no seu ritmo</h2></div><span class="pill">Limite Nv. '+cap+'</span></div><p>Vitórias contra adversários fortes e do seu nível valem mais experiência. A reserva saudável também cresce; combates muito abaixo do seu nível rendem menos EXP. A Liga amplia o limite a cada vitória.</p>'+(legacy?'<p class="muted">Você possui '+legacy+' Pokémon acima do limite atual. Seus níveis, atributos e experiência relativa foram preservados.</p>':'')+'</section>'+xp105ProgressBase(...args);
};
migrateXP105(state);
window.PokemonLacosXP105={need:xpNeed105,cap:levelCap105,migrate:migrateXP105,factor:xpBattleFactor105};
