# Status de produção — Como as pirâmides foram construídas?

- **Fase atual:** Fase 2 — concluída (vídeo renderizado, áudio normalizado, revisão visual encerrada).
- **Formato:** 90 s, 1080×1920 (9:16), 30 fps, 2700 frames, h264 + AAC.
- **Aprovação:** roteiro e `scene-plan.ts` aprovados pelo usuário antes do início da Fase 2.

## Entregáveis

| Arquivo | O que é |
| --- | --- |
| `out/piramides-giza.mp4` | vídeo final 1080×1920, 90,1 s, h264 + AAC (loudness normalizada) |
| `out/piramides-giza-raw.mp4` | mixagem bruta do render, sem `loudnorm` (backup) |
| `out/stills/`, `out/check*.png`, `out/final-check.png`, `out/review-sheet.png` | stills e folhas de contato da revisão visual |
| `roteiro.md` | briefing, cronologia, narração integral, direção de arte, critérios de aceite |
| `scene-plan.ts` | contrato `VideoConfig` + 12 `ScenePlan` |
| `src/` | implementação Remotion + React Three Fiber (cel shading + low poly) |

## Pipeline executado

1. **Roteiro e plano (Fase 1):** `roteiro.md` (12 cenas, 216 palavras, pt-BR didático) e `scene-plan.ts`; aprovados.
2. **Narração:** espeak-ng local (rede bloqueada para `edge-tts`/Piper) → `public/audio/vo/<key>.wav`; durações reais medidas e devolvidas em `src/data/vo.json` (soma 76,15 s; última fala em 87,7 s). Os cortes das 12 cenas foram recalculados a partir da voz (`LEAD=0.3`, respiros de 0,95–1,05 s).
3. **Efeitos:** 28 WAVs sintetizados em `scripts/sfx.py` (`public/audio/sfx/`).
4. **Trilha:** `scripts/music.py` — 90,0 s, 84 BPM, Fá menor, com `FINAL_HIT` em 86,2 s; mixagem com ducking em `src/audio/Soundtrack.tsx`.
5. **Mundo 3D:** diorama persistente (`World.tsx`) com platô, rio, pedreira, vila, três pirâmides, trenó, rampas, interior em corte e equipes; cel shading por `MeshToonMaterial` + `gradientMap` de 4 degraus + `flatShading` + contorno por *inverted hull*; FOV 24°, luz dura, sombras.
6. **Câmera:** presets `orbit` por cena com 3–4 *keys* e `easing` (nenhum corte seco dentro da cena); cenas com alvo móvel (trenó, barco) usam as mesmas fórmulas das trilhas (`sledAt`/`boatAt`) com `easing: "linear"`.
7. **Texto:** legendas animadas palavra a palavra (`AnimatedCaptions.tsx`, âncoras de fala por cena) + badges (`TechnicalBadge`) + rótulos 3D (`WorldLabel`).
8. **Revisão visual:** 6 rodadas de stills (`out/stills/`) com folhas de contato (`out/check*.png`, `out/final-check.png`); correções de enquadramento, escala do mundo, palmeiras sobre o barco, chapéus dos trabalhadores, espiral contínua, rampa reta encostada na face leste, câmaras de alívio do rei e noite apenas na cena 8.
9. **Render:** `npx remotion render … --gl=swangle --concurrency=2` com Chromium do `@sparticuz/chromium` (o download do Chrome pelo Remotion falha nesta rede). Render completo em ~1h45 (2 vCPUs, SwiftShader).
10. **Repasse de cenas 2, 6 e 7:** após o render completo, três cenas foram re-renderizadas isoladamente (`--frames=188-399` e `--frames=1029-1459`) e costuradas por corte de frames (`-frames:v` + concat demuxer) mantendo o áudio original contínuo.
11. **Áudio final:** `loudnorm` de 2 passadas → −14 LUFS integrado, true peak −1,35 dBTP.

## Correções relevantes da revisão visual

- Mundo reescalado (platô 16×12,5) porque em 9:16 a câmera fechava demais; distâncias recuadas em quase todas as cenas.
- Noite restrita à cena 8, entrando no verso das estrelas (não antes).
- Rampa reta: prisma espelhado para o lado alto encostar na face leste de Quéops; câmera quase frontal para ler o perfil.
- Rampa em espiral: fita contínua gerada por `BufferGeometry` (antes eram caixas soltas que pareciam uma cobra).
- Câmara do rei: sala oca com 5 lajes separadas por vãos (câmaras de alívio), parede frontal ausente no corte.
- Barco: vela latina no plano x-y (antes ficava de perfil para a câmera e parecia um obelisco).
- Cota de 147 m projetada a partir dos cantos reais da base; cota de 230 m ancorada na aresta frontal.

## Verificações técnicas

- `./node_modules/.bin/tsc --noEmit` limpo.
- `scripts/visual-review.mjs` e `scripts/camera-motion-check.mjs` (`FRAMES=2700`) executados sobre o plano de câmera.
- `ffprobe` do MP4 final: 1080×1920, 30 fps, **90,10 s**, h264 (yuvj420p) + AAC 48 kHz estéreo, 71 MB.
- `loudnorm` medido no arquivo final: **−14,24 LUFS** integrado, **−1,35 dBTP**, LRA 2,5.
- Conferência de emendas nos cortes 6,27 s / 13,33 s / 34,30 s / 48,67 s (`out/seam-check.png`).
