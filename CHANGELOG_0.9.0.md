# Pokémon Laços — Gameplay Híbrido 0.9.0

## Foco desta etapa
Aprofundar o motor de batalha automática antes de ampliar sistemas secundários. Não inclui exploração caminhável, cidades, NPCs ou pontos de interação.

## Combate automático
- Quatro golpes provisórios gerados a partir dos tipos do Pokémon e do nível atual; as listas oficiais individuais por espécie ficam para uma etapa posterior.
- Golpes com potência e precisão diferentes; golpes de cobertura neutra para espécies de tipo único.
- Correção da cobertura antiga que atribuía Mordida (tipo Sombrio) a praticamente todos os Pokémon de tipo único; espécies de tipo único recebem cobertura Normal.
- Ajuste da efetividade de golpes Voadores contra Pokémon Elétricos.
- IA avalia STAB, efetividade, precisão, repetição recente e possibilidade de finalizar o adversário.
- Ambos os lados escolhem os golpes automaticamente; não há seleção manual durante os turnos.
- Golpes críticos com multiplicador de dano e registro no perfil.
- Contador de turnos, histórico de golpes e métricas de combate.
- Troca automática para o próximo Pokémon saudável quando o ativo desmaia.
- Captura e poção continuam consumindo a ação do turno quando usadas durante uma batalha.

## Progressão preservada
- EXP, evolução automática por nível, captura, PC, creche, treinamento e recuperação da equipe.
- Etapas, ginásios e Liga permanecem cumulativos.
- Sem PP; o jogador continua decidindo quando iniciar encontros e quando capturar, salvo ativação da captura assistida.

## Compatibilidade
- Mantém a chave e a estrutura principal do save 0.8.0.
- Campos de batalha adicionados são opcionais e normalizados ao carregar saves antigos.
- Novas métricas são adicionadas ao perfil sem apagar estatísticas existentes.
- World Creator e exploração permanecem em uma frente separada.
