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

## v3 — passe de closes (re-render concluído)
- Motivo (user): enquadramentos wide "parecem miniaturas, mal dá pra ver"; gancho devia abrir no
  monumento JÁ CONSTRUÍDO, como nos vídeos anteriores.
- v3: 11 poses de close (45–420 m) no gen-plan: hookWide 300 m abrindo em casas+turistas névoa leve,
  cutEast 260 m no testemunho, terrSide 260 m sobre terraços, quarryClose 95 m, wallClose 48 m,
  springView 230 m, fountClose 55 m, ghostCut 300 m; névoa do hook 4 → 0,55.
- Re-render: 2700q em 5158 s (1,91 s/f); loudnorm −14 LUFS (input −18,35 / tp −2,51 / lra 2,30);
  pico −1,45 dBFS; sheet 44q + thumbnail regenerados.
- flicker-probe 300–420 (v3): 54 pops >400 px — diagnosticado no v3.1 (abaixo).

## v3.1 — defeitos de perto + flyover s1 (re-render concluído)
- A sheet v3 vista de perto expôs 4 defeitos invisíveis de longe: (1) falhas como X vermelho gigante
  (box 520 m) → box [260, 0.8, 2.6] + opacity 0,5·faults; (2) cauda da s3 e abertura da s4 em encosta
  vazia → cauda s3 em cutEast e s4 abre em cutEast (continuidade) revelando terrSide no meio;
  (3) springView az 175 colocava a câmera DENTRO do cone do Machu → az 80; (4) névoa 0,55 → 0,35.
- flicker-probe 300–420 do v3: spike de 1 quadro em f334 (402k px A→B→A) = a varredura ridgeHigh→
  hookWide (az −90°→+75°, lerp numérico passando por az 0 = sul) MERGULHAVA no cone do Machu
  (z+420, r210, h620). Corrigido com key intermediária flyOver orbit([0,40,0],740,10,60) em W26:
  a varredura passa SOBRE o cume (pior margem +111 m verificada em scripts/debug-clear.ts).
  Transientes restantes na janela = chuva + sweep (conteúdo por design, classe aceita no QC v1/v2).
- Thumbnail: heredado do Taj (textos/pose do espelho d'água) → convertido: pose do gancho v3,
  selo "2.430 M · ~1450 / Machu Picchu · Cusco, Peru", título "COMO MACHU PICCHU FOI CONSTRUÍDA".
- preview-mp4.mjs: carimbo ?v= agora por requisição (mtime em s; antes fixo no boot e com wrap 32-bit).
- Re-render: 2700q em 5348 s (1,98 s/f); loudnorm −14 LUFS; pico −1,5 dBFS; out/machu.mp4 25.536.380 B;
  sheet 44q + thumbnail regenerados; preview :3015 servindo o v3.1.
