'use strict';
// Local cosmetic thumbnails expose the same validated profile fields; state saves through existing function.
function portraitPalette62(){
 const p=state.profile,group=(kind,label,items,art)=>'<section class="studio-group62"><h3>'+label+'</h3><div class="studio-palette62">'+items.map(x=>{const can=unlocked(x.req),sel=p[kind]===x.id;return '<button class="studio-option62 option-'+kind+' '+(sel?'chosen':'')+'" data-act="profilePick62" data-kind="'+kind+'" data-id="'+esc(x.id)+'" aria-pressed="'+sel+'" '+(can?'':'disabled')+'>'+art(x)+'<b>'+esc(x.name)+'</b><small>'+(can?'Disponível':'Bloqueado · '+esc(ACH.find(a=>a.id===x.req)?.name||'Conquista'))+'</small></button>';}).join('')+'</div></section>';
 return '<div class="studio62">'+group('look','Aparências disponíveis',PROFILE_LOOKS,x=>'<span class="studio-art62"><img src="'+profileImagePath62(x.id)+'" data-profile-image62="1" alt="" decoding="async"></span>')+group('frame','Molduras',PROFILE_FRAMES,x=>'<span class="studio-art62 studio-frame62 frame-'+x.id+'"><i>✦</i></span>')+group('background','Cenários',PROFILE_BACKS,x=>'<span class="studio-art62 studio-bg62 bg-'+x.id+'" aria-hidden="true"></span>')+'</div>';
}
function syncPortraitPalette62(){for(const el of document.querySelectorAll('[data-act="profilePick62"]')){const on=state.profile[el.dataset.kind]===el.dataset.id;el.classList.toggle('chosen',on);el.setAttribute('aria-pressed',String(on));}}
function choosePortrait62(k,id){
 const groups={look:PROFILE_LOOKS,frame:PROFILE_FRAMES,background:PROFILE_BACKS};const option=groups[k]?.find(x=>x.id===id);
 if(!option||!unlocked(option.req))return false;
 updateProfileField({dataset:{profileField:k},value:id,type:'select-one'});const select=document.querySelector('select[data-profile-field="'+k+'"]');if(select)select.value=id;syncPortraitPalette62();return true;
}
const updateProfile62Base=updateProfileField;updateProfileField=function(el){const r=updateProfile62Base(el);syncPortraitPalette62();return r;};
const action62Base=action;action=function(el){if(el.dataset.act==='profilePick62'){choosePortrait62(el.dataset.kind,el.dataset.id);return;}return action62Base(el);};
const settings62Base=settings;settings=function(){
 let h=settings62Base().replace(/Gameplay Híbrido 0\.61\.0[^<]*/,'Gameplay Híbrido 0.62.0 · central de opções e personalização.');
 h=h.replace(title('Configurações','Gerencie seu progresso e as opções do protótipo.','SISTEMA'),'')
 .replace('<div class="card"><h2>Save independente</h2>','<div class="card settings-save62" id="settingsSave62"><h2>Save independente</h2>')
 .replace('<section class="card capture-rules16">','<section class="card capture-rules16" id="settingsCapture62">')
 .replace('<section class="card audio-card48">','<section class="card audio-card48" id="settingsAudio62">')
 .replace('<section class="card library45">','<section class="card library45" id="settingsAssets62">');
 return '<section class="settings-hero62"><div><span class="eyebrow">VALE DOS ECOS · CENTRAL DE CONTROLE</span><h1>Preferências da jornada</h1><p>Ajuste sua experiência, personalize os recursos e mantenha o progresso protegido.</p></div><span class="settings-emblem62">⚙</span></section><nav class="settings-nav62" aria-label="Seções das configurações"><a href="#settingsSave62">▣ Save e dados</a><a href="#settingsCapture62">◉ Captura</a><a href="#settingsAudio62">♬ Som</a><a href="#settingsAssets62">◇ Acervo</a></nav><div class="settings62">'+h+'</div>';
};
if(state.team.length)render();
