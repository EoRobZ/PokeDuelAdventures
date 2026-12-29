# Pokémon Laços — Gameplay Híbrido 0.8.0

## Mudança de direção
- Removida a dependência de mapas caminháveis, cidade, NPCs e pontos de interação nesta frente.
- A progressão agora acontece por etapas selecionáveis, com arenas estáticas de batalha.
- A etapa pode ser iniciada por um botão; não é necessário caminhar até encontros.
- Batalhas contínuas são opcionais; o padrão é o jogador iniciar cada batalha.

## Sistemas centrais
- Combate automático obrigatório, sem escolha manual de golpes e sem PP.
- IA escolhe golpes para os dois lados considerando poder, precisão, STAB e efetividade.
- Experiência, troca automática de Pokémon desmaiado e recuperação da equipe.
- Tabela ampliada de evoluções por nível para as linhas evolutivas de Kanto.
- Evolução registra a espécie como vista, sem falsificar uma captura.
- Inicialização de contadores de vitórias para todas as etapas, corrigindo o avanço das etapas posteriores.

## Compatibilidade
- Mantém o formato de save e os IDs internos das etapas.
- Saves 0.6/0.7/0.7.1 continuam importáveis; campos antigos de mundo são ignorados.
- O módulo de mapas não é carregado nesta versão.
