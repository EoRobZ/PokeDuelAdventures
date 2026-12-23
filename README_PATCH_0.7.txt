POKÉMON — VALE DOS ECOS | ALPHA 0.7 — JORNADA E BATALHAS

INSTALAÇÃO
Extraia este ZIP na raiz do projeto Alpha 0.6 (mesma pasta do index.html), aceitando substituir os arquivos. Não apague sprites/, assets/, sprites.js ou sprite-manifest.js. Abra index.html. O patch não é um jogo independente; usa os arquivos das versões anteriores.

CAMPANHA
- Nova seleção permanente entre Clássico (surpresas na grama, chance de shiny 1/512 por encontro) e Exploração Livre (criaturas visíveis e móveis, 1/1024 por criatura gerada). Não existe opção de troca. A escolha fica no save. Uma campanha anterior à 0.7 poderá escolher uma única vez sem perder o progresso; novas campanhas começam com o inicial no nível 5 para facilitar o balanceamento.
- Novo mapa Rota das Névoas: saída à direita do mapa original, na trilha ao lado da área rochosa. Volte pela saída à esquerda do segundo mapa. Colisões, equipe, inventário e progresso preservados.
- No Clássico, 12% de chance de encontro por passo válido na grama alta. No modo Livre, aparecimento e movimentação permanecem restritos à grama.
- A condição shiny é sorteada na geração do encontro e preservada na captura e evolução. Nesta versão usa recoloração visual aproximada (não sprites shiny oficiais).

BATALHAS
- Tabela de 18 tipos, tipos duplos, imunidades, STAB 1,5x, crítico 1/24 e 1,5x, variação de dano 85–100%, ataques físicos/especiais, seis atributos, ordem por velocidade, precisão e evasão por estágio.
- Condições: veneno, queimadura, paralisia, confusão; ataques selecionados podem aplicá-las. Cura com NPC também remove condição persistente. A IA de treinador compara efetividade e poder dos golpes disponíveis.
- Evoluções por nível entre espécies de Kanto (incluindo cadeias de evolução); evolução automática após ganho de XP e tela comemorativa. Trocas, pedras, amizade e demais métodos especiais ainda não implementados. Ataques disponíveis são simplificados; não há reprodução integral de PP, learnsets, habilidades, itens, clima, IVs/EVs ou arredondamentos oficiais. Atributos base foram transcritos localmente; não validados linha a linha com fonte externa.
- Fórmulas e arquitetura inspiradas em https://github.com/smogon/damage-calc e dados de evolução em https://github.com/PokeAPI/pokeapi/blob/master/data/v2/csv/pokemon_evolution.csv . Não foi possível baixar dependências externas neste ambiente; motor implementado localmente sem importar código desses repositórios. Mapas desenhados no Canvas existente, sem copiar mapas externos.

TESTES
Sintaxe de todos os JS; Chromium com HTML, CSS e scripts carregados diretamente: seleção de modo, persistência no objeto de armazenamento simulado, rota alcançável a partir do ponto inicial, transição ida/volta, encontro clássico forçado na grama, encontros visíveis restritos à grama, contato com selvagem, batalha, imunidade elétrica contra terrestre, evolução ao ganhar XP, preservação shiny. Nenhum erro de JS nos cenários testados. O navegador do ambiente bloqueou navegação file://, portanto a abertura convencional e a persistência real no navegador do usuário ainda precisam de teste local. O acervo completo de sprites do usuário não estava disponível.
