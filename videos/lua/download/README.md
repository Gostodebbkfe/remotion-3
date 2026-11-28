# Vídeo pronto para download

**`lua-10s.mp4`** — 10,00 s · 1080 × 1920 · 30 fps · H.264 High (yuv420p, CRF 17) · AAC 48 kHz
estéreo 192 kb/s · ~3,4 MB · `+faststart` (começa a tocar antes de baixar tudo).

- Loudness medida: **−14,0 LUFS**, pico **−1,2 dBFS** (padrão de plataformas).
- Roteiro: `../roteiro.md` · Projeto/fonte: `../video/` · Status: `../production-status.md`

## Conteúdo

| Tempo | Plano | Texto na tela |
| --- | --- | --- |
| 0–1,5 s | Diorama Terra–Lua no espaço; a Lua gira devagar | "A Lua mostra a mesma cara." + ❓ A LUA NÃO GIRA? |
| 1,5–2,8 s | Close da Lua, lado oculto marcado | "Só que ela gira." + ✔ ELA GIRA · LADO OCULTO |
| 2,8–4,4 s | Terra em close com o bojo da maré | "No ritmo da volta." + ℹ MESMO TEMPO (rotação síncrona) · 27 DIAS |
| 4,4–6,4 s | Sistema inteiro orbitando | "A gravidade travou o relógio." + ✔ GRAVIDADE TRAVOU |
| 6,4–10 s | Observatório, laser até a Lua e seta de afastamento | "E ela se afasta três vírgula oito por ano." + ⚠ 3,8 CM POR ANO |

Narração: voz `voice-00` (Arena TTS, pt-BR). Fatos: rotação ≈ 27,3 d (travamento de maré); a Lua
se afasta ~3,8 cm/ano (lunar laser ranging, NASA/JPL).

## Regenerar

```bash
cd ../video
npm install
bash scripts/build.sh      # bundle -> 300 frames -> áudio mixado -> MP4 (caminho deste sandbox)
# ou, com rede livre:
npx remotion render Lua10s ../download/lua-10s.mp4
```
