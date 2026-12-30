'use strict';
// Focused screens: keep mechanics/routes intact; optional panels are opened explicitly.
const UI154={dexMore:false,dexPane:'',finance:false};
function block154(html,cls,tag='section'){
 const opening=new RegExp('<'+tag+'\\b[^>]*\\bclass="[^"]*\\b'+cls+'\\b[^"]*"[^>]*>','i');
 const start=opening.exec(html); if(!start)return {html,part:''};
 const token= new RegExp('<\\/?'+tag+'\\b[^>]*>','gi');token.lastIndex=start.index;let depth=0,m;
 while((m=token.exec(html))){depth+=m[0].startsWith('</')?-1:1;if(depth===0){const end=token.lastIndex;return {html:html.slice(0,start.index)+html.slice(end),part:html.slice(start.index,end)};}}
 return {html,part:''};
}
function compactButton154(id,label,open){
 const target={dexMore:'dexMore154',bulletin:'dexBulletin154',archive:'dexArchive154',finance:'marketFinance154'}[id];
 return '<button type="button" class="mini ui-toggle154" data-act="uiPanel154" data-id="'+id+'" aria-expanded="'+!!open+'" aria-controls="'+target+'">'+esc(label)+(open?' −':' +')+'</button>';
}
function panel154(id,content,open){
 return '<div id="'+id+'" class="ui-content154" '+(open?'':'hidden')+'>'+content+'</div>';
}
function compactDexHeader154(){
 const shiny=dexTab24==='shiny',known=(shiny?state.shinyCaught:state.caught).length,seen=(shiny?state.shinySeen24:state.seen).length,pct=Math.round(known/151*1000)/10;
 return '<section class="dex-hero50 dex-compact154 '+(shiny?'dex-hero-shiny50':'')+'"><div class="dex154-head"><div>'+icon65(shiny?'shiny':'dex',35)+'<div><h1>Pokédex '+(shiny?'Shiny':'')+'</h1><small>Kanto · '+seen+' avistados</small></div></div><div class="dex154-total"><strong>'+known+'<small>/151</small></strong><small>'+pct.toLocaleString('pt-BR')+'% concluído</small></div></div><div class="dex-progress50" role="progressbar" aria-label="Progresso de '+(shiny?'Shiny':'espécies')+' da Pokédex" aria-valuemin="0" aria-valuemax="151" aria-valuenow="'+known+'"><i style="width:'+pct+'%"></i></div></section>';
}
const dexBefore154=dex;
dex=function(){
 let h=dexBefore154();
 // Guide and research already own dedicated views. Do not place the catalogue above them.
 if(!h.includes('dex-hero50')){
  const research=block154(h,'research-panel102');if(research.part)return research.part;
  const guide=block154(h,'dex137');if(guide.part)return guide.part;
  return h;
 }
 const pluck=(cls,tag='section')=>{const x=block154(h,cls,tag);h=x.html;return x.part};
 const guide=pluck('dex137-entry'),research=pluck('research-entry102'),scanner=pluck('scanner-notice119');
 const bulletin=pluck('bulletin91')||pluck('bulletin-idle91');
 pluck('dex-hero50');
 const diary=pluck('dex-diary154'),rewards=pluck('dex-rewards154'),flees=pluck('capture-history84');
 // In the old view, a large second summary repeated counts visible above.
 const overview=block154(h,'dex-overview24');
 if(overview.part){
  let compact=block154(overview.part,'cardhead','div').html;
  compact=block154(compact,'dex-meters24','div').html;
  h=h.replace(overview.part,()=>compact);
 }
 const newsActive=bulletin.includes('bulletin-dex91');
 const menu='<div class="dex-more-actions154"><button data-act="dex137Open">Guia de obtenção</button><button data-act="researchToggle102">Pesquisa de Campo</button>'+compactButton154('bulletin','Boletim do Vale',UI154.dexPane==='bulletin')+compactButton154('archive','Histórico e marcos',UI154.dexPane==='archive')+'</div>';
 const access='<div class="dex154-access"><div class="dex154-access-line"><span>'+icon65('dex',20)+' Recursos da coleção</span>'+compactButton154('dexMore','Mais recursos',UI154.dexMore)+'</div>'+panel154('dexMore154',menu+(scanner?'<div class="dex154-scanner">'+scanner+'</div>':'')+panel154('dexBulletin154',bulletin,UI154.dexPane==='bulletin'),UI154.dexMore)+'</div>';
 const live=newsActive?'<div class="ui-smallcall154"><span>'+icon65('shiny',21)+' <b>Avistamento Shiny ativo</b></span><button class="mini" data-act="uiPanel154" data-id="bulletin">Ver boletim</button></div>':'';
 const archive='<div class="ui-archive154"><div class="ui-smallcall154"><b>Histórico e marcos da coleção</b><button data-act="uiPanel154" data-id="catalog" class="mini">Voltar à coleção</button></div>'+diary+rewards+flees+'</div>';
 return '<div class="dex-focus154">'+compactDexHeader154()+live+access+panel154('dexCatalogue154',typeof regionDex155==='function'?regionDex155(h):h,UI154.dexPane!=='archive')+panel154('dexArchive154',archive,UI154.dexPane==='archive')+'</div>';
};
const bagBefore154=bag;
bag=function(){
 let h=bagBefore154();
 const pluck=(cls,tag='section')=>{const x=block154(h,cls,tag);h=x.html;return x.part};
 let economy=pluck('economy103'),ledger=pluck('ledger103'),project=pluck('project-link104','aside');
 // The stylist shop has its own tab. Only keep one short link, not a second promotional block.
 const style='<div><span class="eyebrow">LOJA DE ESTILO</span><b>Oficina de prestígio</b><small>Três molduras exclusivas com preços fixos. Compra voluntária, apenas visual, sem bônus de combate.</small><button data-tab="style" class="mini">Ver peças do ateliê ›</button></div>';
 economy=economy.replace(style,'');
 const extra='<div class="market-extra154"><span><b>Suprimentos</b> · escolha uma categoria abaixo</span><div>'+compactButton154('finance','Economia e extrato',UI154.finance)+'<button class="mini" data-tab="style" title="Oficina de prestígio">Loja de estilo</button></div></div>'+panel154('marketFinance154',economy+ledger+project,UI154.finance);
 return h.replace('<div class="market-nav46"',()=>extra+'<div class="market-nav46"').replace('class="market46 market57"','class="market46 market57 market-focus154"');
};
const uiActionBase154=action;
action=function(el){
 const d=el?.dataset||{};
 if(d.act==='uiPanel154'){
  switch(d.id){
    case 'dexMore':UI154.dexMore=!UI154.dexMore;if(!UI154.dexMore)UI154.dexPane='';break;
    case 'bulletin':UI154.dexMore=true;UI154.dexPane=UI154.dexPane==='bulletin'?'':'bulletin';break;
    case 'archive':UI154.dexMore=true;UI154.dexPane=UI154.dexPane==='archive'?'':'archive';break;
    case 'catalog':UI154.dexPane='';UI154.dexMore=false;break;
    case 'finance':UI154.finance=!UI154.finance;break;
    default:return false;
  }
  render();return true;
 }
 // A variant toggle always returns to the collection (if selected by keyboard).
 if(['dexTab24','dex137Open','dex137Close','researchToggle102'].includes(d.act))UI154.dexPane='';
 return uiActionBase154(el);
};
if(state.team.length)render();
