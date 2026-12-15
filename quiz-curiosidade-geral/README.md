# Quiz Curiosidade — Temas Variados (vol. 3)

Vídeo de quiz vertical, **71,5 segundos** (15 perguntas de 3 s — 5 por nível), 1080×1920, 30 fps, em português brasileiro, feito 100% em código (Remotion + CSS/SVG) — sem template, sem banco de imagens.

Referência de linguagem visual: um app de quiz de curiosidades com mascote globo terrestre dentro de um anel dourado, fundo de raios laranja/vermelho com meio-tom, plaquetas brancas com borda dourada e **alternativas A/B/C**.

Entregável: [`video/quiz-curiosidade-geral.mp4`](./video/quiz-curiosidade-geral.mp4) (versões `-leve` e `-embed` ao lado).

## Especificação entregue

| Item | Valor |
| --- | --- |
| Duração | 2145 frames = **71,500 s** |
| Formato | 1080 × 1920 (9:16), 30 fps |
| Vídeo | H.264, CRF 22, +faststart |
| Áudio | AAC 192 kbps, 48 kHz, estéreo |
| Conteúdo | **15 perguntas (5/5/5)**, 3 níveis, 2 chamadas de nível, temas variados |
| Narração | voz masculina pt-BR, 19 falas (gancho + 15 perguntas + 2 chamadas + final) |

### Estrutura de tempo

| Bloco | Frames | Tempo | Conteúdo |
| --- | --- | --- | --- |
| Gancho | 0–148 | 0–4,9 s | "**Você acha que é curioso o suficiente?**" → **VAMOS VER!** → **COMO VOCÊ SE SAI?** |
| Nível 1 | 148–723 | 4,9–24,1 s | **5 perguntas**, cronômetro de **3 s** |
| Chamada 2 | 723–801 | 24,1–26,7 s | "**Está preparado pro nível 2?** Então vamos lá!" |
| Nível 2 | 801–1376 | 26,7–45,9 s | 5 perguntas |
| Chamada 3 | 1376–1454 | 45,9–48,5 s | "**Está preparado pro nível 3?** Então vamos lá!" |
| Nível 3 | 1454–2029 | 48,5–67,6 s | 5 perguntas |
| Final | 2029–2145 | 67,6–71,5 s | troféu, "VOCÊ CONSEGUIU!", 15/15, jogar novamente |

Cada pergunta tem **115 frames (3,83 s)**: 7 de entrada, **90 de cronômetro (3,0 s)** e 18 de revelação.

## As 15 perguntas (A/B/C)

| # | Nível | Categoria | Pergunta | Alternativas | Certa |
| --- | --- | --- | --- | --- | --- |
| 01 | 1 | CALENDÁRIO | Qual é o primeiro mês do ano? | JANEIRO · FEVEREIRO · DEZEMBRO | **A** |
| 02 | 1 | MATEMÁTICA | Quantas faces tem um cubo? | 4 · 6 · 8 | **B** |
| 03 | 1 | TRANSPORTE | Qual meio de transporte anda nos trilhos? | TREM · ÔNIBUS · NAVIO | **A** |
| 04 | 1 | MUNDO | Em que país fica a Torre Eiffel? | ITÁLIA · INGLATERRA · FRANÇA | **C** |
| 05 | 1 | ESPORTE | Quantos tempos tem uma partida de futebol? | 2 · 3 · 4 | **A** |
| 06 | 2 | GEOGRAFIA | Qual é o maior país da América do Sul? | BRASIL · ARGENTINA · PERU | **A** |
| 07 | 2 | LIVROS | Quem escreveu Dom Casmurro? | JORGE AMADO · MACHADO DE ASSIS · CLARICE LISPECTOR | **B** |
| 08 | 2 | QUÍMICA | Qual é o símbolo químico do ouro? | AU · AG · FE | **A** |
| 09 | 2 | ESPORTE | Quantos jogadores tem um time de vôlei em quadra? | 5 · 6 · 7 | **B** |
| 10 | 2 | BICHOS | Qual animal põe ovo e tem pelo? | PATO · GALINHA · ORNITORRINCO | **C** |
| 11 | 3 | ESPAÇO | Quantas luas tem Marte? | 2 · 4 · 6 | **A** |
| 12 | 3 | CIÊNCIA | Qual gás a gente respira para viver? | HIDROGÊNIO · OXIGÊNIO · HÉLIO | **B** |
| 13 | 3 | HISTÓRIA | Em que ano o homem pisou na Lua? | 1969 · 1959 · 1979 | **A** |
| 14 | 3 | IDIOMAS | Qual idioma tem mais falantes nativos? | INGLÊS · MANDARIM · ESPANHOL | **B** |
| 15 | 3 | HISTÓRIA | Quem descobriu o Brasil? | CRISTÓVÃO COLOMBO · VASCO DA GAMA · PEDRO ÁLVARES CABRAL | **C** |

Formato da série: **5 perguntas por nível, 15 no total**, com assuntos misturados (calendário, matemática, transporte, mundo, esporte, geografia, livros, química, bichos, espaço, ciência, história, idiomas). Nível 1 é o piso, nível 2 ~30% acima (América do Sul, Machado de Assis, símbolo do ouro, vôlei, ornitorrinco) e o nível 3 dá o passo curto (luas de Marte, oxigênio, 1969, mandarim, Cabral). Nenhuma pergunta repetida de outro vídeo — conferido com `scripts/perguntas.py`.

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
