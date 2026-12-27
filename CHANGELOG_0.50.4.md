# Changelog — Pokémon Laços 0.50.4

## Movimento livre
- Substituído o passo de tile interpolado por deslocamento contínuo em coordenadas fracionárias.
- Implementada colisão circular contínua com subpassos e deslizamento nos obstáculos.
- Atualizados teclado, analógico de toque, câmera, minimapa e animação do protagonista.
- Aplicado movimento contínuo aos interiores genéricos e aos cômodos narrativos.

## Companheiro
- Seguidor passou a acompanhar a posição contínua do protagonista por suavização.
- Progresso de amizade contabiliza distância real percorrida.

## Interações
- Bridge 2.9.26 mede proximidade usando a posição contínua.
- Compatibilidade legada para pontos de ação salvos em `service: [x, y]` nos interiores narrativos.
- Mantidos pontos A independentes dos móveis e de suas colisões.

## Compatibilidade e correções
- Migração automática de saves antigos para `wx`/`wy`.
- Posição contínua preservada em saves de cômodos narrativos.
- Corrigida referência ausente `c` em `Campaign35.nextObjective`, que podia falhar ao renderizar objetivos em mapas avançados/personalizados.
- Mantidos mapas, conexões, eventos de campanha, assets e arquivos de save.
