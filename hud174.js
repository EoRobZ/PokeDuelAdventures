'use strict';
// 1.0.67 — compact standard arena. Read-only views of the actual team; no
// save schema, battle action, scheduler, capture, rarity or raid changes.
(function(){
 function eligible174(b=state?.battle){
  return tab==='adventure'&&!!(b?.enemy&&DB[b.enemy.n]&&state?.team?.length&&current())&&
    !b.raid124Token&&!(typeof raidInCombat124==='function'&&raidInCombat124());
 }
 function pv174(p){
  const max=Math.max(1,Math.round(Number(maxhp(p))||1));
  const hp=Math.min(max,Math.max(0,Math.round(Number(p.hp)||0)));
  const ratio=hp/max;
  return {hp,max,ratio};
 }
 function partyMarkup174(){
  const p=current(),team=state.team.slice(0,6);
  const tiles=Array.from({length:6},(_,i)=>{
   const mon=team[i];
   if(!mon||!DB[mon.n])return '<li class="compact-slot174 empty174" id="arena-slot174-'+i+'" aria-label="Espaço '+(i+1)+' vazio"><span aria-hidden="true">·</span></li>';
   const {hp,max,ratio}=pv174(mon),active=mon.uid===p?.uid;
   const species=DB[mon.n].name,nickname=monName88(mon);
   const status=mon.status&&STATUS_NAMES_10[mon.status.kind];
   const label=nickname+(species!==nickname?' ('+species+')':'')+(mon.shiny?' · Shiny':'')+' · Nv. '+mon.lv+' · '+hp+'/'+max+' PV · '+(hp<=0?'Desmaiado':active?'Em campo':'Reserva')+(status?' · '+status:'');
   const position=mon.shiny?'66.666667%':'0%';
   const severity=hp<=0?'empty':ratio<.3?'danger':ratio<.55?'warning':'full';
   return '<li class="compact-slot174'+(active?' current174':'')+(hp<=0?' down174':'')+(mon.shiny?' shiny174':'')+'" id="arena-slot174-'+i+'" data-hud-uid174="'+esc(mon.uid)+'"'+(active?' aria-current="true"':'')+' aria-label="'+esc(label)+'" title="'+esc(label)+'">'+
     // The existing local four-frame sheet: normal/shiny front portraits. Keep
     // thumbnails static; the main actors use their existing animated resolver.
     '<span class="compact-face174" aria-hidden="true" style="background-image:url(\'assets/pokemon/'+Number(mon.n)+'.png\');background-position:'+position+' 50%"></span>'+
     '<span class="compact-state174" aria-hidden="true">'+(hp<=0?'×':active?'●':mon.shiny?'✦':'')+'</span>'+(status&&hp>0?'<i class="compact-condition174" aria-hidden="true"></i>':'')+
     '<span class="compact-pv174" aria-hidden="true"><i data-health174="'+severity+'" style="width:'+(ratio*100).toFixed(1)+'%"></i></span>'+
     '</li>';
  }).join('');
  return '<aside id="arena-party174" class="arena-party174" aria-label="Equipe em combate automático; trocas são realizadas pela IA"><span class="compact-party-label174" aria-hidden="true">EQUIPE</span><ul role="list">'+tiles+'</ul></aside>';
 }
 function hpAccessible174(html,p,side){
  const {hp,max}=pv174(p);
  const re=new RegExp('(<div class="battle-hud '+side+'[^>]*>[\\s\\S]*?<div class="hud-health"><div class="hp[^"]*")>');
  return html.replace(re,(_,start)=>start+' role="progressbar" aria-label="'+esc('PV de '+monName88(p))+'" aria-valuemin="0" aria-valuenow="'+hp+'" aria-valuemax="'+max+'">');
 }
 const before174=arena;
 arena=function(...args){
  const h=before174.apply(this,args),b=state?.battle;
  if(!eligible174(b)||typeof h!=='string')return h;
  // These checks ensure no hidden right-panel duplicate if an older or
  // alternate renderer did not actually produce the normal pair of HUDs.
  const root=/<div class="arena ([^"]*)"[^>]*>/;
  if(!root.test(h)||!h.includes('battle-hud-player18')||!h.includes('battle-hud-opponent18'))return h;
  const marked=h.replace(root,(open,classes)=>open.replace('class="arena '+classes+'"','class="arena '+classes+' hud-compact174"').slice(0,-1)+' data-hud174="1">'+partyMarkup174());
  return hpAccessible174(hpAccessible174(marked,current(),'ally-hud'),b.enemy,'enemy-hud');
 };
 window.PokemonLacosHud174={eligible:eligible174,partyMarkup:partyMarkup174};
})();
