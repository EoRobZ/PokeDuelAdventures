# Validação técnica — Pokémon Laços 0.50.5

Base: cópia completa da versão 0.50.4.

## Correção dos Pokémon visíveis
- Reproduzida a falha: o runtime 4.4 retornava uma lista vazia de habitats para mapas originais, pois a função `getEncounterHabitats` é destinada aos mapas personalizados.
- O runtime 4.5 também renumera os nomes exibidos das rotas quando uma área personalizada é inserida entre mapas da campanha. O sistema antigo comparava essas etiquetas de apresentação com as chaves estáveis de `encounterAreas`, fazendo a lista de tiles válidos ficar vazia.
- Corrigido o fallback para `encounterAreas` nos mapas originais.
- A seleção de habitat agora usa identificadores estáveis: para mapas personalizados usa o nome devolvido pelo runtime 4.4; para mapas originais usa a chave de `encounterAreas`.
- A validação de captura de encontro, o guia de níveis/períodos e a pesca usam o mesmo identificador estável.

## Testes automatizados
- `node --check` em todos os arquivos JavaScript alterados: aprovado.
- Chromium: Pokémon selvagens criados e renderizados no DOM em rotas 1–5, 7–9 e mapa personalizado 19 no modo Exploração Livre.
- Encontro por contato com Pokémon visível: batalha selvagem iniciada corretamente.
- Modo Clássico: `rollWild` e validação de batalha continuam funcionando.
- Áreas seguras (mapas 0, 6 e 10–18): zero spawns, conforme esperado.
- Sprite visível: elemento renderizado com dimensões não nulas e nome da espécie.
- Velocidade externa: 0,394 unidade em 100 ms (3,94 unidades/s), aproximadamente +8% sobre 3,65.
- Velocidade em cômodo narrativo: 0,362 unidade em 100 ms (3,62 unidades/s), aproximadamente +8% sobre 3,35.
- Movimento contínuo, diagonal, teclado, analógico, colisão, seguidor, transição de mapa, bloqueio de rota e interação da TV: testes de regressão aprovados.
- Erros JavaScript de página nos testes: nenhum.

## Escopo
Os testes automatizados não substituem a conferência final no computador/controle do usuário. A campanha, os saves, mapas, tilesets, colisões, transições e assets não foram alterados.
