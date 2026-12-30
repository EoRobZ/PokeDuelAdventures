'use strict';
// 1.0.12 · Apresentação de confrontos. Os retratos temáticos são puramente visuais.
// Nenhuma ação, temporizador, chance de captura, recompensa, etapa ou atributo é alterado.
const RIVAL_CLASS_ART112=Object.freeze({
 explorer:'explorer',youngster:'explorer',bugcatcher:'explorer',camper:'explorer',engineer:'explorer',
 hiker:'hiker',blackbelt:'hiker',tamer:'hiker',sailor:'hiker',
 'swimmer-f':'water','swimmer-m':'water',fisherman:'water',
 picnicker:'botanist',aromalady:'botanist',scientist:'botanist',
 psychic:'elite','cooltrainer-f':'water','cooltrainer-m':'elite',
 'rocketgrunt-m':'rocket','rocketgrunt-f':'rocket'
});
const RIVAL_TYPE_ART112=Object.freeze({R:'hiker',W:'water',E:'explorer',G:'botanist',P:'elite',S:'botanist',F:'hiker',T:'elite',I:'water',L:'hiker',H:'elite',D:'elite',N:'elite'});
const RIVAL_PORTRAITS112=new Set(['explorer','hiker','water','botanist','rocket','elite']);
function rivalPortrait112(role){
 const id=RIVAL_PORTRAITS112.has(role)?role:'elite';
 return 'assets/ui/rivals112/'+id+'.webp';
}
function rivalRoster112(total,active,defeated){
 const n=Math.min(6,Math.max(1,Number.isInteger(total)?total:1)),i=Math.min(n-1,Math.max(0,Number.isInteger(active)?active:0));
 const out=new Set((Array.isArray(defeated)?defeated:[]).filter(k=>Number.isInteger(k)&&k>=0&&k<n&&k!==i));
 return {total:n,active:i,defeated:[...out]};
}
function rivalDescriptor112(b=state?.battle){
 if(!b||!b.enemy)return null;
 // Encounters with wild Pokémon and narrative monsters are not human trainers.
 if(b.storyFinal97||b.tower100||(b.investigation91&&!b.rematch103))return null;
 const m=b.routeTrainer86;
 if(m&&b.journeyTrainer&&Array.isArray(m.team)&&m.team.length){
  const name=typeof m.name==='string'&&m.name.trim()?m.name:'Treinador da rota';
  const rocket=m.rocket===true;
  return {name,label:rocket?'EQUIPE ROCKET':'TREINADOR DA ROTA',kind:rocket?'rocket':'route',art:rocket?'rocket':RIVAL_CLASS_ART112[m.art]||'explorer',...rivalRoster112(m.team.length,b.index,b.aiRoster75?.defeated)};
 }
 const x=b.rematch103;
 if(x&&GYMS[x.index]&&Array.isArray(x.roster)&&x.roster.length){
  const g=GYMS[x.index];
  return {name:g.leader,label:'REVANCHE · LÍDER',kind:'gym',art:RIVAL_TYPE_ART112[g.type]||'elite',...rivalRoster112(x.roster.length,x.phase,Array.from({length:Math.max(0,Math.min(6,Number(x.phase)||0))},(_,i)=>i))};
 }
 const g=campaignBattle(b);
 if(g&&Array.isArray(g.team)&&g.team.length){
  const league=b.kind==='league',final=league&&b.stage===LEAGUE.length-1;
  return {name:g.leader,label:final?'RIVAL · FINAL DA LIGA':league?'ELITE DA LIGA':'LÍDER DE GINÁSIO',kind:final?'rival':league?'league':'gym',art:league?({Lorelei:'water',Bruno:'hiker',Agatha:'botanist',Lance:'elite',Rival:'elite'}[g.leader]||'elite'):RIVAL_TYPE_ART112[g.type]||'elite',...rivalRoster112(g.team.length,b.index,Array.isArray(b.aiRoster75?.defeated)?b.aiRoster75.defeated:Array.from({length:Math.max(0,Math.min(6,Number(b.index)||0))},(_,i)=>i))};
 }
 // The older one-Pokémon challenger and route minibosses are still trainers.
 if(b.kind==='trainer'||(b.journeyTrainer&&['trainer','boss'].includes(b.journeyEvent))){
  const boss=b.journeyEvent==='boss';
  return {name:boss?'Desafiante da etapa':'Treinador da rota',label:boss?'CHEFE INTERMEDIÁRIO':'TREINADOR DA ROTA',kind:boss?'gym':'route',art:boss?'elite':'explorer',...rivalRoster112(1,0,[])};
 }
 return null;
}
function rivalTeam112(r){
 return '<div class="duel-roster112" aria-hidden="true">'+Array.from({length:r.total},(_,i)=>{
  const mode=i===r.active?'active':r.defeated.includes(i)?'down':'reserve';
  const tip=mode==='active'?'Pokémon em campo':mode==='down'?'Derrotado':'Reserva';
  return '<span class="duel-slot112 '+mode+'" title="'+tip+'" aria-hidden="true">'+icon65(mode==='down'?'check':'ball',16)+'</span>';
 }).join('')+'</div>';
}
function rivalStrip112(r){
 if(!r)return '';
 const profile=state?.profile||{};
 const pName=profile.name||'Treinador';
 const pPath=profileImagePath62(profile.look||'classic');
 const total=state.team?.length||1,healthy=(state.team||[]).filter(p=>p.hp>0).length;
 const activeMon=state.battle?.enemy;
 const fieldName=DB[activeMon?.n]?.name||'Pokémon';
 const pNameSafe=esc(pName),opName=esc(r.name);
 // The actual opponent's name is authoritative; visual art is a role illustration, not a canon portrait.
 return '<section id="duelStrip112" class="duel-strip112 kind-'+r.kind+'" data-route-trainer86="'+(r.kind==='route'||r.kind==='rocket'?'1':'0')+'" aria-label="Confronto: '+pNameSafe+' contra '+opName+'">'+
 '<div class="duel-side112 duel-player112">'+
 '<div id="duelPlayerPortrait141" class="duel-picture112" title="Retrato escolhido no cartão do treinador"><img id="duelPlayerImage141" src="'+esc(pPath)+'" alt="" decoding="sync" loading="eager" width="320" height="320" onerror="this.onerror=null;this.src=\'assets/ui/icons65/profile.webp\'"></div>'+
 '<div class="duel-copy112"><small>SEU TREINADOR</small><strong title="'+pNameSafe+'">'+pNameSafe+'</strong><span>'+healthy+'/'+total+' Pokémon de pé</span></div></div>'+
 '<div class="duel-seal112" aria-hidden="true"><span>VS</span></div>'+
 '<div class="duel-side112 duel-rival112">'+
 '<div class="duel-copy112"><small>'+esc(r.label)+'</small><strong title="'+opName+'">'+opName+'</strong>'+
 '<span>'+r.defeated.length+'/'+r.total+' derrotados · '+esc(fieldName)+' em campo</span>'+rivalTeam112(r)+'</div>'+
 '<div id="duelRivalPortrait141" class="duel-picture112" title="Ilustração temática do adversário"><img id="duelRivalImage141" src="'+rivalPortrait112(r.art)+'" alt="" decoding="sync" loading="eager" width="320" height="320" onerror="this.onerror=null;this.src=\'assets/ui/icons65/duel.webp\'"></div></div></section>';
}
// Old pixel/asset-probed portrait sat inside arena and could obscure Pokémon at small widths.
// Retain the existing route wrapper's HUD label, but render only one consistent outside strip.
routeTrainerMarkup86=function(){return '';};
const arenaRivalsBase112=arena;
arena=function(...args){
 const html=arenaRivalsBase112.apply(this,args),r=rivalDescriptor112();
 return r?rivalStrip112(r)+html:html;
};
window.PokemonLacosRivals112={descriptor:rivalDescriptor112,portrait:rivalPortrait112};
