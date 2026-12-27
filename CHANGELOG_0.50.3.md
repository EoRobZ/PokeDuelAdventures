# Changelog — Pokémon Laços 0.50.3

## Pontos A independentes
- Runtime passou a ler `action_points` do sidecar de interiores.
- Ativação por proximidade configurável (0–3 tiles), em oito direções.
- Marcador pode ficar sobre objetos bloqueados; não altera colisão.
- Referência do objeto separada da posição do marcador.
- Diálogos personalizados e eventos nativos executados pelo ponto.
- Migração compatível com `interaction_point` legado.
- Evento Jornal da TV inferido para pontos antigos genéricos associados a televisões.
- Interiores narrativos e comuns usam a mesma lógica de ponto A.

## Movimento híbrido
- Movimento visual interpolado com easing, preservando posições lógicas inteiras.
- Entrada de oito direções por teclado e controle virtual.
- Checagem de cantos para impedir atravessar diagonalmente entre obstáculos.
- Tempo de passada diagonal proporcional à distância.
- Bloqueio de novas passadas até o tween atual terminar, evitando saltos ao mudar de direção.
- Interiores narrativos e comuns recebem a mesma proteção.
- Companheiro segue diagonais e sincroniza a transição.

## Compatibilidade
- Não altera os mapas, `chapter20.js`, `geography24.js`, sidecar ou saves.
- Atualiza somente scripts de movimento e ponte de interações.
