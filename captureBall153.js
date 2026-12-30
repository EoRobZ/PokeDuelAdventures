'use strict';
// Permanent provenance of a successful capture, independent of the 200-entry diary.
// Only real successful capture records have a ball. Gifts, eggs, fossils and unknown legacy records do not.
const CAPTURE_BALLS153=Object.freeze(['ball','great','ultra','master']);
function ballRecord153(r){
 if(!r||!CAPTURE_BALLS153.includes(r.ball)||!Number.isInteger(r.n)||!DB[r.n]||typeof r.shiny!=='boolean'||!Number.isSafeInteger(r.at)||r.at<=0)return null;
 return {ball:r.ball,n:r.n,shiny:r.shiny,at:r.at};
}
function ballKey153(n,shiny){return (shiny?'shiny:':'normal:')+n;}
function addBallDex153(s,r,ties=true){
 const x=ballRecord153(r);if(!x)return;
 const k=ballKey153(x.n,x.shiny),prev=s.dexBall153[k];
 if(!prev||x.at>prev.at||ties&&x.at===prev.at)s.dexBall153[k]=x;
}
function normalizeBalls153(s){
 if(!s)return s;
 const old=s.dexBall153,ledger={};s.dexBall153=ledger;
 for(const [k,v] of Object.entries(old&&typeof old==='object'&&!Array.isArray(old)?old:{})){
  const r=ballRecord153(v);if(r&&k===ballKey153(r.n,r.shiny))ledger[k]=r;
 }
 const byUid=new Map();
 for(const raw of s.captureHistory24||[]){
  const r=ballRecord153(raw);if(!r)continue;
  addBallDex153(s,r);
  if(typeof raw.uid==='string'&&raw.uid){const list=byUid.get(raw.uid)||[];list.push(r);byUid.set(raw.uid,list);}
 }
 for(const p of historyOwned108(s)){
  let r=ballRecord153(p.captureBall153);
  if(r&&r.shiny!==!!p.shiny)r=null;
  if(!r){
   const rows=(byUid.get(p.uid)||[]).filter(x=>x.shiny===!!p.shiny);
   const exact=rows.filter(x=>x.at===p.capturedAt24);
   const source=exact.length?exact:rows;
   // A matching UID uniquely identifies an old capture even after the Pokémon evolves.
   if(source.length&&source.every(x=>x.at===source[0].at&&x.ball===source[0].ball&&x.n===source[0].n))r=source[0];
  }
  if(r){p.captureBall153=r;addBallDex153(s,r,false);}else if(Object.hasOwn(p,'captureBall153'))delete p.captureBall153;
 }
 return s;
}
const normalizeBallBase153=normalize;normalize=function(s){return normalizeBalls153(normalizeBallBase153(s));};
const blankBallBase153=blank;blank=function(){return normalizeBalls153(blankBallBase153());};
const recordBallBase153=recordCapture24;
recordCapture24=function(p,e,item,chance){
 const result=recordBallBase153(p,e,item,chance),r=state.captureHistory24?.at(-1);
 if(r?.uid===p?.uid&&r.ball===item&&r.n===e?.n&&r.shiny===!!e.shiny&&[...state.team,...state.box].some(q=>q===p)){
  const proof=ballRecord153(r);
  if(proof){p.captureBall153=proof;state.dexBall153??={};addBallDex153(state,proof);}
 }
 return result;
};
function ballOwn153(p){const r=ballRecord153(p?.captureBall153);return r&&r.shiny===!!p.shiny?r:null;}
function ballSpecies153(n,shiny,s=state){
 const r=ballRecord153(s?.dexBall153?.[ballKey153(n,shiny)]);
 return r&&r.n===n&&r.shiny===!!shiny?r:null;
}
function ballLabel153(r){return ITEMS[r.ball]?.name||r.ball;}
function originBadge153(p){
 const r=ballOwn153(p);
 if(r)return {icon:r.ball,label:'Capturado com '+ballLabel153(r),ball:r.ball};
 const method=p?.origin108?.method;
 if(p?.fossilOrigin129)return {icon:'training',label:'Restaurado de fóssil: sem bola de captura registrada'};
 if(method==='hatch')return {icon:'egg',label:'Eclosão de ovo: sem bola de captura registrada'};
 if(method==='initial')return {icon:'check',label:'Companheiro inicial: sem bola de captura registrada'};
 if(p?.companionOrigin136)return {icon:'check',label:'Companheiro de expedição: sem bola de captura registrada'};
 return {icon:'check',label:'Registrado: bola de captura não registrada'};
}
function dexBadge153(n,shiny){
 const registered=(shiny?state.shinyCaught:state.caught).includes(n);
 if(!registered)return {icon:null,label:'Ainda não registrado'};
 const r=ballSpecies153(n,shiny);
 return r?{icon:r.ball,label:'Última captura registrada desta variante: '+ballLabel153(r),ball:r.ball}:{icon:'check',label:'Variante registrada sem bola de captura documentada'};
}
function badge153(meta,cls='',size=22){
 const label=esc(meta.label);
 return '<span class="capture-badge153 '+cls+(meta.ball?' known153':' neutral153')+'" role="img" aria-label="'+label+'" title="'+label+'">'+(meta.icon?icon65(meta.icon,size):'<span class="capture-empty153" aria-hidden="true">○</span>')+'</span>';
}
function dexCaptureBadge153(n,shiny){const meta=dexBadge153(n,shiny);return meta.icon?badge153(meta,'dex-capture153',23):'';}
const monCardBallBase153=monCard;
monCard=function(p,...args){
 const meta=originBadge153(p);
 return monCardBallBase153(p,...args).replace(/(<button class="mon-portrait"[^>]*>)/,(_,tag)=>{
  const label=esc(meta.label);
  const a=tag.includes('aria-label="')?tag.replace(/aria-label="([^"]*)"/,(_m,base)=>'aria-label="'+base+' · '+label+'"'):tag.replace(/>$/,' aria-label="Abrir detalhes · '+label+'">');
  return a+badge153(meta,'mon-capture153',24);
 });
};
const statBallBase153=statSheet73;
statSheet73=function(p){
 const meta=originBadge153(p);
 return statBallBase153(p).replace('</header>','</header><div class="capture-proof153">'+badge153(meta,'',28)+'<span><small>ORIGEM DO EXEMPLAR</small><b>'+esc(meta.label)+'</b></span></div>');
};
const arenaBallBase153=arena;
arena=function(...args){
 const h=arenaBallBase153(...args),b=state.battle,p=current();
 const enemy=b?.enemy,field=b?.kind==='wild'&&!b.journeyTrainer;
 const side=(html,which,meta)=>{
  if(!meta)return html;
  // Existing HUD icon is swapped, never create a second icon or change arena geometry.
  const re=new RegExp('(<div class="battle-hud '+which+'[^"]*"[^>]*><div class="hud-top">)<span class="hud-ball[^"]*">[\\s\\S]*?<\\/span>');
  return html.replace(re,(_,head)=>head+badge153(meta,'hud-ball hud-ball65 capture-hud153',25));
 };
 const opponent=enemy?(field?dexBadge153(enemy.n,!!enemy.shiny):{icon:'duel',label:'Pokémon do treinador: não capturável'}):null;
 return side(side(h,'enemy-hud',opponent),'ally-hud',p?originBadge153(p):null);
};
normalizeBalls153(state);
if(state.team.length)render();
