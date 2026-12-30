'use strict';
// Caderno dos Ecos: all revealed narrative memories have separate read-only player.
// Original story and expedition actions retain ownership, reward and scheduling responsibilities.
const JOURNAL_SECTIONS170=Object.freeze(['campaign','companions','reports','guardians']);
const JOURNAL170_ART='assets/story170/caderno.webp';
const JOURNAL_REPORTS170=['chamado','rastros','ruinas','sinais','ilha'];
const JOURNAL_PERSONAL170=['separation','reunion'];
function journalState170(s=state){
 const old=s.journal170&&typeof s.journal170==='object'?s.journal170:{},exp={},personal={};
 for(const a of COMPANION_EXP136){
  const r=old.exp?.[a.id];
  if(r&&(r.intro===true||r.ending===true))exp[a.id]={intro:r.intro===true,ending:r.ending===true};
 }
 for(const id of JOURNAL_PERSONAL170){
  const f=old.personal?.[id];if(f?.variant==='report'){personal[id]={variant:'report'};continue;}if(!f||!DB[f.n]||!FAMILY128.has(f.n)||f.uid!==s.story97?.starterUid||typeof f.shiny!=='boolean'||typeof f.name!=='string')continue;
  personal[id]={variant:'personal',uid:f.uid,n:f.n,shiny:f.shiny,name:safeName128(f.name,DB[f.n].name),trainerName:safeName128(f.trainerName,'Treinador'),look:PROFILE_LOOKS.some(a=>a.id===f.look)?f.look:'classic'};
 }
 return s.journal170={schema:1,exp,personal};
}
const journalBlankBase170=blank;blank=function(){const s=journalBlankBase170();journalState170(s);return s;};
const journalNormBase170=normalize;normalize=function(s){const out=journalNormBase170(s);journalState170(out);return out;};
journalState170();
function recordExpMemory170(a,kind,idx,last){
 // Replaying the archive never takes this path. Opening an introduction or
 // reaching the final dialogue of a completed expedition is actual discovery.
 if(!a||!state.team.length||!companionEligible136(a)||kind!=='intro'&&!(kind==='end'&&last))return;
 const d=journalState170(),x=d.exp[a.id]||(d.exp[a.id]={intro:false,ending:false}),key=kind==='intro'?'intro':'ending';
 if(x[key])return;
 x[key]=true;save();
}
function personalSnapshot170(id){
 const d=journalState170();if(d.personal[id])return;
 const x=initStory97();if(!x.separated||x.mode!=='cinematic'){d.personal[id]={variant:'report'};return;}
 const p=starterMon97();if(!p||!FAMILY128.has(p.n)||p.uid!==x.starterUid)return;
 d.personal[id]={variant:'personal',uid:p.uid,n:p.n,shiny:!!p.shiny,name:safeName128(monName88(p),DB[p.n].name),trainerName:safeName128(state.profile?.name,'Treinador'),look:state.profile?.look||'classic'};
}
function journalReadMain170(c,s=state){return (s.story97?.read||[]).includes(c.id);}
function journalReadReport170(c,s=state){return (s.story72?.read||[]).includes(c.id);}
function journalExpState170(a,s=state){
 const visit=s.expedition106?.records?.[a.id],mark=s.journal170?.exp?.[a.id],received=!!s.companion136?.claimed?.[a.id],eligible=companionEligible136(a,s);
 // Older saves lack explicit read flags. A departure receipt is evidence of
 // discovering an expedition, and a companion claim proves its ending.
 return {eligible, intro:eligible&&(mark?.intro===true||(visit?.visits||0)>0||received),ending:eligible&&(received||mark?.ending===true&&(visit?.completions||0)>0),received,complete:(visit?.completions||0)>0};
}
function journalCounts170(s=state){
 const campaigns=CHAPTER97.filter(c=>journalReadMain170(c,s)).length,reports=STORY72.filter(c=>journalReadReport170(c,s)).length,exp=COMPANION_EXP136.map(a=>journalExpState170(a,s));
 const companions=exp.reduce((n,r)=>n+Number(r.intro)+Number(r.ending),0);
 const guardians=typeof guardianMemories171==='function'?guardianMemories171(s).length:0;return {campaign:campaigns,reports,companions,guardians,total:campaigns+reports+companions+guardians,max:CHAPTER97.length+STORY72.length+2*exp.filter(x=>x.eligible).length+6};
}
const journalView170={section:'campaign',filter:'all'};
let journalMemo170=null;
function journalBtn170(kind,id,phase,title,art,seen,open,index,subtitle){
 const locked=!seen&&!open,visible=!locked;
 const action=locked?'':seen?'memoryOpen170':kind==='campaign'?'story97Open':kind==='reports'?'story72Open':'';
 const status=locked?'Não descoberta':seen?'Na coleção':'Nova cena';
 return '<article class="journal-card170 '+(locked?'locked170':seen?'seen170':'new170')+'"><div class="journal-photo170" '+(visible&&art?'style="--journal-photo:url(\''+esc(art)+'\')"':'')+'><span class="journal-index170">'+String(index).padStart(2,'0')+'</span><span class="journal-tag170">'+icon65(locked?'lock':seen?'check':'quests',17)+' '+status+'</span>'+(locked?'<div class="journal-lock170">'+icon65('lock',33)+'</div>':'')+'</div><div class="journal-card-copy170"><h3>'+esc(visible?title:'Memória '+String(index).padStart(2,'0'))+'</h3><small>'+esc(visible?subtitle:'Continue sua jornada para descobrir')+'</small><button class="mini '+(!seen&&open?'primary':'')+'" '+(action?'data-act="'+action+'" data-id="'+esc(id)+'" data-kind="'+kind+'" data-phase="'+phase+'"':'')+' '+(locked||!action?'disabled':'')+'>'+ (locked?'Bloqueada':seen?'Rever cena ›':'Ler cena ›')+'</button></div></article>';
}
function journalAllowed170(seen,open){return journalView170.filter==='all'||journalView170.filter==='seen'&&seen||journalView170.filter==='new'&&!seen&&open;}
function campaignCards170(){
 const x=initStory97();
 return CHAPTER97.map((c,i)=>{
  const seen=journalReadMain170(c),open=c.open(state);
  if(!journalAllowed170(seen,open))return '';
  const art=c.id==='separation'&&sceneSnapshot128()?'assets/story127/departure.webp':c.art;
  return journalBtn170('campaign',c.id,'',c.title,art,seen,open,i+1,c.subtitle);
 }).join('');
}
function reportCards170(){return STORY72.map((c,i)=>{
 const seen=journalReadReport170(c),open=c.available(state);
 return journalAllowed170(seen,open)?journalBtn170('reports',c.id,'',c.title,storyArt72(c),seen,open,i+1,c.subtitle):'';
 }).join('');}
function expCards170(){
 const list=COMPANION_EXP136.filter(a=>companionEligible136(a));
 let cards='';for(const [i,a] of list.entries()){
  const r=journalExpState170(a);if(!r.intro&&!r.ending){
   if(journalView170.filter==='all')cards+=journalBtn170('companions',a.id,'intro','',null,false,false,i*2+1,'');
   continue;
  }
  if(journalView170.filter!=='new'){
   if(r.intro)cards+=journalBtn170('companions',a.id,'intro',a.name,expArt136(a),true,true,i*2+1,'Introdução · crônica de companheiro');
   if(r.ending)cards+=journalBtn170('companions',a.id,'end',a.name,expArt136(a),true,true,i*2+2,'Desfecho · '+DB[a.n].name);
  }
  if(r.complete&&!r.ending&&journalView170.filter!=='seen')cards+='<article class="journal-card170 journal-pending170"><div class="journal-photo170" style="--journal-photo:url(\''+expArt136(a)+'\')"><span class="journal-tag170">'+icon65('quests',17)+' Desfecho disponível</span></div><div class="journal-card-copy170"><h3>'+esc(a.name)+'</h3><small>Conclua a conversa com seu novo companheiro na expedição para guardar esta memória.</small><button class="mini primary" data-tab="expeditions">Ver expedições ›</button></div></article>';
 }
 return cards;
}
const journalStoryOld170=storyPanel72;
storyPanel72=function(){
 const count=journalCounts170(),next=CHAPTER97.find(c=>c.open(state)&&!journalReadMain170(c)),view=journalView170;
 const tabs=[['campaign','História',count.campaign],['companions','Expedições',count.companions],['reports','Relatórios',count.reports],['guardians','Guardiões',count.guardians]];
 const cards=view.section==='companions'?expCards170():view.section==='reports'?reportCards170():view.section==='guardians'?guardianJournalCards171(view):campaignCards170();
 const extra=view.section==='campaign'?protection97()+finalePanel97():'';
 return '<section class="story-panel72 journal170"><header class="journal-hero170"><div><span class="eyebrow">VALE DOS ECOS · TEMPORADA 01</span><h2>Caderno dos Ecos</h2><p>Reveja as memórias que sua jornada já revelou. Novos capítulos e encontros são guardados conforme você avança.</p><div class="journal-hero-actions170">'+(next?'<button class="primary" data-act="story97Open" data-id="'+next.id+'">Continuar história ›</button>':'<span class="journal-complete170">'+icon65('check',23)+' Cenas disponíveis lidas</span>')+'</div></div><div class="journal-total170"><b>'+count.total+' / '+count.max+'</b><small>MEMÓRIAS GUARDADAS</small></div></header>'+extra+
 '<nav class="journal-tabs170" aria-label="Coleções de memórias">'+tabs.map(([id,name,n])=>'<button class="'+(view.section===id?'selected':'')+'" data-act="journalTab170" data-id="'+id+'" aria-pressed="'+(view.section===id)+'"><b>'+name+'</b><span>'+n+'</span></button>').join('')+'</nav><div class="journal-tools170"><div class="journal-filters170">'+[['all','Todas'],['seen','Guardadas'],['new','Para descobrir']].map(([id,name])=>'<button class="mini '+(view.filter===id?'selected':'')+'" data-act="journalFilter170" data-id="'+id+'" aria-pressed="'+(view.filter===id)+'">'+name+'</button>').join('')+'</div>'+(view.section==='companions'?'<button class="mini" data-tab="expeditions">Ir às expedições ›</button>':'')+'</div><div class="journal-grid170">'+(cards||'<p class="journal-empty170">Nenhuma memória nesta seleção. Continue a aventura para revelar novos registros.</p>')+'</div><p class="journal-foot170">Rever uma memória não altera a campanha, não consome recursos e não concede outra recompensa. O desconhecido permanece oculto até ser descoberto.</p></section>';
};
function journalReplayData170(kind,id,phase){
 if(kind==='guardians')return guardianReplay171(id);
 if(kind==='campaign'){
  const c=CHAPTER97.find(a=>a.id===id);if(!c||!journalReadMain170(c))return null;
  const receipt=state.journal170?.personal?.[id],report=receipt?.variant==='report';
  const f=id==='separation'&&!report?sceneSnapshot128():null;
  const snapshot=receipt||((id==='reunion'||id==='separation')?state.story97?.separationScene128:null);
  const s={...state,story97:copy(state.story97),team:state.team.map(p=>({...p})),box:state.box.map(p=>({...p}))};if(report){s.story97.mode='journal';s.story97.canonical128=false;}let p=report?null:starterMon97(s);
  if(snapshot&&DB[snapshot.n]&&snapshot.uid===s.story97?.starterUid){const mon={...p,uid:snapshot.uid,n:snapshot.n,shiny:!!snapshot.shiny,nickname88:snapshot.name};if(s.story97.absent?.mon)s.story97.absent.mon=mon;else{const owned=[...s.team,...s.box].find(x=>x.uid===mon.uid);if(owned)Object.assign(owned,mon);else s.story97.absent={mon};}p=mon;}
  // Existing dynamic dialogue uses the actual saved starter when it can be established.
  const beats=typeof c.beats==='function'?c.beats(s):c.beats;
  return {kind,id,phase,title:c.title,subtitle:c.subtitle,art:c.art,beats,p,cinema:f?copy(f):null};
 }
 if(kind==='reports'){
  const c=STORY72.find(a=>a.id===id);return c&&journalReadReport170(c)?{kind,id,phase,title:c.title,subtitle:c.subtitle,art:storyArt72(c),beats:c.beats}:null;
 }
 if(kind==='companions'){
  const a=COMPANION_EXP136.find(a=>a.id===id);if(!a||!['intro','end'].includes(phase))return null;
  const d=journalExpState170(a);if(!(phase==='intro'?d.intro:d.ending))return null;
  const beats=phase==='intro'?[[a.intro.split(':')[0],a.intro.split(':').slice(1).join(':').trim()]]:a.ending;
  return {kind,id,phase,title:a.name,subtitle:phase==='intro'?'Introdução da expedição':'Desfecho da expedição',art:expArt136(a),beats,p:{n:a.n,shiny:false}};
 }
 return null;
}
function showMemory170(){
 const m=journalMemo170;if(!m||m.owner!==state)return;
 const data=m.data;
 if(data.cinema){
  const previous=beat97;let html;try{beat97=m.beat;html=storySceneMarkup128(data.cinema);}finally{beat97=previous;}
  // Keep the approved cinematic shots exactly, but disconnect all story callbacks.
  html=html.replaceAll('story97Skip','memoryClose170').replaceAll('story97Prev','memoryPrev170').replaceAll('story97Next','memoryNext170').replaceAll('story97Finish','memoryClose170').replace('Pular cena ✕','Fechar memória ✕').replace('Pular cena e continuar a jornada','Fechar memória').replace('Revisão ·','Memória ·');
  return showModal(html);
 }
 const beats=data.beats,i=m.beat,[speaker,copyText,phase]=beats[i],last=i===beats.length-1;
 const lab=phase==='lab'||data.id==='lab',art=lab?'assets/scenery/ecos64_laboratorio.webp':data.art;
 const visual=data.kind==='campaign'&&data.id==='prologue'?broadcast97(phase):data.p&&((data.kind==='companions')||['departure','return','choice','halt','quiet'].includes(phase))?'<div class="journal-memory-mon170">'+spr(data.p,2.2)+'</div>':'';
 const portrait=data.kind==='companions'?portrait106(speaker,''):portrait106(speaker,lab?'lab':data.id);
 return showModal('<section class="cinema97 story106 journal-memory170" aria-label="'+esc(data.title)+'"><header><div><span class="eyebrow">CADERNO DOS ECOS · MEMÓRIA</span><h2>'+esc(data.title)+'</h2></div><button class="mini" data-act="memoryClose170" aria-label="Fechar memória">'+icon65('close',25)+'</button></header><div class="cinema-art97 '+(portrait?'has-portrait106':'')+'" style="--scene97:url(\''+esc(art)+'\')">'+visual+portrait+'<span class="cinema-sub97">'+esc(data.subtitle)+'</span></div><div class="cinema-text97" aria-live="polite"><span class="eyebrow">'+esc(speaker)+'</span><p>'+esc(copyText)+'</p></div><footer><button class="mini" data-act="memoryPrev170" '+(i===0?'disabled':'')+'>‹ Anterior</button><span class="cinema-progress97"><small>'+(i+1)+'/'+beats.length+' · Revisão</small></span><button class="primary" data-act="'+(last?'memoryClose170':'memoryNext170')+'">'+(last?'Concluir lembrança':'Continuar ›')+'</button></footer></section>');
}
function openMemory170(kind,id,phase){
 if(autoScene128||modalOpen128())return false;
 const data=journalReplayData170(kind,id,phase);if(!data)return false;
 journalMemo170={owner:state,data,beat:0};showMemory170();return true;
}
const journalShowBase170=showModal;
showModal=function(h){if(journalMemo170&&!String(h||'').includes('memoryClose170'))journalMemo170=null;return journalShowBase170(h);};
const journalCloseBase170=closeModal;
closeModal=function(){journalMemo170=null;return journalCloseBase170();};
const journalActionBase170=action;
action=function(el){
 const d=el?.dataset||{},a=d.act;
 if(a==='journalTab170'&&JOURNAL_SECTIONS170.includes(d.id)){journalView170.section=d.id;journalView170.filter='all';render();return;}
 if(a==='journalFilter170'&&['all','seen','new'].includes(d.id)){journalView170.filter=d.id;render();return;}
 if(a==='story97Open'&&tab==='quests'&&questPage80==='story'&&CHAPTER97.some(c=>c.id===d.id&&journalReadMain170(c)))return openMemory170('campaign',d.id,'');
 if(a==='memoryOpen170')return openMemory170(d.kind,d.id,d.phase);
 if(a==='memoryPrev170'||a==='memoryNext170'){
  const m=journalMemo170;if(!m||m.owner!==state)return false;
  const max=(m.data.cinema?SHOTS128.length:m.data.beats.length)-1;
  m.beat=Math.max(0,Math.min(max,m.beat+(a==='memoryNext170'?1:-1)));showMemory170();return;
 }
 if(a==='memoryClose170'){if(journalMemo170?.owner===state)closeModal();return;}
 if((a==='story97Finish'||a==='story97Skip')&&JOURNAL_PERSONAL170.includes(opened97)&&!journalReadMain170(chapter97(opened97)))personalSnapshot170(opened97);
 return journalActionBase170(el);
};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&journalMemo170){e.preventDefault();closeModal();}});
window.PokemonLacosJournal170={counts:journalCounts170,exp:journalExpState170,replay:journalReplayData170,open:openMemory170,active:()=>!!journalMemo170};
