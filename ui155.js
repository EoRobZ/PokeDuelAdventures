'use strict';
// UI only. Existing actions and all task state remain in their original modules.
const VIEW155={open:new Set(),closed:new Set(),kanto:true,mon:'',settings:'capture',exp:'links'};
const FUTURE155=Object.freeze(['Johto','Hoenn','Sinnoh','Unova','Kalos']);
function fold155(id,label,content,force=false,note=''){
 if(!content)return '';
 const open=VIEW155.open.has(id)||force&&!VIEW155.closed.has(id);
 return '<section class="fold155"><button type="button" class="fold-head155" data-act="fold155" data-id="'+esc(id)+'" aria-expanded="'+open+'" aria-controls="fold155-'+esc(id)+'"><span><b>'+esc(label)+'</b>'+(note?'<small>'+esc(note)+'</small>':'')+'</span><span aria-hidden="true">'+(open?'−':'+')+'</span></button><div class="fold-body155 ui-content154" id="fold155-'+esc(id)+'" '+(open?'':'hidden')+'>'+content+'</div></section>';
}
// Existing markup is moved intact. Extraction is balanced by element type, not lazy HTML regex.
function take155(h,keys){
 const parts={};for(const [key,cls,tag='section'] of keys){const a=block154(h,cls,tag);h=a.html;parts[key]=a.part;}return {html:h,...parts};
}
function top155(){if(typeof window.scrollTo==='function')window.scrollTo({top:0,left:0,behavior:'instant'});}
function regionDex155(h){
 const {html,controls}=take155(h,[['controls','dex-controls154','div']]);
 const shiny=dexTab24==='shiny',count=(shiny?state.shinyCaught:state.caught).length;
 return '<section class="dex-regions155" aria-label="Regiões da Pokédex">'+controls+'<button type="button" class="region155 kanto155" data-act="region155" data-id="kanto" aria-expanded="'+VIEW155.kanto+'" aria-controls="regionKanto155"><span><b>Kanto</b><small> '+(shiny?'Shiny':'Normal')+'</small></span><span class="region-progress155"><i style="width:'+(100*count/151)+'%"></i></span><strong>'+count+'/151</strong><span aria-hidden="true">'+(VIEW155.kanto?'▾':'▸')+'</span></button><div id="regionKanto155" class="ui-content154" '+(VIEW155.kanto?'':'hidden')+'>'+html+'</div><div class="region-future155">'+FUTURE155.map((n,i)=>'<div class="region155 future155 color'+i+'" aria-label="'+n+' — região futura, não disponível nesta Alpha"><span><b>'+n+'</b></span><span>'+icon65('lock',17)+' <small>Região futura</small></span></div>').join('')+'</div></section>';
}
// Reduce card chrome while retaining every operation, including touch transfer.
const cardBase155=monCard;
monCard=function(p,inTeam){
 let h=cardBase155(p,inTeam);
 if(tab!=='team'||teamSafe63)return h;
 const {html:withoutTags,tags}=take155(h,[['tags','tag140-card','div']]);
 const a=block154(withoutTags,'mon-actions','div');if(!a.part)return h;
 const buttons=a.part.match(/<button\b[^>]*>[\s\S]*?<\/button>/g)||[];
 const tagButton=tags.match(/<button\b[^>]*>[\s\S]*?<\/button>/)?.[0]||'';
 const secondary=new Set(['compareToggle53','trade37','genetics27','lock24','sellMon13']);
 const chosen=buttons.filter(b=>{const act=b.match(/data-act="([^"]+)"/)?.[1];return secondary.has(act)||/class="[^"]*\bsell-mon\b[^"]*"/.test(b)||(!inTeam&&act==='withdraw'&&state.team.length>=6)||(!inTeam&&act==='swap63'&&state.team.length<6)||(inTeam&&act==='active'&&state.active===p.uid);});
 const primary=buttons.filter(b=>!chosen.includes(b));
 if(!primary.length||buttons.length===0)return h;
 const id=esc(p.uid),open=VIEW155.mon===p.uid,comp=compareIds53.includes(p.uid);
 const tagsVisible=tags&&tagIds140(p.uid).length?tags.replace(tagButton,''):'';
 const actions='<div class="mon-actions mon-actions155">'+primary.join('')+'<button type="button" class="mon-more155" data-act="monMore155" data-uid="'+id+'" aria-expanded="'+open+'" aria-controls="monMore155-'+id+'">'+(comp?'Comparando · ':'')+'Mais '+(open?'−':'+')+'</button><div id="monMore155-'+id+'" class="mon-extra155 ui-content154" '+(open?'':'hidden')+'>'+chosen.join('')+tagButton+'</div></div>';
 return withoutTags.replace(a.part,()=>tagsVisible+actions);
};
const teamBase155=team;
team=function(){
 const h=teamBase155();if(teamSafe63||h.includes('safe-team63'))return h;
 const a=take155(h,[['synergy','synergy-entry102','div'],['tools','team-tools63','div'],['movement','transfer-banner78'],['hero','team-hero47','div'],['compare','compare-tray53'],['duplicates','team-duplicates155'],['trades','team-trades155'],['tactics','tactics39'],['filters','pc-tools92']]);
 const managing=!!selectedMove78||!!pendingMove78,selected=compareIds53.length>0;
 const filtersActive=pcFilter92.lvMin!==''||pcFilter92.lvMax!==''||pcFilter92.ivMax!==''||pcFilter92.species!==''||pcFilter92.copies!=='all'||pcFilter92.tag140!=='all'||teamCpMin13!==''||teamCpMax13!==''||teamIvMin13!=='';
 const normal=a.html.replace('<div class="collection-summary">',()=>fold155('pcfilters','Filtros avançados e etiquetas'+(filtersActive?' · ativos':''),a.filters)+'<div class="collection-summary">');
 const tools=fold155('teamtools','Ferramentas da coleção',a.synergy+a.tools+(selected?'':a.compare)+a.duplicates+a.trades+a.tactics+(managing?'':a.movement));
 return '<div class="team-focus155 '+(VIEW155.open.has('pcfilters')?'advanced155':'')+' '+(VIEW155.open.has('carddetail')?'detailed155':'')+'">'+a.hero+(managing?a.movement:'')+(selected?a.compare:'')+'<div class="ui-smallcall154"><span>Toque no retrato para abrir a ficha.</span><button class="mini" data-act="fold155" data-id="carddetail" aria-pressed="'+VIEW155.open.has('carddetail')+'">'+(VIEW155.open.has('carddetail')?'Cards compactos':'Detalhes dos cards')+'</button></div>'+tools+normal+'</div>';
};
// Missions: the daily tasks remain visible; permanent categories disclose on demand.
const questsBase155=quests;
quests=function(){
 let h=questsBase155();if(questPage80!=='missions'||questFilter80!=='all')return h;
 let rest=h,out='',idx=0;
 while(true){
  const a=block154(rest,'quest-section80');if(!a.part)break;
  const i=rest.indexOf(a.part),heading=a.part.match(/<h2>([^<]+)<\/h2>/)?.[1]||'Missões',daily=heading==='Missões diárias';
  const ready=(a.part.match(/class="quest-card80[^"]*ready80/g)||[]).length;
  out+=rest.slice(0,i)+(daily?a.part:fold155('quest'+idx,heading,a.part,false,ready?ready+' para resgatar':'Ver objetivos'));
  rest=rest.slice(i+a.part.length);idx++;
 }
 h=out+rest;
 const week=block154(h,'week-panel100');
 if(week.part)h=h.replace(week.part,()=>fold155('weekly','Contratos semanais',week.part));
 return h;
};
// Training: ordinary IV/XP first, optional simulations and investments separate.
const trainingBase155=training;
training=function(){
 const h=trainingBase155(),a=take155(h,[['raid','raid-panel122'],['advisor','guardian-advisor127'],['project','project-link104','aside'],['duo','duo-panel98']]);
 return '<div class="focus-stack155">'+a.html+fold155('simulations','Simulações de combate (opcional)',a.raid+a.advisor+a.duo,!!raid122||!!duo98)+fold155('trainproject','Investimentos do laboratório',a.project)+'</div>';
};
// Progression: map first, optional post-League systems no longer precede it.
const progressBase155=progression;
progression=function(){
 const a=take155(progressBase155(),[['rematch','rematch-panel103'],['tower','tower-panel100'],['field','field-report99'],['exp','exp106-link'],['legacy','atlas-legacy60','div'],['atlas','atlas60']]);
 const towerActive=!!towerRun100()||!!state.tower100?.queued,rematchActive=!!rematchRun103()||state.rematch103?.queued!=null;
 return '<div class="focus-stack155">'+a.atlas+fold155('tower','Torre dos Ecos',a.tower,towerActive)+fold155('rematch','Revanches de líderes',a.rematch,rematchActive)+fold155('field','Dossiê da jornada',a.field)+fold155('legacy','Histórico de progressão e insígnias',a.legacy)+fold155('progressExp','Outros caminhos e expedições',a.exp+a.html)+'</div>';
};
// Settings become five single-choice categories. All original controls stay in DOM.
const settingsBase155=settings;
settings=function(){
 let h=settingsBase155(),a=take155(h,[['hero','settings-hero62'],['oldnav','settings-nav62','nav'],['save','save-panel99'],['saveData','settings-save62','div'],['auto','ai-item-settings95'],['scanner','scanner-notice119'],['capture','capture-rules16'],['policy','capture-policy84'],['themes','theme-panel66'],['assets','asset-library16'],['library','library45'],['voices','audio-card48'],['music','audio-card71'],['guide','guide-access-card76']]);
 const groups=[
 ['capture','Captura e suprimentos',a.auto+a.scanner+a.capture+a.policy],
 ['theme','Tema e aparência',a.themes],
 ['sound','Som',a.voices+a.music],
 ['save','Save e dados',a.save+a.saveData],
 ['advanced','Avançado',a.assets+a.library+a.guide+a.html]
 ];
 return '<div class="settings-focus155">'+a.hero+'<nav class="settings-groups155" aria-label="Categorias de configurações">'+groups.map(([k,label])=>'<button data-act="settingsGroup155" data-id="'+k+'" aria-pressed="'+(VIEW155.settings===k)+'" class="'+(VIEW155.settings===k?'selected':'')+'">'+label+'</button>').join('')+'</nav>'+groups.map(([k,label,c])=>'<div class="settings-group155 ui-content154" '+(VIEW155.settings===k?'':'hidden')+'>'+c+'</div>').join('')+'</div>';
};
const crecheBase155=daycarePage;
daycarePage=function(){const a=take155(crecheBase155(),[['project','project-link104','aside'],['eggs','egg108-legend']]);return a.html+fold155('eggtypes','Graus dos ovos e probabilidades',a.eggs)+fold155('crecheproject','Investimentos da estufa',a.project);};
const expeditionBase155=expeditionPage106;
expeditionPage106=function(){
 const a=take155(expeditionBase155(),[['links','link136-section'],['habitats','exp106-page'],['legacy','exp106-legacy']]);
 const active=expeditionActive106()?.id||expState106().queued,story=!!companionArea136(active);
 // Active trip UI is never hidden. Both collections remain reachable.
 return '<div class="focus-stack155">'+fold155('exp-links','Expedições de Laços',a.links,(!!active&&story)||VIEW155.exp==='links')+fold155('exp-habitats','Exploração de habitats',a.habitats,(!!active&&!story)||VIEW155.exp==='habitats'||!a.links)+fold155('exp-legacy','Coleção e recompensas',a.legacy+a.html)+'</div>';
};
const profileBase155=profilePage;
profilePage=function(){const a=take155(profileBase155(),[['bonds','bonds51']]);return a.html+fold155('profilebonds','Laços da jornada',a.bonds);};
const patrolBase155=patrolPage129;
patrolPage129=function(){return patrolBase155();}; // live jobs, destinations and selection already follow a useful workflow.
const styleBase155=stylePage96;
stylePage96=function(){return styleBase155().replace(/<span>₽ <b>[^<]*<\/b><small>Saldo do jogo<\/small><\/span>/,'');};
const projectsBase155=projectsPage104;
projectsPage104=function(){return projectsBase155().replace(/<article><span><img[^>]*coins[^>]*>[\s\S]*?<small>Saldo disponível<\/small>[\s\S]*?<\/article>/,'').replace(/<article><span><img[^>]*src="assets\/ui\/icons65\/coins.webp"[^>]*><\/span><div><small>Saldo disponível<\/small><b>[^<]*<\/b><\/div><\/article>/,'');};
const adventureBase155=adventure;
adventure=function(){
 const a=take155(adventureBase155(),[['diagnosis','decisions-entry103'],['projects','project-adventure104','aside'],['discoveries','adventure-discoveries155'],['circuit','adventure-circuit155']]);
 return a.html+fold155('adventureSupport','Registros e apoio à jornada',a.discoveries+a.diagnosis+a.projects+a.circuit);
};
const uiActionBase155=action;
action=function(el){
 const d=el?.dataset||{};
 if(d.act==='fold155'){
  const wasOpen=el.getAttribute?.('aria-expanded')==='true'||VIEW155.open.has(d.id);
  if(d.id==='exp-links'||d.id==='exp-habitats'){VIEW155.exp=wasOpen?'':d.id.slice(4);VIEW155.open.delete('exp-links');VIEW155.open.delete('exp-habitats');}
  if(wasOpen){VIEW155.open.delete(d.id);VIEW155.closed.add(d.id)}else{VIEW155.open.add(d.id);VIEW155.closed.delete(d.id);}
  render();return true;
 }
 if(d.act==='monMore155'){VIEW155.mon=VIEW155.mon===d.uid?'':d.uid;render();return true;}
 if(d.act==='region155'&&d.id==='kanto'){VIEW155.kanto=!VIEW155.kanto;render();return true;}
 if(d.act==='settingsGroup155'&&['capture','theme','sound','save','advanced'].includes(d.id)){VIEW155.settings=d.id;render();return true;}
 if(d.act==='dex137Close'||d.act==='researchToggle102'){VIEW155.kanto=true;UI154.dexMore=false;UI154.dexPane='';}
 if(d.act==='raidGo123')VIEW155.open.add('guardians');
 const result=uiActionBase155(el);
 if(['dex137Close','dex137Open','researchToggle102','raidGo123'].includes(d.act))top155();
 return result;
};
document.addEventListener('input',e=>{if(tab==='dex'&&e.target?.id==='dexSearch'&&!VIEW155.kanto){VIEW155.kanto=true;}},true);
document.addEventListener('change',e=>{if(tab==='dex'&&e.target?.id==='dexStatus24')VIEW155.kanto=true;},true);
if(state.team.length)render();
