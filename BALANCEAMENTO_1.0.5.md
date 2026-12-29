# Travessia da Liga — estudo de balanceamento

## Diagnóstico reproduzido
Em nove simulações sintéticas com equipes de nível 100 (típica, diversa e fraca; três sementes cada) de 1.0.4, nenhuma chegou ao confronto final de Bruno na janela de 1.500 callbacks. Dos 205 reinícios por derrota, 146 foram contra treinadores comuns (71%). Atribuição: o caminho gerava repetidamente equipes de 4–6 adversários de nível próximo, recuperação insuficiente e reiniciava a rota inteira por derrotas comuns.

Na cópia do progresso previamente fornecido, com equipe nível 100 na etapa 5/47 de Bruno: 1.000 callbacks levaram a um pico de 15/47 com 15 novas derrotas e curas, sem erro de execução. Melhorar apenas os golpes não resolveu o desgaste estrutural.

## Simulação integrada da Liga
Mesma formação, níveis, IVs, EVs e golpes equipados do save anterior, sem trocar ou editar Pokémon, sem forçar vitórias. Scripts do jogo executam dano, decisões, captura, compra, cura, scheduler e transição reais; DOM e relógio são simulados, RNG com três sementes. O arquivo original não foi sobrescrito. Não é uma medição de duração no computador do jogador. O teste começou no Bruno, portanto comprova o restante da Liga, não uma nova campanha completa desde o início.

| Semente | Bruno (min simulados) | Até concluir a Liga (min simulados) | Novas derrotas | Resultado |
|---|---:|---:|---:|---|
| 337 | 1.54 | 8.01 | 5 | Concluiu |
| 123 | 1.43 | 6.92 | 1 | Concluiu |
| 919 | 1.19 | 5.93 | 1 | Concluiu |

Nos três casos o percurso de Bruno completou 47/47 sem derrota. Em nove outras simulações sintéticas de nível 100, as nove equipes passaram Bruno; uma teve uma derrota comum. Não é garantia de sucesso para qualquer equipe. Partidas com composição pouco adequada ainda podem perder e precisar reorganizar o time.

## Ritmo dos primeiros ginásios
Comparação sintética de seis Pokémon no nível 5 com recursos abundantes, sem captura automática, até três insígnias, três sementes, relógio simulado. Não corresponde a uma jornada iniciante normal e não estabelece prazo de dois dias.

| Semente | 1.0.4 (min simulados) | 1.0.5 (min simulados) | Derrotas 1.0.4 | Derrotas 1.0.5 |
|---|---:|---:|---:|---:|
| 337 | 1.66 | 2.97 | 5 | 20 |
| 123 | 1.51 | 2.36 | 4 | 8 |
| 919 | 1.19 | 2.7 | 3 | 13 |

A nova curva aumenta o tempo e exige mais decisões; a campanha sintética ainda é veloz, principalmente em velocidade 3x. Por isso, a próxima expansão deve alongar capítulos com objetivos próprios, espécies a descobrir e expedições opcionais, não multiplicar reinícios arbitrariamente.

## Fórmula e preservação
EXPNova = arredondar(28 + 18×Lv + 0,085×Lv² + 0,23×max(0,Lv−30)²). A necessidade anterior era 20+9×Lv. Exemplo, no nível 50: 1.233 em vez de 470; no nível 95: 3.477 em vez de 875. A diferença de nível adversário modula XP; reservas atrasadas têm pequeno bônus de recuperação. Os caps históricos dos ginásios não mudaram neste hotfix; a Liga agora limita a 95/96/97/98/99, 100 após Campeão. A barra parcial migra proporcionalmente e uma única vez. Ninguém perde níveis já alcançados.

## Pesquisa externa
- [Jogo original Poke'Catch](https://pokecatch-online.app/) é a referência enviada pelo Robson; a página pública não apresentou texto pesquisável.
- O print enviado pelo Robson mostra terceiro ginásio com cap 30 e zonas opcionais bloqueadas por requisitos.
- [Guia comunitário de progressão](https://eeeeeeeedison.github.io/pokecatch-online-guide/en/guide/progression-teams): apresenta limites por capítulo e recomenda formações.
- [Guia independente PokeCatch Online](https://pokecatchonline.com/guide/): descreve limite de nível por líder e níveis graduais na Liga. Não verificamos uma fórmula exata de XP de Poke'Catch. A fórmula do Laços foi criada e testada para sua própria mecânica.
- Direção futura: capítulos de combate, objetivos de coleção e zonas paralelas com requisitos e recompensas únicas; cenas originais e história do Vale.

## Limites da validação
As simulações executam JavaScript real, mas não representam efeitos visuais/latência, execução em segundo plano ou performance da instalação do jogador. O navegador real não estava disponível. Uma amostra de três sementes não mede taxas universais de vitória. As simulações de XP por KO assumem sucesso em cada KO e isolam a curva matemática.
