POKÉMON LAÇOS — Alpha 0.23.6 | Balanceamento de experiência
Base obrigatória: Alpha 0.23.5. Extraia na pasta do jogo e aceite substituir.
No GitHub Pages, publique os três arquivos atualizados e recarregue a página.
Não exclua biblioteca FireRed, sprites ou saves.

Recompensa: divide-se primeiro a XP base (12 × nível do adversário) entre os participantes conscientes abaixo do nível 100, como antes. Cada parcela é multiplicada por min(2, ((2 × nível adversário + 10)/(nível adversário + nível participante + 10))^3), arredondada ao inteiro mais próximo. Ovo da sorte mantém bônus de 25%, arredondado para baixo. Participantes muito acima do adversário podem receber 0 XP. Magikarp continua elegível sem causar dano.
Curva: XP para próximo nível = 20 × nível + 2 × max(0, nível − 8)^2. Nível 100 não recebe XP.
Migração única: preserva níveis, IVs, amizade e percentual de avanço já conquistado para o próximo nível (arredondamento para baixo), inclusive equipe, reserva e Pokémon em treinamento. Sessão de XP em andamento tem sua recompensa convertida proporcionalmente para a nova escala, mantendo as regras da Central. Nenhum nível é removido. Após salvar, a marca de migração impede conversão repetida.
Sem bloqueio de níveis por insígnia; sem alterações no dano, EV, moedas, encontros, captura ou amizade.
Validação: sintaxe JS e testes Node com fórmula, migração repetida, limite 100 e função real de distribuição com dependências simuladas. Não testado em navegador nesta rodada nem em campanha longa.
