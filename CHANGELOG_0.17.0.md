# Pokémon Laços — Gameplay Híbrido 0.17.0

## Sprites animados como padrão
- O resolvedor de Pokémon agora procura primeiro `animated/` para as espécies normais.
- Para Pokémon Shiny, procura primeiro `animated-shiny/` e depois `shiny/` estático.
- PNGs numéricos continuam disponíveis como fallback, sem exigir renomeação ou remoção dos arquivos existentes.
- Aceita GIF, WebP animado e APNG, além dos PNGs tradicionais.
- Reconhece IDs simples (`1`), IDs com três dígitos (`001`) e nomes de espécies.
- Procura tanto em `assets/pokemon/` quanto em `pokemon/`, relativos ao `index.html`.
- Mantém suporte a spritesheets horizontais antigos, sem quebrar os quadros frente/costas/Shiny.
- A auditoria de Configurações passa a informar quantos sprites normais e Shiny animados foram encontrados.

## Compatibilidade
- Nenhuma alteração no formato do save.
- Sem inclusão ou duplicação de assets no patch.
- A biblioteca PNG existente permanece como fallback.
