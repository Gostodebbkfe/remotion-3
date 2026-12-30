# remotion-3

Vídeos verticais (YouTube Shorts) feitos em código com Remotion — 1080×1920, 24 fps (30 fps nos vídeos 1–14), pt-BR.

| Projeto | O que é | Duração |
| --- | --- | --- |
| [`quiz-do-senku/`](./quiz-do-senku) | Quiz do Senku · **Desafio Científico** — 3 níveis, mascote, cronômetro circular, narração e chamadas de nível | 60 s |
| [`quiz-do-senku-2/`](./quiz-do-senku-2) | Quiz do Senku · **Desafio Geral** (vol. 2) — mesmo formato, temas de história, geografia, artes, tecnologia e esportes | 60 s |
| [`quiz-curiosidade/`](./quiz-curiosidade) | **Quiz Curiosidade · Temas Variados** — mascote globo do GIF em emblema dourado, alternativas A/B/C e cronômetro em barra | 60 s |
| [`quiz-curiosidade-animais/`](./quiz-curiosidade-animais) | **Quiz Curiosidade · Mundo Animal** — mesmo app de quiz, 12 perguntas de bicho com o mascote globo | 60 s |
| [`quiz-curiosidade-espaco/`](./quiz-curiosidade-espaco) | **Quiz Curiosidade · Espaço** — dificuldade escalonada (pegadinhas a partir do nível 2) | 60 s |
| [`quiz-curiosidade-matematica/`](./quiz-curiosidade-matematica) | **Quiz Curiosidade · Matemática** — conta de criança no nível 1, primo/raiz/porcentagem no nível 3 | 60 s |
| [`quiz-curiosidade-corpo/`](./quiz-curiosidade-corpo) | **Quiz Curiosidade · Corpo Humano** — nível 2 só ~30% acima do nível 1 (regra nova) | 60 s |
| [`quiz-curiosidade-bobas/`](./quiz-curiosidade-bobas) | **Quiz Curiosidade · Temas Bobos** — bordão longo no gancho, recado na virada do nível 1 pro 2 e **12 perguntas** bobas de 4 s (5/4/3) | 75,5 s |
| [`quiz-curiosidade-comida/`](./quiz-curiosidade-comida) | **Quiz Curiosidade · Comida** — formato padrão da série (gancho curto, 12 perguntas de 3 s, 3/4/5) sobre comida e bebida | 60 s |
| [`quiz-curiosidade-variados/`](./quiz-curiosidade-variados) | **Quiz Curiosidade · Temas Variados (vol. 2)** — primeiro no formato novo: **15 perguntas** (5 por nível) de assuntos misturados | 71,5 s |
| [`quiz-curiosidade-geral/`](./quiz-curiosidade-geral) | **Quiz Curiosidade · Temas Variados (vol. 3)** — 15 perguntas (5 por nível) de assuntos misturados, do calendário à história | 71,5 s |
| [`quiz-curiosidade-geral-2/`](./quiz-curiosidade-geral-2) | **Quiz Curiosidade · Temas Variados (vol. 4)** — 15 perguntas (5 por nível): do folclore ao cinema, passando por mitologia e xadrez | 71,5 s |
| [`quiz-curiosidade-geral-3/`](./quiz-curiosidade-geral-3) | **Quiz Curiosidade · Temas Variados (vol. 5)** — 15 perguntas (5 por nível): alfabeto, galáxia, Capela Sistina, Beethoven e mais | 71,5 s |
| [`quiz-curiosidade-geral-4/`](./quiz-curiosidade-geral-4) | **Quiz Curiosidade · Temas Variados (vol. 6)** — 15 perguntas (5 por nível): do cubo mágico ao Gagarin, do Nilo ao hélio | 71,5 s |
| [`quiz-curiosidade-geral-5/`](./quiz-curiosidade-geral-5) | **Quiz Curiosidade · Temas Variados (vol. 7)** — 15 perguntas (5 por nível): do Cristo Redentor à penicilina, passando por Plutão · **primeiro a 24 fps** | 71,5 s |
| [`quiz-curiosidade-papel/`](./quiz-curiosidade-papel) | **Quiz Curiosidade · Papel Recortado** — mesmo jogo, visual novo: tudo em folha de papel recortado à mão, com sombra empilhada, fitas washi e grão de fibra | 71,5 s |
| [`quiz-responda-errado/](./quiz-responda-errado) | Quiz de perguntas rápidas "Responda Certo" | 41,5 s |

## Regras da série

1. **Nenhuma pergunta se repete entre vídeos.** O registro fica em [`perguntas-usadas.md`](./perguntas-usadas.md) e em `perguntas-usadas.json`; antes de gravar, rode `python3 scripts/perguntas.py checar "pergunta 1" "pergunta 2" ...` (para revisar um vídeo já registrado, acrescente `--exceto <projeto>`).
2. **5 perguntas por nível — 15 no total.** Mesmo número nos três níveis: 5 + 5 + 5. (Os vídeos 1–9 foram feitos antes desta regra, com 12 perguntas.)
3. **Temas variados dentro do mesmo vídeo.** Cada vídeo mistura assuntos (bicho, comida, calendário, esporte, corpo, dinheiro…), como no Quiz Curiosidade de temas variados e no de temas bobos. **Só se foca em um único tema quando o pedido é explícito** — foi o caso de Mundo Animal, Espaço, Matemática, Corpo Humano e Comida.
4. **Nível 1 é o piso; o nível 2 fica ~30% acima** — quem acertou o 1 tem boa chance no 2, mas precisa pensar. O nível 3 dá mais um passo curto.
5. Sempre 9:16, 1080×1920, **24 quadros por segundo** (obrigatório a partir do vídeo 15; os vídeos 1–14 ficam em 30 fps) e **narração em todas as perguntas**. A duração é livre: o vídeo dura o que as perguntas e a narração pedirem (15 perguntas de 3 s dão ~71,5 s; os vídeos 1–7 fecharam em 60 s com 12 perguntas, e o vídeo 8 tem 12 perguntas de 4 s e 75,5 s).
6. Final fixo: "Acha que ganhou? Comenta sua pontuação e segue pra revanche!".

Cada projeto é autossuficiente: `npm run preview` sobe o preview na porta 35829, `README.md` explica o pipeline de áudio e o comando de render.
