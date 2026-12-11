# Quiz "Responda Certo" — Reel vertical 1080×1920

Quiz vertical com **narração em PT-BR**: quatro perguntas fáceis, 3 segundos de
contagem em cada uma, revelação da resposta certa com **+1 ponto** e **gabarito somado
no final** (4/4), com CTA de comentário e follow.

Feito com **Remotion + React** (motion graphics 2D, sem 3D), áudio 100% sintetizado
por código (trilha e efeitos, sem samples de terceiros).

| | |
| --- | --- |
| Arquivo final | `video/quiz-responda-errado.mp4` (master do render em `out/` é descartável) |
| Resolução / fps | 1080 × 1920 · 30 fps · H.264 + AAC |
| Duração | 41,5 s (1244 frames) |
| Formato | 9:16, safe area para Reels/TikTok/Shorts |

## Estrutura do vídeo

| Frames | Tempo | Bloco |
| --- | --- | --- |
| 0–163 | 0,0–5,5 s | Gancho: "RESPONDA CERTO / se for capaz", regras, prévia das alternativas |
| 164–1003 | 5,5–33,5 s | 4 rodadas de 210 frames (7 s): pergunta falada → alternativas → contagem 3·2·1 → resposta + ponto |
| 1004–1243 | 33,5–41,5 s | Gabarito: 4 respostas, total 4/4, CTA de comentário e follow |

Rodada (210 frames): cartão em 0, alternativas em 8/15/22, contagem de 55 a 145,
revelação em 145 (alternativa verde, "+1" na pílula de pontos), selo "RESPOSTA CERTA" em 157.

Perguntas: 2+2 · animal que mia · lados do triângulo · capital do Brasil.

## Identidade visual

- Fundo em degradê índigo/violeta com auroras, grade, feixe diagonal, vinheta e grão.
- Cada rodada tem uma cor de acento (violeta, ciano, amarelo, verde, rosa).
- Títulos em **Anton**, textos e alternativas em **Inter Black** (fontes locais em `public/fonts`).
- Feedback: verde + ✔ para a certa, vermelho para o "erro premido"; selo amarelo com ✖ no "0 ponto".
- Corte seco com flash de 6 frames e punch-in em cada troca de pergunta.

## Áudio

- **Narração TTS** em `public/audio/vo/` (10 clipes); `scripts/prepare_vo.py` corta o silêncio,
  normaliza e escreve `src/data/narration.json` com o frame de início de cada fala.
  A trilha faz ducking automático enquanto a voz fala (`musicVolume` em `src/Quiz.tsx`).
- `scripts/music.py` → trilha 128 BPM em Lá menor (kick, clap, hats, baixo com sidechain,
  pads e arpejo), com respiro antes de cada revelação e riser para o final.
- `scripts/sfx.py` → pop das alternativas, tick da contagem, buzzer da revelação,
  sino da resposta certa, stamp do selo, riser e sting do placar.
- Mix final normalizado para −14 LUFS / −1,5 dBTP em `scripts/loudnorm` (ffmpeg).

## Preview

`npm run preview` sobe um servidor estático na porta **35829** com o **@remotion/player**
(`preview/main.tsx`): a composição `Quiz` roda de verdade, com play/pause, timeline, som e
tela cheia, ocupando 9:16 em qualquer largura de janela.

O `remotion studio` **não** é usado como preview por aqui: ele abre um webpack-dev-server com
HMR/SSE em uma segunda porta aleatória e um bundle de vários MB. Dentro do proxy/iframe do
preview isso quebra (página em branco, `EventSource` bloqueado, layout de desktop espremido).
O servidor do player tem um único processo, uma única porta e nenhuma conexão persistente.

O bundle é refeito automaticamente no start quando algum arquivo de `src/` muda — o preview
nunca fica mostrando versão velha. Para editar com timeline completa, `npm run studio` em uma
máquina local.

## Comandos

```bash
npm install
npm run preview              # preview em http://localhost:35829
npm run preview:build        # força a reconstrução do bundle do player
python3 scripts/music.py       # public/audio/music.wav
python3 scripts/sfx.py         # public/audio/sfx/*.wav
python3 scripts/prepare_vo.py  # public/audio/vo/clips + src/data/narration.json
npm run studio                # Remotion Studio completo (edição)
npx remotion render Quiz out/quiz-responda-errado-raw.mp4 \
  --concurrency=2 --gl=swangle --crf=17
python3 scripts/mix.py out/mix.wav          # música + sfx + voz com ducking
python3 scripts/finalize.py out/mix.wav out/audio_master.wav   # −14 LUFS / −1,5 dBTP
ffmpeg -i out/quiz-responda-errado-raw.mp4 -i out/audio_master.wav \
  -map 0:v -map 1:a -c:v libx264 -crf 21 -pix_fmt yuv420p \
  -c:a aac -b:a 192k -shortest -movflags +faststart \
  video/quiz-responda-errado.mp4
```

### Chromium no sandbox

Este ambiente não tem Chrome instalado nem acesso aos servidores de download do
Remotion, então o render usa um Chromium baixado do npm:

```bash
node scripts/setup-browser.mjs   # extrai /tmp/chromium e as libs NSS
LD_LIBRARY_PATH=/tmp/albase/lib:/tmp npx remotion render ...
```

Em uma máquina normal, basta remover `Config.setBrowserExecutable(...)` de
`remotion.config.ts` e rodar o comando de render padrão.

## Observação sobre a referência

O Reel original (instagram.com/p/DgvTa8BRZTD, @aprendefatos) só pôde ser analisado
pelo conteúdo público da página (legenda, hashtags, data, métricas) — a mídia em si
não é acessível por download. O formato reconstruído segue a estrutura descrita:
perguntas fáceis, contagem, revelação da correta, pontos somados no gabarito final e
narração. Nenhuma marca, fala ou identidade do canal original foi copiada.
