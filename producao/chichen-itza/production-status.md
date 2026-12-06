# Status — Vídeo 5 (Chichén Itzá)

**FASE 2 ENTREGUE — v3 (revisão 2)** (2026-12-06) — Fase 1 aprovada ("prossiga"); revisões 1 e 2 do usuário aplicadas.

## Revisão 2 → v3 — operários somem ao sair de cena
- [x] Diagnóstico com `scripts/crew-probe.ts`: turma da pedreira só na própria cena (f614–716); **rebocadores em quadro f984–f2700**
      (S4–S8), renderizados até `plaster.on` cair em "a selva cobriu tudo"
- [x] Trilha `crew.on` → rebocadores encolhem até sumir no recuo da S4 (`W(s4,2)−10…+3`); `plastering` exige `crew > 0.02`
- [x] `quarry.cut` → 0 em `W(s3,9)+1…+2` (0:24); sítio da pedreira (forno, fogo, luz, fumaça, entulho) gateado por `k > 0.02`
- [x] gen-plan/sync/validate 155/plan-probe/tsc/eslint verdes; stills f717/f718/f719/f996/f1003/f1300/f1500 conferidos
- [x] Re-render 2700 q (68 min, concurrency 2) → loudnorm → **−14,0 LUFS · LRA 2,8 · pico −1,5 dBFS** · 57 MB
- [x] QC no MP4: f717 turma completa · f719 sem pedreira · f985 rebocadores saindo · f1000+ sem figuras (S4–S8)
- [x] Folha de entrega regenerada · capa regenerada (png + jpg) · prévia 3005 reiniciada

## Revisão 1 → v2
- [x] Água do cenote visível (cenoteFar el 26 + cenoteInner; interior com parede cônica, cipós/lajes na parede, ondulações) — f470/f560 conferidos
- [x] Operários: `Figure.tsx` reescrita + **bug dos pivôs de braços/pernas corrigido**; close dos cortadores (dupla + bloco, vista lateral)
      e reboco em perfil na face norte; martelo/cinzel legíveis
- [x] Rampa cresce durante "rampas, cordas e gente" (f780–f800), sem "sair do nada"
- [x] Texto amarelo "COMO? E POR QUE" removido do gancho
- [x] Glifo "→" (fora da fonte) trocado por "vira" no selo REBOCO DE CAL
- [x] Re-render 2700 q (72 min) → loudnorm → **−14,0 LUFS · LRA 2,8 · pico −1,47 dBFS · 0 amostras ≥ −0,1 dBFS** · 58 MB
- [x] Folha de entrega regenerada (cache por MP4) · capa regenerada · prévia 3005 reiniciada (200/206)

## Fase 1
- [x] Pesquisa (≥ 2 fontes por número) → `roteiro.md` §5.1
- [x] Narração 8 falas, 212 palavras → `scripts/narration.json`
- [x] Plano de cena → `scene-plan.ts` + `scenes.ts` (validado, sondado, tsc/eslint limpos)
- [x] Esboço 3D → `World.tsx` (stills em 9 quadros-chave)
- [x] Storyboard (8 conceitos + folha) → `storyboard/storyboard-sheet.png`
- [x] Aprovação da Fase 1

## Fase 2
- [x] VO real (voice-01) ×8 → `public/audio/vo/s1..s8.wav`, `src/data/vo.json`; cortes reais **0 · 291 · 608 · 969 · 1367 · 1610 · 1910 · 2358 · 2700**
- [x] Mundo: `Pyramid`, `Terrain` (cenote com interior), `Jungle`/`City`, `Quarry`, `Today`, `Lighting`; serpente de luz na alfarda NW
- [x] Cenas 2D ×8 (réguas 30/24 m, cotas 60/20 m, painéis, tags, litografia 1843); correções pós-stills (régua f215, cota 20 m,
      tag 365 fora do painel, tags da serpente com clamp)
- [x] SFX: 43 WAVs (`scripts/sfx.py`), 33 nomes citados no plano, 0 faltando
- [x] Trilha: `scripts/music.py` → `music.wav` (92 bpm, lá menor; silêncio sob "Agora você sabe", 86,8→89,5 s) · RMS −14,5 dBFS · crista 12,9 dB
- [x] Render 2700 q (69 min, concurrency 2) → `loudnorm` → **−14,0 LUFS · LRA 2,8 · pico −1,47 dBFS · 0 amostras ≥ −0,1 dBFS**
- [x] Folha de entrega `out/chichen-itza-sheet.png` (19 quadros) · capa `out/chichen-itza-thumbnail.png` (quadro 1300)
- [x] Preview `scripts/preview-mp4.mjs 3005 out/chichen-itza.mp4` (200/206 verificados)

## Entregas
`out/chichen-itza.mp4` (57 MB, v3) · `out/chichen-itza-sheet.png` · `out/chichen-itza-thumbnail.png` · `out/chichen-itza-raw.mp4`

## Pendências / observações
- Tempos por palavra da VO estimados (alinhamento local), não forçados — declarado no README.
- Declarações em tela/roteiro: escala real (1 u3d = 1 m); intencionalidade da serpente e do calendário = desconhecida/debatida.
