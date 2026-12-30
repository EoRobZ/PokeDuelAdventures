'use strict';
// Visual collection layer. No rule changes in the gallery itself.
const medalArt169=id=>'assets/ui/achievements169/'+id+'.webp';
const emblemOld169=emblem94;
emblem94=function(id,earned=true){
 if(!ACH.some(a=>a.id===id))return emblemOld169(id,earned);
 return '<img class="emblem94 medal-art169 '+(earned?'':'emblem-locked94')+'" src="'+medalArt169(id)+'" width="144" height="144" loading="lazy" decoding="async" alt="" aria-hidden="true">';
};
const OLD_GROUP169={first:'collect',collector:'collect',shiny:'collect',evo:'bonds',veteran:'journey',trainer:'journey',rockbadge:'journey',leaguechampion:'elite',bond:'bonds'};
const achievementView169={filter:'all',open:new Set(['journey'])};
function achievementGroups169(){
 const groups=Object.fromEntries(Object.keys(QUEST_GROUP80).map(k=>[k,[]])),qMap=new Map(QUEST80.map(q=>['ach80-'+q.id,q]));
 for(const a of ACH){const group=qMap.get(a.id)?.group||OLD_GROUP169[a.id]||'elite';(groups[group]||groups.elite).push(a);}
 return groups;
}
function milestonePanel169(count){
 const d=guildState169(),ready=milestoneReady169(),next=MILESTONES169.find(m=>m.at>count);
 const pct=Math.min(100,100*count/100);
 return '<section class="guild-milestones169"><div class="guild-milestone-head169"><div class="guild-milestone-label169">'+icon65('master',55)+'<div><small class="eyebrow">TEMPORADA 01 · COLEÇÃO DE MEDALHAS</small><h2>O caminho das 100 conquistas</h2><p>Conquiste 100 medalhas diferentes e ganhe uma Master Ball, uma única vez.</p></div></div><strong>'+count+' / '+ACH.length+'</strong></div><div class="guild-milestone-progress169" role="progressbar" aria-label="Progresso até 100 conquistas" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+Math.min(100,count)+'"><i style="width:'+pct+'%"></i></div><div class="guild-milestone-grid169">'+MILESTONES169.map(m=>{const claimed=d.claimed.includes(m.at),available=count>=m.at,cls=claimed?'received169':available?'available169':'pending169';return '<article class="guild-milestone169 '+cls+(m.at===100?' grand169':'')+'">'+icon65(m.item,m.at===100?40:30)+'<b>'+m.at+'</b><small>'+m.qty+'× '+esc(ITEMS[m.item].name)+'</small><span>'+(claimed?'Recebido':available?'Disponível':'Bloqueado')+'</span></article>';}).join('')+'</div><div class="guild-milestone-footer169"><small>'+(next?'Próximo marco em '+Math.max(0,next.at-count)+' conquistas.':'Todos os marcos alcançados.')+' '+(d.claimed.includes(100)?'Master Ball já recebida.':'')+'</small><button class="primary" data-act="claimMilestones169" '+(!ready.length?'disabled':'')+'>Resgatar marcos'+(ready.length?' · '+ready.length:'')+'</button></div></section>';
}
function achievementCard169(a,earned,values){
 const q=QUEST80.find(x=>'ach80-'+x.id===a.id),actual=earned?a.goal:Math.max(0,Math.min(a.goal,q?metric80(values[q.key]):metric80(a.value()))),pct=Math.round(actual/a.goal*100);
 return '<article class="achievement-card80 achievement-card169 '+(earned?'earned80':'locked80')+'">'+medal58(a.id,earned)+'<div><h3>'+esc(a.name)+'</h3><p>'+esc(a.desc)+'</p><div class="achievement-progress169" role="progressbar" aria-label="'+esc(a.name)+'" aria-valuemin="0" aria-valuemax="'+a.goal+'" aria-valuenow="'+actual+'"><i style="width:'+pct+'%"></i></div><div class="achievement-state169"><small>'+fmt(actual)+' / '+fmt(a.goal)+'</small><small>'+(earned?'✓ Conquistada':'Em andamento')+'</small></div></div></article>';
}
achievementHall80=function(){
 syncAchievements();const values=values80(),earned=new Set([...(state.profile.unlocked||[]),...(state.quests80?.earned||[])]),count=guildCount169(),groups=achievementGroups169(),view=achievementView169;
 const shown=(a)=>view.filter==='all'||view.filter==='earned'&&earned.has(a.id)||view.filter==='locked'&&!earned.has(a.id);
 const sections=Object.entries(groups).map(([key,list])=>{
  const matching=list.filter(shown);if(!matching.length)return '';
  const label=QUEST_GROUP80[key][0],icon=QUEST_GROUP80[key][1],n=list.filter(a=>earned.has(a.id)).length,open=view.open.has(key)||view.filter!=='all';
  return '<section class="achievement-group169"><button class="achievement-group-toggle169" data-act="achGroup169" data-id="'+key+'" aria-expanded="'+open+'">'+icon65(icon,25)+'<b>'+esc(label)+'</b><span>'+n+'/'+list.length+'</span><i aria-hidden="true">'+(open?'−':'+')+'</i></button><div class="achievement-grid80 achievement-grid169" '+(open?'':'hidden')+'>'+matching.map(a=>achievementCard169(a,earned.has(a.id),values)).join('')+'</div></section>';
 }).join('');
 return '<section class="quest-section80 achievement-hall80 achievement-hall169"><div class="achievement-head169"><div><span class="eyebrow">ÁLBUM DA GUILDA</span><h2>Galeria de conquistas</h2><p>Medalhas permanentes, conquistadas durante toda a sua jornada.</p></div><b>'+count+' / '+ACH.length+'</b></div>'+milestonePanel169(count)+'<div class="achievement-filter169" aria-label="Filtrar conquistas">'+[['all','Todas'],['earned','Conquistadas'],['locked','Pendentes']].map(([id,label])=>'<button data-act="achFilter169" data-id="'+id+'" class="mini '+(view.filter===id?'selected':'')+'" aria-pressed="'+(view.filter===id)+'">'+label+(id==='earned'?' · '+count:id==='locked'?' · '+(ACH.length-count):'')+'</button>').join('')+'</div>'+ (sections||'<p class="quest-empty80">Nenhuma conquista nesta seleção.</p>')+'</section>';
};
const questVisualBase169=quests;
quests=function(){
 const html=questVisualBase169();
 const count=guildCount169(),c=questState80(),title='Diário de expedição';
 return html.replace(/<header class="guild-hero80">[\s\S]*?<\/header>/,'<header class="guild-hero80 guild-compact169"><div><span class="eyebrow">GUILDA DO VALE DOS ECOS</span><h1>'+title+'</h1></div><div class="guild-compact-stats169"><span>'+icon65('check',22)+' '+c.claimed.length+'/'+QUEST80.length+' missões</span><button class="mini" data-act="questPage80" data-id="achievements">'+icon65('trophy',22)+' '+count+'/'+ACH.length+' conquistas</button></div></header>');
};
const actionGuild169=action;
action=function(el){
 const a=el?.dataset?.act,k=el?.dataset?.id;
 if(a==='achFilter169'&&['all','earned','locked'].includes(k)){achievementView169.filter=k;render();return;}
 if(a==='achGroup169'&&Object.hasOwn(QUEST_GROUP80,k)){if(achievementView169.open.has(k))achievementView169.open.delete(k);else achievementView169.open.add(k);achievementView169.filter='all';render();return;}
 if(a==='claimMilestones169'&&['quests','profile'].includes(tab))return claimMilestones169();
 return actionGuild169(el);
};

achievementReady169=true;
if(state.team.length){syncAchievements();render();}
