'use strict';
// 0.88 — Personal identity, independent companion portrait, real cosmetic milestones.
// New cosmetics reuse the painted Vale art. The original selectable assets remain compatible.
const NEW_LOOKS88=[
 {id:'lia88',name:'Lia · pesquisadora',req:'ach80-dex25',path:'assets/story72/lia.webp',painted:true},
 {id:'caio88',name:'Caio · cartógrafo',req:'ach80-win100',path:'assets/story72/caio.webp',painted:true}
];
const NEW_FRAMES88=[
 {id:'cristal88',name:'Prisma dos cristais',req:'ach80-boss10'},
 {id:'laurea88',name:'Láurea dos laços',req:'ach80-bond150'},
 {id:'nebulosa88',name:'Nebulosa Shiny',req:'ach80-shiny5'},
 {id:'campeao88',name:'Ouro do campeão',req:'ach80-masterchampion'}
];
const NEW_BACKS88=[
 {id:'bosqueNoite88',name:'Bosque ao luar',req:'ach80-win25'},
 {id:'lagoNoite88',name:'Lago das estrelas',req:'ach80-dex25'},
 {id:'cristais88',name:'Caverna dos cristais',req:'ach80-boss10'},
 {id:'colecao88',name:'Salão de colecionadores',req:'ach80-dex50'},
 {id:'guilda88',name:'Guilda do Vale',req:'ach80-bond150'},
 {id:'liga88',name:'Último desafio da Liga',req:'ach80-masterchampion'}
];
PROFILE_LOOKS.push(...NEW_LOOKS88);PROFILE_FRAMES.push(...NEW_FRAMES88);PROFILE_BACKS.push(...NEW_BACKS88);
const COSMETIC_SETS88={look:PROFILE_LOOKS,frame:PROFILE_FRAMES,background:PROFILE_BACKS};
const GEOMETRY88={trainerX:[12,88,37],trainerY:[0,32,12],trainerSize:[60,135,110],monX:[12,88,67],monY:[0,32,8],monSize:[100,350,290]};
function cleanNickname88(v){
 if(typeof v!=='string')return '';
 return Array.from(v.normalize('NFC').replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069<>]/g,'').trim()).slice(0,24).join('');
}
function nickname88(p){return cleanNickname88(p?.nickname88);}
function monName88(p){return nickname88(p)||DB[p?.n]?.name||'Pokémon';}
function monLabel88(p){return esc(monName88(p));}
function normalizeName88(s){return String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('pt-BR').trim();}
function matchesName88(p,q){const n=normalizeName88(q);return normalizeName88(DB[p?.n]?.name).includes(n)||normalizeName88(nickname88(p)).includes(n);}
function ownMon88(s,uid){return [...(s.team||[]),...(s.box||[])].find(p=>p.uid===uid)||null;}
function validUid88(v){return typeof v==='string'&&/^[a-z0-9]{1,100}$/.test(v);}
function geom88(v,k){const [lo,hi,def]=GEOMETRY88[k];return Number.isFinite(v)?Math.min(hi,Math.max(lo,Math.round(v))):def;}
function cosmetic88(s=state){
 const p=s.profile;if(!p)return null;
 let d=s.profile88;
 if(!d||d.schema!==1||typeof d!=='object'){
  const first=validUid88(p.favorite)?p.favorite:(s.team?.find(q=>q.uid===s.active)||s.team?.[0])?.uid||null;
  d=s.profile88={schema:1,companionUid:first,chosen:!!first,look:p.look,frame:p.frame,background:p.background,geometry:{}};
 }
 if(!validUid88(d.companionUid))d.companionUid=null;
 // A newly-created profile picks its initial companion only once. A missing
 // formerly selected UID stays missing until an explicit new choice is made.
 if(!d.chosen&&s.team?.length){d.companionUid=(s.team.find(q=>q.uid===s.active)||s.team[0]).uid;d.chosen=true;}
 d.chosen=d.chosen===true||!!d.companionUid;
 for(const [k,opts] of Object.entries(COSMETIC_SETS88)){
  if(!opts.some(x=>x.id===d[k]))d[k]=opts.some(x=>x.id===p[k])?p[k]:opts[0].id;
  p[k]=d[k];
 }
 if(!d.geometry||typeof d.geometry!=='object')d.geometry={};
 for(const k of Object.keys(GEOMETRY88))d.geometry[k]=geom88(d.geometry[k],k);
 p.favorite=d.companionUid; // mirrors legacy favorite for exports; never substitutes current().
 return d;
}
const ensureProfile88Base=ensureProfile;
ensureProfile=function(s=state,migrating=false){const p=ensureProfile88Base(s,migrating);cosmetic88(s);return p;};
const normalizeProfile88Base=normalize;
normalize=function(s){
 const out=normalizeProfile88Base(s);
 for(const p of [...out.team,...out.box]){
  const nick=nickname88(p);if(nick)p.nickname88=nick;else delete p.nickname88;
 }
 cosmetic88(out);return out;
};
function canCosmetic88(x){
 return !x?.req||state.profile?.unlocked?.includes(x.req)||state.quests80?.earned?.includes(x.req);
}
function cosmeticRequirement88(x){return ACH.find(a=>a.id===x.req)?.name||'Conquista da jornada';}
chosenMon=function(){const d=cosmetic88();return ownMon88(state,d?.companionUid);};
portrait=function(p=state.profile){
 const d=cosmetic88(),m=chosenMon(),g=d.geometry;
 const look=PROFILE_LOOKS.find(x=>x.id===d.look),vars='--tx88:'+g.trainerX+'%;--ty88:'+g.trainerY+'%;--ts88:'+(g.trainerSize/100)+';--mx88:'+g.monX+'%;--my88:'+g.monY+'%;--ms88:'+(g.monSize/100);
 return '<div class="trainer-portrait portrait88 frame-'+esc(d.frame)+' bg-'+esc(d.background)+(look?.painted?' painted88':'')+'" style="'+vars+'"><div class="portrait-halo"></div><img class="trainer-art '+(p.flipTrainer?'flip':'')+'" src="'+esc(profileImagePath62(d.look))+'" data-profile-image62="1" alt="Treinador"><div class="portrait-mon '+(p.layer==='behind'?'behind':'')+' '+(p.flipMon?'flip':'')+'">'+(m?'<div class="'+(p.animate?'portrait-motion':'')+'">'+spr(m,g.monSize/100)+'</div>':'')+'</div><span class="portrait-label">✦ POKÉMON LAÇOS</span><div class="companion-label88">'+(m?'<small>COMPANHEIRO DO RETRATO</small><b>'+monLabel88(m)+(m.shiny?' ✧':'')+'</b>':'<small>COMPANHEIRO DO RETRATO</small><b>Escolha um Pokémon</b>')+'</div></div>';
};
function refreshPortrait88(){
 const preview=$('portraitPreview');
 if(preview)preview.innerHTML=portrait();
 for(const el of document.querySelectorAll?.('[data-act="profilePick62"]')||[]){
  const on=state.profile[el.dataset.kind]===el.dataset.id;el.classList.toggle('chosen',on);el.setAttribute('aria-pressed',String(on));
 }
 if(typeof hydrateAssets16==='function')setTimeout(hydrateAssets16,0);
}
function chooseCompanion88(uid){
 const d=cosmetic88();
 if(uid!==''&&!ownMon88(state,uid))return false;
 d.companionUid=uid||null;d.chosen=true;state.profile.favorite=d.companionUid;refreshPortrait88();save();return true;
}
function chooseCosmetic88(kind,id){
 const opt=COSMETIC_SETS88[kind]?.find(x=>x.id===id),d=cosmetic88();
 if(!opt||(!canCosmetic88(opt)&&d[kind]!==id)){notify('Conquista ainda não desbloqueada.');return false;}
 d[kind]=id;state.profile[kind]=id;
 const select=document.querySelector?.('select[data-profile-field="'+kind+'"]');if(select)select.value=id;
 refreshPortrait88();save();return true;
}
choosePortrait62=function(k,id){return chooseCosmetic88(k,id);};
const updateProfile88Base=updateProfileField;
updateProfileField=function(el){
 const k=el.dataset.profileField;
 if(k==='favorite')return chooseCompanion88(String(el.value||''));
 if(COSMETIC_SETS88[k])return chooseCosmetic88(k,el.value);
 if(Object.hasOwn(GEOMETRY88,k)){
  cosmetic88().geometry[k]=geom88(Number(el.value),k);refreshPortrait88();save();return true;
 }
 if(k==='layer'&&!['front','behind'].includes(el.value))return false;
 return updateProfile88Base(el);
};
document.addEventListener('input',e=>{
 const el=e.target,k=el?.dataset?.profileField;if(!Object.hasOwn(GEOMETRY88,k||''))return;
 cosmetic88().geometry[k]=geom88(Number(el.value),k);
 const out=$('geometry88-'+k);if(out)out.textContent=el.value+(k.endsWith('Size')?'%':'');
 refreshPortrait88();
});
portraitPalette62=function(){
 const p=state.profile,d=cosmetic88();
 const group=(kind,label,items,art)=>'<section class="studio-group62 studio-group88"><h3>'+label+'</h3><div class="studio-palette62">'+items.map(x=>{
  const can=canCosmetic88(x),sel=d[kind]===x.id,available=can||sel;
  return '<button class="studio-option62 option-'+kind+' '+(sel?'chosen':'')+'" data-act="profilePick62" data-kind="'+kind+'" data-id="'+esc(x.id)+'" aria-pressed="'+sel+'" '+(available?'':'disabled')+'>'+art(x)+'<b>'+esc(x.name)+'</b><small>'+(can?'Disponível':sel?'Sua escolha atual':icon65('lock',14)+' '+esc(cosmeticRequirement88(x)))+'</small></button>';
 }).join('')+'</div></section>';
 return '<div class="studio62 studio88">'+group('look','Retratos do treinador',PROFILE_LOOKS,x=>'<span class="studio-art62 '+(x.painted?'painted88':'')+'"><img data-profile-image62="1" src="'+esc(profileImagePath62(x.id))+'" alt="" decoding="async"></span>')+group('frame','Molduras de conquista',PROFILE_FRAMES,x=>'<span class="studio-art62 studio-frame62 frame-'+esc(x.id)+'"><i>✦</i></span>')+group('background','Paisagens desbloqueáveis',PROFILE_BACKS,x=>'<span class="studio-art62 studio-bg62 bg-'+esc(x.id)+'" aria-hidden="true"></span>')+'</div>';
};
function geomInput88(k,label){
 const [lo,hi]=GEOMETRY88[k],v=cosmetic88().geometry[k];
 return '<label class="geometry-input88">'+label+' <output id="geometry88-'+k+'">'+v+(k.endsWith('Size')?'%':'')+'</output><input type="range" min="'+lo+'" max="'+hi+'" step="1" value="'+v+'" data-profile-field="'+k+'"></label>';
}
profileEdit=function(){
 ensureProfile();syncAchievements();const p=state.profile,d=cosmetic88(),m=chosenMon(),owned=allMons();
 const opts=(kind)=>COSMETIC_SETS88[kind].map(x=>'<option value="'+esc(x.id)+'" '+(d[kind]===x.id?'selected':'')+' '+(canCosmetic88(x)||d[kind]===x.id?'':'disabled')+'>'+esc(x.name)+(canCosmetic88(x)?'':' · bloqueado')+'</option>').join('');
 showModal('<div class="portrait-editor editor88"><div class="portrait-editor-head"><div><span class="eyebrow">ATELIÊ DO VALE · PERSONALIZAÇÃO</span><h2>Seu retrato, sua história</h2><p>Escolha um companheiro permanente e ajuste a composição.</p></div><span class="trainer-card-seal">'+icon65('profile',44)+'</span></div><div class="portrait-editor-grid"><div class="portrait-preview-wrap"><div id="portraitPreview">'+portrait()+'</div><small>Prévia ao vivo · não acompanha as trocas de líder</small></div><div class="profile-fields portrait-controls"><label>Nome do treinador<input id="profileName" maxlength="24" value="'+esc(p.name)+'"></label><label>Título<select data-profile-field="title">'+['Treinador iniciante',...ACH.filter(a=>unlocked(a.id)).map(a=>a.name)].map(t=>'<option '+(p.title===t?'selected':'')+'>'+esc(t)+'</option>').join('')+'</select></label><label>Companheiro permanente<select data-profile-field="favorite"><option value="" '+(!m?'selected':'')+'>Sem companheiro · escolha abaixo</option>'+owned.map(q=>'<option value="'+esc(q.uid)+'" '+(d.companionUid===q.uid?'selected':'')+'>'+monLabel88(q)+(nickname88(q)?' · '+esc(DB[q.n].name):'')+(q.shiny?' ✧':'')+' · Nv. '+q.lv+'</option>').join('')+'</select></label>'+(!m?'<p class="companion-missing88">Este retrato está sem companheiro. Se o anterior saiu da coleção, selecione outro Pokémon explicitamente.</p>':'<p class="companion-fixed88">'+monLabel88(m)+' permanecerá no retrato mesmo quando o líder mudar.</p>')+'<label>Retrato<select data-profile-field="look">'+opts('look')+'</select></label><label>Moldura<select data-profile-field="frame">'+opts('frame')+'</select></label><label>Cenário<select data-profile-field="background">'+opts('background')+'</select></label><label>Camada do Pokémon<select data-profile-field="layer"><option value="front" '+(p.layer==='front'?'selected':'')+'>Na frente do treinador</option><option value="behind" '+(p.layer==='behind'?'selected':'')+'>Atrás do treinador</option></select></label><div class="portrait-option-group"><b>Orientação e animação</b><label class="profile-toggle"><input type="checkbox" data-profile-field="flipTrainer" '+(p.flipTrainer?'checked':'')+'> Espelhar treinador</label><label class="profile-toggle"><input type="checkbox" data-profile-field="flipMon" '+(p.flipMon?'checked':'')+'> Espelhar Pokémon</label><label class="profile-toggle"><input type="checkbox" data-profile-field="animate" '+(p.animate?'checked':'')+'> Movimento suave</label></div><div class="geometry-grid88"><div><b>Treinador</b>'+geomInput88('trainerX','Horizontal')+geomInput88('trainerY','Altura')+geomInput88('trainerSize','Tamanho')+'</div><div><b>Pokémon</b>'+geomInput88('monX','Horizontal')+geomInput88('monY','Altura')+geomInput88('monSize','Tamanho')+'</div></div><button data-act="geometryReset88">Restaurar composição</button></div></div>'+portraitPalette62()+'<div class="portrait-editor-footer"><small>As escolhas válidas são salvas automaticamente. Conquistas reais liberam os estilos especiais.</small><button class="primary" data-act="profileClose">Concluir</button></div></div>');
};
// Nickname is an individual cosmetic field, never a Dex/species identifier.
function openNickname88(uid){
 const p=ownMon88(state,uid);if(!p)return false;
 showModal('<section class="nick-modal88"><div class="eyebrow">IDENTIDADE DO COMPANHEIRO</div><h2>Apelido de '+esc(DB[p.n].name)+'</h2><div class="nick-preview88">'+spr(p,1.7)+'<div><b>'+monLabel88(p)+'</b><small>Espécie: '+esc(DB[p.n].name)+'</small></div></div><form id="nickForm88" data-uid="'+esc(uid)+'"><label for="monNickname88">Seu apelido (opcional)</label><input id="monNickname88" type="text" maxlength="48" value="'+esc(nickname88(p))+'" placeholder="'+esc(DB[p.n].name)+'" autocomplete="off"><p>Até 24 caracteres. Deixe vazio para voltar ao nome da espécie.</p><div class="controls"><button type="button" data-act="saveNickname88" data-uid="'+esc(uid)+'" class="primary">Salvar apelido</button><button type="button" data-act="clearNickname88" data-uid="'+esc(uid)+'">Remover</button><button type="button" data-act="details" data-uid="'+esc(uid)+'">Cancelar</button></div></form></section>');return true;
}
function setNickname88(uid,value){
 const p=ownMon88(state,uid);if(!p)return false;
 const nick=cleanNickname88(value);if(nick)p.nickname88=nick;else delete p.nickname88;
 save();render();action({dataset:{act:'details',uid}});return true;
}
document.addEventListener('submit',e=>{if(e.target?.id==='nickForm88'){e.preventDefault();setNickname88(e.target.dataset.uid,$('monNickname88')?.value||'');}});
const profileAction88Base=action;
action=function(el){
 const a=el.dataset.act,uid=el.dataset.uid;
 if(a==='nickname88')return openNickname88(uid);
 if(a==='saveNickname88')return setNickname88(uid,$('monNickname88')?.value||'');
 if(a==='clearNickname88')return setNickname88(uid,'');
 if(a==='geometryReset88'){
  const d=cosmetic88();for(const k of Object.keys(GEOMETRY88))d.geometry[k]=GEOMETRY88[k][2];
  if($('profileName')?.value)state.profile.name=$('profileName').value.trim().slice(0,24)||state.profile.name;
  save();profileEdit();return true;
 }
 return profileAction88Base(el);
};
const card88Base=monCard;
monCard=function(p,inTeam){
 let h=card88Base(p,inTeam);const nick=nickname88(p);
 if(!nick)return h;
 const name=DB[p.n].name,sh=p.shiny?' ✧':'';
 for(const v of [esc(name),name]){
  const marker='<b>'+v+sh+'</b>';
  if(h.includes(marker)){h=h.replace(marker,()=>'<b class="nickname88">'+esc(nick)+sh+'</b><small class="species88">'+esc(name)+'</small>');break;}
 }
 return h;
};
const safeMon88Base=safeMon63;
safeMon63=function(p,active){
 const h=safeMon88Base(p,active),nick=nickname88(p),name=esc(DB[p.n]?.name||'Pokémon'),sh=p.shiny?' ✧':'';
 return nick?h.replace('<b>'+name+sh+'</b>',()=>'<b class="nickname88">'+esc(nick)+sh+'</b><small class="species88">'+name+'</small>'):h;
};
const statSheet88Base=statSheet73;
statSheet73=function(p){
 let h=statSheet88Base(p),nick=nickname88(p);
 if(nick)h=h.replace(/<h2>[^<]*<\/h2>/,()=>'<h2>'+esc(nick)+(p.shiny?' ✧':'')+'</h2><p class="species88">Espécie: '+esc(DB[p.n].name)+'</p>');
 return h.replace('</header>','</header><section class="nickname-controls88"><div><small>APELIDO INDIVIDUAL</small><b>'+monLabel88(p)+'</b></div><button data-act="nickname88" data-uid="'+esc(p.uid)+'">'+(nick?'Editar apelido':'Dar apelido')+'</button></section>');
};
const arena88Base=arena;
arena=function(...args){
 const h=arena88Base(...args),p=current();if(!p||!nickname88(p))return h;
 return h.replace(/(<div class="battle-hud ally-hud[^>]*>[\s\S]*?<b>)[^<]*(<\/b>)/,(_,a,b)=>a+monLabel88(p)+(p.shiny?' ✧':'')+b);
};
const rightPanel88Base=rightPanel;
rightPanel=function(){
 const h=rightPanel88Base();
 return h.replace(/(<button class="party-entry[^>]*data-uid="([^"]+)"[^>]*>[\s\S]*?<span class="party-entry-main"><b>)[^<]*(<\/b>)/g,(match,a,uid,b)=>{const p=ownMon88(state,uid);return p&&nickname88(p)?a+monLabel88(p)+(p.shiny?' ✧':'')+b:match;});
};
const profilePage88Base=profilePage;
profilePage=function(){
 let h=profilePage88Base();
 if(profileSide!=='front')return h;
 let i=0;h=h.replace(/(<div class="profile-pokemon">[\s\S]*?<b>)[^<]*(<\/b>)/g,(match,a,b)=>{const p=state.team[i++];return p&&nickname88(p)?a+monLabel88(p)+(p.shiny?' ✧':'')+b+'<small class="species88">'+esc(DB[p.n].name)+'</small>':match;});
 return h.replace('class="trainer-hero"','class="trainer-hero trainer-hero88"').replace('class="profile-party"','class="profile-party profile-party88"');
};
