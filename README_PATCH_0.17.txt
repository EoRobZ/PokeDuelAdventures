VALE DOS ECOS — Alpha 0.17 — Progressão de encontros
Base: Alpha 0.16.2. Extraia sobre a pasta atual, substituindo os quatro arquivos de código.
Não substitui firered-library.js, sprites, biblioteca gráfica ou saves.

Os dois modos usam a mesma lista exclusiva de espécies por mapa e habitat.
Mapa 01: Vila Aurora Nv. 2–4; Trilha Verde Nv. 3–5; Bosque dos Ecos Nv. 4–6; Trilha Rochosa Nv. 4–6; Lago Sereno Nv. 3–6. Somente formas iniciais ou espécies sem evolução selecionadas.
Mapa 02: Trilha Verde Nv. 6–9; Bosque dos Ecos Nv. 7–10; Trilha Rochosa Nv. 8–12. Espécies diferentes, com Metapod e Kakuna como raros no bosque.
Pesos: comum 75%, incomum 22%, raro 3%; dentro de cada faixa, sorteio uniforme. Nível sorteado dentro da faixa da área, independente da equipe.
Articuno, Zapdos, Moltres, Mewtwo e Mew bloqueados nos encontros selvagens normais. Sem fallback em áreas não configuradas. A captura e evolução normais continuam disponíveis; Pokémon já capturados não são removidos.
Shiny: chance independente de 1/512 (clássico) e 1/1024 (livre), apenas depois de escolher a espécie permitida. Não há shiny lendário no mato.
O Guia do vale informa a faixa de níveis da área atual.
Validação: Node.js, 200 mil sorteios em oito grupos, verificação de todas as espécies de cada tabela, rejeição de áreas desconhecidas e lendários; Chromium com biblioteca FireRed local, armazenamento simulado, encontro clássico shiny forçado, encontro por contato, mudança entre mapas e preservação da equipe. GitHub Pages não publicado/testado.
