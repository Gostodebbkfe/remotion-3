# Quiz Curiosidade — Por Natureza

Vídeo de quiz vertical para YouTube Shorts, **60 segundos exatos**, 1080×1920, 30 fps, em português brasileiro, feito 100% em código (Remotion + CSS/SVG) — sem template, sem banco de imagens.

Referência de linguagem visual: um app de quiz de curiosidades com mascote globo terrestre em 3D, fundo de raios laranja/vermelho com meio-tom, plaquetas brancas com borda dourada e **alternativas A/B/C**.

Entregável: [`video/quiz-curiosidade.mp4`](./video/quiz-curiosidade.mp4).

## Especificação entregue

| Item | Valor |
| --- | --- |
| Duração | 1800 frames = **60,000 s** (exato) |
| Formato | 1080 × 1920 (9:16), 30 fps |
| Vídeo | H.264, CRF 22, +faststart |
| Áudio | AAC 192 kbps, 48 kHz, estéreo |
| Conteúdo | 12 perguntas, 3 níveis, 2 chamadas de nível, 12 alternativas reveladas |
| Narração | voz masculina pt-BR, 16 falas (gancho + 12 perguntas + 2 chamadas + final) |

### Estrutura de tempo

| Bloco | Frames | Tempo | Conteúdo |
| --- | --- | --- | --- |
| Gancho | 0–100 | 0–3,3 s | "Você acha que conhece a natureza?" → **VAMOS VER!** |
| Nível 1 | 100–457 | 3,3–15,2 s | 3 perguntas, cronômetro de **3 s** |
| Chamada 2 | 457–535 | 15,2–17,8 s | "**Está preparado pro nível 2?** Então vamos lá!" |
| Nível 2 | 535–1011 | 17,8–33,7 s | 4 perguntas |
| Chamada 3 | 1011–1089 | 33,7–36,3 s | "**Está preparado pro nível 3?** Então vamos lá!" |
| Nível 3 | 1089–1684 | 36,3–56,1 s | 5 perguntas |
| Final | 1684–1800 | 56,1–60 s | troféu, "VOCÊ CONSEGUIU!", 12/12, jogar novamente |

Cada pergunta tem **119 frames (3,97 s)**: 7 de entrada, **90 de cronômetro (3,0 s)** e 22 de revelação.

## As 12 perguntas (A/B/C)

| # | Nível | Categoria | Pergunta | Alternativas | Certa |
| --- | --- | --- | --- | --- | --- |
| 01 | 1 | OCEANOS | Qual é o maior oceano do planeta? | Atlântico · Índico · Pacífico | **C** |
| 02 | 1 | ANIMAIS | Qual é o animal terrestre mais rápido? | Leão · Guepardo · Cavalo | **B** |
| 03 | 1 | ANIMAIS | Quantas patas tem uma aranha? | 6 · 8 · 10 | **B** |
| 04 | 2 | ANIMAIS | Qual é o maior animal do planeta? | Elefante · Tubarão branco · Baleia-azul | **C** |
| 05 | 2 | ESPAÇO | Qual planeta é o mais quente? | Mercúrio · Vênus · Marte | **B** |
| 06 | 2 | PLANTAS | O que a planta absorve na fotossíntese? | Oxigênio · Nitrogênio · Gás carbônico | **C** |
| 07 | 2 | CORPO HUMANO | Qual é o maior órgão do corpo? | Fígado · Pele · Pulmão | **B** |
| 08 | 3 | QUÍMICA | Qual gás é o mais abundante no ar? | Oxigênio · Nitrogênio · Gás carbônico | **B** |
| 09 | 3 | CORPO HUMANO | Quantos ossos tem um adulto? | 106 · 206 · 306 | **B** |
| 10 | 3 | ESPAÇO | Quanto a luz do Sol leva até a Terra? | 8 segundos · 8 minutos · 8 horas | **B** |
| 11 | 3 | QUÍMICA | Qual metal é líquido à temperatura ambiente? | Mercúrio · Ferro · Alumínio | **A** |
| 12 | 3 | GEOGRAFIA | Qual é o maior deserto quente do mundo? | Saara · Gobi · Atacama | **A** |

## Personagem

Mascote **globo terrestre 3D**: oceanos azuis, continentes verdes, olhos grandes, capa azul com filetes dourados, broche de diamante e lupa dourada. Cinco expressões (`base`, `shout`, `laugh`, `shock`, `wink`) geradas a partir de uma única arte-base.

As artes nascem em fundo chroma key verde puro e são recortadas por `scripts/prep_mascot2.py`: alfa por **distância da cor-chave** (e não por canal — o personagem é azul/verde e sumiria num keying de canal), *despill* do verde nas bordas e recorte pelo miolo sólido do alfa.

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
- **Preview**: `scripts/preview-server.mjs` serve o `@remotion/player` numa porta só (o Remotion Studio não funciona no iframe do painel).
