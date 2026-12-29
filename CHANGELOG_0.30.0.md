# Pokémon Laços — Gameplay 0.30.0
Patch incremental sobre 0.27.0. Bloco 0.28–0.30, candidato à consolidação.

## 0.28 — Ginásios e Liga
- 13 perfis táticos: natureza, IVs e multiplicador de dano moderado para novos adversários de ginásio/Liga. Espécies e níveis existentes preservados, inclusive desafios em curso.
- Painel de especialidades e equipes na aba Progresso. Emblema e identidade cromática individual durante o desafio sobre os cinco fundos existentes.
- Correção de percurso que ficava na última etapa quando faltavam vitórias: acrescenta um combate na etapa final até cumprir o requisito.
- Pós-Liga: percurso especial repetível de 31 etapas, prêmio de 2.500 moedas e cinco Ultra Balls por conclusão. Recompensa idempotente, contador salvo; nova expedição é iniciada por escolha do jogador, batalhas seguem automáticas.

## 0.29 — Apresentação e desempenho
- Efeito de impacto colorido pelo tipo do golpe. Sons sintetizados originais de impacto e vitória, opcionais (desligados por padrão).
- Opção de redução de efeitos de clima/impacto, sem desligar GIFs animados.
- Evita reescrever painéis cujo conteúdo não mudou e reatribuir o avatar desnecessariamente. Não é uma medição de FPS.

## 0.30 — Estabilidade
- Captura automática permanece como padrão de novos jogos, mas o usuário pode desligá-la nas configurações. A preferência agora é respeitada ao carregar, importar, agendar captura e comprar bolas automaticamente.
- Importação válida limpa timers e efeitos de batalhas anteriores. Importação inválida não dispara retomada automática tardia. O save preserva a pausa.
- Mantém IV/CP, Pokédex, proteção de venda, genética, assets e chave do save existentes.

## Limites
- Não contém novas artes exclusivas para todos os ginásios: emblemas e tratamentos sobre os fundos existentes. Não altera os cenários já instalados.
- Não inclui música ambiente nem animações completas e individuais de cada golpe. Valores de dificuldade e economia continuam provisórios.
- Testes em Node VM com DOM simulado e timers controlados; conferência visual, áudio real e balanceamento prolongado no navegador ainda pendentes.
