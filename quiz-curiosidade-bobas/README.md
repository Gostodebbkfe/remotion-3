# Quiz Curiosidade — Temas Bobos

Vídeo de quiz vertical para YouTube Shorts, **60 segundos exatos**, 1080×1920, 30 fps, em português brasileiro, feito 100% em código (Remotion + CSS/SVG) — sem template, sem banco de imagens.

Referência de linguagem visual: um app de quiz de curiosidades com mascote globo terrestre dentro de um anel dourado, fundo de raios laranja/vermelho com meio-tom, plaquetas brancas com borda dourada e **alternativas A/B/C**.

Entregável: [`video/quiz-curiosidade-bobas.mp4`](./video/quiz-curiosidade-bobas.mp4) (versões `-leve` e `-embed` ao lado).

## Especificação entregue

| Item | Valor |
| --- | --- |
| Duração | 1800 frames = **60,000 s** (exato) |
| Formato | 1080 × 1920 (9:16), 30 fps |
| Vídeo | H.264, CRF 22, +faststart |
| Áudio | AAC 192 kbps, 48 kHz, estéreo |
| Conteúdo | 9 perguntas (4 s cada), 3 níveis, 2 chamadas de nível, gancho com bordão |
| Narração | voz masculina pt-BR, 13 falas (bordão + 9 perguntas + 2 chamadas + final) |

### Estrutura de tempo

| Bloco | Frames | Tempo | Conteúdo |
| --- | --- | --- | --- |
| Gancho (bordão) | 0–268 | 0–8,9 s | bolha "Vamos ver se você manda no seu cérebro?" + estrela em 4 batidas (tente errar o máximo / seu cérebro não vai deixar / quer apostar? / vamos lá!) |
| Nível 1 | 268–688 | 8,9–22,9 s | 3 perguntas, cronômetro de **4 s** |
| Chamada 2 | 688–766 | 22,9–25,5 s | "**Está preparado pro nível 2?** Então vamos lá!" |
| Nível 2 | 766–1186 | 25,5–39,5 s | 3 perguntas |
| Chamada 3 | 1186–1264 | 39,5–42,1 s | "**Está preparado pro nível 3?** Então vamos lá!" |
| Nível 3 | 1264–1684 | 42,1–56,1 s | 3 perguntas |
| Final | 1684–1800 | 56,1–60 s | troféu, "VOCÊ CONSEGUIU!", 9/9, jogar novamente |

Cada pergunta tem **140 frames (4,67 s)**: 5 de entrada, **120 de cronômetro (4,0 s)** e 15 de revelação.

## As 9 perguntas (A/B/C)

| # | Nível | Categoria | Pergunta | Alternativas | Certa |
| --- | --- | --- | --- | --- | --- |
| 01 | 1 | CURIOSIDADE | Quantos lados tem uma nota de dinheiro? | 4 · 2 · 6 | **A** |
| 02 | 1 | CIDADE | Quantas cores tem o semáforo? | 2 · 3 · 4 | **B** |
| 03 | 1 | CALENDÁRIO | Qual dia vem depois de segunda-feira? | SÁBADO · DOMINGO · TERÇA | **C** |
| 04 | 2 | TEMPO | Quantos minutos tem meia hora? | 30 · 15 · 45 | **A** |
| 05 | 2 | BRASIL | Quantas cores tem a bandeira do Brasil? | 3 · 4 · 5 | **B** |
| 06 | 2 | MEDIDAS | Quantos centímetros tem um metro? | 10 · 100 · 1000 | **B** |
| 07 | 3 | BRASIL | Quantos estados tem o Brasil? | 25 · 26 · 27 | **B** |
| 08 | 3 | ESPORTE | Quantos jogadores tem um time de futebol em campo? | 10 · 11 · 12 | **B** |
| 09 | 3 | CALENDÁRIO | Quantos dias tem o mês de fevereiro? | 28 · 29 · 30 | **A** |

Tema bobo de propósito: nível 1 é piso (todo mundo acerta), nível 2 fica ~30% acima (meia hora, cores da bandeira, metro) e o nível 3 dá um passo curto (estados, futebol, fevereiro). Nenhuma pergunta repetida de outro vídeo — conferido com `scripts/perguntas.py`.

Diferença deste vídeo: o gancho não usa o texto padrão, e sim o **bordão** do usuário, falado inteiro nos primeiros 7,7 s; a estrela troca de texto a cada frase da locução. Como cada pergunta dura 4 s, são **9 perguntas** (3/3/3) em vez de 12 para caber nos 60 s.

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
