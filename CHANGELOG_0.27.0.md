# Pokémon Laços — Gameplay 0.27.0
Base obrigatória: 0.24.0. Bloco integrado 0.25–0.27.

## 0.25 — Percurso e eventos
- Mantém 31 etapas, requisitos de ginásios, derrota/recuperação e progressão automática.
- Chefes intermediários ocupam um combate já previsto quando há ao menos três combates restantes; vitória dá bônus de 250 moedas e 1 Great Ball.
- Encontro raro pode substituir um combate selvagem (55% por percurso elegível); evento lendário (3,5% por percurso elegível, após primeira insígnia; Mew/Mewtwo após oito insígnias). São probabilidades iniciais, não por batalha.
- Tesouro pode substituir um evento (85% por percurso elegível): pedra evolutiva, cabo de ligação ou Ultra Ball.
- Indicadores na trilha, registro de eventos, contadores desde 0.27. Não altera etapas já concluídas nem o encontro ativo na migração.

## 0.26 — Atributos e itens
- Nove naturezas, modificadores de ataque/defesa física e especial e velocidade; gênero individual, com exceções por espécie.
- Doze habilidades passivas de balanceamento próprio, atribuídas por espécie/família/tipo, atuando no combate automático (não correspondência exata ao catálogo oficial).
- Três amuletos equipáveis: força, proteção, agilidade. Compra no mercado e gerenciamento na ficha individual. Item volta ao inventário ao desequipar; Pokémon equipado não pode ser vendido.
- Cabo de ligação: Kadabra, Machoke, Graveler, Haunter. Não exige multiplayer.
- Amizade a partir de 150/230 dá 5%/10% de EXP extra. Natureza/gênero preservados na captura. CP e IV continuam com fórmulas anteriores.

## 0.27 — Creche e genética
- Reprodução simplificada: mesma família evolutiva e gêneros opostos, ou Ditto; lendários e dois Ditto excluídos. Não implementa todos os grupos de ovos oficiais.
- Dois atributos IV herdados e um aleatório. Shiny respeita o piso existente de 70/93, podendo exigir nova combinação. Natureza pode ser herdada.
- Probabilidade Shiny: 1/512 sem pais Shiny, 1/256 com um, 1/128 com dois.
- Genes persistem da criação ao nascimento; ovos anteriores continuam válidos, com regras antigas se não contiverem genes.
- Temporizadores existentes de 90s para reprodução e 120s para incubação preservados.

## Limites
Sem novos assets, arenas, cidades ou multiplayer. Valores de combate/economia são provisórios. Validação automatizada em DOM simulado; abertura local em Chromium bloqueada pelo ambiente. Teste visual e sessões longas ainda pendentes.
