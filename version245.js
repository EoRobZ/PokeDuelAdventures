'use strict';
/* Current version belongs to this build; update it AND version.json in every release. */
(()=>{
 const CURRENT='0.25.0', by=id=>document.getElementById(id);
 const panel=by('version-panel245'), status=by('version-status245'), detail=by('version-detail245'), message=by('version-message245'), checkBtn=by('version-check245'), reload=by('version-reload245');
 if(!panel||!status||!detail||!message||!checkBtn||!reload)return;
 by('version-current245').textContent=CURRENT;
 const valid=v=>typeof v==='string'&&/^\d{1,6}(?:\.\d{1,6}){1,3}$/.test(v);
 function compare(a,b){const x=a.split('.').map(Number),y=b.split('.').map(Number);for(let i=0;i<Math.max(x.length,y.length);i++){const d=(x[i]||0)-(y[i]||0);if(d)return Math.sign(d);}return 0;}
 let pending=false,last=0;
 function paint(state,label,description='',canReload=false){panel.dataset.state=state;status.textContent=label;message.textContent=description;detail.hidden=!description;reload.hidden=!canReload;}
 function titleVisible(){return document.documentElement.classList.contains('boot192')&&!by('boot192').hidden;}
 async function check(){
  if(pending)return;last=Date.now();
  if(!/^https?:$/.test(location.protocol)){paint('offline','Modo local','A conferência online funciona quando o jogo está publicado em um servidor. Sua jornada pode continuar normalmente.');return;}
  pending=true;checkBtn.disabled=true;paint('checking','Verificando…');const controller=new AbortController(), timeout=setTimeout(()=>controller.abort(),6500);
  try{
   const u=new URL('version.json',location.href);u.searchParams.set('_check',String(Date.now()));
   const response=await fetch(u,{cache:'no-store',credentials:'same-origin',signal:controller.signal});
   if(!response.ok)throw Error('Manifest indisponível');
   const data=await response.json();if(!data||!valid(data.version))throw Error('Manifest inválido');
   const c=compare(data.version,CURRENT);
   if(c>0){const note=typeof data.summary==='string'?data.summary.trim().slice(0,240):'';paint('update',`Alpha ${data.version} disponível`,(note?note+' · ':'')+'Recarregue para buscar a versão publicada. Seu progresso não será apagado.',true);}
   else if(c<0)paint('older','Servidor em versão anterior',`O servidor informa Alpha ${data.version}. A sua versão é mais recente; não é necessário voltar.`);
   else paint('current','Versão atualizada');
  }catch(e){paint('offline','Não foi possível verificar','Sem resposta válida do servidor. Você pode continuar jogando e tentar novamente depois.');}
  finally{clearTimeout(timeout);pending=false;checkBtn.disabled=false;}
 }
 checkBtn.onclick=()=>check();
 reload.onclick=()=>{if(!titleVisible())return;try{const url=new URL(location.href);url.searchParams.set('_refresh',String(Date.now()));location.replace(url.href);}catch(e){paint('offline','Não foi possível recarregar','Atualize a página pelo navegador.');}};
 function resume(){if(titleVisible()&&!document.hidden&&Date.now()-last>60000)check();}
 document.addEventListener('visibilitychange',resume);window.addEventListener('pageshow',resume);window.addEventListener('online',resume);
 check();
})();
