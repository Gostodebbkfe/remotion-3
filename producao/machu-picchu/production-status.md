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
