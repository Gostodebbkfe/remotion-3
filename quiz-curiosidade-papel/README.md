# Quiz Curiosidade — Papel Recortado

Vídeo de quiz vertical, **71,5 segundos** (15 perguntas de 3 s — 5 por nível), 1080×1920, **24 fps**, no estilo **paper cutout**, em português brasileiro, feito 100% em código (Remotion + CSS/SVG) — sem template, sem banco de imagens.

Linguagem visual: **paper cutout** — papel creme, recortes à mão, folhas empilhadas com sombra e fitas washi, com o mascote globo em emblema de papel e as **alternativas A/B/C** em tiras recortadas.

Entregável: [`video/quiz-curiosidade-papel.mp4`](./video/quiz-curiosidade-papel.mp4) (versões `-leve` e `-embed` ao lado).

## Especificação entregue

| Item | Valor |
| --- | --- |
| Duração | 1715 frames = **71,458 s** |
| Formato | 1080 × 1920 (9:16), **24 fps** |
| Vídeo | H.264, CRF 22, +faststart |
| Áudio | AAC 192 kbps, 48 kHz, estéreo |
| Conteúdo | **15 perguntas (5/5/5)**, 3 níveis, 2 chamadas de nível, temas variados |
| Narração | voz masculina pt-BR, 19 falas (gancho + 15 perguntas + 2 chamadas + final) |

### Estrutura de tempo

| Bloco | Frames | Tempo | Conteúdo |
| --- | --- | --- | --- |
| Gancho | 0–118 | 0–4,9 s | "**Você acha que é curioso o suficiente?**" → **VAMOS VER!** → **COMO VOCÊ SE SAI?** |
| Nível 1 | 118–578 | 4,9–24,1 s | **5 perguntas**, cronômetro de **3 s** |
| Chamada 2 | 578–640 | 24,1–26,7 s | "**Está preparado pro nível 2?** Então vamos lá!" |
| Nível 2 | 640–1100 | 26,7–45,8 s | 5 perguntas |
| Chamada 3 | 1100–1162 | 45,8–48,4 s | "**Está preparado pro nível 3?** Então vamos lá!" |
| Nível 3 | 1162–1622 | 48,4–67,6 s | 5 perguntas |
| Final | 1622–1715 | 67,6–71,5 s | troféu, "VOCÊ CONSEGUIU!", 15/15, jogar novamente |

Cada pergunta tem **92 frames (3,83 s)**: 6 de entrada, **72 de cronômetro (3,0 s)** e 14 de revelação.

## As 15 perguntas (A/B/C)

| # | Nível | Categoria | Pergunta | Alternativas | Certa |
| --- | --- | --- | --- | --- | --- |
| 01 | 1 | CASA | Qual objeto usamos para escovar os dentes? | ESCOVA DE DENTES · GARFO · CHAVE | **A** |
| 02 | 1 | LÍNGUA | Quantas vogais tem o alfabeto? | 4 · 5 · 6 | **B** |
| 03 | 1 | BICHOS | Qual é o animal que produz o mel? | FORMIGA · BORBOLETA · ABELHA | **C** |
| 04 | 1 | CORPO | Qual é a parte colorida do olho? | ÍRIS · PUPILA · CÍLIOS | **A** |
| 05 | 1 | BICHOS | Qual é o único mamífero que voa? | PÁSSARO · MORCEGO · ESQUILO | **B** |
| 06 | 2 | CIÊNCIA | Qual é o nome da ciência que estuda os astros? | ASTRONOMIA · ASTROLOGIA · GEOLOGIA | **A** |
| 07 | 2 | BICHOS | Qual animal é conhecido por mudar de cor? | JACARÉ · CAMALEÃO · CORUJA | **B** |
| 08 | 2 | CIÊNCIA | Qual é o nome da passagem de líquido para gás? | CONDENSAÇÃO · FUSÃO · EVAPORAÇÃO | **C** |
| 09 | 2 | BICHOS | Qual é o nome do som que o morcego usa para se orientar? | RUGIDO · ULTRASSOM · ASSOBIO | **B** |
| 10 | 2 | MUNDO | Em que país fica o Monte Everest? | TAILÂNDIA · JAPÃO · NEPAL | **C** |
| 11 | 3 | CIÊNCIA | Quem descobriu a lei da gravidade? | NEWTON · EINSTEIN · GALILEU | **A** |
| 12 | 3 | MUNDO | Qual país tem o maior número de fusos horários? | RÚSSIA · FRANÇA · CHINA | **B** |
| 13 | 3 | GEOGRAFIA | Qual é o maior continente do mundo? | AMÉRICA · ÁFRICA · ÁSIA | **C** |
| 14 | 3 | ESPAÇO | Qual é a estrela mais brilhante do céu noturno? | SÍRIUS · ESTRELA POLAR · VÊNUS | **A** |
| 15 | 3 | MUNDO | Qual rio passa por Paris? | TIBRE · TEJO · SENA | **C** |

Formato da série: **5 perguntas por nível, 15 no total**, assuntos misturados. Nível 1 é o piso (escova de dentes, vogais, mel, íris, morcego), nível 2 pede um passo (astronomia × astrologia, camaleão, evaporação, ultrassom, Everest) e o nível 3 fecha com trivia (Newton, França com 12 fusos, Ásia, Sírius, Sena). Nenhuma pergunta repetida — conferido com `scripts/perguntas.py`.

## Estilo paper cutout

- **Papel, não plástico**: fundo em folha creme com pétalas de papel recortado girando devagar, círculo de papel atrás do cartão e faixa kraft rasgada no rodapé.
- **Recorte à mão**: toda peça (cartão da pergunta, alternativas, selos, bolha do gancho) é uma folha com borda irregular gerada por `cutRect()` em [`src/paper.tsx`](./src/paper.tsx) — nada de cantos de vidro.
- **Profundidade de papel**: cada folha tem uma segunda folha colorida deslocada (mostarda, terracota, kraft) e sombra projetada, como num cartaz de papel colado.
- **Grão de fibra**: textura `public/paper/grain.png` (gerada, 512 px tileável) em `soft-light` por cima de cada peça e do fundo.
- **Fitas washi**: tiras translúcidas prendendo o cartão e a bolha de fala.
- **Tinta marrom**: `INK = #3B2A1C` em todo o texto e nos traços, para não parecer impressão digital.
- **Cronômetro**: fita de papel que enche da esquerda para a direita em vermelho-terracota sobre trilho kraft.

## Personagem

Mascote **globo terrestre** com capa azul, monóculo dourado e anel de moldura — as cinco poses vêm do GIF enviado (`think`, `shout`, `shock`, `wink`, `laugh`), uma por estado do vídeo:

| Estado | Pose |
| --- | --- |
| pergunta no ar | pensando (dedo no queixo) |
| último segundo | susto |
| resposta revelada | comemorando |
| chamada de nível | comemorando |
| final | rindo com joinha |

`scripts/prep_mascot3.py` extrai os quadros do GIF e recorta cada pose em **emblema circular** — o fundo laranja do próprio desenho fica dentro do emblema e o anel dourado é desenhado em cima, no componente.

## Como rodar

```bash
ln -sfn ../quiz-responda-errado/node_modules node_modules
node scripts/setup-browser.mjs          # baixa o Chromium em /tmp/chromium (uma vez)

npm run preview        # preview no painel (porta 35829)
npm run typecheck

python3 scripts/prep_mascot2.py  # recorta os 5 PNGs do mascote
python3 scripts/music.py         # trilha 60 s
python3 scripts/sfx.py           # 10 efeitos (já versionados em public/audio/sfx)
python3 scripts/prepare_vo.py    # corta a narração por pergunta e normaliza
python3 scripts/mix.py           # mix + ducking + loudness -> public/audio/final-mix.mp3

LD_LIBRARY_PATH=/tmp/albase/lib:/tmp REMOTION_CHROME=/tmp/chromium \
  npx remotion render Quiz out/quiz-curiosidade.mp4 --concurrency=2 --crf=22 --audio-bitrate=192k
```

## Pipeline de áudio

O TTS é gerado em três blocos (um por nível) com pausas longas entre as perguntas; `prepare_vo.py` detecta as pausas por envelope e corta os 16 clipes. Falas mais longas que a janela da pergunta passam por `atempo` (mantém o tom) em vez de serem cortadas — hoje só a da pergunta 02 e a do final precisaram de 1,02×.

`mix.py` posiciona tudo pela timeline de `src/data/quiz.json`, faz ducking da trilha sob a voz e masteriza a −14 LUFS.

## Estrutura de arquivos

```
src/data/quiz.json      fonte única: perguntas, alternativas, resposta, tempos, textos de VO
src/data/timeline.ts    agenda absoluta (frames) derivada do JSON
src/Quiz.tsx            composição: fundo, HUD, placa, alternativas, mascote, transições
src/components/         Background, Header (logo/TOP bar/dots), QuestionCard (placa + barra do
                        cronômetro), Options (A/B/C), Globe (mascote), Intro, LevelIntro, Finale
src/layout.ts           coordenadas e cores de categoria
src/theme.ts            paletas laranja/vermelho, contorno de texto, helpers de animação
scripts/                pipeline de áudio + recorte do mascote + stills/preview
public/mascot           arte-base e as 5 expressões recortadas
public/audio            trilha, efeitos, narração e o mix final (embutido no render)
```

## Notas técnicas

- **Keying do mascote**: fundo verde puro → alfa por distância euclidiana à cor-chave, com *despill* só nas bordas do alfa. Um keying convencional (G > R,B) apagaria os continentes do globo.
- **Medida de texto**: a placa da pergunta e as alternativas medem a fonte real com `canvas.measureText` (com cache invalidado enquanto a web font não carregou), então nenhuma pergunta ou alternativa estoura a plaqueta.
- **Cronômetro**: barra dourada que esvazia em 3 s, virando vermelha no último terço — o número não é decoração, a barra anda frame a frame.
- **Preview**: `scripts/preview-server.mjs` serve uma **página HTML estática** (`preview/index.html` + `preview/app.css`), sem bundle JS: abre em ~20 ms e não tem como falhar por build. O palco é o MP4 num `<video>` nativo (cópia 540×960, ~6 MB, para não travar no proxy do painel) — é o que dá o menu do botão direito, com "Salvar vídeo como…", picture-in-picture e abrir em nova guia.
- **Rotas do preview**: `/video/<arquivo>` toca inline (com Range, pro seek funcionar); `/download/<arquivo>` serve como anexo, forçando o download.
- **Por que o palco de vídeo usa 540×960**: um MP4 de 48 MB tocando dentro do iframe travava carregando (o proxy não acompanha o bitrate). A cópia leve resolve e mantém o menu nativo; os botões ainda entregam os arquivos definitivos.
