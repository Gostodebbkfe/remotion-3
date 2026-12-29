# Internet — status de produção (Fase 2)

Short vertical 1080×1920 · 30 fps · 2700 frames (90,0 s) · diorama 3D cel shading low-poly ·
voz neural pt-BR da plataforma · legendas por palavra · badges · SFX sintetizados.

## Fase 1 (aprovada)

`roteiro.md` (12 planos de 7,5 s, 199 palavras ≈ 133 ppm) + `scene-plan.ts` (contrato validado:
12 cenas × 225 frames, cortes de 225 em 225, balões de integridade rodando no import).

## Fase 2 — o que está feito

| Item | Estado |
| --- | --- |
| Projeto `examples/internet` (motor das pirâmides) | ✅ câmera em spline, `Toon` (cel shading + inverted hull), legendas, badges, `Soundtrack` com ducking |
| `src/data/scenes.ts` | ✅ 12 cenas, câmera com 3-4 chaves por cena, trilhas de animação locais, badges, palavras de destaque, cues de SFX |
| `src/components/World.tsx` | ✅ mapa-mesa (continentes, 9 nós, 12 fios, pacotes, roteador), torre TCP/IP, bancada de remontagem, agenda HOSTS.TXT/DNS, páginas da web + cursor, cabo submarino + navio, wi-fi, botão central, globo final |
| `src/utils/world.ts` | ✅ layout único (nós, rotas, heróis) compartilhado por câmera, rótulos e objetos |
| Trilha | ✅ **"audio 2.mp3" do Google Drive** (108,5 s, 44,1 kHz estéreo) → `public/audio/music.wav` (90 s, fade 0,6/2,4 s) via `scripts/prepare_bed.py` |
| Mixagem | ✅ bed 0,55 · ducking 0,20 (ataque 6 frames, soltura 30) + SFX 0,8 · máster `scripts/master.py` (−14 LUFS / −1,5 dBTP, testado: −14,23 LUFS e pico −1,50) |
| Narração | ✅ 10 de 12 falas geradas com a voz escolhida (`voice/s1…s10.mp3`), aparadas e normalizadas a −17 dBFS RMS por `scripts/prepare_vo_neural.py`; tempos por palavra estimados por sílabas + pontuação |
| SFX | ✅ `scripts/sfx.py` (28 sons) |
| Revisão visual | ✅ 9 stills em `revisao-fase2.png`; correções aplicadas (objetos-herói maiores e centrados, câmera mais alta no mapa, pacotes e fios no tamanho certo, véu das legendas mais denso, globo menor, badge final antes do cartão de fecho) |
| Timeline | ✅ 2700 frames exatos: cenas de 275/210/198/215/214/242/271/235/174/201/219/246 frames, respiro de 1,19 s entre falas |

## Pendente (bloqueio técnico)

- **Falas 11 e 12**: a geração de voz tem limite de 10 clipes por turno. `voice/s11.mp3` e
  `voice/s12.mp3` são placeholders **silenciosos** (6,10 s e 6,50 s) só para fechar a
  timeline e validar stills. Basta um novo turno para gerá-las.
- **Render final**: `--frames` por vez não fecha 2700 frames dentro do tempo de uma chamada
  (~1,5 s/frame ⇒ ~70 min). Rodar em processo de fundo.
- **Máster + entrega**: `scripts/master.py` e cópia para `preview/internet.mp4`.

## Comandos

```bash
# áudio (depois de baixar 'audio 2.mp3' para google_drive/)
python scripts/prepare_bed.py
python scripts/prepare_vo_neural.py
python scripts/sfx.py

# render
CHROMIUM_PATH=/tmp/chromium LD_LIBRARY_PATH=/tmp/al2023/lib \
  npx remotion render src/index.ts Internet out/internet-raw.mp4 \
  --codec=h264 --crf=18 --gl=swangle --concurrency=2 \
  --browser-executable=/tmp/chromium --audio-codec=aac --audio-bitrate=320k

# máster e entrega
python scripts/master.py out/internet-raw.mp4 ../../preview/internet.mp4
```
