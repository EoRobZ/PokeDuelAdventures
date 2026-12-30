# Oficina de Poderes e TMs · Alpha 1.0.51

## Fluxo
1. Escolha o companheiro na equipe ou PC; pesquisa por espécie ou apelido, paginação e lista compacta em tela pequena.
2. Os quatro espaços ativos ficam no topo. Toque em um golpe aprendido e no espaço, ou arraste como antes. A ação agendada continua aguardando o fim do combate em andamento.
3. Aprendidos: até 3 sugestões aparecem primeiro, considerando potência, precisão, afinidade de tipo, atributos físicos/especiais e tipos já equipados. São sugestões, nunca equipadas sem solicitação.
4. TMs: mostra apenas compatíveis inicialmente; opção de ver todas. Cada cartão informa quantidade, nível/insígnias, origem e, quando falta o disco, atalho à fabricação.
5. Progressão: golpes naturais futuros e marcos de jornada. Técnicas de laço aparecem no painel do Pokémon relevante.

## Limites justos
A tabela aplica-se às novas concessões naturais (nível) e ao aprendizado de TMs (nível + insígnias), não retira poderes ou slots previamente aprendidos.
| Potência base | Aprendizado natural mínimo | TM: nível mínimo / insígnias |
|---|---:|---:|
| Até 65 | 1 | 8 / 0 |
| 66–80 | 12 | 12 / 1 |
| 81–95 | 24 | 24 / 2 |
| 96–110 | 36 | 36 / 4 |
| 111–130 | 48 | 48 / 6 |
| Acima de 130 | 60 | 60 / 8 |

Hiper-raio também exige a Liga. Golpes fixos e de cura têm critérios particulares; os limites de cura anti-impasse e as demais regras de dano permanecem. A evolução e a lista natural da espécie continuam definindo o que pode ser aprendido. A compatibilidade é curada para Pokémon Laços, não uma transcrição completa das listas dos cartuchos. Novos Pokémon iniciam com quatro golpes de potência adequada; o jogador continua escolhendo os golpes ativos. Os adversários mantêm suas listas e o tratamento de novatos anterior.

## Linhagens e técnicas de laço
São ataques já implementados no motor com artes e efeitos existentes, agora com uma via especial de aprendizado por vínculo. Não são poderes novos inventados nem necessariamente exclusivos globalmente; versões anteriores podem já tê-los concedido.
| Linhagem | Técnica | Nível | Laços |
|---|---|---:|---:|
| Bulbasaur | Raio solar | 48 | 230 |
| Charmander | Explosão de fogo | 48 | 230 |
| Squirtle | Hidrobomba | 48 | 230 |
| Pikachu | Trovão | 45 | 230 |
| Gastly | Talho noturno | 40 | 150 |
| Lapras | Nevasca | 48 | 230 |
| Eevee | Último recurso | 60 | 150 |
| Snorlax | Ataque final | 48 | 230 |
| Dratini | Fúria do dragão | 60 | 230 |

O aprendizado é automático ao alcançar ambos os requisitos. Não ocupa espaço ativo até o jogador escolher. O vínculo não aumenta o dano diretamente.

## Central de TMs de Pertile
Disponível dentro de Pesquisas, com acesso direto na página de Powers/TMs. As pesquisas são permanentes; discos são consumidos apenas ao ensinar uma técnica não conhecida. Os marcos originais das 19 conquistas continuam concedendo TMs, uma vez cada.
| Linha | Pesquisa | Requisitos | Receita típica |
|---|---|---|---|
| Básica (6 receitas) | ₽6.500 / 15 min | 1 insígnia, bancada, Compostos do Vale | ₽3.000 / 8 min, 1 liga + 1 resina |
| Tática (9 receitas) | ₽28.000 / 40 min | 3 insígnias, laboratório 1, pesquisa básica e circuitos | ₽9.000 / 20 min, 1 liga + 1 resina + 1 núcleo |
| Avançada (9 receitas) | ₽70.000 / 90 min | 6 insígnias, laboratório 2, pesquisa tática | ₽22.000 / 40 min, 2 ligas + 1 resina + 2 núcleos |

Receitas respeitam também o requisito individual de insígnias. Hiper-raio recebe ₽18.000 e 20 min adicionais e exige os cinco combates da Liga concluídos. A fila e os materiais são reais, compartilhados com o restante do laboratório; o recebimento é único por trabalho. Fabricar não instala o golpe. A coleção não perde TMs em falhas de gravação confirmadas. 
O acervo completo contém 24 receitas: Ataque rápido, Estrela cadente, Aerial Ace, Deslizamento de pedras, Brick Break, Bulldoze, Surfe, Gigadreno, Bomba de lama, Raio, Lança-chamas, Soco de gelo, Soco de fogo, Soco elétrico, Bola sombria, Raio de gelo, Psíquico, Pulso do dragão, Garra de dragão, Terremoto, Canhão de flash, Brilho mágico, Cross Chop e Hiper-raio (os nomes exibidos seguem o catálogo do jogo).

## Referências e decisão de design
- [Pokémon Scarlet/Violet: TM Machine](https://press.pokemon.com/pt-BR/NEW-POKEMON-PICNICS-AND-MORE-REVEALED-FOR-THE-POKEMON-SCARLET-AND-POKE): máquinas técnicas fabricáveis com recursos, lista ampliada por progressão, uso único.
- [Glossário oficial de Pokémon](https://www.pokemon.com/us/play-pokemon/about/video-game-glossary): tutores, certos golpes condicionados à amizade, quatro movimentos e bônus de afinidade.
- [Guia oficial Brilliant Diamond/Shining Pearl](https://diamondpearl.pokemon.com/en-ca/trainersguide/fundamentals/raising/): movimento reaprendido e quatro espaços.

Próxima evolução possível: técnicas verdadeiramente inéditas do Vale com coreografias próprias, recompensas de missões direcionadas e dados de compatibilidade por espécie mais específicos. Não incluir poderes inéditos sem testar IA e dano, especialmente curas.
