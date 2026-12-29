'use strict';
// Read-only tactical overview of the actual equipped moves. Type-only comparison, not a battle prediction.
const SYNERGY_TYPES102=GUIDE_TYPES76.slice();
function synergyProfile102(p){
 const moves=getMoves(p).filter(m=>m&&m.category!=='status'&&SYNERGY_TYPES102.includes(m.t)&&!m.fixedDamage74&&(Number(m.power)>0||m.variablePower74));
 const offensive=new Set(SYNERGY_TYPES102.filter(def=>moves.some(m=>factor76(m.t,[def])>1)));
 const defense=Object.fromEntries(SYNERGY_TYPES102.map(t=>[t,mult(t,p)]));
 return {p,moves,offensive,defense};
}
function synergyData102(){
 const team=state.team.filter(p=>p&&DB[p.n]),profiles=team.map(synergyProfile102);
 const rows=SYNERGY_TYPES102.map(t=>{
  const strong=profiles.filter(p=>p.offensive.has(t)),weak=profiles.filter(p=>p.defense[t]>1),resist=profiles.filter(p=>p.defense[t]<1),immune=profiles.filter(p=>p.defense[t]===0);
  return {t,strong,weak,resist,immune};
 });
 const uncovered=rows.filter(r=>!r.strong.length).map(r=>r.t),risks=rows.filter(r=>r.weak.length>=Math.max(2,Math.ceil(team.length/2))&&!r.resist.length).map(r=>r.t);
 return {profiles,rows,uncovered,risks};
}
function synergySuggestions102(data){
 const candidates=state.box.filter(p=>p&&DB[p.n]&&p.hp>0&&state.training?.uid!==p.uid&&!nurseryHas(p.uid)&&!state.progress37?.trade?.includes(p.uid));
 const ranked=candidates.map(p=>{
  const v=synergyProfile102(p),extra=data.uncovered.filter(t=>v.offensive.has(t)),resists=data.risks.filter(t=>v.defense[t]<1);
  return {p,extra,resists,score:extra.length*2+resists.length*3};
 }).filter(x=>x.score>0).sort((a,b)=>b.score-a.score||b.p.lv-a.p.lv||ivPercent13(b.p)-ivPercent13(a.p));
 // One suggestion per species, no duplicate stacks.
 const seen=new Set();return ranked.filter(x=>{if(seen.has(x.p.n))return false;seen.add(x.p.n);return true;}).slice(0,3);
}
function synergyChipList102(ids){return ids.length?ids.map(t=>chip76(t,18)).join(' '):'<span class="muted">Nenhum</span>';}
function synergyNames102(arr){return arr.length?esc(arr.map(x=>typeof monName88==='function'?monName88(x.p):DB[x.p.n].name).join(', ')):'Nenhum';}
function synergyPanel102(){
 const data=synergyData102(),suggestions=synergySuggestions102(data);
 return '<section class="synergy-modal102"><header><div>'+icon65('compare',44)+'<div><span class="eyebrow">MANUAL DO TREINADOR · ESTRATÉGIA</span><h2>Sinergia da equipe</h2><p>Analise os seis companheiros e seus golpes equipados. O objetivo é conhecer as opções, não prever uma vitória.</p></div></div><button class="mini" data-act="cancel">Fechar</button></header><div class="synergy-summary102"><article><small>Cobertura ofensiva</small><b>'+(18-data.uncovered.length)+'/18</b><span>Tipos puros com pelo menos um golpe superefetivo</span></article><article><small>Pontos de cobertura</small><b>'+data.uncovered.length+'</b><span>Tipos sem golpe superefetivo equipado</span></article><article><small>Riscos defensivos</small><b>'+data.risks.length+'</b><span>Metade ou mais fracos e nenhum resistente</span></article></div><div class="synergy-alert102"><div><b>Sem cobertura superefetiva</b><div>'+synergyChipList102(data.uncovered)+'</div></div><div><b>Vulnerabilidades coletivas</b><div>'+synergyChipList102(data.risks)+'</div></div></div><div class="synergy-table102" tabindex="0"><table><thead><tr><th>Tipo de confronto</th><th>Atacantes SE</th><th>Fracos ao golpe</th><th>Resistentes</th><th>Imunes</th></tr></thead><tbody>'+data.rows.map(r=>'<tr><th>'+chip76(r.t,21)+'</th><td class="'+(!r.strong.length?'alert102':'good102')+'" title="'+synergyNames102(r.strong)+'">'+r.strong.length+'</td><td class="'+(data.risks.includes(r.t)?'alert102':'')+'" title="'+synergyNames102(r.weak)+'">'+r.weak.length+'</td><td class="'+(r.resist.length?'good102':'')+'" title="'+synergyNames102(r.resist)+'">'+r.resist.length+'</td><td title="'+synergyNames102(r.immune)+'">'+r.immune.length+'</td></tr>').join('')+'</tbody></table></div><h3>Companheiros que podem complementar</h3><p class="muted small">Sugestões da reserva disponível, baseadas apenas em cobertura adicional e resistência a riscos atuais. Não incluem substituição automática; uma troca pode abrir outras fraquezas.</p><div class="synergy-suggestions102">'+(suggestions.length?suggestions.map(({p,extra,resists})=>'<article>'+spr(p,1.2)+'<div><b>'+esc(typeof monName88==='function'?monName88(p):DB[p.n].name)+' · Nv. '+p.lv+'</b><small>IV '+ivPercent13(p)+'% · CP '+cp13(p)+'</small><small>Golpes adicionais: '+synergyChipList102(extra)+'</small><small>Resistência ao risco: '+synergyChipList102(resists)+'</small></div></article>').join(''):'<p>Nenhum Pokémon livre no PC acrescenta cobertura ou resistência a estes riscos.</p>')+'</div><p class="muted small">Tipos de alvo puros. A resistência considera a combinação de tipos e Levitação do companheiro; a cobertura ofensiva exclui golpes de dano fixo e não considera habilidades dos alvos, status, precisão, atributos ou dano. Imunes também contam como resistentes. Pokémon desmaiados entram na análise da composição, mas não podem lutar até recuperar.</p><div class="controls"><button class="mini" data-act="guide76">Consultar atlas de tipos</button><button class="primary" data-act="cancel">Voltar à equipe</button></div></section>';
}
const synergyTeam102=team;team=function(){const h=synergyTeam102();return '<div class="synergy-entry102"><div>'+icon65('compare',32)+'<div><b>Sinergia da equipe</b><small>Veja lacunas de tipos e sugestões da sua reserva.</small></div></div><button class="mini primary" data-act="synergyOpen102">Analisar equipe</button></div>'+h;};
const synergyAction102=action;action=function(el){if(el?.dataset?.act==='synergyOpen102'){showModal(synergyPanel102());return;}return synergyAction102(el);};
window.PokemonLacosSynergy102={snapshot:()=>synergyData102()};
