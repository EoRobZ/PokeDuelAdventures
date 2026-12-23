POKÉMON — VALE DOS ECOS | ALPHA 0.6
Patch incremental para Alpha 0.5. Extraia os arquivos na raiz do jogo, substituindo os existentes. Não apague a pasta sprites nem o sprite-manifest.js gerado no seu computador. Não é necessário reiniciar a jornada.

ENCONTROS VISÍVEIS
- Até dois Pokémon por habitat (até dez no mapa). Surgem na grama, permanecem por 18–28 segundos de exploração, desaparecem suavemente e voltam a surgir depois de 2,2–4,5 segundos.
- A cada 1,8–3,9 segundos, podem dar um passo de uma célula, com transição de 360 ms e pausas aleatórias. Não atravessam obstáculos, NPCs, outros Pokémon, jogador ou limites do habitat.
- Encostar em um Pokémon inicia a batalha contra a espécie e nível daquele encontro. Caminhar na grama vazia não inicia batalha. A contagem de permanência e o movimento são suspensos durante batalhas e enquanto a aba não está visível.
- O mapa usa elementos IMG para manter os GIFs animados, sem modificar os arquivos. Caso o sprite não seja localizado, uma etiqueta com o nome identifica o encontro. Se necessário, execute INDEXAR_SPRITES.bat da versão 0.4 ou selecione a pasta sprites/pokemon na interface.
- Mantidos: 151 espécies, distribuição por habitat e raridade, XP, nível 1–100, equipe de seis, reserva e salvamento anterior.

VALIDAÇÃO: sintaxe JS e teste funcional Chromium com scripts carregados diretamente e GIFs de teste: cinco habitats, dez encontros, deslocamento, contato, ausência de encontros invisíveis na grama vazia, expiração, reaparecimento e pausa durante batalha. A abertura convencional do site de teste foi bloqueada pelo ambiente; o acervo real de sprites do usuário não foi fornecido.
