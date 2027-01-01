'use strict';
// DEV-only eligibility contract, no actual capture/evolution/fabrication mutation.
const JOHTO_ITEMS206={"sunStone":{"name":"Pedra Solar","badge":2,"source":"patrol + lab","repeatable":true,"guaranteedFallback":"Receita de pesquisa após rota de Goldenrod","materials":["resin","core"]},"kingsRock":{"name":"Rocha do Rei","badge":4,"source":"field research + lab","repeatable":true,"guaranteedFallback":"Receita de fabricação após pesquisa aquática","materials":["alloy","core"]},"metalCoat":{"name":"Revestimento Metálico","badge":4,"source":"lab","repeatable":true,"guaranteedFallback":"Receita após pesquisa de metais","materials":["alloy","alloy","core"]},"dragonScale":{"name":"Escama de Dragão","badge":7,"source":"field research + lab","repeatable":true,"guaranteedFallback":"Receita após pesquisa de Blackthorn","materials":["resin","core"]},"upgrade":{"name":"Upgrade","badge":6,"source":"lab","repeatable":true,"guaranteedFallback":"Receita após tecnologia da Pokédex regional","materials":["alloy","core"]},"linkCable":{"name":"Cabo de ligação","badge":0,"source":"Kanto market existing","repeatable":true,"guaranteedFallback":"Acesso preservado à compra em Kanto","materials":[]}};
const JOHTO_EVOLUTION_METHODS206=new Set(['level','item','linked-item','bond','bond-time','equal-stats']);
const JOHTO_HABITAT_METHODS206=new Set(['wild','rare','fishing','tree-event','investigation','rock','reef','warm-zone']);
function johtoTime206(hour){return Number.isInteger(hour)&&hour>=0&&hour<24?(hour<6||hour>=19?'night':hour<11?'morning':'day'):null;}
function johtoTimeMatches206(req,hour){
 const t=johtoTime206(hour);return req==null||req==='any'||req===t||req==='day'&&t==='morning';
}
function johtoContext206(c){
 return c?.rehearsal===true&&c.region==='johto'&&Number.isInteger(c.badges)&&c.badges>=0&&c.badges<=8&&Number.isInteger(c.league)&&c.league>=0&&c.league<=5&&(!c.league||c.badges===8);
}
function johtoAcquire206(n,c){
 const p=johtoRow199(n),s=p?.source,deny=reason=>({ok:false,reason});
 if(!johtoContext206(c)||!s)return deny('Região não liberada ou fonte inexistente.');
 if(c.badges<(s.badges||0)||s.leagueComplete===true&&(c.badges!==8||c.league!==5))return deny('Avance nas insígnias e na Liga.');
 if(JOHTO_HABITAT_METHODS206.has(s.method)){
  if(c.method!==s.method||c.habitat!==s.habitat||!johtoTimeMatches206(s.time,c.hour))return deny('Método, habitat ou horário diferente da fonte.');
  // Special actions cannot convert themselves into ordinary encounters.
  if(s.method!=='wild'&&c.verifiedSource!==s.method)return deny('Ação específica ainda não confirmada.');
  return {ok:true,method:s.method,repeatable:true};
 }
 if(s.method==='companion-expedition'){
  const done=Array.isArray(c.completedQuests)&&c.completedQuests.includes(s.quest);
  if(c.method==='wild'&&c.habitat===s.wildAfterQuest&&(done||c.initialId===n))return {ok:true,method:'wild',repeatable:true};
  if(c.method===s.method&&c.verifiedSource===s.quest&&!done&&c.initialId!==n)return {ok:true,method:s.method,repeatable:false};
  return deny('Este companheiro exige sua expedição ou inicial escolhido; encontros posteriores são repetíveis.');
 }
 if(s.method==='legend-investigation'){
  if(c.method!==s.method||c.verifiedSource!==s.quest||c.traversalWon!==true||c.guardianWon!==true)return deny('Conclua o rastro, travessia e confronto.');
  return {ok:true,method:s.method,repeatable:true,oneTimeMilestoneReward:!(Array.isArray(c.completedQuests)&&c.completedQuests.includes(s.quest))};
 }
 if(s.method==='egg'){
  if(c.method!==s.method||c.compatiblePair!==true||!Array.isArray(c.parents)||c.parents.length!==2||!c.parents.some(x=>s.parents.includes(x)))return deny('Par compatível e família correta na creche.');
  return {ok:true,method:s.method,repeatable:true};
 }
 return deny('Esta espécie é obtida por evolução; verifique o exemplar e os recursos.');
}
function johtoEvolutionRows206(from){
 const rows=JOHTO_ROWS199.filter(p=>p.source.fromId===from&&JOHTO_EVOLUTION_METHODS206.has(p.source.method)).map(p=>copy(p.source));
 if(from===236){
  rows.push({id:106,fromId:236,method:'attack-stats',comparison:'>',minLevel:20,requiresExplicitChoice:true});
  rows.push({id:107,fromId:236,method:'defense-stats',comparison:'<',minLevel:20,requiresExplicitChoice:true});
 }
 return rows;
}
function johtoEvolution206(mon,target,c){
 const fail=reason=>({ok:false,reason});
 if(!johtoContext206(c)||!mon||!uid(mon.uid)||!int(mon.lv,1,100)||c.reserved===true||c.combat===true)return fail('Exemplar indisponível para evolução.');
 const s=johtoEvolutionRows206(mon.n).find(x=>x.id===target);
 if(!s)return fail('Evolução incompatível.');
 if(s.requiresExplicitChoice===true&&c.explicitChoice!==true)return fail('Confirme a evolução escolhida.');
 if(mon.lv<(s.minLevel||1))return fail('Nível insuficiente.');
 if((s.minBond||0)>0&&(!Number.isFinite(mon.bond)||mon.bond<s.minBond))return fail('Laço insuficiente.');
 if(s.time&&!johtoTimeMatches206(s.time,c.hour))return fail('Horário incompatível.');
 if(['equal-stats','attack-stats','defense-stats'].includes(s.method)){
  // Actual six-stat model; no arbitrary base-stat or IV-only comparison.
  const atk=combatStat73(mon,'atk'),def=combatStat73(mon,'def');
  if(!Number.isFinite(atk)||!Number.isFinite(def)||(s.method==='equal-stats'&&atk!==def)||(s.method==='attack-stats'&&atk<=def)||(s.method==='defense-stats'&&atk>=def))return fail('Distribuição de Ataque e Defesa incompatível.');
 }
 const items={};for(const id of s.items||[]){
  if(!JOHTO_ITEMS206[id]||c.badges<JOHTO_ITEMS206[id].badge)return fail('Tecnologia/insígnias para obter o item ainda indisponíveis.');
  items[id]=(items[id]||0)+1;
 }
 if(Object.entries(items).some(([id,q])=>!Number.isSafeInteger(c.items?.[id])||c.items[id]<q))return fail('Material de evolução insuficiente.');
 return {ok:true,uid:mon.uid,from:mon.n,to:target,items,method:s.method,choice:s.requiresExplicitChoice===true};
}
function johtoItemSource206(id,c){
 const s=JOHTO_ITEMS206[id];return johtoContext206(c)&&s&&c.badges>=s.badge?copy(s):null;
}
// A future activation must still check REGION_RELEASE181.johto and live safe
// boundary. No button, save hook, mutation or runtime activation path here.
