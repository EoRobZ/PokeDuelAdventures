'use strict';
/* Pokémon Laços — Campaign Foundation 0.1
   Persistent campaign ledger. It does not grant content or fake future badges. */
const Campaign35 = (() => {
  const VERSION = 1;
  const badgeDefs = [
    {id:'rocha',name:'Rocha',leader:'Brock',city:'Cidade Granito',type:'Pedra',map:6},
    {id:'cascata',name:'Cascata',leader:'Misty',city:'Costa Celeste',type:'Água',map:10},
    {id:'trovao',name:'Trovão',leader:'Lt. Surge',city:'Porto dos Ecos',type:'Elétrico'},
    {id:'arcoiris',name:'Arco-íris',leader:'Erika',city:'Jardins de Celadon',type:'Planta'},
    {id:'alma',name:'Alma',leader:'Koga',city:'Vila das Brumas',type:'Veneno'},
    {id:'pantano',name:'Pântano',leader:'Sabrina',city:'Cidade Âmbar',type:'Psíquico'},
    {id:'vulcao',name:'Vulcão',leader:'Blaine',city:'Ilha Vulcânica',type:'Fogo'},
    {id:'terra',name:'Terra',leader:'Giovanni',city:'Cidade Silenciosa',type:'Terra'}
  ];
  const chapters = [
    {id:'prologue',title:'O Chamado do Silêncio',summary:'Vila Aurora, Carvalho e a escolha do primeiro Pokémon.'},
    {id:'granite',title:'Pedra e primeiros rumores',summary:'Cidade Granito, Brock e a primeira pista da Rocket.'},
    {id:'tides',title:'Marés que chamam',summary:'Costa Celeste, Misty e os Pokémon aquáticos inquietos.'},
    {id:'power',title:'Energia roubada',summary:'Porto dos Ecos, Usina do Farol e o Projeto Mew.'},
    {id:'garden',title:'O jardim sob a cidade',summary:'Jardins de Celadon e a operação clandestina da Rocket.'},
    {id:'tower',title:'A Torre das Vozes',summary:'Vila das Brumas e os registros de transporte.'},
    {id:'psychic',title:'O espelho psíquico',summary:'Cidade Âmbar e a verdade sobre o chamado.'},
    {id:'flame',title:'A chama da ambição',summary:'Ilha Vulcânica e o transmissor da Rocket.'},
    {id:'silence',title:'O chefe por trás do ginásio',summary:'Cidade Silenciosa, Giovanni e a Insígnia Terra.'},
    {id:'league',title:'Liga Índigo',summary:'Elite Four e a disputa pelo título.'},
    {id:'refuge',title:'O Refúgio do Silêncio',summary:'Pós-jogo e o encontro com Mewtwo.'}
  ];
  const fresh = () => ({
    version: VERSION, currentChapter:'prologue',
    badges:{}, rival:{encounters:{},lastResult:null}, rocket:{clues:{},bosses:{},chapters:{}},
    league:{started:false,elite:{},championDefeated:false,completed:false},
    hallOfFame:null, flags:{}
  });
  function ensure(s) {
    if (!s || typeof s!=='object') return fresh();
    let c=s.campaign35;
    if (!c || typeof c!=='object') c=fresh();
    else c={...fresh(),...c,badges:{...(c.badges||{})},rival:{...fresh().rival,...(c.rival||{}),encounters:{...(c.rival?.encounters||{})}},rocket:{...fresh().rocket,...(c.rocket||{}),clues:{...(c.rocket?.clues||{})},bosses:{...(c.rocket?.bosses||{})},chapters:{...(c.rocket?.chapters||{})}},league:{...fresh().league,...(c.league||{}),elite:{...(c.league?.elite||{})}},flags:{...(c.flags||{})}};
    // Migration is additive: legacy achievements remain authoritative for Brock/Misty.
    if (s.leader) c.badges.rocha ||= {earned:true,source:'legacy',at:null};
    if (s.misty23) c.badges.cascata ||= {earned:true,source:'legacy',at:null};
    c.version=VERSION;
    s.campaign35=c;
    return c;
  }
  function hasBadge(s,id){const c=ensure(s);if(id==='rocha')return !!(s.leader||c.badges.rocha?.earned);if(id==='cascata')return !!(s.misty23||c.badges.cascata?.earned);return !!c.badges[id]?.earned;}
  function badgeCount(s){return badgeDefs.filter(b=>hasBadge(s,b.id)).length;}
  function awardBadge(s,id,meta={}) {
    const c=ensure(s),def=badgeDefs.find(b=>b.id===id);if(!def)return false;
    if(hasBadge(s,id))return false;
    c.badges[id]={earned:true,source:meta.source||'campaign',at:meta.at||Date.now()};
    if(id==='rocha')s.leader=true;if(id==='cascata')s.misty23=true;
    return true;
  }
  function markRival(s,id,result){const c=ensure(s);if(!id)return false;if(c.rival.encounters[id])return false;c.rival.encounters[id]={result:result==='win'?'win':'loss',at:Date.now()};c.rival.lastResult=result;return true;}
  function markRocket(s,id){const c=ensure(s);if(!id||c.rocket.chapters[id])return false;c.rocket.chapters[id]={done:true,at:Date.now()};return true;}
  function markClue(s,id){const c=ensure(s);if(!id||c.rocket.clues[id])return false;c.rocket.clues[id]={found:true,at:Date.now()};return true;}
  function leagueUnlocked(s){return badgeCount(s)===8;}
  function recordElite(s,id){if(!['lorelei','bruno','agatha','lance'].includes(id)||!leagueUnlocked(s))return false;const c=ensure(s);if(c.league.elite[id])return false;c.league.started=true;c.league.elite[id]={defeated:true,at:Date.now()};return true;}
  function recordChampion(s,team) {if(!leagueUnlocked(s))return false;const c=ensure(s);if(!['lorelei','bruno','agatha','lance'].every(k=>c.league.elite[k]?.defeated)||c.league.championDefeated)return false;c.league.championDefeated=true;c.league.completed=true;c.hallOfFame={at:Date.now(),team:(team||[]).map(m=>({id:m.id,lv:m.lv,shiny:!!m.shiny}))};return true;}
  function nextObjective(s) {
    const c=ensure(s),n=badgeCount(s);
    if(!s.team?.length)return 'Conclua o encontro com o Professor Carvalho e escolha seu primeiro Pokémon.';
    if(!s.story?.rivalResult && s.story?.stage!=='journey')return 'Continue a introdução em Vila Aurora e conheça seu rival.';
    if(n===0)return 'Viaje até Cidade Granito e conquiste a Insígnia Rocha.';
    if(n===1)return 'Siga para Costa Celeste e conquiste a Insígnia Cascata.';
    if(n===2&&s.map!==11)return 'Siga para Porto dos Ecos e investigue os apagões no Farol dos Ecos.';
    if(n===2&&s.map===11&&!c.rocket.chapters['power-intro'])return 'Investigue os recrutas da Equipe Rocket no porto e descubra por que estão roubando baterias.';
    if(n===2&&s.map===11&&c.rocket.chapters['power-intro']&&!hasBadge(s,'trovao'))return 'Desafie Lt. Surge no Ginásio Elétrico e conquiste a Insígnia Trovão.';
    if(n===3&&s.map!==12)return 'Siga para Jardins de Celadon e investigue as alterações na estufa.';
    if(n===3&&s.map===12&&!c.rocket.chapters['garden-evidence'])return 'Encontre os dois agentes Rocket na cidade e impeça a coleta clandestina de amostras.';
    if(n===3&&s.map===12&&c.rocket.chapters['garden-evidence']&&!hasBadge(s,'arcoiris'))return 'Desafie Erika no Ginásio de Celadon e conquiste a Insígnia Arco-íris.';
    if(n===4&&s.map!==13)return 'Siga para Vila das Brumas e investigue os sons misteriosos da Torre dos Ecos.';
    if(n===4&&s.map===13&&!c.rocket.chapters['mist-evidence'])return 'Investigue a Torre dos Ecos e derrote os dois agentes Rocket que procuram os registros.';
    if(n===4&&s.map===13&&c.rocket.chapters['mist-evidence']&&!hasBadge(s,'alma'))return 'Desafie Koga no Ginásio das Brumas e conquiste a Insígnia Alma.';
    if(n===5&&s.map!==14)return 'Siga para Cidade Âmbar e investigue os registros do Instituto Psíquico.';
    if(n===5&&s.map===14&&!c.rocket.chapters['amber-investigation'])return 'Encontre Jessie, James e o comandante Rocket para interromper o Projeto Mew.';
    if(n===5&&s.map===14&&c.rocket.chapters['amber-investigation']&&!hasBadge(s,'pantano'))return 'Desafie Sabrina no Ginásio Psíquico e conquiste a Insígnia Pântano.';
    if(n===6&&s.map!==15)return 'Siga para a Ilha Vulcânica e investigue o transmissor escondido na Mansão Vulcânica.';
    if(n===6&&s.map===15&&!c.rocket.chapters['island-transmitter'])return 'Interrompa a operação Rocket: encontre Jessie, James e o cientista na ilha.';
    if(n===6&&s.map===15&&c.rocket.chapters['island-transmitter']&&!hasBadge(s,'vulcao'))return 'Desafie Blaine no Ginásio Vulcânico e conquiste a Insígnia Vulcão.';
    if(n===7&&s.map!==16)return 'Siga para Cidade Silenciosa. A oitava insígnia está ligada ao quartel da Equipe Rocket.';
    if(n===7&&s.map===16&&!c.rocket.chapters['silent-command'])return 'Encontre Jessie, James e o comandante Rocket no quartel antes de chegar a Giovanni.';
    if(n===7&&s.map===16&&c.rocket.chapters['silent-command']&&!hasBadge(s,'terra'))return 'Enfrente Giovanni no Ginásio e conquiste a Insígnia Terra.';
    if(n<8)return `Continue a jornada: ${n}/8 insígnias conquistadas.`;
    if(!s.campaign35.league.completed){
      if(s.map!==17)return 'Viaje ao Planalto Índigo. Com as oito insígnias, você pode desafiar a Elite Four.';
      const order=['lorelei','bruno','agatha','lance'],next=order.find(k=>!s.campaign35.league.elite[k]?.defeated);
      if(next)return `Desafie ${({lorelei:'Lorelei',bruno:'Bruno',agatha:'Agatha',lance:'Lance'})[next]} na sequência da Elite Four.`;
      if(!s.campaign35.league.championDefeated)return 'Você venceu a Elite Four! Enfrente o Campeão da Liga para entrar no Hall da Fama.';
      return 'Você entrou no Hall da Fama! O sinal psíquico ainda está ativo. A próxima etapa é investigar a origem do chamado.';
    }
    if(!s.campaign35.hallOfFame)return 'Conclua o registro no Hall da Fama.';
    if(!s.campaign35.flags?.mewtwoEncountered)return s.map===18?'Proteja o refúgio: derrote os três invasores da Equipe Rocket e converse com Mewtwo.':'Após a Liga, siga para a Ilha do Silêncio e descubra a origem do chamado psíquico.';
    return 'Você descobriu a verdade sobre o chamado. A jornada continua: fortaleça os laços e respeite a liberdade dos Pokémon.';
    return 'Investigue o Refúgio do Silêncio e o chamado de Mewtwo.';
  }
  function summary(s){const c=ensure(s);return {badges:badgeCount(s),totalBadges:8,leagueUnlocked:leagueUnlocked(s),leagueComplete:!!c.league.completed,chapter:c.currentChapter,objective:nextObjective(s)};}
  function render(s) {
    const c=ensure(s),n=badgeCount(s),obj=nextObjective(s);
    const rows=badgeDefs.map((b,i)=>`<div class="campaign35-badge ${hasBadge(s,b.id)?'earned':''}"><span>${String(i+1).padStart(2,'0')}</span><div><strong>${b.name}</strong><small>${b.leader} · ${b.type}</small></div><em>${hasBadge(s,b.id)?'Conquistada':i<2?'Disponível na versão atual':'Planejada'}</em></div>`).join('');
    const league=c.league.completed?'Campeão registrado':leagueUnlocked(s)?'Insígnias completas · Liga preparada para implementação':'Bloqueada até conquistar as 8 insígnias';
    return `<section class="campaign35-panel"><div class="campaign35-head"><div><small>POKÉMON LAÇOS · CAMPANHA PRINCIPAL</small><h3>Grande Jornada</h3></div><strong>${n}/8</strong></div><div class="campaign35-progress"><i style="width:${n/8*100}%"></i></div><p class="campaign35-objective"><b>Próximo objetivo</b>${obj}</p><details><summary>Ver caminho das oito insígnias</summary><div class="campaign35-list">${rows}</div></details><div class="campaign35-league"><b>Liga Índigo</b><span>${league}</span></div><small class="campaign35-note">A galeria mostra apenas conquistas reais. Conteúdo futuro não é desbloqueado artificialmente.</small></section>`;
  }
  return {VERSION,badgeDefs,chapters,ensure,hasBadge,badgeCount,awardBadge,markRival,markRocket,markClue,leagueUnlocked,recordElite,recordChampion,nextObjective,summary,render};
})();
