# Pokémon Laços — Gameplay Híbrido 0.7.1

## Correção crítica
- Restaurada a função `getMoves()` que havia sido omitida na montagem da versão 0.7.
- O agendador de combate agora escolhe o golpe por meio de `chooseAutoMove()`, usando potência, efetividade de tipo e STAB.
- Adicionado golpe de contingência caso uma seleção automática não retorne um movimento válido.
- Mantidos combate automático obrigatório, ausência de PP, captura manual por padrão e recuperação no Centro Pokémon.

## Compatibilidade
- Patch cumulativo sobre Gameplay Híbrido 0.7.
- Não altera o formato do save nem os dados da campanha.
