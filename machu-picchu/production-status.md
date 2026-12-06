# Status de produção — Machu Picchu Short

**Fase 2 concluída em 2026-12-06.** Vídeo renderizado e entregue localmente (não publicado).

## Entregável

- `machu-picchu-final.mp4` (raiz do projeto) — cópia idêntica de `out/machu-picchu-final.mp4`
- 1080×1920 @ 30 fps, 90,0 s, H.264 (crf 17) + AAC estéreo
- Áudio normalizado: **−14,3 LUFS** integrado, pico −1,2 dBTP (loudnorm 2 passes, alvo −14 LUFS)

## Como foi produzido

- **Narração:** espeak-ng WASM local pt-BR a 175 wpm (gratuito; ElevenLabs não autorizado e
  edge-tts/Piper inalcançáveis nesta rede). Total aparado 79,32 s; cortes derivados da voz real
  + pausas de 0,85 s entre cenas (`src/data/vo.json`, `src/utils/timing.ts`).
- **Trilha:** `scripts/music.py` — arranjo original de 90 s em 12 cenas (`public/audio/music.wav`).
- **SFX:** 28 arquivos sintetizados via `scripts/sfx.py` (`public/audio/sfx/`).
- **3D:** um único diorama persistente (`src/components/World.tsx`) + overlays 2D
  (`src/scenes/MachuScenes.tsx`); câmera orbital contínua, FOV 24°.
- **Render:** Remotion 4.0.539, Chromium 138 local (`.chrome/`, via `scripts/fetch-browser.sh`)
  com ANGLE/SwiftShader — `--gl=angle --concurrency=2 --crf=17`.
- **Revisão:** 24 stills + folhas de contato em `out/stills/`; 3 rodadas de correção de
  câmera/rótulos/nuvens/rio antes do render final.

## Pendência conhecida

A voz do espeak-ng é robótica. Para uma voz neural, basta gerar novos WAVs por cena
(`scripts/narration.json`), rodar `scripts/prepare_vo.py` (recalcula `vo.json` e os cortes
automaticamente) e re-renderizar — nenhuma cena precisa mudar.
