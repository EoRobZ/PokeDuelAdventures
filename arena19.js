'use strict';
// Pokémon Laços — Gameplay Híbrido 0.19.0
// Camada visual de arenas: reutiliza os cenários existentes e acrescenta a arena exclusiva do Ginásio de Brock.
// Não altera combate, captura, economia, progressão nem estrutura do save.

const arenaProfileBase19 = arenaProfile18;
const settingsBase19 = settings;

const ARENA_GYM_META19 = {
  'Brock':      {profile:'brock',  theme:'rock',      gym:'Brock'},
  'Misty':      {profile:'lake',   theme:'water',     gym:'Misty'},
  'Lt. Surge':  {profile:'forest', theme:'electric',  gym:'Lt. Surge'},
  'Erika':      {profile:'forest', theme:'flora',     gym:'Erika'},
  'Koga':       {profile:'cave',   theme:'poison',    gym:'Koga'},
  'Sabrina':    {profile:'cave',   theme:'psychic',   gym:'Sabrina'},
  'Blaine':     {profile:'cave',   theme:'volcanic',  gym:'Blaine'},
  'Giovanni':   {profile:'cave',   theme:'earth',     gym:'Giovanni'},
  'Lorelei':    {profile:'lake',   theme:'ice',       gym:'Lorelei'},
  'Bruno':      {profile:'cave',   theme:'martial',   gym:'Bruno'},
  'Agatha':     {profile:'cave',   theme:'ghost',     gym:'Agatha'},
  'Lance':      {profile:'forest', theme:'dragon',    gym:'Lance'},
  'Rival':      {profile:'forest', theme:'champion',  gym:'Rival'}
};

const ARENA_ROUTE_THEME19 = {
  forest:'forest', grove:'forest', petals:'flora', port:'electric',
  lake:'water', celeste:'water', marsh:'poison',
  cave:'rock', granite:'rock', temple:'psychic', volcano:'volcanic',
  earth:'earth', victory:'champion', hidden:'champion'
};

function arenaDescriptor19(){
  const b=state?.battle;
  if(b?.kind==='gym'){
    const gym=GYMS?.[b.stage];
    if(gym&&ARENA_GYM_META19[gym.leader])return {...ARENA_GYM_META19[gym.leader],kind:'gym'};
  }
  if(b?.kind==='league'){
    const leader=LEAGUE?.[b.stage]?.leader;
    if(leader&&ARENA_GYM_META19[leader])return {...ARENA_GYM_META19[leader],kind:'league'};
  }
  const r=route();
  const profile=['forest','lake','cave'].includes(r?.biome)?r.biome:'forest';
  return {profile,theme:ARENA_ROUTE_THEME19[r?.id]||profile,kind:'route',gym:''};
}

// O renderizador 0.18 consulta esta função para selecionar o arquivo de fundo.
arenaProfile18=function(){return arenaDescriptor19().profile;};

const arenaBase19=arena;
arena=function(){
  let html=arenaBase19();
  const meta=arenaDescriptor19();
  html=html.replace(/<div class="arena ([^"]*)"/,`<div class="arena $1 arena-scene19 arena-theme19-${meta.theme}"`);
  html=html.replace(/data-arena-profile18="([^"]*)"/,`data-arena-profile18="${meta.profile}" data-arena-profile19="${meta.profile}" data-arena-theme19="${meta.theme}" data-arena-kind19="${meta.kind}" data-arena-gym19="${meta.gym||''}"`);
  html=html.replace('<div class="weather-layer"></div>','<div class="weather-layer"></div><div class="arena-atmosphere19" aria-hidden="true"></div><div class="arena-depth19" aria-hidden="true"></div>');

  const enemy=state?.battle?.enemy;
  if(enemy){
    const code=String(DB?.[enemy.n]?.code||'');
    const floating=code.includes('W')||code.includes('V');
    html=html.replace(/<div class="stage-actor enemy([^\"]*)"/,(match,classes)=>`<div class="stage-actor enemy${classes}${floating?' arena-floater19':''}" data-enemy-types19="${code}" data-floating19="${floating?'1':'0'}"`);
  }
  return html;
};

// O hidratador 0.18 continua responsável por resolver assets locais. Esta camada só limpa
// o estado de resolução quando a arena muda de perfil entre etapas/desafios.
const hydrateArenaBase19=hydrateArenaImages16;
hydrateArenaImages16=function(){
  for(const el of document.querySelectorAll('.arena')){
    const key=el.dataset.arenaProfile19||el.dataset.arenaProfile18||'forest';
    if(el.dataset.arenaResolved18!==key){el.dataset.arenaResolved18='';el.dataset.arenaAsset16='';}
  }
  return hydrateArenaBase19();
};

settings=function(){
  return settingsBase19().replace(/Gameplay Híbrido 0\.18\.0[^<]*/,'Gameplay Híbrido 0.19.0 · arenas por bioma e ginásio, iluminação contextual e composição refinada da batalha.');
};

if(window.PokemonLacosBattle18)window.PokemonLacosBattle18.arenaProfile=()=>arenaDescriptor19().profile;
window.PokemonLacosArena19={descriptor:arenaDescriptor19,profile:()=>arenaDescriptor19().profile,themes:Object.keys(ARENA_ROUTE_THEME19),gymProfiles:ARENA_GYM_META19};
