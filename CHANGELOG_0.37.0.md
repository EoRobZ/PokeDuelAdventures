# Pokémon Laços — 0.37.0

Patch cumulativo sobre 0.33.0 (etapas 0.34–0.37).

- 0.34: bônus de vitória em batalhas de percurso de 15 + metade do nível do adversário (arredondada para baixo, máximo 60 moedas); +20% de EXP de combate para membros da equipe pelo menos quatro níveis abaixo do adversário derrotado. Mantidos preços, captura, níveis dos líderes e limite por insígnia. Balanceamento inicial, não definitivo.
- 0.35: três missões diárias (8 vitórias, 3 capturas, 1 treinamento), recompensa única por missão e 2 Great Balls ao completar as três. Renovação pela data local do dispositivo, independente do relógio do mundo. Cinco desafios especiais acumulativos com resgate único. Metas diárias começam a partir da instalação, metas especiais aproveitam estatísticas já existentes.
- 0.36: sessão básica (2 min, gratuita, 100 EXP, +3 amizade), intensiva (10 min, 200 moedas, 550 EXP, +8 amizade), amizade (5 min, 75 moedas, 120 EXP, +15 amizade). Uma sessão por vez, sem alteração dos IVs, experiência limitada pela campanha; bônus de amizade existente ainda se aplica. Tempo real, não há batalhas offline. Sessões antigas migram para básica.
- 0.37: lista local de interesse para futuras trocas no menu Equipe/PC. Mantém identificador individual existente; reserva marcada não pode ser vendida nem iniciar treinamento. Se for movida para equipe/creche ou receber item, aparece indisponível. Nenhuma troca, conexão, importação de Pokémon ou multiplayer implementados.
- Save v1, sprites animados, arenas, Pokédex, captura e percurso automático mantidos. Nenhum asset alterado.

Validação: regressão automatizada com DOM simulado, 13 desafios por vitórias forçadas, 1.200 callbacks de combate sem travamento, testes novos de resgate, renovação diária, treino, proteção e reload. A simulação não conquistou insígnia; equilíbrio de dificuldade e teste visual no navegador real ainda pendentes.
