function viajarTeste(n){
 const a=window.PokemonLacosJohtoSandboxApi221;
 if(state.battle||busy||centerVisit||state.field192?.job||state.idle177?.queued||state.raid124?.current)return false;
 if(n)return !!kantoDeparturePreview200(state)&&a.arrive(n);
 return state.activeRegion188==='johto'?a.revisitKanto():a.resumeJohto();
}
(function(){
 if(!state.sandbox221&&state.profile?.id==='B0URJSMX'){
 clearTimeout(timer);timer=null;state.settings.chain=false;state.journey.paused=true;save();
 }
 const d=document.createElement('dialog');
 if(!d.showModal||!document.body.appendChild)return;
 d.id='viagemTeste';d.style.cssText='width:min(92vw,520px);max-height:90dvh;overflow:auto;border:1px solid #dbb763;border-radius:22px;background:#07383e;color:white;text-align:center;padding:24px;box-sizing:border-box;font:16px system-ui;margin:auto';
 document.body.appendChild(d);
 const btn=document.createElement('button');btn.textContent='Regiões';btn.style.cssText='background:#f8d484;color:#08363d;padding:7px 12px;border-radius:22px;font-weight:bold;border:none;cursor:pointer';
 document.getElementById('saveBtn').insertAdjacentElement('beforebegin',btn);
 function show(){
 const first=!state.sandbox221, region=state.activeRegion188==='johto'?'Kanto':'Johto';
 d.innerHTML='<style>#viagemTeste::backdrop{background:#001e25dc}#viagemTeste button{cursor:pointer;border:0;color:#12363a;background:#fff5dc;border-radius:14px;padding:12px 4px;font:bold clamp(11px,3vw,16px) system-ui;min-width:0}#viagemTeste button:hover{background:#ffda80}#viagemTeste img{display:block;width:100%;max-width:110px;margin:auto;image-rendering:pixelated}</style><small style="color:#ffda80;letter-spacing:2px">POKÉMON LAÇOS · TESTE</small><h2 style="color:white;margin:12px">'+(first?'Seu primeiro parceiro em Johto':'Viajar para '+region)+'</h2><p style="line-height:1.5;color:#d6eeee">'+(first?'Você começa com um perfil de teste que já venceu a Liga de Kanto. Escolha um parceiro para iniciar a jornada até Falkner.':'Pause a jornada e conclua os combates e atividades de campo antes de viajar.')+'</p><div style="display:grid;gap:7px;grid-template-columns:repeat('+ (first?3:1)+',1fr)">'+(first?[[152,'Chikorita'],[155,'Cyndaquil'],[158,'Totodile']].map(([i,t])=>'<button data-dest="'+i+'"><img alt="" src="assets/pokemon/'+i+'.png">'+t+'</button>').join(''):'<button data-dest="0">Ir para '+region+'</button>')+'</div><p role="status" style="color:#ffda80"></p><button style="background:transparent;color:white" data-voltar>Voltar</button>';
 d.showModal();
 }
 btn.onclick=show;
 d.onclick=e=>{const t=e.target.closest('button');if(!t)return;if(t.hasAttribute('data-voltar'))return d.close();try{if(viajarTeste(Number(t.dataset.dest))){d.close();location.reload();return}}catch(err){console.error(err)}d.querySelector('[role=status]').textContent='Viagem indisponível. Verifique as atividades pendentes e o espaço para salvar.'};
 if(!state.sandbox221&&state.profile?.id==='B0URJSMX')show();
})();
