'use strict';
// Local, non-destructive collection labels. UID follows the Pokémon across all boxes,
// evolution, and story escrow. Labels NEVER override favorite/lock/sale rules.
const TAG_COLORS140=Object.freeze({jade:'Jade',gold:'Ouro',sky:'Céu',rose:'Rosa',violet:'Violeta',silver:'Prata'});
const TAG_MAX140=12;
const TAG_DEFAULT140=Object.freeze([{id:'t1',name:'Treinar',color:'gold'},{id:'t2',name:'Creche',color:'rose'},{id:'t3',name:'Patrulha',color:'jade'},{id:'t4',name:'Coleção',color:'sky'}]);
function tagName140(v){return typeof v==='string'?Array.from(v.replace(/[\u0000-\u001f\u007f]/g,'').trim().replace(/\s+/g,' ')).slice(0,24).join(''):'';}
function tagKey140(v){return tagName140(v).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('pt-BR');}
function tagOwnerUids140(s){return new Set([...(s.team||[]),...(s.box||[]),s.story97?.absent?.mon].filter(p=>p&&typeof p.uid==='string'&&/^[a-z0-9]{1,100}$/.test(p.uid)).map(p=>p.uid));}
function normalizeTags140(s){
 const raw=s.pcTags140&&s.pcTags140.schema===1?s.pcTags140:null,labels=[],ids=new Set(),names=new Set();
 for(const l of raw&&Array.isArray(raw.labels)?raw.labels:TAG_DEFAULT140){
  const name=tagName140(l?.name),key=tagKey140(name),id=l?.id;
  if(labels.length>=TAG_MAX140||!name||names.has(key)||typeof id!=='string'||!/^t[1-9][0-9]{0,9}$/.test(id)||ids.has(id))continue;
  labels.push({id,name,color:Object.hasOwn(TAG_COLORS140,l.color)?l.color:'silver'});ids.add(id);names.add(key);
 }
 const byUid=Object.create(null);
 for(const uid of tagOwnerUids140(s)){
  const list=raw?.byUid&&Object.hasOwn(raw.byUid,uid)&&Array.isArray(raw.byUid[uid])?raw.byUid[uid]:[];
  const good=[...new Set(list.filter(id=>ids.has(id)))];if(good.length)byUid[uid]=good;
 }
 let next=Math.max(1,...labels.map(l=>Number(l.id.slice(1))+1));
 if(Number.isSafeInteger(raw?.next)&&raw.next>0&&raw.next<=9999999999)next=Math.max(next,raw.next);
 s.pcTags140={schema:1,next,labels,byUid};return s;
}
const tagsNormalizeBase140=normalize,tagsBlankBase140=blank;
normalize=function(s){return normalizeTags140(tagsNormalizeBase140(s));};
blank=function(){return normalizeTags140(tagsBlankBase140());};
normalizeTags140(state);
function tagState140(s=state){return s.pcTags140?.schema===1&&Array.isArray(s.pcTags140.labels)&&s.pcTags140.byUid?s.pcTags140:normalizeTags140(s).pcTags140;}
function tagIds140(uid,s=state){const d=tagState140(s);return Object.hasOwn(d.byUid,uid)&&Array.isArray(d.byUid[uid])?d.byUid[uid]:[];}
function tagLabel140(id,s=state){return tagState140(s).labels.find(l=>l.id===id)||null;}
function tagCount140(id,pool=state.box){return pool.filter(p=>tagIds140(p.uid).includes(id)).length;}
function tagTransaction140(change){
 if(busy||SAVE99.blocked||!valid(state)){notify('Aguarde o fim do turno para salvar as etiquetas.');return false;}
 const old=readRaw99(KEY),before=copy(tagState140());
 try{if(!change(tagState140()))return false;
  const owned=tagOwnerUids140(state),tags=tagState140();for(const uid of Object.keys(tags.byUid))if(!owned.has(uid))delete tags.byUid[uid];
  const expected=JSON.stringify(tagState140());save();
  const persisted=parseSave99(readRaw99(KEY));
  if(!persisted||JSON.stringify(persisted.pcTags140)!==expected)throw Error('Falha de confirmação');
  return true;
 }catch(_){state.pcTags140=before;if(old&&parseSave99(old)&&old!==readRaw99(KEY))preserve99(KEY,old);notify('Não foi possível salvar a organização. As etiquetas anteriores foram preservadas.');return false;}
}
function tagCreate140(name,color,id=''){
 const d=tagState140(),clean=tagName140(name);
 if(!clean||!Object.hasOwn(TAG_COLORS140,color)||d.labels.some(l=>l.id!==id&&tagKey140(l.name)===tagKey140(clean))){notify('Escolha um nome único e uma cor válida.');return false;}
 if(id&&!tagLabel140(id)||!id&&(d.labels.length>=TAG_MAX140||d.next>9999999999)){notify('Limite de etiquetas atingido ou etiqueta indisponível.');return false;}
 return tagTransaction140(x=>{if(id){Object.assign(x.labels.find(l=>l.id===id),{name:clean,color});}else{x.labels.push({id:'t'+x.next++,name:clean,color});}return true;});
}
function tagDelete140(id){
 if(!tagLabel140(id))return false;
 return tagTransaction140(x=>{x.labels=x.labels.filter(l=>l.id!==id);for(const uid of Object.keys(x.byUid)){x.byUid[uid]=x.byUid[uid].filter(t=>t!==id);if(!x.byUid[uid].length)delete x.byUid[uid];}return true;});
}
function tagApply140(uids,ids,mode='replace'){
 const d=tagState140(),owned=tagOwnerUids140(state),safe=[...new Set(uids)];
 if(!safe.length||safe.some(uid=>!owned.has(uid))||ids.some(id=>!d.labels.some(l=>l.id===id))||!['replace','add','remove'].includes(mode))return false;
 const next=[...new Set(ids)];
 return tagTransaction140(x=>{for(const uid of safe){const old=tagIds140(uid);const updated=mode==='add'?[...new Set([...old,...next])]:mode==='remove'?old.filter(id=>!next.includes(id)):next.slice();if(updated.length)x.byUid[uid]=updated;else delete x.byUid[uid];}return true;});
}
function tagChip140(l){return '<span class="tag140-chip" data-tag-color="'+l.color+'">'+esc(l.name)+'</span>';}
function tagCard140(p){const labels=tagIds140(p.uid).map(id=>tagLabel140(id)).filter(Boolean),chips=labels.slice(0,3).map(tagChip140).join('')+(labels.length>3?'<span class="tag140-chip" title="Mais etiquetas">+'+(labels.length-3)+'</span>':'');return '<div class="tag140-card"><div aria-label="Etiquetas do Pokémon">'+chips+'</div><button type="button" data-act="tagEdit140" data-uid="'+esc(p.uid)+'" aria-label="Editar etiquetas de '+esc(monName88(p))+'">Etiquetas'+(chips?' ('+tagIds140(p.uid).length+')':' +')+'</button></div>';}
let tagPage140=null,tagDraft140=null,tagManager140=null;
pcFilter92.tag140='all';
const tagMatchBase140=pcMatch92,tagControlsBase140=pcControls92,tagResetBase140=pcReset92,tagCardBase140=monCard,tagSafeCardBase140=safeMon63;
pcMatch92=function(p,ctx,safe=false){if(!tagMatchBase140(p,ctx,safe))return false;const filter=pcFilter92.tag140,ids=tagIds140(p.uid);return filter==='all'||!filter||filter!=='none'&&!tagLabel140(filter)||filter==='none'&&!ids.length||ids.includes(filter);};
pcReset92=function(){pcFilter92.tag140='all';return tagResetBase140();};
function tagFilter140(id){if(id!=='all'&&id!=='none'&&!tagLabel140(id))return false;pcFilter92.tag140=id;pcChanged92();return true;}
pcControls92=function(ctx,result,safe=false){
 const d=tagState140();if(pcFilter92.tag140!=='all'&&pcFilter92.tag140!=='none'&&!tagLabel140(pcFilter92.tag140))pcFilter92.tag140='all';
 tagPage140={owner:state,uids:(ctx.visible140||[]).slice()};
 const filter=pcFilter92.tag140,total=state.box.filter(p=>!tagIds140(p.uid).length).length;
 const h='<div class="tag140-tools"><header><div><b>Etiquetas da coleção</b><small>Organize sem mover seus Pokémon.</small></div><button type="button" data-act="tagManage140">Gerenciar</button></header><div class="tag140-filters"><button type="button" data-act="tagFilter140" data-id="all" aria-pressed="'+(filter==='all')+'">Todos · '+state.box.length+'</button><button type="button" data-act="tagFilter140" data-id="none" aria-pressed="'+(filter==='none')+'">Sem etiqueta · '+total+'</button>'+d.labels.map(l=>'<button type="button" data-act="tagFilter140" data-id="'+l.id+'" data-tag-color="'+l.color+'" aria-pressed="'+(filter===l.id)+'">'+esc(l.name)+' · '+tagCount140(l.id)+'</button>').join('')+'</div><button class="tag140-batch" type="button" data-act="tagBatch140" '+(!tagPage140.uids.length||!d.labels.length?'disabled':'')+'>Etiquetar página ('+tagPage140.uids.length+')</button><small>As etiquetas não protegem de venda. Use o cadeado ou favorito para isso. Os outros filtros continuam funcionando.</small></div>';
 return tagControlsBase140(ctx,result,safe).replace(/<\/section>$/,h+'</section>');
};
monCard=function(p,inTeam){const h=tagCardBase140(p,inTeam);return tab==='team'?h.replace('<div class="mon-actions">',tagCard140(p)+'<div class="mon-actions">'):h;};
safeMon63=function(p,inTeam){return tagSafeCardBase140(p,inTeam).replace('<div class="safe-mon-controls63">','<div class="safe-mon-controls63">'+tagCard140(p));};
function tagManageMarkup140(id=''){
 const d=tagState140(),l=tagLabel140(id);tagManager140={owner:state,id:l?.id||''};
 showModal('<section class="tag140-modal"><span class="eyebrow">ORGANIZAÇÃO · PC</span><h2>Gerenciar etiquetas</h2><p>Até '+TAG_MAX140+' etiquetas pessoais. Renomear mantém os Pokémon vinculados. Excluir remove apenas a etiqueta.</p><div class="tag140-list">'+d.labels.map(x=>'<div>'+tagChip140(x)+'<small>'+tagCount140(x.id,[...state.team,...state.box])+' Pokémon</small><button data-act="tagManage140" data-id="'+x.id+'">Editar</button><button data-act="tagDelete140" data-id="'+x.id+'" aria-label="Excluir etiqueta '+esc(x.name)+'">Excluir</button></div>').join('')+'</div><label>Nome <input id="tagName140" maxlength="24" placeholder="Ex.: Time da Liga" value="'+esc(l?.name||'')+'"></label><label>Cor <select id="tagColor140">'+Object.entries(TAG_COLORS140).map(([k,v])=>'<option value="'+k+'" '+((l?.color||'jade')===k?'selected':'')+'>'+v+'</option>').join('')+'</select></label><div class="controls"><button data-act="tagNew140" '+(d.labels.length>=TAG_MAX140?'disabled':'')+'>Nova etiqueta</button><button class="primary" data-act="tagSave140" '+(!l&&d.labels.length>=TAG_MAX140?'disabled':'')+'>'+(l?'Salvar edição':'Criar etiqueta')+'</button><button data-act="cancel">Fechar</button></div></section>');
 return true;
}
function tagDraftMarkup140(){
 const d=tagDraft140;if(!d||d.owner!==state)return false;
 const data=tagState140(),mons=d.uids.map(uid=>allMons().find(p=>p.uid===uid)).filter(Boolean);
 if(mons.length!==d.uids.length)return false;
 const multi=d.mode==='add';
 showModal('<section class="tag140-modal"><span class="eyebrow">ETIQUETAS · '+(multi?'PÁGINA ATUAL':'COMPANHEIRO')+'</span><h2>'+(multi?'Organizar '+mons.length+' Pokémon':esc(monName88(mons[0])))+'</h2><p>'+(multi?'A etiqueta será acrescentada apenas aos exemplares abaixo. Nenhum Pokémon será movido e as etiquetas atuais permanecem.':'Marque todas as etiquetas que deseja manter neste companheiro.')+'</p><div class="tag140-preview">'+mons.map(p=>'<div>'+spr(p,.67)+'<span>'+esc(monName88(p))+'<small>Nv. '+p.lv+' · IV '+ivPercent13(p)+'%</small></span></div>').join('')+'</div><div class="tag140-filters">'+data.labels.map(l=>'<button type="button" data-act="tagPick140" data-id="'+l.id+'" data-tag-color="'+l.color+'" aria-pressed="'+d.ids.includes(l.id)+'">'+(d.ids.includes(l.id)?'✓ ':'＋ ')+esc(l.name)+'</button>').join('')+'</div><div class="controls"><button class="primary" data-act="tagApply140" '+(multi&&!d.ids.length?'disabled':'')+'>Salvar etiquetas</button><button data-act="tagManage140">Gerenciar</button><button data-act="cancel">Cancelar</button></div></section>');return true;
}
const tagActionBase140=action;
action=function(el){
 const a=el?.dataset?.act,id=el?.dataset?.id;
 if(a==='tagFilter140')return tab==='team'&&tagFilter140(id);
 if(a==='tagManage140'||a==='tagNew140'){if(tab!=='team')return false;tagDraft140=null;return tagManageMarkup140(a==='tagNew140'?'':id);}
 if(a==='tagSave140'){
  if(tab!=='team'||!tagManager140||tagManager140.owner!==state)return false;
  if(tagCreate140($('tagName140')?.value,$('tagColor140')?.value,tagManager140.id)){render();return tagManageMarkup140();}return false;
 }
 if(a==='tagDelete140'){
  const l=tagLabel140(id);if(tab!=='team'||!tagManager140||tagManager140.owner!==state||!l||!confirm('Excluir a etiqueta "'+l.name+'"? Nenhum Pokémon será excluído.'))return false;
  if(tagDelete140(id)){if(pcFilter92.tag140===id)pcFilter92.tag140='all';render();return tagManageMarkup140();}return false;
 }
 if(a==='tagEdit140'||a==='tagBatch140'){
  if(tab!=='team')return false;tagManager140=null;
  const uid=el.dataset.uid,multi=a==='tagBatch140',uids=multi?(tagPage140?.owner===state?tagPage140.uids.slice():[]):allMons().some(p=>p.uid===uid)?[uid]:[];
  if(!uids.length)return false;tagDraft140={owner:state,uids,ids:multi?[]:tagIds140(uid).slice(),mode:multi?'add':'replace'};return tagDraftMarkup140();
 }
 if(a==='tagPick140'){
  if(!tagDraft140||tagDraft140.owner!==state||!tagLabel140(id))return false;
  const d=tagDraft140;d.ids=d.ids.includes(id)?d.ids.filter(x=>x!==id):[...d.ids,id];return tagDraftMarkup140();
 }
 if(a==='tagApply140'){
  const d=tagDraft140;if(tab!=='team'||!d||d.owner!==state||d.mode==='add'&&!d.ids.length)return false;
  // A stale selection can never silently tag a different Pokémon after editing/import.
  if(d.uids.some(uid=>!allMons().some(p=>p.uid===uid))){notify('A coleção mudou. Abra a seleção novamente.');return false;}
  if(!tagApply140(d.uids,d.ids,d.mode))return false;
  tagDraft140=null;closeModal();render();notify('Etiquetas salvas.');return true;
 }
 if(a==='cancel'){tagDraft140=null;tagManager140=null;}
 return tagActionBase140(el);
};
