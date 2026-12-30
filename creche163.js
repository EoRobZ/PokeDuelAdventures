'use strict';
// Pátio dos Laços: real resident sprites, a free individual visitor, and bounded care.
const CRECHE_PLAY_WAIT163=30*60000;
let crecheVisitor163='',crecheFocus163='',crecheQuery163='';
function crecheState163(s=state){const old=s.creche163||{};s.creche163={lastAt:Number.isSafeInteger(old.lastAt)&&old.lastAt>=0?Math.min(old.lastAt,Date.now()):0,lastUID:typeof old.lastUID==='string'?old.lastUID:''};return s.creche163;}
const crecheNorm163=normalize,crecheBlank163=blank;normalize=function(s){const out=crecheNorm163(s);crecheState163(out);return out;};blank=function(){const out=crecheBlank163();crecheState163(out);return out;};crecheState163(state);
function crecheVisitorPool163(){return state.box.filter(p=>!nurseryHas(p.uid)&&state.training?.uid!==p.uid&&!patrolBusy129(p.uid)&&!state.progress37?.trade?.includes(p.uid)).sort((a,b)=>Number(b.shiny)-Number(a.shiny)||monName88(a).localeCompare(monName88(b),'pt-BR')||b.lv-a.lv);}
function crecheResident163(){const ids=[...new Set(state.nursery.pairs.flatMap(q=>q.parents))];return ids.map(uid=>state.box.find(p=>p.uid===uid)).filter(Boolean);}
function crechePals163(){const residents=crecheResident163(),pool=crecheVisitorPool163();if(crecheVisitor163==='')crecheVisitor163=pool[0]?.uid||'';const v=pool.find(p=>p.uid===crecheVisitor163);return {residents,pool,visitor:v||null,all:[...residents,...(v?[v]:[])]};}
function crechePlayRemaining163(){const last=crecheState163().lastAt;return last?Math.max(0,CRECHE_PLAY_WAIT163-(Date.now()-last)):0;}
function crechePlay163(uid){
 const p=crechePals163().all.find(q=>q.uid===uid);if(!p||crechePlayRemaining163()||!state.team.length||bondValue108(p)>Number.MAX_SAFE_INTEGER-3)return false;
 const from=bondValue108(p),at=Date.now();if(!trainingTransaction162(()=>{addBond108(p,3);const d=crecheState163();d.lastAt=at;d.lastUID=p.uid;},s=>s.creche163?.lastAt===at&&s.creche163?.lastUID===uid&&s.box.some(q=>q.uid===uid&&bondValue108(q)===from+3)))return false;
 notify(monName88(p)+' adorou brincar! +3 laços.');render();return true;
}
// Each zone has a disjoint movement envelope: no crossing, no sprite mirroring.
function crecheRoute164(i,total){
 const layouts={1:[[50,74,1]],2:[[28,74,.93],[72,74,.93]],3:[[18,74,.82],[50,74,.82],[82,74,.82]],4:[[24,57,.72],[76,57,.72],[30,86,.86],[70,86,.86]],5:[[18,57,.72],[50,57,.72],[82,57,.72],[34,86,.86],[66,86,.86]]};
 const [center,lane,scale]=(layouts[Math.max(1,Math.min(5,total))]||layouts[5])[i%Math.max(1,Math.min(5,total))],range=total===1?9:total===2?6:3.5,period=[20,27,23,32,25][i%5];
 return {from:center-range,to:center+range,lane,scale,period};
}
function crecheWalker163(p,i,visitor,total){
 const q=crecheRoute164(i,total),n=q.period;
 return '<button class="creche-walker163 '+(p.shiny?'shiny163 ':'')+(visitor?'visitor163':'resident163')+(crecheState163().lastUID===p.uid&&Date.now()-crecheState163().lastAt<3500?' played163':'')+'" data-act="crecheFocus163" data-id="'+esc(p.uid)+'" aria-label="'+esc(monName88(p))+' · '+(visitor?'visitante':'residente')+'" style="--from163:'+q.from+'%;--to163:'+q.to+'%;--lane163:'+q.lane+'%;--period163:'+n+'s;--phase163:-'+(i*4%n)+'s;--scale163:'+q.scale+'"><span class="creche-walker-face163">'+spr(p,1.15)+'</span><span class="creche-walker-name163">'+esc(monName88(p))+(p.shiny?' ✨':'')+'</span></button>';
}
function crecheVisitOptions163(pals){const q=normSelector127(crecheQuery163);return '<option value="none" '+(!pals.visitor?'selected':'')+'>Nenhum visitante</option>'+pals.pool.filter(p=>p===pals.visitor||!q||normSelector127(monName88(p)+' '+DB[p.n].name).includes(q)).map(p=>'<option value="'+esc(p.uid)+'" '+(p===pals.visitor?'selected':'')+'>'+esc(monName88(p))+(p.shiny?' ✨':'')+' · Nv. '+p.lv+'</option>').join('');}
function crechePatio163(){
 const d=state.nursery,pals=crechePals163(),focus=pals.all.find(p=>p.uid===crecheFocus163)||pals.visitor||pals.residents[0],rem=crechePlayRemaining163();
 if(focus)crecheFocus163=focus.uid;
 const egg=d.incubators.filter(Boolean).length,ready=d.incubators.filter(e=>e&&Date.now()>=e.end).length;
 const tag=(p)=>'<button class="creche-chip163 '+(p.uid===crecheFocus163?'selected':'')+'" data-act="crecheFocus163" data-id="'+esc(p.uid)+'" aria-pressed="'+(p.uid===crecheFocus163)+'">'+spr(p,.55)+'<span>'+esc(monName88(p))+(p.shiny?' ✨':'')+'<small>'+(p===pals.visitor?'Visitante':'Residente')+'</small></span></button>';
 return '<section class="creche-patio163"><header><div><span class="eyebrow">RECANTO DOS LAÇOS · JARDIM ABERTO</span><h2>Pátio dos companheiros</h2><p>Veja seus residentes passearem. Você também pode trazer um Pokémon do PC para brincar, sem precisar de um par.</p></div><button class="mini" data-act="crecheToBreeding163">Reprodução e incubadoras ↓</button></header><div class="creche-stage163" id="crecheStage163" data-signature163="'+esc(JSON.stringify(pals.all.map(p=>[p.uid,p.n,!!p.shiny])))+'" aria-label="Jardim ilustrado com Pokémon reais da creche">'+(pals.all.length?pals.all.map((p,i)=>crecheWalker163(p,i,p===pals.visitor,pals.all.length)).join(''):'<p class="creche-empty163">O jardim está tranquilo. Capture um Pokémon e deixe-o no PC para fazer uma visita!</p>')+'<div class="creche-stage-label163">☀ Pátio · '+pals.all.length+' Pokémon</div></div><div class="creche-patio-under163"><div class="creche-mini-metrics163"><span><b>'+pals.residents.length+'</b> residentes</span><span><b>'+egg+'</b> incubando</span><span><b>'+ready+'</b> prontos</span><span><b>'+state.profile.metrics.eggsHatched+'</b> nascidos</span></div><div class="creche-visit163"><label for="crecheVisitor163">Visitante do PC (não fica reservado)</label><input id="crecheVisitorQuery163" type="search" placeholder="Buscar nome ou apelido" aria-label="Buscar visitante" value="'+esc(crecheQuery163)+'"><select id="crecheVisitor163">'+crecheVisitOptions163(pals)+'</select></div>'+(pals.all.length?'<div class="creche-pals163">'+pals.all.map(tag).join('')+'</div>':'')+(focus?'<div class="creche-play163"><span><b>Brincar com '+esc(monName88(focus))+'</b><small>+3 laços · uma brincadeira gratuita a cada 30 min, compartilhada entre todos os companheiros.</small></span><button class="primary" data-act="crechePlay163" data-id="'+esc(focus.uid)+'" '+(rem?'disabled':'')+'>'+(rem?'Em '+Math.ceil(rem/60000)+' min':'Brincar · +3 laços')+'</button></div>':'')+'</div></section>';
}
const crecheBefore163=daycarePage;
daycarePage=function(){let h=crecheBefore163(),block=block154(h,'creche103-hero');if(block.part)h=h.replace(block.part,()=>crechePatio163());else h=crechePatio163()+h;return h.replace('<div class="creche103-content">','<div class="creche103-content" id="crecheBreeding163">').replace('<details class="creche103-details" open>','<details class="creche103-details">');};
const crecheAction163=action;action=function(el){
 const a=el?.dataset?.act,uid=el?.dataset?.id;if(a==='crecheFocus163'){if(!crechePals163().all.some(p=>p.uid===uid))return false;crecheFocus163=uid;render();return true;}
 if(a==='crechePlay163')return crechePlay163(uid);
 if(a==='crecheToBreeding163'){$('crecheBreeding163')?.scrollIntoView?.({block:'start',behavior:'auto'});return true;}
 return crecheAction163(el);
};
document.addEventListener('change',e=>{const el=e.target;if(tab!=='daycare'||el?.id!=='crecheVisitor163')return;const v=el.value;if(v!=='none'&&!crecheVisitorPool163().some(p=>p.uid===v))return;crecheVisitor163=v;crecheFocus163=v==='none'?'':v;el.blur?.();render();});
document.addEventListener('input',e=>{const el=e.target;if(tab==='daycare'&&el?.id==='crecheVisitorQuery163'){crecheQuery163=String(el.value||'').slice(0,80);const select=$('crecheVisitor163');if(select)select.innerHTML=crecheVisitOptions163(crechePals163());}});
// Keep animation phase continuous through background battle-driven UI updates.
const crecheUpdate163=updatePanel30;
updatePanel30=function(el,html,cache=true){if(el?.id==='main'&&tab==='daycare'&&['crecheVisitor163','crecheVisitorQuery163'].includes(document.activeElement?.id))return;const prior=el?.id==='main'&&tab==='daycare'?el.querySelector?.('#crecheStage163'):null;const out=crecheUpdate163(el,html,cache);if(el?.id==='main'&&tab==='daycare'){const next=el.querySelector?.('#crecheStage163');if(next&&next!==prior)next.querySelectorAll?.('.creche-walker163').forEach((w,i)=>{const dur=[20,27,23,32,25][i%5],phase=((Date.now()/1000)+(i*4))%dur;w.style?.setProperty('--phase163','-'+phase+'s');});}return out;};
