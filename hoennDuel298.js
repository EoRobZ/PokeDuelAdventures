'use strict';
// DEV298 private campaign doubles resolver. No auto-registration, no public unlock.
// Requires actual stage-6 mission gate supplied by chapter299. Detached resolver
// can be tested against authentic native profiles without awarding anything.
const DUEL_TEAM298=Object.freeze([[337,74],[338,74],[326,77],[344,79]]);
const DUEL_SPREAD298=Object.freeze({'earthquake':'all','surf':'all','rock-slide':'foes','razor-leaf':'foes','swift':'foes','blizzard':'foes','disarming-voice':'foes','dazzling-gleam':'foes','heat-wave':'foes','hyper-voice':'foes','explosion':'all','self-destruct':'all'});
const DUEL_UNSUPPORTED298=new Set(['sketch','counter','mirror-coat','destiny-bond','future-sight','charge','protect','detect','endure','bide','baton-pass','reflection','reflect','light-screen','rest','sleep-talk','snore','substitute','transform','metronome','mimic','copycat','disable','encore','taunt','swagger','trick','switcheroo','skill-swap','role-play','imprison','safeguard','heal-bell','aromatherapy','haze','psych-up','magic-coat','magic-room','snatch','grudge','spite','yawn','weather-ball','sunny-day','rain-dance','sandstorm','hail','reversal','flail','rollout','ice-ball','dream-eater','leech-seed','curse','perish-song','pain-split','focus-punch','solar-beam','fly','dig','dive','bounce','hyper-beam','giga-impact','blast-burn','hydro-cannon','frenzy-plant','outrage','thrash','petal-dance','pursuit','rapid-spin','facade','present','beat-up','synchronoise','assist','nature-power','secret-power','force-palm','super-fang','endeavor','fissure','horn-drill','guillotine','sheer-cold','magnitude','low-kick','grass-knot']);
const duelCopy298=x=>JSON.parse(JSON.stringify(x));
const duelEq298=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function duelRng298(seed){let x=seed>>>0;return ()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296;};}
function duelSeedValid298(x){return Number.isInteger(x)&&x>=0&&x<=0xffffffff;}
function duelSupported298(m){
 if(!m||window.PokemonLacosUnified305===true&&['revenge','pain-split','glare','morning-sun','egg-bomb'].includes(m.id)||m.effect&&!['burn','poison','sleep','freeze','paralysis','confusion','random'].includes(m.effect)||DUEL_UNSUPPORTED298.has(m.id)||m.variablePower74||m.charge282||m.reversal290||m.octa290||m.reactive264||m.noFaint282||m.weather235||m.charge||m.recharge||m.twoTurn||m.lock)return false;
 if(m.category==='status')return !!(m.stages||m.drain<0||m.effect&&['burn','poison','sleep','freeze','paralysis','confusion','random'].includes(m.effect));
 return ['physical','special'].includes(m.category)&&!!(m.fixedDamage74||movePower74(m)>0);
}
function duelEnemySource298(p,id){
 let r=hoennRow255(p.n),seen=new Set();while(r&&!seen.has(r.id)){seen.add(r.id);if(r.levelUp.some(x=>x.id===id&&x.level<=p.lv))return true;r=hoennRow255(r.evolvesFromSpeciesId);}return false;
}
function duelMoves298(p,owned){
 const a=owned?p.moves79?.equipped:getMoves(p).map(m=>m.id);
 if(!Array.isArray(a))return [];
 const learned=owned&&Array.isArray(p.moves79?.learned)?p.moves79.learned:[],natural=owned&&hoennRuntimeSpecies260(p.n)?learnedNatural79(p):null;
 return [...new Set(a)].filter(id=>duelSupported298(MOVE_DB_12[id])&&(owned?learned.includes(id)&&(!natural||natural.includes(id)):duelEnemySource298(p,id)));
}
function duelChooseSeeds298(s,seed){
 // deterministic native stats from actual campaign factory, no dummy battle.
 const original=Math.random,rng=duelRng298(seed^0xc3a59b1d),seq=uidSequence76;try{
  Math.random=rng;
  return DUEL_TEAM298.map(([n,lv],slot)=>{const p=makeCampaignOpponent30(n,lv,'gym',6);
   // Generated enemy identity is stable and distinct from the actual player.
   p.uid='duel298'+seed.toString(36)+'x'+slot+'x'+s.profile.id.replace(/[^a-z0-9]/gi,'').toLowerCase().slice(0,60);p.gender27=gender27(n,p.uid);
   return {slot,mon:duelCopy298(p),moves:duelMoves298(p,false)};
  });
 }finally{Math.random=original;uidSequence76=seq;}
}
function duelActors298(s,picks,seed){
 if(!s||s.activeRegion188!=='hoenn'||!duelSeedValid298(seed)||typeof s.profile?.id!=='string'||!Array.isArray(s.team)||s.team.length<2||s.team.length>6||!Array.isArray(picks)||picks.length!==2||picks[0]===picks[1])return null;
 if(!picks.every(uid=>s.team.some(p=>p.uid===uid&&p.hp>0)))return null;
 if(new Set(s.team.map(p=>p.uid)).size!==s.team.length)return null;
 const initialAlly=s.team.map((p,slot)=>({slot,mon:duelCopy298(p),moves:duelMoves298(p,true)})),initialEnemy=duelChooseSeeds298(s,seed);
 if(initialAlly.some(x=>x.mon.hp>0&&!x.moves.some(id=>MOVE_DB_12[id].category!=='status'))||initialEnemy.some(x=>!x.moves.some(id=>MOVE_DB_12[id].category!=='status'))||initialEnemy.some(x=>[...s.team,...(s.box||[])].some(p=>p.uid===x.mon.uid)))return null;
 const active=picks.map(uid=>initialAlly.find(x=>x.mon.uid===uid).slot);
 return {version:1,format:'double-2x2',owner:s.profile.id,stage:6,seed,picks:picks.slice(),initialAlly,initialEnemy,active,enemyActive:[0,1],pair:0,round:0,weather:'Nublado',status:'active',events:[],knockouts:[],used:[],ally:initialAlly.map(x=>({...duelCopy298(x),stages:{}})),enemy:initialEnemy.map(x=>({...duelCopy298(x),stages:{}}))};
}
function duelLiving298(d,side){return d[side+'Active']===undefined?(d.active||[]).map(i=>d.ally[i]).filter(a=>a.mon.hp>0):d[side+'Active'].map(i=>d[side][i]).filter(a=>a.mon.hp>0);}
function duelTargets298(d,side,a,m,t){const other=side==='ally'?'enemy':'ally',foes=duelLiving298(d,other),own=duelLiving298(d,side);const mode=DUEL_SPREAD298[m.id];return mode==='all'?[...foes.map(x=>[other,x]),...own.filter(x=>x!==a).map(x=>[side,x])]:mode==='foes'?foes.map(x=>[other,x]):[[other,t&&t.mon.hp>0?t:foes[0]]].filter(x=>x[1]);}
function duelOpts298(d,a,t){return {attackerStages:a.stages,defenderStages:t.stages,ignoreStages:true,ignoreCampaign:true,weather:d.weather};}
function duelDamage298(d,side,a,t,m,crit,roll,spread){
 const setup=damageSetup74(a.mon,t.mon,m,{...duelOpts298(d,a,t),critical:crit});
 if(side==='enemy'&&setup.modifiers)setup.modifiers.campaign=challengeMeta30('gym',6)[2];
 const v=damageRoll74(setup,roll);return v>0?Math.max(1,Math.floor(v*(spread?.75:1))):0;
}
function duelOrder298(d,side,a,rng){
 const foes=duelLiving298(d,side==='ally'?'enemy':'ally');let best=null;
 for(const id of a.moves){const m=MOVE_DB_12[id];for(const t of foes){let score=0;
  if(m.category==='status'){
   if(m.drain<0)score=Math.min(maxhp(a.mon)-a.mon.hp,-m.drain*maxhp(a.mon))*.55;
   else if(m.stages){const r=m.stages.target==='foe'?t:a;score=Object.entries(m.stages).filter(([k,v])=>k!=='target'&&typeof v==='number'&&Math.abs(r.stages[k]||0)<4).length*8/(1+d.round*.2);}
   else if(m.effect&&!moveStatusBlocked11(m,t.mon))score=maxhp(t.mon)*.09;
  }else{const targets=duelTargets298(d,side,a,m,t),spread=targets.length>1&&!!DUEL_SPREAD298[id];
   for(const [ts,x] of targets){const hits=Array.isArray(m.hits)?(m.hits[0]+m.hits[1])/2:(m.hits||1);
    const damage=Math.min(x.mon.hp,duelDamage298(d,side,a,x,m,false,93,spread)*hits)*moveAccuracyD74(a.mon,x.mon,m,duelOpts298(d,a,x));
    score+=(ts===side?-1.6:1)*damage;if(ts!==side&&damage>=x.mon.hp*.95)score+=x.mon.hp*.12;
   }
   if(m.recoil>0)score-=Math.min(a.mon.hp,Math.max(0,score*m.recoil))*.4;
   if(['explosion','self-destruct'].includes(id))score-=a.mon.hp*.75;
  }
  if(!best||score>best.score)best={side,slot:a.slot,move:id,target:t.slot,score,priority:movePriority12(m)};
 }}
 if(!best)return null;
 return {...best,speed:statsDamage74(a.mon,'spe')*stageD74(a.stages.spe)*(HELD27[a.mon.held27]?.spe||1)*(a.mon.status?.kind==='paralysis'?.5:1),tie:rng()};
}
function duelStatus298(p,rng){
 const st=p.status;if(!st)return 'ok';
 if(st.kind==='sleep'){st.turns=Math.max(0,(Number.isInteger(st.turns)?st.turns:1)-1);if(!st.turns)p.status=null;return 'sleep';}
 if(st.kind==='freeze'){if(rng()<.2){p.status=null;return 'ok';}return 'freeze';}
 if(st.kind==='paralysis'&&rng()<.25)return 'paralysis';
 if(st.kind==='confusion'){st.turns=Math.max(0,(Number.isInteger(st.turns)?st.turns:1)-1);if(!st.turns)p.status=null;else if(rng()<.33){p.hp=Math.max(0,p.hp-Math.max(1,Math.round(maxhp(p)*.07)));return 'confusion';}}
 return 'ok';
}
function duelApply298(p,m,rng){
 if(!m.effect||p.status||p.hp<=0)return;
 let effect=m.effect==='random'?['burn','paralysis','freeze'][Math.floor(rng()*3)]:m.effect;
 if(!moveStatusBlocked11({...m,effect},p)&&rng()<=(m.chance??1))p.status={kind:effect,turns:effect==='sleep'?1+Math.floor(rng()*2):effect==='confusion'?2+Math.floor(rng()*2):null};
}
function duelKO298(d,round,action,source){
 for(const e of d.enemy)if(e.mon.hp===0&&!d.knockouts.some(k=>k.slot===e.slot)){
  d.knockouts.push({slot:e.slot,uid:e.mon.uid,n:e.mon.n,lv:e.mon.lv,round,action,order:d.knockouts.length,hp:0,source});
 }
}
function duelRoundEngine298(prior){
 if(prior.status!=='active'||prior.round>=120)return null;
 const d=duelCopy298(prior);d.round++;
 const rng=duelRng298((d.seed^Math.imul(d.round,0x9e3779b1))>>>0);
 const orders=[...duelLiving298(d,'ally').map(a=>duelOrder298(d,'ally',a,rng)),...duelLiving298(d,'enemy').map(a=>duelOrder298(d,'enemy',a,rng))].filter(Boolean).sort((a,b)=>b.priority-a.priority||b.speed-a.speed||b.tie-a.tie);
 const events=[];
 function snap(){return [...d.ally,...d.enemy].map(x=>[x.mon.hp,x.mon.status?duelCopy298(x.mon.status):null,duelCopy298(x.stages)]);}
 for(const o of orders){
  const a=d[o.side][o.slot],other=o.side==='ally'?'enemy':'ally',foes=duelLiving298(d,other),before=snap();let reason='move',targets=[];
  if(a.mon.hp===0||!foes.length)reason='fainted-or-no-target';
  else{
   const p=a.mon,m=MOVE_DB_12[o.move],t=foes.find(x=>x.slot===o.target)||foes[0],status=duelStatus298(p,rng);
   if(o.side==='ally'&&!d.used.includes(o.slot))d.used.push(o.slot);
   if(status!=='ok')reason=status;
   else if(m.category==='status'){
    targets=[[other,t.slot]];if(rng()>moveAccuracyD74(p,t.mon,m,duelOpts298(d,a,t)))reason='miss';
    else if(m.drain<0)p.hp=Math.min(maxhp(p),p.hp+Math.max(1,Math.round(-m.drain*maxhp(p))));
    else if(m.stages){const r=m.stages.target==='foe'?t:a;targets=[[m.stages.target==='foe'?other:o.side,r.slot]];
     for(const [k,v] of Object.entries(m.stages))if(k!=='target'&&typeof v==='number')r.stages[k]=Math.max(-6,Math.min(6,(r.stages[k]||0)+v));}
    else duelApply298(t.mon,m,rng);
   }else{
    const xs=duelTargets298(d,o.side,a,m,t),spread=xs.length>1&&!!DUEL_SPREAD298[m.id];let dealt=0;
    for(const [ts,x] of xs){targets.push([ts,x.slot]);if(x.mon.hp<=0||rng()>moveAccuracyD74(p,x.mon,m,duelOpts298(d,a,x)))continue;
     const exact=window.PokemonLacosMoves282?.multi(m)===true,hits=exact?window.PokemonLacosMoves282.rollHits(rng):Array.isArray(m.hits)?m.hits[0]+Math.floor(rng()*(m.hits[1]-m.hits[0]+1)):Math.max(1,m.hits||1);let damage=0;
     for(let i=0;i<hits&&x.mon.hp>0;i++){const hit=Math.min(x.mon.hp,duelDamage298(d,o.side,a,x,m,rng()<critChance74(p,m,duelOpts298(d,a,x)),85+Math.floor(rng()*16),spread));x.mon.hp-=hit;damage+=hit;}
     dealt+=damage;if(damage){duelApply298(x.mon,m,rng);if(m.category==='physical'&&ability27(x.mon.n)==='static'&&p.hp>0&&x.mon.hp>0)duelApply298(p,{effect:'paralysis',chance:.15},rng);}
    }
    if(m.drain>0&&dealt)p.hp=Math.min(maxhp(p),p.hp+Math.round(dealt*m.drain));
    if(m.recoil>0&&dealt&&!['explosion','self-destruct'].includes(m.id))p.hp=Math.max(0,p.hp-Math.max(1,Math.round(dealt*m.recoil)));
    if(['explosion','self-destruct'].includes(m.id))p.hp=0;
   }
  }
  events.push({side:o.side,slot:o.slot,move:o.move,targets,reason,before,after:snap()});duelKO298(d,d.round,events.length-1,{side:o.side,slot:o.slot});
  if(!duelLiving298(d,'ally').length||!duelLiving298(d,'enemy').length)break;
 }
 // Native residual rates; active actors only. Replacement does not act this round.
 const before=snap();
 for(const a of [...duelLiving298(d,'ally'),...duelLiving298(d,'enemy')])if(['burn','poison'].includes(a.mon.status?.kind))a.mon.hp=Math.max(0,a.mon.hp-Math.max(1,Math.ceil(maxhp(a.mon)*(a.mon.status.kind==='poison'?.085:.0625))));
 events.push({reason:'residual',before,after:snap()});duelKO298(d,d.round,events.length-1,null);
 const liveA=d.ally.filter(x=>x.mon.hp>0),liveE=d.enemy.filter(x=>x.mon.hp>0);
 if(!liveA.length||!liveE.length||d.round===120)d.status=liveA.length&&!liveE.length?'win':!liveA.length&&liveE.length?'loss':'draw';
 else {
  d.active=d.active.filter(i=>d.ally[i].mon.hp>0);for(const a of liveA)if(d.active.length<2&&!d.active.includes(a.slot)){d.active.push(a.slot);a.stages={};}
  if(!d.enemyActive.some(i=>d.enemy[i].mon.hp>0)&&d.pair===0){d.pair=1;d.enemyActive=[2,3];}
 }
 d.events.push({round:d.round,orders:orders.map(({side,slot,move,target,priority,speed})=>({side,slot,move,target,priority,speed})),events,active:d.active.slice(),enemyActive:d.enemyActive.slice()});
 return d;
}
function duelReplay298(d,s){
 if(!d||d.version!==1||d.format!=='double-2x2'||d.stage!==6||d.owner!==s.profile?.id||!duelSeedValid298(d.seed)||!Number.isInteger(d.round)||d.round<0||d.round>120||!Array.isArray(d.initialAlly)||d.initialAlly.length!==s.team.length||!Array.isArray(d.initialEnemy)||d.initialEnemy.length!==4||!Array.isArray(d.events)||d.events.length!==d.round)return null;
 // Verify original team identity/equipment against live team (HP/status only change).
 const strip=p=>{const c=duelCopy298(p);delete c.hp;delete c.status;return c;};
 if(!d.initialAlly.every((a,i)=>a?.slot===i&&a.mon&&duelEq298(strip(a.mon),strip(s.team[i]))&&validHp73(a.mon)&&duelEq298(a.moves,duelMoves298(s.team[i],true))))return null;
 if(!duelEq298(d.initialEnemy,duelChooseSeeds298(s,d.seed)))return null;
 const draft={...s,team:d.initialAlly.map(x=>duelCopy298(x.mon))};
 let replay=duelActors298(draft,d.picks,d.seed);if(!replay)return null;
 for(let i=0;i<d.round;i++){replay=duelRoundEngine298(replay);if(!replay)return null;}
 if(!duelEq298(replay,d))return null;
 if(!replay.ally.every((a,i)=>a.mon.hp===s.team[i].hp&&duelEq298(a.mon.status,s.team[i].status)))return null;
 return replay;
}
function hoennDuelChapter298(s){return s?.hoenn260?.chapter299;}
function hoennDuelColdEnvelope298(d){
 return !!d&&d.version===1&&d.format==='double-2x2'&&d.stage===6&&typeof d.owner==='string'&&duelSeedValid298(d.seed)&&Number.isInteger(d.round)&&d.round>=0&&d.round<=120&&['active','win','loss','draw'].includes(d.status)&&d.weather==='Nublado'&&Array.isArray(d.initialAlly)&&d.initialAlly.length>=2&&d.initialAlly.length<=6&&Array.isArray(d.ally)&&d.ally.length===d.initialAlly.length&&Array.isArray(d.initialEnemy)&&d.initialEnemy.length===4&&Array.isArray(d.enemy)&&d.enemy.length===4&&Array.isArray(d.picks)&&d.picks.length===2&&d.picks[0]!==d.picks[1]&&Array.isArray(d.active)&&d.active.length<=2&&Array.isArray(d.enemyActive)&&d.enemyActive.length<=2&&Array.isArray(d.events)&&d.events.length===d.round&&d.events.every((e,i)=>e?.round===i+1&&Array.isArray(e.orders)&&e.orders.length<=4&&Array.isArray(e.events)&&e.events.length<=5)&&Array.isArray(d.knockouts)&&d.knockouts.length<=4&&Array.isArray(d.used)&&d.used.length<=6;
}
function hoennDuelShape298(s){
 const d=hoennDuelChapter298(s)?.duel298;if(d==null)return true;
 try{return window.PokemonLacosDuel298===true&&s.activeRegion188==='hoenn'&&s.campaign.badges===6&&s.campaign.league===0&&!s.battle&&!s.field192?.job&&!s.hoenn260.revisit286&&s.journey?.stageKey==='gym:6'&&s.journey.paused===true&&s.settings.chain===false&&typeof hoennTateMissionReady299==='function'&&hoennTateMissionReady299(s)&&hoennDuelColdEnvelope298(d)&&(window.PokemonLacosDuelReady298===true?!!duelReplay298(d,s):true);}catch(_){return false;}
}
function hoennDuelBegin298(s,picks,seed){
 if(window.PokemonLacosDuelReady298!==true||window.PokemonLacosDuel298!==true||typeof hoennTateGate299!=='function'||!hoennTateGate299(s)||s.battle||s.field192?.job||s.hoenn260.revisit286||s.campaign.badges!==6||hoennDuelChapter298(s)?.duel298||hoennDuelChapter298(s)?.gymClear)return null;
 const d=duelActors298(s,picks,seed);if(!d)return null;const out=duelCopy298(s);out.settings.chain=false;out.journey.paused=true;hoennDuelChapter298(out).duel298=d;return hoennDuelShape298(out)?out:null;
}
function hoennDuelRound298(s){
 if(window.PokemonLacosDuelReady298!==true||!hoennDuelShape298(s))return null;
 const d=hoennDuelChapter298(s)?.duel298;if(!d||d.status!=='active')return null;
 const next=duelRoundEngine298(d),out=duelCopy298(s);if(!next)return null;
 for(const x of next.ally){out.team[x.slot].hp=x.mon.hp;out.team[x.slot].status=duelCopy298(x.mon.status);}
 hoennDuelChapter298(out).duel298=next;
 return hoennDuelShape298(out)?out:null;
}
function hoennDuelProof298(s){
 if(window.PokemonLacosDuelReady298!==true||!hoennDuelShape298(s))return null;const d=hoennDuelChapter298(s)?.duel298;
 if(d?.status!=='win'||d.knockouts.length!==4||!d.ally.some(a=>a.mon.hp>0)||d.enemy.some(e=>e.mon.hp>0))return null;
 return {version:2,format:d.format,stage:6,owner:d.owner,leader:'Tate e Liza',seed:d.seed,roster:d.initialEnemy.map(e=>({slot:e.slot,uid:e.mon.uid,n:e.mon.n,lv:e.mon.lv})),knockouts:duelCopy298(d.knockouts),defeated:[0,1,2,3],turns:d.round,at:Date.now(),merit:{stage:'gym:6',target:qualificationTarget184(s),earned:qualificationEarned184(s),first:s.mastery184.first},attempt:duelCopy298(d)};
}
function hoennDuelSettlement298(s){
 // Not registration: bridge owns atomic persistence and full legacy locks.
 // A native reward draft can only be made from the exact active attempt.
 if(window.PokemonLacosDuelReady298!==true||!hoennDuelShape298(s)||!hoennDuelChapter298(s)?.duel298||hoennDuelChapter298(s)?.gymClear)return null;
 const d=hoennDuelChapter298(s).duel298;if(d.status==='active')return null;
 const won=d.status==='win',proof=won?hoennDuelProof298(s):null;if(won&&!proof)return null;
 const out=duelCopy298(s),c=hoennDuelChapter298(out);delete c.duel298;
 if(won){c.gymClear=proof;out.money+=7600;out.stats.wins++;}
 else {out.stats.defeats++;c.retryDecision=true;}
 out.profile.metrics.knockouts+=d.knockouts.length;out.profile.metrics.battleTurns+=d.round;out.profile.metrics.movesUsed+=d.events.reduce((n,r)=>n+r.events.filter(e=>e.move&&['move','miss'].includes(e.reason)).length,0);
 // Award each actual KO once, same native base XP; one lead gets full share,
 // surviving others 40%, no multiplication for two simultaneous positions.
 // Execute actual native gain/evolution on this detached draft, not original.
 const prior=state,priorLog=log,context=xp105BattleContext;
 try{state=out;log=out.history.slice();for(const ko of d.knockouts){if(won&&ko.order===d.knockouts.length-1)out.campaign.badges=7;const src=ko.source?.side==='ally'?out.team[ko.source.slot]:null,lead=src||out.team.find(p=>p.hp>0);if(!lead)continue;
  xp105BattleContext={enemy:d.initialEnemy[ko.slot].mon,leader:lead};const xp=18+ko.lv*10;gain(lead,xp);addBond108(lead,2);for(const p of out.team)if(p.uid!==lead.uid&&p.hp>0)gain(p,Math.max(1,Math.floor(xp*.4)));
 }out.history=log.slice();}finally{state=prior;log=priorLog;xp105BattleContext=context;}
 if(won){out.campaign.badges=7;out.journey={...out.journey,stageKey:'postgame:0',stageType:'postgame',stageIndex:0,region:'hoenn',label:'Tate e Liza vencidos · fim da prévia',progress:out.journey.total,paused:true,lastEvent:'Insígnia Mente conquistada. Próximos ginásios bloqueados.'};}return out;
}

// DEV301 memoizes ONLY successful, immutable completed-duel replay.
// All outer owner/chronology/roster/collision/merit/ownership checks still run.
let duelFinalReplayMemo301=null;
const duelFinalReplayStats301={hits:0,misses:0,resets:0};
function resetHoennDuelReplayCache301(){duelFinalReplayMemo301=null;duelFinalReplayStats301.resets++;}
function duelFinalReplayExact301(q,replayState){
 const a=q.attempt,actors=[...a.initialAlly,...a.initialEnemy],ids=[...new Set(actors.flatMap(x=>x.moves||[]))].sort(),species=[...new Set(actors.map(x=>x.mon.n))].sort((a,b)=>a-b);
 // Full bytes, not object identity, UID, len or abbreviated hash. Context includes
 // all actor moves and species definitions + flags referenced by native 74/79.
 // Re-loading/installing new code creates a new module/memo. Never caches failure.
 const key=JSON.stringify([q,replayState.profile.id,replayState.activeRegion188,replayState.team,
  window.PokemonLacosDuel298===true,window.PokemonLacosJohtoSandbox221===true,window.PokemonLacosJohtoMoves234===true,window.PokemonLacosTateRoute299===true,window.PokemonLacosWallace301===true,window.PokemonLacosUnified305===true,
  ids.map(id=>[id,MOVE_DB_12[id]]),species.map(n=>[n,DB[n],SPECIES_STATS73[n-1],hoennRuntimeSpecies260(n),ability27(n)]),TYPE_MATRIX74,
  actors.map(x=>x.mon.held27?[x.mon.held27,HELD27[x.mon.held27]]:null),NATURES27,
  state?.activeRegion188,state?.battle?.region188==='johto']);
 if(duelFinalReplayMemo301===key){duelFinalReplayStats301.hits++;return true;}
 duelFinalReplayStats301.misses++;
 if(!duelReplay298(a,replayState))return false;
 duelFinalReplayMemo301=key;return true;
}
function hoennDuelFinalProof298(s,q=hoennDuelChapter298(s)?.gymClear){
 try{
  if(window.PokemonLacosDuel298!==true||!q||q.version!==2||q.format!=='double-2x2'||q.stage!==6||q.owner!==s.profile?.id||q.leader!=='Tate e Liza'||!Number.isSafeInteger(q.at)||q.at<hoennDuelChapter298(s).openedAt||!duelEq298(q.defeated,[0,1,2,3])||!hoennDuelColdEnvelope298(q.attempt)||q.attempt.status!=='win'||q.attempt.owner!==q.owner||q.seed!==q.attempt.seed||q.turns!==q.attempt.round||q.turns<1||q.attempt.knockouts.length!==4||q.merit?.stage!=='gym:6'||!Number.isSafeInteger(q.merit.target)||q.merit.target<=0||!Number.isSafeInteger(q.merit.earned)||q.merit.earned<q.merit.target||q.merit.first!==s.mastery184?.first)return false;
  if(!Array.isArray(q.roster)||q.roster.length!==4||!duelEq298(q.roster,q.attempt.initialEnemy.map(e=>({slot:e.slot,uid:e.mon.uid,n:e.mon.n,lv:e.mon.lv})))||!duelEq298(q.knockouts,q.attempt.knockouts)||q.roster.some((r,i)=>r.slot!==i||r.n!==DUEL_TEAM298[i][0]||r.lv!==DUEL_TEAM298[i][1]||[...s.team,...s.box].some(p=>p.uid===r.uid))||new Set(q.roster.map(r=>r.uid)).size!==4)return false;
  if(window.PokemonLacosDuelReady298!==true)return true; // cold envelope only; final bootstrap replay mandatory before any write/action.
  const meritState={...s,campaign:{...s.campaign,badges:6},journey:{...s.journey,stageKey:'gym:6',stageType:'gym',stageIndex:6}};if(!qualificationEnabled184(meritState)||qualificationTarget184(meritState)!==q.merit.target||qualificationEarned184(meritState)<q.merit.earned)return false;
  const a=q.attempt;if(!a.ally.some(x=>x.mon.hp>0)||a.enemy.some(x=>x.mon.hp>0))return false;
  const replayState={...s,team:a.ally.map(x=>duelCopy298(x.mon)),box:[]};
  if(!replayState.team.every(p=>p.originRegion187==='hoenn'&&hoennOwnedAllowed265(p.n,s)&&validHp73(p)&&hoennUid255(p.uid)))return false;
  return duelFinalReplayExact301(q,replayState);
 }catch(_){return false;}
}
