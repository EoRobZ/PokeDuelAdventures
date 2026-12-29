# Pokémon Laços — Gameplay Híbrido 0.16.0

Base: 0.15.0. Patch incremental.

## Novidades
- Pokédex Shiny independente, com 151 entradas e silhuetas até o registro da variante.
- Indicador numérico de novos registros no botão da Pokédex.
- Registro de novas espécies e Shinies capturados; migração dos Shinies já presentes na equipe/PC.
- Regras de captura: priorizar Pokémon inéditos e Shinies; filtrar repetidos por IV mínimo e CP mínimo.
- Seleção automática entre Poké Bola e Great Ball conforme Shiny, IV e preferências.
- Reposição automática no mercado com alvos configuráveis e respeito ao saldo.
- Proteção de encontro prioritário: se surgir Pokémon elegível sem bolas e não houver saldo para comprar, o combate/percurso pausa em vez de derrotar o alvo.
- Gerenciador central de caminhos relativos para Pokémon, sprites, treinadores, arenas, imagens, interface, insígnias, cards, boosters, conquistas, perfil e cenários.
- Fallbacks para sprites numéricos, IDs com três dígitos, nomes e pastas alternativas.
- Auditoria local de 151 sprites na tela Configurações.

## Regras iniciais
- Pokémon inédito: tentar capturar sempre.
- Shiny: tentar capturar sempre.
- Repetido: capturar com IV >= 70% e CP >= limite configurado (padrão 0).
- Great Ball: preferida para Shiny e IV >= 85% (configurável).
- Reposição: Poké Bolas até 20 quando chegarem a 3 ou menos; Great Balls até 8 quando chegarem a 1 ou menos.

## Limites conscientes
- Esta versão usa os dois itens de captura já existentes: Poké Bola e Great Ball. Ultra Ball e Master Ball não foram adicionadas nesta etapa; suas taxas e regras especiais serão definidas antes de entrar no jogo.
- O patch não inclui nem duplica a pasta `assets`; utiliza os diretórios locais já copiados pelo usuário.
