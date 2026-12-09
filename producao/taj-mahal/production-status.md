# Status — Vídeo 8 (Taj Mahal, Agra, Índia)

**Fase 1 APROVADA (2026-12-08)** · **FASE 2 ENTREGUE — v1 (2026-12-09)**

## Fase 1
- [x] Pesquisa (tabela por fato em `roteiro.md` §5.1; ≥ 2 fontes por número da narração)
- [x] Roteiro: briefing, 8 cenas (gancho → por que ali → 4 comos → por que está de pé → hoje), inventário do mundo 3D, plano de
      áudio, critérios de aceite, declarações → `roteiro.md`
- [x] Narração 8 falas, 228 palavras → `scripts/narration.json`
- [x] Voz `voice-04` ×8 → `public/audio/vo-raw/` → `prepare_vo_local.py --seconds 90` → `vo.json` (11,53 · 10,58 · 11,87 ·
      11,15 · 10,63 · 8,79 · 10,42 · 10,92 s = 85,9 s; última palavra até ~89,5 s)
- [x] Plano com os cortes reais: **0 · 365 · 696 · 1066 · 1414 · 1746 · 2024 · 2350 · 2700** (validate · tsc · eslint verdes)
- [x] Mundo 3D + cenas + plano; 3 rodadas de stills corrigidos (portal em arco, pins, câmeras, corte com seção, andaimes)
- [x] Trilha `music.py` (Bhupali, 72 bpm) → `music.wav` 90,0 s · −14,5 dBFS RMS · silêncio 88,53 → 89,17 s
- [x] SFX: 59 WAVs (3 novos: elephant-steps, elephant-call, river-lap); `check-audio.py` 35 ready / 0 faltando
- [x] Storyboard `storyboard/s1..s8.png` + `storyboard-sheet.png` → **aprovado em 2026-12-08**

## Fase 2 — imagem
- [x] Render `out/taj-raw.mp4` (2700 q em ~131 min, ~2,9 s/q)
- [x] QC de imagem: folha de entrega `taj-sheet.png` (40 q), inspeção dos cortes, flicker-probe (raio-x f2100–2130 ok; corte da cena 4 = whip previsto)
- [x] Capa `out/taj-thumbnail.png` (composição `Thumbnail`, THUMB_FRAME 1900; "e por que ele ainda está de pé")

## Fase 2 — áudio
- [x] `loudnorm.py` → `out/taj.mp4` (−14,0 LUFS · LRA 2,9 LU) · `audiocheck.py` (pico −1,44 dBFS · 0 amostras ≥ −0,1) · `check-audio.py` (35 ready / 0 faltando)

## Entregas
- [x] `out/taj.mp4` (90,00 s · 61,5 MB) · `out/taj-sheet.png` · `out/taj-thumbnail.png` · README/production-status · linha no README raiz · commit

## v2 — ajustes (2026-12-09)
- [x] Stuttering: quadros intermediários em PNG (JPEG → ruído nas linhas finas de quadro a quadro); SSAA 2× mantido
- [x] Shah Jahan apontando o terreno (cena 2) + pedra de prova afundando no solo macio (cena 3)
- [x] Terraço em 8 faixas × 10 blocos com operários; pedestal em 3 camadas; câmera `terraceTop`
- [x] Makrana: close da pedreira, acampamentos na rota, elefantes com caparação/anela; rampa crescendo do pé com elefante
- [x] Monumento: anéis no tambor e nos minaretes, contorno do pishtaq, blocos nos andaimes, pedreiros nos andaimes/pedestal/rampa
- [x] Introdução: enchente (água + espuma), terremoto (tremor + poeira), poluição (amarela) e volta ao branco
- [x] v2.1: deriva micro da câmera removida (`camera.ts`) — era a 2ª causa do flicker (aliasing sub-pixel em holds)
- [x] Render v2.1 completo (2700 q, PNG, 8513 s ≈ 3,15 s/q) → loudnorm (−14 LUFS, pico −1,44 dBFS) → QC → folha → capa
- [x] QC flicker: holds estáticos (listras do jardim constantes 165,129 em f2688–2699; stills 2686–2689 idênticos);
      diffs residuais = visitantes/legendas/título final (intencionais)

## v2.2 — z-fighting (2026-12-09)
- [x] Diagnóstico: faces coplanares (gramado×caminho, topo núcleo×revestimento, faixas do terraço×muro do rio) —
      estáticas em hold, fervendo em movimento; "listras" do gramado eram o moiré
- [x] Offsets: gramado +6 cm · micro-degrau ≤ 2,4 cm nas faixas · muro do rio +2 cm/−10 cm · núcleo −12 cm ·
      mudShell condicional (mud > 0)
- [x] Render v2.2 (2700 q, 8490 s) → loudnorm (−14 LUFS, pico −1,44 dBFS) → QC → folha → capa
- [x] QC: grama estática em hold (156,759 em f2670–2684) e uniforme em movimento; terraço/telhado limpos nos stills

## Pendências / observações
- Cortes reais: cena 7 começa em 2024 (67,45 s) e cena 8 em 2350 (78,33 s) — os valores "2072 · 2398" do planejamento nominal
  ficaram obsoletos depois da narração medida.
- No raio-x (cena 4 e 7) os chhatris do lado norte saem com a fatia (sem tampa própria).
