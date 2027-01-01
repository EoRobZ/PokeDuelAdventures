'use strict';
// 1.0.8: permanent individual history. The only numerical ceiling is JS's
// exact integer range; gameplay bonuses still use the original 150/230 marks.
const BOND_XP_MARK108=230;
const HISTORY_NUMBER_MAX108=Number.MAX_SAFE_INTEGER;
function historyNumber108(v){return Number.isFinite(v)?Math.min(HISTORY_NUMBER_MAX108,Math.max(0,Math.floor(v))):0;}
function addHistory108(a,b){a=historyNumber108(a);b=historyNumber108(b);return b>HISTORY_NUMBER_MAX108-a?HISTORY_NUMBER_MAX108:a+b;}
function bondValue108(p){return historyNumber108(p?.bond);}
function addBond108(p,amount){if(!p||!Number.isFinite(amount)||amount<=0)return bondValue108(p);p.bond=addHistory108(p.bond,amount);return p.bond;}
function bondBonus108(p){const n=bondValue108(p);return n>=230?10:n>=150?5:0;}
function bondProgress108(p){return Math.min(100,Math.round(bondValue108(p)/BOND_XP_MARK108*1000)/10);}
function formatHistory108(v){return historyNumber108(v).toLocaleString('pt-BR');}
function bondText108(p){return formatHistory108(bondValue108(p));}
// The starting bond inherited by a hatchling is a small bounded bonus, not
// inherited lifetime points. Retaining 25 preserves the old nursery balance.
function eggBond108(a,b){return Math.min(25,Math.floor((Math.min(500,bondValue108(a))+Math.min(500,bondValue108(b)))/20));}
function trainerId108(v){
 if(typeof v==='number'&&Number.isSafeInteger(v)&&v>=0)v=String(v);
 return typeof v==='string'&&/^[a-z0-9_-]{1,64}$/i.test(v)?v:null;
}
function trainerName108(v){
 if(typeof v!=='string')return '';
 return Array.from(v.normalize('NFC').replace(/[<>\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g,'').trim()).slice(0,48).join('');
}
const ORIGIN_METHOD108={initial:'Companheiro inicial',capture:'Captura selvagem',hatch:'Eclosão de ovo',fossil:'Restauração genética',migration:'Origem local · save migrado',imported:'Origem registrada em save importado'};
if(window.PokemonLacosShedShell322===true)ORIGIN_METHOD108.shedShell='Casca de evolução de Nincada';
function originRecord108(p){
 const o=p?.origin108,id=trainerId108(o?.trainerId);
 if(id){
  const method=Object.hasOwn(ORIGIN_METHOD108,o.method)?o.method:'imported';
  return {version:1,trainerId:id,trainerName:trainerName108(o.trainerName),method,verified:o.verified===true&&method!=='migration'&&method!=='imported',recordedAt:Number.isSafeInteger(o.recordedAt)&&o.recordedAt>0?o.recordedAt:null};
 }
 // Recognize explicitly named legacy original-trainer IDs, but never claim
 // provenance verification for material that did not carry our record.
 const legacy=trainerId108(p?.originalTrainerId??p?.originalTrainerID);
 if(legacy)return {version:1,trainerId:legacy,trainerName:trainerName108(p?.originalTrainerName),method:'imported',verified:false,recordedAt:null};
 return null;
}
function stampOrigin108(p,method,s=state){
 if(!p||!DB[p.n])return p;
 const prior=originRecord108(p);
 if(prior){p.origin108=prior;return p;}
 const profile=s.profile||ensureProfile(s),id=trainerId108(profile?.id);
 if(!id)return p;
 const validMethod=Object.hasOwn(ORIGIN_METHOD108,method)?method:'migration';
 if(window.PokemonLacosJohtoSandbox221===true&&regionId188(s)==='johto')p.originRegion187='johto';
 if(hoennEnabled260()&&regionId188(s)==='hoenn')p.originRegion187='hoenn';
 p.origin108={version:1,trainerId:id,trainerName:trainerName108(profile.name),method:validMethod,verified:['initial','capture','hatch','fossil'].includes(validMethod),recordedAt:validMethod==='migration'?null:Date.now()};
 // A companion joining through a new capture/initial/hatch has not earned
 // earlier experience in this game. Ancient saves begin an honest new ledger.
 if(!Number.isSafeInteger(p.expLifetime108)||p.expLifetime108<0){
  p.expLifetime108=0;
  p.expLifetimeFrom108=validMethod==='migration'?'upgrade':'acquired';
 }
 return p;
}
function normalizeMonHistory108(p,s=state){
 if(!p||!DB[p.n])return p;
 p.bond=bondValue108(p);
 const origin=originRecord108(p);
 if(origin){const old=p.origin108;if(!old||Object.keys(origin).some(k=>old[k]!==origin[k]))p.origin108=origin;}else stampOrigin108(p,'migration',s);
 if(!Number.isSafeInteger(p.expLifetime108)||p.expLifetime108<0){p.expLifetime108=0;p.expLifetimeFrom108='upgrade';}
 if(!['acquired','upgrade'].includes(p.expLifetimeFrom108))p.expLifetimeFrom108='upgrade';
 return p;
}
function historyOwned108(s=state){
 const list=[...(s.team||[]),...(s.box||[])],absent=s.story97?.absent?.mon;
 if(absent&&DB[absent.n]&&!list.some(p=>p.uid===absent.uid))list.push(absent);
 return list;
}
function migrateHistory108(s){
 if(!s||!s.profile)return s;
 for(const p of historyOwned108(s))normalizeMonHistory108(p,s);
 return s;
}
// This hook is called exactly once at the original innermost gain(p,amount),
// AFTER battle/level-gap/catch-up/friendship/beginner scaling. It therefore
// counts the true reward even when level-cap progress is intentionally zero.
function recordLifetimeXP108(p,amount){
 if(!p||!Number.isFinite(amount)||amount<=0||!(state.team.includes(p)||state.box.includes(p)||state.story97?.absent?.mon===p))return;
 normalizeMonHistory108(p,state);p.expLifetime108=addHistory108(p.expLifetime108,amount);
}
const normalizeHistoryBase108=normalize;
normalize=function(s){return migrateHistory108(normalizeHistoryBase108(s));};
const saveHistoryBase108=save;
save=function(...args){migrateHistory108(state);return saveHistoryBase108(...args);};
function lifetimeDescription108(p){return p.expLifetimeFrom108==='acquired'?'Registrada desde a entrada na coleção, incluindo no nível 100.':'Registrada desde esta atualização. O histórico de EXP anterior não estava disponível.';}
function monHistoryHTML108(p){
 normalizeMonHistory108(p,state);const o=p.origin108;
 const local=o?.trainerId===state.profile?.id,method=ORIGIN_METHOD108[o?.method]||'Origem não registrada';
 const provenance=o?.method==='migration'?'Identificação vinculada ao save local; origem anterior não comprovada.':o?.verified?(local?'Mesmo treinador original.':'Treinador original preservado do save importado.'):'Origem declarada no save, sem verificação histórica.';
 const bonus=bondBonus108(p);
 return '<section class="mon-history108" aria-label="Histórico individual"><header><span class="eyebrow">HISTÓRICO INDIVIDUAL</span><h3>Uma vida de aventuras</h3></header><div class="mon-history-grid108"><article class="history-origin108"><div>'+icon65('profile',35)+'<small>TREINADOR ORIGINAL</small></div><strong>#'+esc(o?.trainerId||'Não registrado')+'</strong><b>'+esc(o?.trainerName||'Nome não registrado')+'</b><span class="history-origin-tag108">'+esc(method)+'</span><p>'+esc(provenance)+'</p></article><article><div>'+icon65('favorite',35)+'<small>LAÇOS &amp; LEALDADE</small></div><strong>'+bondText108(p)+'</strong><b>'+(bonus?'+'+bonus+'% EXP':'Sem bônus ainda')+'</b><div class="history-bonus108" role="progressbar" aria-label="Progresso até bônus máximo de lealdade" aria-valuemin="0" aria-valuemax="230" aria-valuenow="'+Math.min(230,bondValue108(p))+'"><i style="width:'+bondProgress108(p)+'%"></i></div><p>Os laços crescem sem teto de jogo. Bônus de EXP limitado a +10%; sem aumento extra de dano.</p></article><article><div>'+icon65('xp',35)+'<small>EXP ACUMULADA</small></div><strong>'+formatHistory108(p.expLifetime108)+'</strong><b>Total histórico registrado</b><p>'+esc(lifetimeDescription108(p))+' Não é reserva de EXP para subir níveis.</p></article></div></section>';
}
const statSheetHistoryBase108=statSheet73;
statSheet73=function(p){
 const h=statSheetHistoryBase108(p);
 return h.replace('</header>','</header>'+monHistoryHTML108(p));
};
migrateHistory108(state);
