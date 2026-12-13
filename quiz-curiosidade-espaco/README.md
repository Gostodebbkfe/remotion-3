# Quiz Curiosidade — Espaço

Vídeo de quiz vertical para YouTube Shorts, **60 segundos exatos**, 1080×1920, 30 fps, em português brasileiro, feito 100% em código (Remotion + CSS/SVG) — sem template, sem banco de imagens.

Referência de linguagem visual: um app de quiz de curiosidades com mascote globo terrestre dentro de um anel dourado, fundo de raios laranja/vermelho com meio-tom, plaquetas brancas com borda dourada e **alternativas A/B/C**.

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
| 01 | 1 | ESPAÇO | Qual é o nome do nosso planeta? | MARTE · TERRA · LUA | **B** |
| 02 | 1 | ESPAÇO | O que a gente vê no céu de dia? | O SOL · A LUA · AS ESTRELAS | **A** |
| 03 | 1 | ESPAÇO | Qual é o satélite natural da terra? | MARTE · O SOL · A LUA | **C** |
| 04 | 2 | SISTEMA SOLAR | Quantos planetas tem o sistema solar? | 7 · 8 · 9 | **B** |
| 05 | 2 | ESPAÇO | Qual planeta é conhecido como planeta vermelho? | MARTE · VÊNUS · JÚPITER | **A** |
| 06 | 2 | SISTEMA SOLAR | Qual é o maior planeta do sistema solar? | SATURNO · TERRA · JÚPITER | **C** |
| 07 | 2 | SISTEMA SOLAR | Qual é o planeta mais quente do sistema solar? | MERCÚRIO · VÊNUS · MARTE | **B** |
| 08 | 3 | ASTRONOMIA | Quanto tempo a luz do sol leva pra chegar na terra? | 8 SEGUNDOS · 8 HORAS · 8 MINUTOS | **C** |
| 09 | 3 | ASTRONOMIA | Qual é a estrela mais próxima do sol? | SÍRIUS · PRÓXIMA CENTAURI · POLARIS | **B** |
| 10 | 3 | SISTEMA SOLAR | Qual planeta gira deitado? | URANO · NETUNO · SATURNO | **A** |
| 11 | 3 | ASTRONOMIA | Um ano-luz mede o quê? | TEMPO · DISTÂNCIA · TEMPERATURA | **B** |
| 12 | 3 | SISTEMA SOLAR | Qual é o planeta mais frio do sistema solar? | URANO · SATURNO · NETUNO | **C** |

Nível 1 é bobo de propósito. A partir do nível 2 entram pegadinhas (planeta mais quente, maior planeta) e o nível 3 é o degrau de verdade (luz do Sol, ano-luz, planeta que gira deitado) — sempre em 3 segundos.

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
