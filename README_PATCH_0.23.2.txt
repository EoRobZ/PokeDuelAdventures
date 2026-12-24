POKÉMON LAÇOS — Alpha 0.23.2 — Ritmo do Vale
Base: Alpha 0.23.1. Extraia sobre a pasta do jogo, substituindo os arquivos.
Não sobrescreve firered-library.js, sprites ou dados de salvamento.

Relógio do mundo: começa às 06:00 em uma campanha nova. 100 passos = uma hora
virtual; dia 06:00–17:59, noite 18:00–05:59. Os passos já salvos determinam o
horário das campanhas antigas. O relógio não avança com o jogo fechado.

Encontros: exclusividade por espécie dentro da tabela de cada rota, nunca
fora da progressão. Diurnos: Caterpie, Pidgey, Spearow, Mankey, Goldeen.
Noturnos: Ekans, Zubat, Oddish, Venonat. Demais espécies: ambos os períodos.
Os pesos dos níveis de raridade disponíveis são normalizados quando uma
categoria não tem espécies elegíveis. Pokémon visíveis já gerados antes da
mudança de horário mantêm a duração normal de sua aparição, incluindo shiny.
A pesca também respeita os horários. Chances shiny preservadas (1/512 e
1/1024). Guia da rota e Pokédex mostram horários de aparição.

Chuva: gotas pequenas, irregulares e sem textura repetida, com respingos.
Folhas: partículas breves nos passos válidos na grama alta; não afetam
colisões, encontros, movimento ou save. Respeita preferência de movimento
reduzido. A neblina é suave e a transição noturna tem tonalidade discreta.

Validação: sintaxe JavaScript; Chromium com scripts carregados diretamente,
armazenamento simulado, biblioteca FireRed instalada. 32.000 sorteios nas
8 rotas em ambos os períodos, limites do relógio, chuva, duração das folhas,
layout 1200, 390 e 844 px, sem erros JavaScript observados. Não testado em
celular físico nem no GitHub Pages. Efeitos desenhados por código, sem novos
assets externos. Balanceamento dos horários é inicial e pode ser refinado.
