'use strict';
// Fictitious offline access screen. No password is saved, sent or checked.
(function(){
 const dialog=$('login111'), form=$('loginForm111'), name=$('loginName111'), pass=$('loginPass111');
 if(!dialog||typeof dialog.showModal!=='function'||!form||!name||!pass)return;
 const K='pokemon-lacos-local-entry111';
 let draft=null, pending=true;
 try{const saved=JSON.parse(sessionStorage.getItem(K)||'null');if(saved&&saved.entered){pending=false;draft=typeof saved.name==='string'?saved.name:null;}}catch(_){}
 window.PokemonLacosEntry111={pending:()=>pending};
 const trim=v=>String(v||'').trim().slice(0,24);
 function remember(){try{sessionStorage.setItem(K,JSON.stringify({entered:true,name:draft}));}catch(_){}}
 function setName(v){const p=ensureProfile();p.name=trim(v)||p.name;draft=p.name;return p.name;}
 if(!pending&&!state.team.length&&draft)setName(draft);
 function open(initial=false){
  const p=ensureProfile(), returning=state.team.length>0;
  $('loginHeading111').textContent=returning?'Bem-vindo de volta':'Sua história começa aqui';
  $('loginSubtitle111').textContent=returning?'Continue sua jornada no Vale dos Ecos.':'Um novo mundo. Um primeiro laço. Uma aventura sua.';
  $('loginContinue111').textContent=returning?'Continuar jornada':'Entrar na aventura';
  $('loginGuest111').textContent=returning?'Continuar com o perfil atual':'Jogar sem login';
  name.value=p.name==='Treinador'?'':p.name;pass.value='';pass.type='password';$('loginShow111').textContent='Mostrar';$('loginShow111').setAttribute('aria-pressed','false');$('loginError111').textContent='';
  if(!dialog.open)dialog.showModal();
  name.focus();
 }
 function enter(guest=false){
  const wasPending=pending;
  if(!guest){
   const v=trim(name.value);
   if(!v||!pass.value.trim()){$('loginError111').textContent='Preencha um nome e uma senha fictícia.';(!v?name:pass).focus();return;}
   setName(v);
  }else draft=ensureProfile().name;
  pass.value='';$('loginError111').textContent='';
  pending=false;remember();dialog.close();
  // Existing ID, collection, items, campaign and save format remain unchanged.
  if(state.team.length)save();
  if(wasPending||state.team.length){render();if(wasPending)schedule();}
 }
 form.addEventListener('submit',e=>{e.preventDefault();enter(false);});
 $('loginGuest111').addEventListener('click',()=>enter(true));
 $('loginShow111').addEventListener('click',()=>{const visible=pass.type==='password';pass.type=visible?'text':'password';$('loginShow111').textContent=visible?'Ocultar':'Mostrar';$('loginShow111').setAttribute('aria-pressed',String(visible));});
 dialog.addEventListener('cancel',e=>{e.preventDefault();enter(true);});
 // Render and schedule only after the initial access screen is dismissed. Do not pause active
 // combat when the player opens name editing later from Settings.
 const renderBase=render;render=function(...args){if(!pending)return renderBase(...args);};
 const scheduleBase=schedule;schedule=function(...args){if(!pending)return scheduleBase(...args);};
 const starterBase=starter;starter=function(...args){if(draft&&!state.team.length)setName(draft);return starterBase(...args);};
 const settingsBase=settings;settings=function(...args){return '<section class="card login-settings111"><div><span class="eyebrow">IDENTIDADE LOCAL</span><h2>Perfil do treinador</h2><p>Altere seu nome no cartão. O acesso é apenas ilustrativo; a senha fictícia não é armazenada.</p></div><button data-act="loginEdit111">Editar identificação</button></section>'+settingsBase(...args);};
 const actionBase=action;action=function(el){if(el?.dataset?.act==='loginEdit111'){open(false);return;}return actionBase(el);};
 // The native dialog also prevents accidental focus or input in the game behind it.
 if(pending){clearTimeout(timer);timer=null;try{open(true);}catch(_){pending=false;remember();}}
})();
