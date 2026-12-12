# Quiz do Senku — Desafio Geral (vol. 2)

Vídeo de quiz vertical para YouTube Shorts, **60 segundos exatos**, 1080×1920, 30 fps, em português brasileiro, feito 100% em código (Remotion + CSS/SVG) — sem template, sem banco de imagens.

Referência de linguagem visual: um mockup de app de quiz em estilo anime *cel shading* (raios radiais, meio-tom de quadrinhos, cartão branco com contorno preto grosso, cronômetro circular, mascote no canto inferior esquerdo).

Mesma linguagem do vol. 1, mas com **perguntas bobas** ("quantos dias tem uma semana?", "qual animal faz miau?") até a 9ª — e um degrau de dificuldade da 10ª em diante.

Entregável: [`video/quiz-do-senku-2.mp4`](./video/quiz-do-senku-2.mp4).

## Especificação entregue

| Item | Valor |
| --- | --- |
| Duração | 1800 frames = **60,000 s** (exato) |
| Formato | 1080 × 1920 (9:16), 30 fps |
| Vídeo | H.264, CRF 22, +faststart |
| Áudio | AAC 192 kbps, 48 kHz, estéreo, −14 LUFS, TP −1,5 dBFS |
| Conteúdo | 12 perguntas, 3 níveis, 2 chamadas de nível, 12 respostas reveladas |
| Narração | voz masculina pt-BR, 16 falas (abertura + 12 perguntas + 2 chamadas + final) |

### Estrutura de tempo

| Bloco | Frames | Tempo | Conteúdo |
| --- | --- | --- | --- |
| Gancho | 0–126 | 0–4,2 s | Senku provoca: "Você acha que consegue me vencer nesse duelo de quiz?" → **VAMOS VER!** |
| Nível 1 | 126–477 | 4,2–15,9 s | 3 perguntas, cronômetro de **3 s**, fundo amarelo/laranja |
| Chamada 2 | 477–555 | 15,9–18,5 s | "**Está preparado pro nível 2?** Então vamos lá!" |
| Nível 2 | 555–1023 | 18,5–34,1 s | 4 perguntas, cronômetro de **3 s**, fundo laranja/vermelho |
| Chamada 3 | 1023–1101 | 34,1–36,7 s | "**Está preparado pro nível 3?** Então vamos lá!" |
| Nível 3 | 1101–1686 | 36,7–56,2 s | 5 perguntas, cronômetro de **3 s**, fundo rosa/roxo |
| Final | 1686–1800 | 56,2–60 s | troféu, "VOCÊ CONSEGUIU!", 12/12, jogar novamente |

Todas as 12 perguntas usam o **mesmo cronômetro de 3 segundos** (90 frames): 7 frames para o cartão entrar, 90 de contagem e 20 de resposta na tela.

A voz do gancho abre com 1,3x de ganho e a trilha 0,62 (a narração manda nos 4 primeiros segundos). O **gancho** abre com Senku provocando em uma bolha de quadrinho: a voz diz "Você acha que consegue me vencer nesse duelo de quiz?" e, exatamente quando fala "Vamos ver!", estoura a estrela **VAMOS VER!** (frame 94, medido no clipe).

Antes de cada virada existe uma **tela de chamada**: o mascote grita, um cartão branco pergunta "ESTÁ PREPARADO PRO NÍVEL 2?" e o selo amarelo responde "ENTÃO VAMOS LÁ!" — só então o fundo e o nível mudam.

Cada pergunta segue o mesmo ciclo: cartão entra → etiqueta de categoria → cronômetro de verdade (o número desce e o arco se esvazia) → selo de resposta + acerto → bolinha de progresso acende → próxima.

## As 12 perguntas

| # | Nível | Categoria | Pergunta | Resposta |
| --- | --- | --- | --- | --- |
| 01 | 1 | CURIOSIDADES | Quantos dias tem uma semana? | 7 |
| 02 | 1 | ANIMAIS | Qual animal faz miau? | GATO |
| 03 | 1 | CURIOSIDADES | Qual é a cor do céu em um dia limpo? | AZUL |
| 04 | 2 | CORPO HUMANO | Quantos dedos tem uma mão? | 5 |
| 05 | 2 | CARROS | Quantas rodas tem um carro? | 4 |
| 06 | 2 | CURIOSIDADES | Qual é a cor da banana madura? | AMARELA |
| 07 | 2 | PORTUGUÊS | Quantas letras tem a palavra sol? | 3 |
| 08 | 3 | ANIMAIS | Qual é o animal mais alto do mundo? | GIRAFA |
| 09 | 3 | GEOMETRIA | Quantos lados tem um triângulo? | 3 |
| 10 | 3 | MATEMÁTICA | Quanto é 12 vezes 12? | 144 |
| 11 | 3 | ASTRONOMIA | Qual planeta é o mais perto do Sol? | MERCÚRIO |
| 12 | 3 | BIOLOGIA | Quantos cromossomos tem o ser humano? | 46 |

Da 1ª à 9ª a pergunta é boba de propósito (resposta imediata); da 10ª em diante ela sobe um degrau — ainda dentro dos 3 segundos, mas exigindo pensar.

Cores das categorias: CURIOSIDADES `#E2231A` · ANIMAIS `#15A64A` · CORPO HUMANO `#C2185B` · CARROS `#1565C0` · PORTUGUÊS `#7A1BB8` · GEOMETRIA `#0F7B6C` · MATEMÁTICA `#1B5FD9` · ASTRONOMIA `#F07C00` · BIOLOGIA `#0E7A2E`.

## Personagem

Cabeça flutuante estilo fantasma, cel shading 2D, contorno preto grosso: cabelo branco com pontas verde-limão, olhos vermelhos, marcas de pedra no rosto. **5 expressões** (`base`, `shout`, `laugh`, `shock`, `grin`) geradas a partir de uma única arte-base e mantidas idênticas durante todo o vídeo.

As artes nascem sobre fundo magenta chapado e são recortadas por código (`scripts/prep_mascot.py`): alpha por `min(R,B) − G`, *unmix* da cor de fundo nas bordas e *despill*, preservando o contorno branco do sticker.

## Como rodar

```bash
# dependências (o node_modules é compartilhado com o projeto anterior)
ln -sfn ../quiz-responda-errado/node_modules node_modules
node scripts/setup-browser.mjs          # baixa o Chromium em /tmp/chromium

npm run preview        # preview no painel (porta 35829) — bundle + servidor estático
npm run studio         # Remotion Studio completo (edição local, não usar no iframe)
npm run typecheck

# áudio
python3 scripts/music.py       # trilha 60 s, 140 BPM, competição
python3 scripts/sfx.py         # 10 efeitos (tick, acerto, tempo esgotado, subida de nível...)
python3 scripts/prepare_vo.py  # corta a narração por pergunta e normaliza
python3 scripts/mix.py         # mix + ducking + loudness -> public/audio/final-mix.mp3

# vídeo
LD_LIBRARY_PATH=/tmp/albase/lib:/tmp REMOTION_CHROME=/tmp/chromium \
  npx remotion render Quiz out/quiz-do-senku-2.mp4 --concurrency=2 --crf=22 --audio-bitrate=192k
```

## Pipeline de áudio

O TTS foi gerado em blocos (um por nível) com pausas longas entre as perguntas. `prepare_vo.py` detecta essas pausas por envelope, corta os 16 clipes (`intro`, `q01`…`q12`, `t2`, `t3`, `finale`), aplica high-pass 90 Hz, compressão 4:1 suave e normalização de RMS (−18 dBFS, pico −1,5 dB).

`mix.py` posiciona tudo na timeline lida de `src/data/quiz.json` (mesma fonte do vídeo), faz **ducking** da trilha sob a voz (−9 dB, ataque 60 ms), soma os barramentos, limita e masteriza com `loudnorm` de duas passagens para −14 LUFS.

As chamadas de nível são aceleradas em ~1,17× com `atempo` (sem mudar o tom) para caberem nos 2,6 s da tela.

Resultado medido: voz ~7 dB acima do leito musical; a narração nunca é encoberta.

## Estrutura de arquivos

```
src/data/quiz.json      fonte única: perguntas, categorias, respostas, tempos, textos de VO
src/data/timeline.ts    agenda absoluta (frames) derivada do JSON
src/Quiz.tsx            composição: orquestra HUD, cartão, cronômetro, mascote, transições
src/components/         Background, Header (logo/pills), QuestionCard, Timer, AnswerPlate,
                        Mascot, Progress, LevelIntro (chamada de nível), Intro, Finale,
                        Common (StrokedText, ícones)
src/layout.ts           coordenadas do HUD em 1080×1920
src/theme.ts            paletas por nível, contorno de texto, tipografia
preview/                Player 9:16 + servidor estático (o preview do painel)
public/fonts            Lilita One, Archivo Black, Anton, Nunito (variável)
public/mascot           5 expressões recortadas (PNG com alpha)
public/audio            trilha, efeitos, narração e o mix final embutido no render
```

## Notas técnicas

- **Texto com contorno**: `-webkit-text-stroke` centrado "come" a letra; o componente `StrokedText` empilha duas camadas (contorno atrás, preenchimento na frente) para contorno nítido.
- **Quebra de linha do cartão**: partição balanceada com DP (1 a 3 linhas) e a fonte medida de verdade com `canvas.measureText` — a largura real do Archivo Black, não uma estimativa por número de caracteres. Foi o que permitiu perguntas longas ("QUANTOS JOGADORES TEM NO VÔLEI?") sem estourar o cartão. O mesmo vale para a resposta no selo verde.
- **Preview**: o Remotion Studio (webpack + HMR numa segunda porta) não funciona dentro do iframe do painel; por isso existe `scripts/preview-server.mjs`, um servidor estático com `@remotion/player` numa porta só, que reconstrói o bundle quando o código muda.
- **Render neste sandbox**: Chromium do `@sparticuz/chromium` em `/tmp/chromium`, `--gl=swangle`, concorrência 2. ~1,9 s por frame (≈57 min para 1800 frames).
