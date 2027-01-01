'use strict';
// 1.0.12 — Show each resolved action, including the final KO, before advancing.
// This is a short visual phase of an actual fight, never a wait between route steps.
(function(){
 let actionDepth=0,shown=null,seq=0;
 const visible=()=>tab==='adventure'&&!document.hidden;
 const pace=ms=>Math.max(160,Math.round(ms/Math.max(1,Math.min(3,Number(state.speed)||1))));
 function snapshot(b,side,actor,result,rowBefore){
   if(!b||state.battle!==b)return;
   const row=typeof decisions103!=='undefined'&&decisions103.battle===b&&decisions103.seq>rowBefore?decisions103.rows.at(-1):null;
   const id=side==='ally'?b.lastAllyMove:b.lastEnemyMove;
   const move=typeof MOVE_DB_12!=='undefined'&&MOVE_DB_12[id];
   const label=row?.name|| (result?.skipped?'Ação impedida':result?.item?ITEMS[result.item]?.name:move?.name)||'Ação de combate';
   const detail=row?.kind==='miss'?'Errou o golpe':row?.kind==='skip'?'Ação impedida por condição':row?.kind==='item'?row.detail:row?.kind==='move'?(row.actual>0?'−'+row.actual+' PV':row.detail):'';
   shown={b,enemy:b.enemy,seq:++seq,side,actor:actor?DB[actor.n]?.name:'Pokémon',label,detail,
     ko:b.enemy.hp<=0?'enemy':current()?.hp<=0?'ally':'',until:Date.now()+pace(1150)};
 }
 function clearFlags(){attackFlash=false;enemyFlash=false;allyHit=false;}
 // A timer already represents the split turn to save protection and the liveness watchdog.
 function frameHold(b,e,ms,done){
   clearTimeout(timer);timer=null;
   clearTimeout(battleActionTimer12);
   busy=true;
   const id=setTimeout(()=>{
     // A reset, import or replacement must never settle an outdated result.
     if(battleActionTimer12!==id)return;
     battleActionTimer12=null;
     if(state.battle!==b||b.enemy!==e)return;
     shown=null;clearFlags();
     done();
   },pace(ms));
   battleActionTimer12=id;
 }
 const endBase112=endBattle;
 endBattle=function(win){
   const b=state.battle;
   // Only a combat actor can request this phase. Synthetic settlement, retreat,
   // capture success, and field events keep their previous immediate behavior.
   // DEV322: a verified rare-source KO must settle within its synchronous native
   // receipt transaction. The previous deferred closure would outlive the
   // transaction, clearing the battle without its encounter receipt. All other
   // entries and all ordinary battles keep the original final-KO visual hold.
   const rareNativeSettlement=window.PokemonLacosRare322===true&&b&&((typeof hoennRareBattle322==='function'&&hoennRareBattle322(b,state))||(typeof hoennRareBattle317==='function'&&hoennRareBattle317(b,state)));
   if(actionDepth>0&&busy&&b&&visible()&&!captureFx15&&!rareNativeSettlement){
     const e=b.enemy;
     frameHold(b,e,780,()=>endBase112(win));
     return;
   }
   shown=null;
   return endBase112(win);
 };
 const performBase112=performActor12;
 performActor12=function(side,b,...args){
   const actor=side==='ally'?current():b?.enemy;
   const e=b?.enemy,existing=state.battle===b&&busy;
   const rowBefore=typeof decisions103!=='undefined'?decisions103.seq:0;
   if(!existing)return performBase112(side,b,...args);
   // Legacy pulses applied to the wrong side for the second action and
   // produced a bright strobe. The new keyed elemental effects handle hits.
   clearFlags();
   actionDepth++;
   let result;
   try{result=performBase112(side,b,...args);}
   finally{actionDepth--;}
   if(state.battle===b&&b.enemy===e){
     snapshot(b,side,actor,result,rowBefore);
     // A terminal result may have queued a hold inside performActor12.
     // Present once now that the full move/audit result exists.
     if(result?.stop&&battleActionTimer12!=null&&visible())render();
   }
   return result;
 };
 const finishBase112=finishRound12;
 finishRound12=function(b,e){
   if(state.battle===b&&b.enemy===e&&busy&&visible()&&shown?.b===b&&!captureFx15){
     frameHold(b,e,640,()=>finishBase112(b,e));
     render();
     return;
   }
   shown=null;
   clearFlags();
   return finishBase112(b,e);
 };
 const arenaBase112=arena;
 arena=function(...args){
   let h=arenaBase112(...args),f=shown;
   if(!f||state.battle!==f.b||f.enemy!==f.b.enemy||Date.now()>f.until||captureFx15)return h;
   const result=f.ko?(f.ko==='enemy'?'Adversário nocauteado':'Seu Pokémon desmaiou'):(f.detail||'');
   // Keep move feedback in the existing bottom caption; no additional element
   // over portraits, HUD, or the opponent trainer's position.
   const caption='<div class="arena-feedback112" data-fx45="feedback112-'+f.seq+'"><small>'+esc(f.actor||'Pokémon')+'</small><b>'+esc(f.label)+'</b>'+(result?'<span>'+esc(result)+'</span>':'')+'</div>';
   return h.replace(/(<div class="arena [^"]*"[^>]*>)/,'$1'+caption);
 };
 window.PokemonLacosBattleVisual112={frame:()=>shown,pace};
})();
