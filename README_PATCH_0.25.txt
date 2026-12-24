POKÉMON LAÇOS — ALPHA 0.25.0 — LAÇOS E MEMÓRIAS
Base obrigatória: Alpha 0.24.6, com as atualizações anteriores instaladas.
Extraia este ZIP na raiz do jogo, substituindo os arquivos solicitados. Publique também version.json e os JS/CSS novos. Não é necessário reiniciar a campanha, alterar a ROM ou substituir a biblioteca de sprites.

Abra a ficha de um Pokémon da equipe ou da reserva e procure Laços e Memórias. A linha do tempo individual registra novas capturas/iniciais, primeira vitória registrada, marcos de nível a cada 10 níveis, evoluções por nível ou pedra, participação em derrotas de líderes, marcos de amizade, IVs conquistados e treinamentos concluídos. A participação em ginásios é contabilizada para Pokémon conscientes que receberam a recompensa de pelo menos um adversário vencido no desafio concluído. Não atribui insígnias antigas automaticamente.
Os passos de vínculo e as vitórias históricas já registradas são mantidos; a origem antiga é recuperada quando captureInfo23 existe. Espécie, nível, data ou fatos antigos que não foram registrados não são inventados. Treinamentos e IVs ganhos são contados a partir desta atualização. O novo carrossel inclui o sistema e informa os bônus de avistamentos shiny.

Testes: sintaxe JS; Chromium com scripts locais embutidos e armazenamento simulado; ficha em 390x844, 844x390 e 1440x900; indivíduos da mesma espécie isolados; dados antigos; treinamento real com tempo simulado; persistência em JSON; evolução; marcos de amizade; fluxo de três adversários de ginásio com vitória simulada; captura com sorteio forçado e animação simulada. Não foi executada uma campanha completa, teste em aparelho físico ou publicação no GitHub Pages.
Escopo: memórias individuais. Acampamento e habilidades de exploração ainda não implementados.
