# Auditoria de ouro dos jogadores novatos — Alpha 1.0.70

## Conclusão
A compra automática de cura ligada por padrão consumiu grande parcela do ouro real recebido em combate. Squirtle começou com ₽800, chegou à segunda insígnia e terminou a primeira hora com ₽1.127. Bulbasaur chegou a 5 insígnias e terminou a segunda hora com ₽259. O mesmo Squirtle na versão pública 1.0.68 (base175) teve resultado idêntico: ₽1.127, 2 insígnias, ₽17.700 em cura e ₽3.950 em captura. Não observamos falhas de runtime ou pausa prioritária nestes quatro seeds. São partidas sintéticas reais do motor, não saves de jogadores.

## Metodologia
Entrada verdadeira pelo prólogo e escolha de inicial; ₽800, 12 Poké, 2 Great e 5 Poções; velocidade original 1×. Semente inicial fixa para cada inicial (181/184/187/205); callbacks reais, relógio simulado avançando pelos delays nominais. Após iniciar, nenhuma ação de resgate, cura/compra manual, troca, evolução ou retomada; apenas política inicial nos comparativos. Débitos efetivos de reposição de captura, cura ou creche instrumentados e confirmados pelo extrato. Não se alteraram recompensas, dinheiro, XP ou estoque. Comparação de mesmo ponto inicial e tempo, não de sequência idêntica de combate após políticas divergirem. Não é uma medição de desempenho/throttling de browser real.

## Padrão anterior (compra de cura ligada)

| Inicial | Hora | Saldo | Receita bruta | Cura | Bolas | Insígnias | Vitórias | Capturas |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Bulbasaur | 1 | 8.863 | 30.553 | 18.240 | 4.250 | 2 | 78 | 21 |
| Bulbasaur | 2 | 259 | 105.529 | 96.560 | 9.510 | 5 | 190 | 39 |
| Bulbasaur | 3 | 4.662 | 208.862 | 190.210 | 14.790 | 7 | 307 | 49 |
| Charmander | 1 | 9.872 | 33.792 | 20.520 | 4.200 | 2 | 83 | 24 |
| Charmander | 2 | 1.553 | 96.683 | 83.940 | 11.990 | 5 | 176 | 39 |
| Charmander | 3 | 12.544 | 193.804 | 167.410 | 14.650 | 6 | 301 | 46 |
| Squirtle | 1 | 1.127 | 21.977 | 17.700 | 3.950 | 2 | 57 | 18 |
| Squirtle | 2 | 1.427 | 72.057 | 60.230 | 11.200 | 4 | 141 | 31 |
| Squirtle | 3 | 28.084 | 183.024 | 138.840 | 16.900 | 7 | 271 | 47 |
| Pikachu | 1 | 4.461 | 28.251 | 20.640 | 3.950 | 2 | 75 | 18 |
| Pikachu | 2 | 1.605 | 79.825 | 70.570 | 8.450 | 4 | 157 | 29 |
| Pikachu | 3 | 4.741 | 175.511 | 146.780 | 24.790 | 7 | 266 | 42 |

## Comparação após 1h (escolhas reais da UI)

| Inicial | Padrão anterior (saldo / insígnias) | Limite e alvo de cura 1 | Modo econômico existente | Só parar compras de cura |
|---|---:|---:|---:|---:|
| Bulbasaur | 8.863 / 2 | 20.726 / 3 | 39.500 / 3 | 45.111 / 3 |
| Charmander | 9.872 / 2 | 18.256 / 2 | 27.615 / 2 | 38.745 / 3 |
| Squirtle | 1.127 / 2 | 20.549 / 3 | 24.604 / 2 | 28.671 / 2 |
| Pikachu | 4.461 / 2 | 12.368 / 2 | 54.299 / 4 | 31.750 / 2 |

Limitar a reposição a um item reduz parte da despesa, mas as compras frequentes permanecem. Desligar exclusivamente a compra automática mantém uso do estoque, Centro gratuito, compras manuais e reposição de bolas; não altera regras de cura, captura ou tarifas/recompensas.

## Candidato: novo padrão de compra de cura desligada

| Inicial | Hora | Saldo | Receita bruta | Cura | Bolas | Insígnias | Vitórias | Capturas |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Bulbasaur | 1 | 45.111 | 51.111 | 0 | 6.800 | 3 | 112 | 25 |
| Bulbasaur | 2 | 117.421 | 134.381 | 0 | 17.760 | 6 | 222 | 38 |
| Bulbasaur | 3 | 244.395 | 261.355 | 0 | 17.760 | 8 | 354 | 47 |
| Charmander | 1 | 38.745 | 41.995 | 0 | 4.050 | 3 | 97 | 25 |
| Charmander | 2 | 94.699 | 106.949 | 0 | 13.050 | 5 | 193 | 41 |
| Charmander | 3 | 179.791 | 199.261 | 0 | 20.270 | 7 | 297 | 52 |
| Squirtle | 1 | 28.671 | 29.571 | 0 | 1.700 | 2 | 74 | 22 |
| Squirtle | 2 | 81.603 | 92.003 | 0 | 11.200 | 5 | 166 | 36 |
| Squirtle | 3 | 204.279 | 227.979 | 0 | 24.500 | 8 | 312 | 50 |
| Pikachu | 1 | 31.750 | 34.900 | 0 | 3.950 | 2 | 90 | 23 |
| Pikachu | 2 | 80.820 | 101.070 | 0 | 21.050 | 5 | 185 | 38 |
| Pikachu | 3 | 180.394 | 200.644 | 0 | 21.050 | 7 | 295 | 49 |

## Treino offline é outra coisa (somente 1.0.70)
Entrada real, checkpoint elegível após ao menos 5 vitórias, fechar/reabrir. Treino 25% da recompensa comum por prática de 3 min, teto 8h, sem captura, loot, avanço ou vitórias reais.

| Inicial | Ausência 1h | Ausência 3h |
|---|---:|---:|
| Bulbasaur | 376 | 1.128 |
| Charmander | 172 | 516 |
| Squirtle | 120 | 374 |
| Pikachu | 376 | 1.128 |

O jogo público 1.0.68 não contém treino offline; aba aberta não assegura execução contínua se browser congelar a sessão. Treino de campo não equivale ao combate ativo. Não sabemos o estado exato dos dois jogadores sem extrato/saves.

## Correção e regressões
- ai95.js: compra automática de cura desligada no novo jogo, uso inteligente de estoque, limite de ações, captura, todos os preços/ganhos preservados. Preferências salvas ON/OFF antigas mantidas; save ativo antigo sem campo mantém comportamento legado ON.
- ledger103.js + economy103.css: aviso discreto quando registros de ≥₽1.000 em cura e carteira ≤max(₽3.000, metade das compras recentes). Não infere gasto a partir de registros históricos genéricos. Uma ação idempotente para parar compras de cura, opção de dispensar por 30min, desaparece quando desligada ou saldo recuperado. Economia e extrato tem controle para ativar/parar exclusivamente cura.
- economy178_gate.cjs: entrada real, reload ON/OFF antigo, fallback legado, real compra ₽2.880 e alerta, descarte/retorno, stop idempotente, estoque e regras intactos, compra manual e reposição captura. 
- Ajustes de fixture apenas em dois testes prévios que esperavam compra automática: economy178/tests/healing105_gate.cjs e economy173_gate.cjs optam explicitamente por ON, mantendo seus asserts.
- 106 suítes curtas passaram (104 incluindo nova e saveRoundtrip176 com argv reais, mais as 2 fixtures optantes). Longos e integração final sob responsabilidade do agente principal. Não houve medição de browser real.
- Código em base177_economy178, base177 preservada.

## Reprodução
node economy178/foreground178.cjs base177 7 default 3 187
node economy178/foreground178.cjs base175 7 default 1 187
node economy178/foreground178.cjs base177 7 heal-off 1 187
node economy178/foreground178.cjs base177_economy178 7 default 3 187
node economy178/offline178.cjs base177
node tests147/economy178_gate.cjs base177_economy178
