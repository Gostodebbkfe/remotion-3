# Vídeo pronto — Como o motor boxer funciona

**`boxer-10s.mp4`** — 10,00 s · 1080×1920 (9:16) · 30 fps · H.264 High yuv420p · AAC 48 kHz
estéreo 192 kb/s · 3,5 MB · **−14,2 LUFS**, pico −1,5 dBFS · `+faststart`.

- Storyboard: `../storyboard.md` + prancha `../storyboard.png`
- Status de produção: `../production-status.md`
- Projeto (Remotion + three.js): `../video/`

## Roteiro na tela

| Tempo | Fala | Badge | Ação 3D |
| --- | --- | --- | --- |
| 0,0 – 2,0 s | "No boxer, os pistões deitam." | ℹ PISTÕES DEITADOS | Plano geral; o virabrequim gira devagar |
| 2,0 – 4,0 s | "Dois a dois, frente a frente." | ? 180° ENTRE OS BANCOS | Dois bancos opostos; rótulos BANCO A / BANCO B |
| 4,0 – 5,8 s | "Cada par divide um pino." | ✔ UM PINO POR PAR | Pinos e bielas em destaque |
| 5,8 – 7,9 s | "Um sobe enquanto o outro desce." | ℹ ALTERNADOS | Combustão acende no pistão que sobe |
| 7,9 – 10 s | "Baixo, curto e sem vibração." | ✔ BAIXO E CURTO | Plano-herói, cota do CURSO, fade |

## Regenerar

```bash
cd ../video
npm install
python3 scripts/prep_vo.py        # só se trocar as falas (public/audio/vo/sX.mp3)
python3 scripts/music.py && python3 scripts/sfx.py
bash scripts/build.sh             # bundle + 300 frames + mixagem + MP4
```

> Neste sandbox o Chrome do Remotion é bloqueado: o script usa Chromium embutido + SwiftShader
> via CDP. Em máquina com rede livre, `npx remotion render Boxer10s boxer-10s.mp4` faz o mesmo.
