POKÉMON LAÇOS — ALPHA 0.23 — EXPANSÃO DO VALE
Patch incremental para Alpha 0.22.7

INSTALAÇÃO
1. Faça backup da pasta atual e do progresso, se possível.
2. Extraia o ZIP sobre a pasta do jogo, aceitando substituir os arquivos.
3. Preserve firered-library.js, as pastas de sprites e os demais assets existentes.
4. Abra index.html. No GitHub Pages, publique os arquivos alterados e atualize o cache.
Não é necessário reiniciar a campanha ou importar a ROM novamente.
Este patch não contém a ROM nem a biblioteca gráfica pessoal do jogador.

CONTEÚDO
- 354 registros de golpes FireRed e listas individuais de aprendizagem por nível para as 151 espécies de Kanto. 207 registros têm implementação adaptada; os demais estão sinalizados no catálogo e não são habilitados em combate. 279 IDs internos de golpes utilizáveis, contando variantes antigas e técnicas de vínculo, não 279 golpes oficiais distintos. Alguns golpes iniciais foram antecipados para balanceamento; espécies sem golpe compatível no nível inicial recebem Investida de contingência. A adaptação não equivale integralmente às regras do FireRed.
- Escolha manual dos quatro golpes disponíveis na ficha; preservação dos golpes e PP anteriores. Seis MTs adaptadas, itens equipáveis, Great Ball após Brock e Ultra Ball após Misty. Habilidades individuais e subconjunto de efeitos passivos funcionais; demais identificados como pendentes.
- IA com avaliação de eficácia, precisão e HP; efeitos de múltiplos golpes, recuperação, drenagem, atributos, proteção, recuo e outros (não todos os efeitos oficiais). Animação de evolução.
- Pokédex, mapa regional, conquistas, histórico de captura, tamanho e vitórias. Dados antigos não registrados são identificados como anteriores à atualização.
- Quatro áreas adicionais: Rota 06, Rota 07, Rota 08 e Costa Celeste. Brock libera o caminho. Misty: Staryu 18, Psyduck 19, Starmie 21; 650 moedas e insígnia Cascata. Rival e Rocket em estágio piloto. Seis próximos ginásios ainda planejados.
- Pesca após obter vara com pescador do Lago Sereno; itens escondidos, dia/noite baseado em passos e clima visual. Encontros respeitam as áreas e espécies especiais não entram no sorteio comum.
- Vínculo: itens encontrados a partir de 500 pontos, chance de resistir a golpe fatal a partir de 2500 (15%, uma vez por batalha), técnica por tipo primário a partir de 5000. Treinamento direcionado de IV após Brock: 3 horas, 320 moedas. Regras iniciais de balanceamento.
- Música sintetizada original com seis temas e controle separado; começa desativada. Sons individuais das espécies e trilhas narrativas específicas ainda pendentes.

VALIDAÇÃO
Node: sintaxe dos scripts. Chromium com scripts carregados diretamente e armazenamento simulado: 151 espécies em quatro níveis; migração de IVs, golpes e PP; troca de golpe; equipar/devolver item; captura Great Ball com sorteio forçado; consumo de PP; XP compartilhada; ficha a 390 px; conectividade dos 11 mapas por busca de caminhos; 900 sorteios nas três novas rotas e 300 na cidade; sequência da Misty simulada; treinamento específico com relógio simulado; catálogo. Sem erros de JavaScript nesses cenários. A navegação normal foi bloqueada pelo ambiente, de modo que a abertura por arquivo, GitHub Pages, áudio em dispositivo físico e balanceamento completo precisam de validação externa.

PENDÊNCIAS
Efeitos especiais dos demais 147 golpes, habilidades restantes, catálogo integral de MTs, reprodução, condições especiais adicionais de evolução, rematches, frutas, eventos raros, clima com influência em batalha, cries e músicas narrativas específicas, missões e história completas até Misty, demais ginásios e missões dos seis Pokémon especiais. Esta entrega não é a conclusão de todo o roteiro Alpha 0.23–0.30.
