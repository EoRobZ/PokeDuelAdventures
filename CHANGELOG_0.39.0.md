# 0.39.0 — Estratégia de combate e equipes
Base: 0.37.0. Integra as etapas 0.38 e 0.39.

- IA de golpes avalia dano esperado, precisão, prioridade, chance aproximada de nocaute, recuo, cura e status. Adversários também usam a nova avaliação equilibrada.
- Três estratégias para o jogador: equilibrada, ofensiva (sem troca preventiva), conservadora.
- Seleção automática opcional do líder no início do confronto; reinício de bônus temporários ao trocar.
- Preparação opcional no Centro Pokémon antes de um ginásio/Liga quando a equipe estiver debilitada, uma vez por tentativa. Mantém 31 etapas e reinício após derrota.
- Três equipes salvas por UID, aplicação fora da batalha, sugestões por nível, IV, cobertura de golpes e próximo adversário. Exclui treinamento, reprodução e lista de trocas. Não vende Pokémon.
- Save v1, migração aditiva. Sem alterações de assets, regras de captura ou multiplayer.

## Limites
A IA permanece heurística; não é uma simulação oficial. A comparação controlada teve resultados mistos: em dois cenários, a versão nova venceu Brock duas vezes, contra uma na base, mas uma das vitórias demorou mais. Uma terceira execução não foi concluída no limite de tempo de teste. A validação de dificuldade e interface no navegador real continua pendente.
