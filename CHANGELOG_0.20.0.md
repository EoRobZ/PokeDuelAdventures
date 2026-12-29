# 0.20.0 — Polimento visual de batalha (base 0.19.0)
- O sprite frontal do jogador é espelhado à direita; o adversário mantém a orientação padrão à esquerda. Funciona com GIFs e spritesheets estáticos, sem espelhar HUD.
- Novo fundo independente de margem do rio/clareira, com cascata, sem interface. Etapa 02 passa a usar essa arte.
- Seleção explícita de arquivos locais por rota e desafio; o fundo não pode ser sobrescrito pela busca assíncrona antiga. Cinco artes reais: floresta, lago, margem do rio, caverna, Brock. Outros líderes reutilizam esses fundos com temas até receberem artes exclusivas.
- Nome do ambiente no HUD; animações GIF permanecem nativas sem flutuação CSS adicional.
- IVs são copiados do alvo no momento em que o exemplar é criado, antes do registro da captura. Captura, regras de PV, progressão, economia e save v1 permanecem.
- Pokédex ampliada fica para a 0.21, conforme plano revisado.
