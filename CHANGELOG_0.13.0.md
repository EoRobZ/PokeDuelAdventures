# Pokémon Laços — Gameplay Híbrido 0.13.0

## Direção desta versão
O foco passa a ser a progressão automática por percursos até cada ginásio. Não há botão para iniciar batalhas. Mapas caminháveis, cidades, NPCs e World Creator continuam separados.

## Percurso automático
- Cada desafio principal possui um percurso visual de 31 etapas, inspirado na referência enviada pelo usuário.
- A distribuição das etapas combina batalhas contra Pokémon selvagens, treinadores e eventos aleatórios.
- O percurso usa as rotas e biomas já cadastrados no módulo de campanha, sem criar cidades ou exploração caminhável.
- O líder do ginásio é iniciado automaticamente ao concluir o percurso e cumprir os requisitos de batalha.
- A navegação para coleção/mercado pausa a progressão entre etapas; ao voltar à aventura, ela retoma automaticamente.
- Há controle para pausar/retomar o percurso, mas não há botão de iniciar batalha.

## Derrota e recuperação
- Se toda a equipe desmaiar, o percurso e os requisitos de vitória do desafio atual são reiniciados.
- A equipe vai automaticamente ao Centro Pokémon, recebe PV completos e cura de status, e retorna ao início do percurso.
- Perdas de desafios de ginásio também reiniciam o percurso e acionam recuperação automática.

## Eventos aleatórios
- Recompensas em moedas.
- Suprimentos de Poké Bolas e Great Balls.
- Pontos de descanso com recuperação parcial.
- Baús com itens.
- Eventos misteriosos com recompensa aleatória.

## Coleção, IV e CP
- Cada Pokémon recebe IVs individuais de Ataque, Defesa e PV, de 0 a 31.
- Pokémon shiny recebem uma distribuição superior: os três IVs são sorteados entre 0 e 31, mas a combinação shiny precisa somar pelo menos 70/93 (aprox. 75%); os demais são totalmente aleatórios entre 0 e 31.
- IVs são preservados ao capturar o Pokémon encontrado e permanecem após evolução.
- CP é calculado a partir da espécie, nível e IVs; os IVs também influenciam PV e dano em pequena proporção.
- PC ganhou filtros por faixa de CP, IV mínimo, shiny, favoritos e tipo, além de ordenação por CP/IV.
- Venda individual de Pokémon comuns da reserva, com confirmação e preço derivado de CP, IV e nível.
- Shinies, lendários, favoritos e Pokémon ocupados ficam protegidos contra venda nesta versão.
- Mercado rápido permite comprar pacotes de 1, 5 ou 10 Poké Bolas/Great Balls.

## Combate
- Mantém combate 100% automático, sem PP e sem escolha manual de golpes.
- Captura continua sendo uma decisão do jogador; captura assistida permanece opcional.
- Eventos de treinador não permitem captura.

## Compatibilidade
- Mantém a chave de armazenamento e o save schema v1.
- Migração adiciona IVs e dados do percurso aos Pokémon/saves existentes sem apagar coleção, equipe, itens, campanha ou creche.
- Nenhum asset novo é necessário; o patch reutiliza os assets existentes.
