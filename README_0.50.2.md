# Pokémon Laços 0.50.2 — Diálogos e interações

Patch incremental sobre o runtime **0.50.1**.

## Correções e recursos

- Um objeto de interior com ponto A só pode ser ativado quando o jogador está exatamente sobre A e pressiona E.
- Se o jogador estiver ao lado do objeto, mas fora de A, o jogo informa que deve ir até o marcador; não abre mais a fala genérica “Rack com televisão”.
- A TV mantém o evento Jornal Regional e a conclusão da etapa do noticiário.
- Objetos de interiores aceitam `dialogue_lines` com várias falas, interlocutores e retratos opcionais.
- NPCs comuns de mapa (`kind: talk`) aceitam sequências de falas criadas no World Creator.
- A conversa personalizada com a mãe mantém a progressão da história; o fluxo do Professor Carvalho para a escolha do inicial também é preservado.

## Instalação

1. Feche o Pokémon Laços e o navegador/janela do jogo.
2. Faça backup de `game.js` e `worldcreator-bridge.js`.
3. Extraia este ZIP **sobre a pasta do Pokémon Laços**.
4. Abra o World Creator 2.9.24 e clique em **Aplicar ao Pokémon Laços** uma vez (isso atualiza a referência/cache da ponte). Se não estiver usando o Creator, abra o jogo e use `Ctrl + F5`.

Este patch é deliberadamente pequeno para proteger suas edições: **não inclui nem substitui `index.html`, `mapas-interiores45.js`, mapas, assets ou saves**. O arquivo de interiores atual permanece intacto.

Se a TV ainda não tiver um ponto A, abra a Sala da casa no Creator, selecione o rack/TV, escolha **Ponto de ação (E)** e marque um tile livre ao lado. Salve o interior. A coordenada do ponto A será mostrada no catálogo de diálogos.
