# Pokémon Laços 0.50.3 — Movimento híbrido + pontos A independentes

Patch incremental sobre **Pokémon Laços 0.50.2**. Requer também **World Creator 2.9.25** para editar e salvar os novos pontos A.

## 1. Pontos A independentes

- O ponto A deixa de ser uma propriedade/posição presa ao objeto e passa a ser um registro independente (`action_points`).
- Pode ser colocado em qualquer célula do cômodo, inclusive sobre um móvel/asset bloqueado.
- O jogador ativa a interação a partir de qualquer célula dentro do alcance configurado (distância Chebyshev, incluindo diagonais). Alcance padrão: 1 tile.
- O ponto pode ter diálogo com várias falas, evento e retrato, sem depender da dimensão do sprite.
- Mover o móvel não move o ponto A; a referência do objeto é acompanhada separadamente para impedir que uma interação nativa antiga continue disparando no lugar errado.
- Compatibilidade com pontos antigos em `objects[].interaction_point`.
- A TV com nome contendo “TV”, “televisão”, “televisor” ou “monitor” é inferida como evento de Jornal da TV quando ainda não possui falas personalizadas.
- O runtime reconhece pontos em interiores narrativos e interiores comuns.

## 2. Movimento híbrido

- A lógica de colisão e posição continua baseada em tiles; não há migração dos mapas para coordenadas livres.
- Movimento visual suave com easing, em vez de saltos instantâneos de célula.
- Oito direções: cima, baixo, esquerda, direita e diagonais.
- Diagonais não cortam cantos: se um dos dois tiles ortogonais laterais estiver bloqueado, a diagonal é impedida.
- Duração da passada diagonal ajustada pela distância, para manter velocidade consistente.
- A próxima passada espera a animação atual terminar, evitando “teleporte” ou sobreposição ao mudar de direção.
- O mesmo comportamento é aplicado aos interiores, inclusive quartos narrativos.
- Companheiro acompanha o movimento diagonal com transição sincronizada.

## Instalação

1. Feche o Pokémon Laços e o World Creator.
2. Faça backup da pasta do jogo.
3. Extraia este ZIP sobre a pasta do Pokémon Laços, preservando os caminhos.
4. Instale o patch **World Creator 2.9.25** sobre o Creator 2.9.24.
5. Abra o Creator 2.9.25, selecione a pasta do jogo e clique em **Aplicar ao Pokémon Laços**. Isso atualiza as referências de cache dos scripts e instala a ponte 2.9.25.
6. Abra o jogo com `Ctrl + F5`.

## Criar ou mover o ponto da TV

1. Abra **Interiores → Sua casa — Sala**.
2. Selecione **Rack com televisão** como objeto de referência.
3. Ative **Ponto de ação (E)** e clique em qualquer célula, inclusive sobre a TV.
4. Confirme o evento **Jornal da TV** e alcance **Adjacente · 1 tile**.
5. Para mover um ponto existente, selecione-o na lista ou clique no marcador A e arraste.
6. Edite as falas, se necessário, e clique em **Salvar interior no Pokémon Laços** e **Aplicar ao Pokémon Laços**.

No jogo, fique em uma célula adjacente (inclusive diagonal) ao ponto e pressione E. O marcador pode estar sobre o tile bloqueado do móvel.

## Preservação

Este patch não substitui `index.html`, `mapas-interiores45.js`, `chapter20.js`, `geography24.js`, mapas, assets ou saves. O Creator atualiza somente as referências de cache no `index.html` ao aplicar a integração. Nenhum save é migrado ou apagado.

## Validação técnica

- `node --check` em `game.js`, `interiors.js`, `mobile-controls.js`, `companion.js` e `worldcreator-bridge.js`.
- Testes automatizados de movimento diagonal, bloqueio de canto, encadeamento de animações, acompanhamento do companheiro e alcance de pontos A.
- Testes de migração de pontos antigos, salvamento de `action_points` e preservação da matriz de colisão.
- Testes do runtime em cômodos narrativos e interiores comuns.

A validação final de aparência e controle deve ser feita na instalação local, com o jogo aberto no navegador.
