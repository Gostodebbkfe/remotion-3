# Machu Picchu (vídeo 9) — status de produção

## Fase 1a — roteiro + narração (2026-12-09)
- [x] Scaffold do projeto (scripts/pipeline copiados do Taj v2.2: render/stills/loudnorm/QC/preview, PNG, SSAA 2×)
- [x] `roteiro.md`: 8 cenas, ~231 palavras, fontes (Wright/ASCE via NOVA-PBS, MDPI Water 2021, WaterHistory, UNESCO) e simplificações declaradas
- [x] Narração voice-05: 8 clips `vo-raw/` → `prepare_vo_local.py` → `vo/` + `src/data/vo.json` (85,85 s de fala, timeline 89,45 s)
- [x] NUM_WORDS do prepare_vo estendido (1450, 2.430, 1550, 1911, 1983)
- [ ] `scripts/gen-plan-machu.py` (cenas, cortes, câmeras, trilhas) — `scene-plan.ts`/`scenes.ts` ainda são placeholder do Taj
- [ ] Trilha `music.py` (pentatônica andina) + `sfx.py` (vento, chuva, água, pedra, tremor, floresta)
- [ ] Motor 3D (`src/components/`) e overlays (`src/scenes/`)
- [ ] Storyboard para aprovação
- [ ] Render + QC + folha + capa + commit de entrega

## Fase 1b — motor 3D v1 (concluído)
- Componentes: Terrain (crista, terraços N/S, pedreira, floresta, falhas/rota), City (muro, praça,
  30 edifícios c/ palha, Templo do Sol, Intihuatana, muro-demo), Water (nascente, canal 749 m,
  16 fontes em vala, drenos), Underground (testemunho de camadas + drenos + vista explodida no s8),
  People (construtores/turistas), Effects (névoa, chuva, poeira sísmica, fantasma de deslizamento).
- Trilhas convertidas p/ alvo único (faults, route, rain, cut) após bug de semântica on/off.
-Storyboard: storyboard/sheet-v1.png (16 quadros, 8 cenas) — aguardando aprovação.

## Fase 2 — render + QC (concluído, v1)
- Render completo: 2700 quadros em 6468 s (1h48), concurrency=1 → out/machu-raw.mp4 (25,7 MB).
- Loudnorm: input −18,35 LUFS → out/machu.mp4 (25,0 MB) −14 LUFS; pico −1,45 dBFS; 0 amostras ≥ −0,1 dBFS.
- RMS por segundo: −14 a −22 dBFS (dinâmica consistente com a série).
- flicker-probe (900–1020 e 2500–2620): holds limpos (diff 0,00–0,08, sem pops); picos apenas em
  movimentos de câmera e springs de badges (aliasing de movimento, aceitável).
- delivery-sheet: out/delivery-sheet.png (44 quadros) — sequência contínua, sem quadros pretos/quebrados.
- Thumbnail: out/machu-thumbnail.png (1080×1920).
- Áudio: 30 arquivos citados como ready (8 VO + 21 SFX + trilha).

## v2 — overlays 2D + câmeras (re-render concluído)
- Motivo: v1 foi renderizado com Scene01-08 vazios (sem overlays 2D) e com câmeras wide
  ocluídas pelos cones dos picos (gancho abrindo em "parede verde", s7/s8 idem).
- v2: overlays 2D nas 8 cenas (InfoPanel por cena, Tags projetadas em falha/rota/dreno/fonte
  imperial/muro, DimLines de cota, ScaleBar de altitude, ScreenTitles de abertura/fecho);
  câmeras wide movidas para o eixo L-O (hookWide az 90, ridgeHigh az 270, todayWide az 275,
  cityFull az 300) — crista abre sem oclusão.
- Re-render: 2700q em 4965 s (1h22); loudnorm −14 LUFS; pico −1,45 dBFS; 30/30 áudios ready.
- flicker-probe 20-140: holds limpos; picos = aliasing do crane c/ planos de névoa (aceito,
  mesma classe do QC v1). delivery-sheet 44q regenerada; thumbnail regenerada.
