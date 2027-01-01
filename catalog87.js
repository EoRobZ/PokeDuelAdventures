/* Pokémon Laços — Atlas dos Poderes 0.87
   Offline reference catalogue, independent from playable move DB and save.
   Source: PokeAPI factual CSV files, recorded in CATALOG_META87.
   No catalogue action adds skills to a Pokémon, grants items or alters combat. */
'use strict';
const CATALOG_RARE87=new Set(['psystrike','volt-tackle','aeroblast','sacred-fire','dragon-ascent','judgment','origin-pulse','precipice-blades','roar-of-time','spacial-rend','shadow-force','v-create','astral-barrage','glacial-lance','eternabeam','collision-course','electro-drift','tera-starstorm']);
const CATALOG_GEN87=['I','II','III','IV','V','VI','VII','VIII','IX'];
const CATALOG_CATEGORY87={physical:'Físico',special:'Especial',status:'Status'};
const CATALOG_ROWS87=CATALOG_DATA87.map(([number,id,generation,type,power,accuracy,category,priority,en,pt])=>Object.freeze({number,id,generation,type,power,accuracy,category,priority,en,pt}));
const CATALOG_BY_ID87=new Map(CATALOG_ROWS87.map(m=>[m.id,m]));
const CATALOG_PLAYABLE87=CATALOG_ROWS87.filter(m=>Object.hasOwn(MOVE_DB_12,m.id)).length;
const CATALOG_PAGE87=24;
let catalogActive87=false,catalogQuery87='',catalogType87='all',catalogGen87='all',catalogCategory87='all',catalogAvailability87='all',catalogPage87=0;
function catalogNorm87(s){return String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[–—_\-]+/g,' ').replace(/\s+/g,' ').trim();}
function catalogPlayable87(m){return !!m&&Object.hasOwn(MOVE_DB_12,m.id);}
function catalogName87(m){return MOVE_DB_12[m.id]?.name||m.pt||m.en;}
function catalogKnown87(){
 const ids=new Set();
 for(const p of allMons()){const r=p.moves79;for(const id of (r?.learned||[]))ids.add(id);for(const id of (r?.equipped||getMoves(p).map(x=>x.id)))ids.add(id);}
 for(const [id,n] of Object.entries(state.moves79?.tm||{}))if(Number(n)>0)ids.add(id);
 return ids;
}
function catalogRare87(m){return !!m&&!catalogPlayable87(m)&&CATALOG_RARE87.has(m.id);}
function catalogMatches87(m,filters,known){
 const q=catalogNorm87(filters.query);
 const hay=catalogNorm87([m.en,m.pt,catalogName87(m),m.id,'#'+m.number,'#'+String(m.number).padStart(3,'0'),String(m.number).padStart(3,'0'),types[m.type]].filter(Boolean).join(' '));
 if(q&&!q.split(' ').every(k=>hay.includes(k)))return false;
 if(filters.type!=='all'&&m.type!==filters.type)return false;
 if(filters.gen!=='all'&&m.generation!==Number(filters.gen))return false;
 if(filters.category!=='all'&&m.category!==filters.category)return false;
 const available=catalogPlayable87(m),discovered=known.has(m.id);
 if(filters.availability==='playable'&&!available||filters.availability==='documented'&&available||filters.availability==='known'&&!discovered||filters.availability==='new'&&discovered||filters.availability==='mission'&&!catalogRare87(m))return false;
 return true;
}
function catalogResults87(filters={},known=catalogKnown87()){
 return CATALOG_ROWS87.filter(m=>catalogMatches87(m,{query:'',type:'all',gen:'all',category:'all',availability:'all',...filters},known));
}
function catalogPowerText87(m){if(m.category==='status')return '—';return Number.isFinite(m.power)&&m.power>0?String(m.power):'Var.';}
function catalogAccuracyText87(m){return Number.isFinite(m.accuracy)&&m.accuracy>0?m.accuracy+'%':'—';}
function catalogPriorityText87(m){return m.priority>0?'+'+m.priority:String(m.priority);}
function catalogIcon87(m,small=false){
 const playable=catalogPlayable87(m);
 const asset=playable?'assets/ui/skills159/'+m.id+'.webp':'assets/ui/icons65/type-'+m.type+'.webp';
 return '<span class="catalog-icon87 '+(small?'small':'')+'"><img src="'+asset+'" alt="" loading="lazy" decoding="async">'+(playable?'<img class="catalog-mini-type87" src="assets/ui/icons65/type-'+m.type+'.webp" alt="">':'')+'</span>';
}
function catalogTag87(m,known){
 if(known.has(m.id)&&catalogPlayable87(m))return '<span class="catalog-state87 known">Conhecido</span>';
 if(catalogPlayable87(m))return '<span class="catalog-state87 playable">Implementado</span>';
 if(catalogRare87(m))return '<span class="catalog-state87 mission">Missão futura*</span>';
 return '<span class="catalog-state87 reference">Referência</span>';
}
function catalogCard87(m,known){
 const name=catalogName87(m),other=name!==m.en?m.en:'Nome EN';
 return '<article class="catalog-card87" style="--catalog-tint87:'+colors[m.type]+'"><header>'+catalogIcon87(m)+'<div><span class="catalog-index87">#'+String(m.number).padStart(3,'0')+' · GEN '+CATALOG_GEN87[m.generation-1]+'</span><h3>'+esc(name)+'</h3><small>'+esc(other)+'</small></div></header><div class="catalog-meta87"><span>'+iconMove79('type-'+m.type)+' '+types[m.type]+'</span><span>'+CATALOG_CATEGORY87[m.category]+'</span>'+catalogTag87(m,known)+'</div><div class="catalog-values87"><span><small>Potência</small><b>'+catalogPowerText87(m)+'</b></span><span><small>Precisão</small><b>'+catalogAccuracyText87(m)+'</b></span><span><small>Prioridade</small><b>'+catalogPriorityText87(m)+'</b></span></div><button class="catalog-detail-btn87" data-act="catalogDetail87" data-id="'+m.id+'">Ficha do poder <span aria-hidden="true">↗</span></button></article>';
}
function catalogOptions87(items,value){return items.map(([id,n])=>'<option value="'+id+'" '+(String(id)===String(value)?'selected':'')+'>'+esc(n)+'</option>').join('');}
function catalogView87(){
 const known=catalogKnown87(),result=catalogResults87({query:catalogQuery87,type:catalogType87,gen:catalogGen87,category:catalogCategory87,availability:catalogAvailability87},known);
 const pages=Math.max(1,Math.ceil(result.length/CATALOG_PAGE87));catalogPage87=Math.max(0,Math.min(pages-1,catalogPage87));const start=catalogPage87*CATALOG_PAGE87;
 const visible=result.slice(start,start+CATALOG_PAGE87),knownCount=CATALOG_ROWS87.filter(m=>known.has(m.id)&&catalogPlayable87(m)).length;
 const genItems=[['all','Todas as gerações'],...CATALOG_GEN87.map((n,i)=>[i+1,'Geração '+n])];
 const typeItems=[['all','Todos os tipos'],...Object.entries(types)];
 const categoryItems=[['all','Todas as categorias'],...Object.entries(CATALOG_CATEGORY87)];
 const availItems=[['all','Todos os registros'],['playable','Implementados'],['known','Conhecidos / TMs'],['new','Ainda não conhecidos'],['documented','Somente referência'],['mission','Possíveis missões futuras']];
 return title('Atlas dos poderes','Enciclopédia de golpes · gerações I a IX.','COLEÇÃO')+
 '<section class="catalog-hero87"><div class="catalog-hero-art87">'+iconMove79('dex')+'<span class="catalog-hero-layer87">'+iconMove79('attack')+'</span></div><div class="catalog-hero-copy87"><span class="eyebrow">ARQUIVO DE COMBATE · VALE DOS ECOS</span><h2>Todos os poderes, um só atlas</h2><p>Pesquise os dados de referência reais. Descubra quais golpes já existem na sua jornada e quais ainda aguardam desenvolvimento.</p><button class="catalog-back87" data-act="catalogClose87">‹ Voltar à oficina de poderes</button></div><div class="catalog-metrics87"><span><b>'+CATALOG_ROWS87.length+'</b><small>Registros</small></span><span><b>'+CATALOG_PLAYABLE87+'</b><small>Implementados</small></span><span><b>'+knownCount+'</b><small>Conhecidos / TMs</small></span></div></section>'+
 '<section class="catalog-controls87"><div class="catalog-search87">'+iconMove79('search')+'<label for="catalogSearch87" class="catalog-sr87">Pesquisar poder</label><input id="catalogSearch87" type="search" inputmode="search" placeholder="Nome, tipo ou nº do poder…" value="'+esc(catalogQuery87)+'" maxlength="80" autocomplete="off"></div>'+
 '<div class="catalog-filters87"><label>Tipo<select id="catalogType87">'+catalogOptions87(typeItems,catalogType87)+'</select></label><label>Geração<select id="catalogGen87">'+catalogOptions87(genItems,catalogGen87)+'</select></label><label>Categoria<select id="catalogCategory87">'+catalogOptions87(categoryItems,catalogCategory87)+'</select></label><label>Disponibilidade<select id="catalogAvailability87">'+catalogOptions87(availItems,catalogAvailability87)+'</select></label><button data-act="catalogReset87">Limpar</button></div></section>'+
 '<div id="catalogResultsTop87" class="catalog-results87"><div><b>'+result.length.toLocaleString('pt-BR')+' poderes</b><small> · '+(result.length?(start+1)+'–'+Math.min(result.length,start+visible.length):'nenhum resultado')+'</small></div><div class="catalog-pagination87"><button data-act="catalogPage87" data-n="-1" '+(catalogPage87===0?'disabled':'')+' aria-label="Página anterior">‹</button><b>'+(catalogPage87+1)+' / '+pages+'</b><button data-act="catalogPage87" data-n="1" '+(catalogPage87+1>=pages?'disabled':'')+' aria-label="Próxima página">›</button></div></div>'+
 '<div class="catalog-grid87">'+(visible.length?visible.map(m=>catalogCard87(m,known)).join(''):'<section class="catalog-empty87">'+iconMove79('search')+'<h2>Nenhum poder encontrado</h2><p>Experimente outro nome, tipo ou geração.</p><button data-act="catalogReset87">Limpar pesquisa</button></section>')+'</div>'+
 '<div class="catalog-results87 catalog-bottom87"><div><b>Página '+(catalogPage87+1)+' de '+pages+'</b><small> · '+result.length+' registros</small></div><div class="catalog-pagination87"><button data-act="catalogPage87" data-n="-1" '+(catalogPage87===0?'disabled':'')+' aria-label="Página anterior">‹</button><b>'+(catalogPage87+1)+' / '+pages+'</b><button data-act="catalogPage87" data-n="1" '+(catalogPage87+1>=pages?'disabled':'')+' aria-label="Próxima página">›</button></div></div>'+
 '<footer class="catalog-footer87"><div><b>Fonte de referência</b><p>920 registros oficiais de nomes em inglês e parâmetros do repositório PokeAPI, gerações I–IX, edição consultada em 29/12/2026. Os 18 golpes Shadow de jogos derivados foram excluídos. Os nomes em português já adotados em Pokémon Laços são preservados; a fonte não fornece traduções PT-BR dos movimentos.</p><p>Potência variável ou sem valor e precisão sem valor aparecem como “Var.” ou “—”; não significam dano zero ou 0% de acerto. Cada jogo pode ter regras próprias. *Possíveis missões futuras são apenas ideias de roteiro, ainda indisponíveis.</p><p><a href="'+CATALOG_META87.sources[0]+'" target="_blank" rel="noopener noreferrer">Dados dos golpes</a> · <a href="'+CATALOG_META87.sources[1]+'" target="_blank" rel="noopener noreferrer">Nomes internacionais</a></p></div><button data-act="catalogClose87">Voltar aos meus poderes</button></footer>';
}
function catalogDetails87(id){
 const m=CATALOG_BY_ID87.get(id);if(!m)return false;
 const known=catalogKnown87(),playable=catalogPlayable87(m),name=catalogName87(m),runtime=MOVE_DB_12[id];
 const rawPower=m.power===null?'Não informado / variável':m.power===0?'0 na fonte (valor variável ou especial)':String(m.power);
 const rawAccuracy=m.accuracy===null?'Não informado / regra especial':m.accuracy===0?'0 na fonte (regra especial)':m.accuracy+'%';
 const status=playable?'Este golpe está implementado no sistema atual. Pode ser equipado apenas por um Pokémon que já o tenha aprendido, respeitando as janelas seguras de edição.':catalogRare87(m)?'Possível candidato a uma missão especial no futuro. Não existe forma de obtê-lo ou equipá-lo nesta versão.':'Este registro é apenas uma referência de desenvolvimento. O golpe ainda não pode ser aprendido, equipado ou usado em combate.';
 const runtimeInfo=runtime?'<div class="catalog-runtime87"><b>Aplicação em Pokémon Laços</b><p>'+esc(runtime.desc||'Golpe automático do sistema atual.')+'</p>'+(runtime.fixedDamage74?'<p>Dano fixo: '+esc(String(runtime.fixedDamage74))+'</p>':'')+(runtime.johtoOnly234===true&&runtime.reversal290===true?'<p>Potência 20–200 conforme os PV reais do usuário.</p>':runtime.johtoOnly234===true&&runtime.revenge297===true?'<p>Potência 60 ou 120 após dano direto do alvo na rodada.</p>':runtime.variablePower74?'<p>Potência variável: tratamento simplificado da versão atual.</p>':'')+'</div>':'';
 showModal('<section class="catalog-modal87" style="--catalog-tint87:'+colors[m.type]+'"><header>'+catalogIcon87(m)+'<div><span class="eyebrow">ARQUIVO #'+String(m.number).padStart(3,'0')+'</span><h2>'+esc(name)+'</h2><small>'+esc(m.en)+' · '+esc(m.id)+'</small><div class="catalog-meta87">'+catalogTag87(m,known)+'</div></div></header><div class="catalog-detail-grid87"><span><small>Tipo</small><b>'+iconMove79('type-'+m.type)+' '+types[m.type]+'</b></span><span><small>Geração</small><b>'+CATALOG_GEN87[m.generation-1]+'</b></span><span><small>Categoria</small><b>'+CATALOG_CATEGORY87[m.category]+'</b></span><span><small>Potência na fonte</small><b>'+esc(rawPower)+'</b></span><span><small>Precisão na fonte</small><b>'+esc(rawAccuracy)+'</b></span><span><small>Prioridade</small><b>'+catalogPriorityText87(m)+'</b></span></div><p class="catalog-detail-status87">'+esc(status)+'</p>'+runtimeInfo+'<div class="catalog-detail-actions87">'+(playable?'<button data-act="catalogToWorkshop87">Ver oficina</button>':'')+'<button class="primary" data-act="cancel">Fechar ficha</button></div></section>');
 return true;
}
function catalogResetFilters87(){catalogQuery87='';catalogType87='all';catalogGen87='all';catalogCategory87='all';catalogAvailability87='all';catalogPage87=0;}
function catalogSetFilter87(id,value){
 if(id==='catalogSearch87')catalogQuery87=String(value||'').slice(0,80);
 else if(id==='catalogType87'&&(value==='all'||Object.hasOwn(types,value)))catalogType87=value;
 else if(id==='catalogGen87'&&(value==='all'||/^[1-9]$/.test(value)))catalogGen87=value;
 else if(id==='catalogCategory87'&&(value==='all'||Object.hasOwn(CATALOG_CATEGORY87,value)))catalogCategory87=value;
 else if(id==='catalogAvailability87'&&['all','playable','known','new','documented','mission'].includes(value))catalogAvailability87=value;
 else return false;
 catalogPage87=0;return true;
}
const powersBaseCatalog87=powers79;
powers79=function(){
 if(catalogActive87)return catalogView87();
 const h=powersBaseCatalog87();
 const invite='<section class="catalog-entry87">'+iconMove79('dex')+'<div><b>Atlas completo dos poderes</b><small>920 registros · 149 disponíveis no jogo</small></div><button data-act="catalogOpen87">Explorar atlas ↗</button></section>';
 return h.replace(/(<div class="power-tabs79">)/,invite+'$1');
};
const openPowersBaseCatalog87=openPowers79;
openPowers79=function(uid){if(uid)catalogActive87=false;return openPowersBaseCatalog87(uid);};
const actionBaseCatalog87=action;
action=function(el){
 const a=el.dataset.act;
 if(a==='catalogOpen87'){
  catalogActive87=true;
  // Browsing is not editing: release any existing protected edit window immediately.
  if(typeof safePowers79!=='undefined'&&safePowers79)releaseSafePowers79();else render();
  return;
 }
 if(a==='catalogClose87'||a==='catalogToWorkshop87'){catalogActive87=false;closeModal();render();return;}
 if(a==='catalogReset87'){catalogResetFilters87();render();return;}
 if(a==='catalogPage87'){catalogPage87+=Number(el.dataset.n)||0;render();document.getElementById('catalogResultsTop87')?.scrollIntoView?.({block:'start'});return;}
 if(a==='catalogDetail87')return catalogDetails87(el.dataset.id);
 return actionBaseCatalog87(el);
};
document.addEventListener('input',e=>{if(tab==='powers'&&catalogActive87&&e.target?.id==='catalogSearch87'&&catalogSetFilter87(e.target.id,e.target.value))render();});
document.addEventListener('change',e=>{if(tab==='powers'&&catalogActive87&&e.target?.id?.startsWith('catalog')&&catalogSetFilter87(e.target.id,e.target.value))render();});
