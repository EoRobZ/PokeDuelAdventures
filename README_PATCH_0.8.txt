POKÉMON — VALE DOS ECOS | ALPHA 0.8 — TREINADOR E ESTRATÉGIA

Instalação: feche o jogo, faça backup da pasta Alpha 0.7, extraia este ZIP
sobre ela (substitua os arquivos pedidos), abra index.html e recarregue.
Não apague a pasta de sprites nem altere o caminho do jogo. O save usa a
mesma chave de armazenamento local. Não reinicie a campanha para atualizar.

NOVIDADES
- 54 entradas no catálogo local de golpes (incluindo Desespero), até 4
  golpes ativos, PP, precisão, prioridade, aprendizado automático por nível.
- IV (0–31), EV (até 252 por atributo/510 total), 10 naturezas selecionadas.
  Saves antigos recebem IV 15, EV 0, natureza neutra, mantendo nível e XP.
- Poder, precisão e PP de golpes conhecidos como referência. Aprendizado
  adaptado ao protótipo, não é a lista oficial completa por geração. Algumas
  famílias têm listas específicas; demais espécies usam perfis por tipo.
- IA de treinadores pondera efetividade, STAB, poder e precisão; selvagens
  escolhem entre golpes disponíveis. Prioridade antes da velocidade.
- Sono, congelamento, efeitos já existentes e habilidades dos três iniciais
  de Kanto (Chama, Torrente, Supercrescimento) quando HP <= 1/3.
- Captura usa HP, taxa por espécie e condições de status (modelo simplificado).
- Loja individual: Pokébola, poção, cinco pedras e cabo de ligação (item
  alternativo de evolução por troca, regra do Vale dos Ecos).
- Mochila: usar poções, evoluir Pokémon compatíveis, consultar atributos,
  IVs, EVs, natureza, golpes e PP. Centro/abrigo recuperam HP, status e PP.
- Pokédex de Kanto com 151 espécies, busca e registro visto/capturado.
- Ravi, novo treinador na Rota das Névoas. Detalhes gráficos novos de
  vegetação, pedras, flores, placas e lago; dois mapas anteriores preservados.
- Modos de exploração e probabilidades de shiny permanecem bloqueados por
  campanha: Clássico 1/512, Livre 1/1024 por geração de encontro.

FONTES DE REFERÊNCIA (nenhum pacote externo foi incorporado diretamente)
https://github.com/PokeAPI/pokeapi/blob/master/data/v2/csv/moves.csv
https://github.com/PokeAPI/pokeapi/blob/master/data/v2/csv/pokemon_moves.csv
https://github.com/smogon/damage-calc
https://github.com/smogon/pokemon-showdown
https://github.com/smogon/pokemon-showdown/blob/master/data/text/abilities.ts
O ambiente não resolveu o host raw.githubusercontent.com. O catálogo foi
elaborado localmente, inspirado nas regras conhecidas; sem importação integral
da PokéAPI, Smogon, Tiled ou assets externos. Sem dependência de rede nova.
O nível de aprendizagem, o ganho de EV, os preços e a captura são ajustes
próprios de prototipagem. O sistema de XP anterior foi mantido para compatibilidade.
Não inclui ainda habilidades completas, clima, amizade, reprodução ou todas
as regras especiais de golpes. Gráficos de mapa são desenhados via Canvas.

VALIDAÇÃO
Chromium com HTML, CSS e scripts locais injetados: seleção, dois mapas,
retorno, evolução de shiny, imunidade, combate, encontros visíveis somente
no mato, migração do save 0.7, busca Pokédex, mochila, compra, evolução por
pedra, recuperação/consumo PP. Não houve erros JS nos cenários testados.
O conjunto de sprites local do jogador não estava disponível para validar.
