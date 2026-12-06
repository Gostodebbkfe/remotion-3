# Status de produção — A Torre Eiffel: como foi construída (e por que ainda está lá) — vídeo 4

## Estado atual (2026-12-05) — **FASE 2 ENTREGUE · AGUARDANDO APROVAÇÃO**

**Pedido do usuário:** "agora quero que faça um vídeo sobre a torre Eiffel, com o mesmo estilo que esse" (vídeo 3 v2,
"A Muralha da China: como e por que foi construída"). Fase 1 aprovada com "prossiga" (2026-12-05); Fase 2 concluída.

**Entrega:** `producao/torre-eiffel/out/torre-eiffel.mp4` — 90,00 s · 2700 f · 1080×1920 · 30 fps · −14,0 LUFS (LRA 3,1) ·
pico −1,47 dBFS · 85 MB. Folha de entrega `out/torre-eiffel-sheet.png` (17 quadros do MP4 final). Capa
`out/torre-eiffel-thumbnail.{png,jpg}` (quadro 270: torre inteira do Trocadéro + título).

**Espinha única:** como a Torre Eiffel foi construída — e por que ela ainda está lá. 8 cenas: gancho (300 m, 20 anos de prazo,
duas perguntas) → por que existiu (Exposição Universal 1889 · protesto "inútil e monstruosa" + contrato de 20 anos) → como
(bases com cápsulas de ar comprimido · 18 mil peças pré-fabricadas · 2 anos de montagem com guindastes trepadores e turmas de
rebite · topo: as curvas calculadas para o vento) → por que ainda está lá (1909: antena do telégrafo sem fio → hoje, 6 milhões
de visitas/ano → "Agora você sabe"). Nada de curiosidades soltas (lição da v1 do vídeo 3).

**Cortes reais (voz `voice-01`, atempo 1,0058, fala 85,78 s):** 0 · 311 · 610 · 976 · 1272 · 1568 · 1973 · 2361 → 2700
(10,37 · 9,97 · 12,20 · 9,87 · 9,87 · 13,50 · 12,93 · 11,30 s). Tempos por palavra **estimados** (`prepare_vo_local.py`).

**Verificações feitas:** `validate_plan.py` + `plan-probe.ts` OK · `tsc --noEmit` + `eslint src` limpos · `check-audio.py`
(29 cues, 0 faltando) · stills em todos os cortes e momentos-chave (vários rounds; folhas em `out/stills/sheet.png`) · 3
trechos de render de teste cruzando fronteiras de visibilidade (sem crash de hooks) · render completo 2700/2700 ·
`audiocheck.py`: −14,0 LUFS, pico −1,47 dBFS, 0 amostras ≥ −0,1 dBFS · contagem de quadros = 2700 · folha de entrega
conferida quadro a quadro contra os stills.

**Decisões e simplificações declaradas (roteiro.md §5.2):** a câmara da cápsula é mais alta que a real (~4,8 m vs ~3 m) para
leitura em tela; o balanço do topo é exagerado ×20 e **declarado em tela**; a profundidade das cápsulas fica sem número
("abaixo do rio"); a turma de rebites é resumida na voz e mostrada completa no esquema 2D; o Dôme Central aparece em 1909
(demolido em 1910 — correto), os demais pavilhões coloridos também (simplificação aceitável).

**Não verificado por mim:** não ouço o áudio (só medi durações/loudness); a pronúncia de "Eiffel"/"Exposição" pelo TTS não foi
auditada; o tempo real de cada palavra é estimado. Se algo soar errado, ajusto e re-rendo (≈1 h).

**Próximo passo:** aguardar a aprovação do vídeo. Ajustes de conteúdo (narração/cortes) exigem nova voz + revalidação do plano +
render completo; ajustes de enquadramento/2D/trilha exigem render completo; ajustes só de loudness/capa não.

## Se precisar de alterações

- Narração/palavras: `scripts/narration.json` → `HOME=/home/user python3 scripts/prepare_vo_local.py` → **editar
  `scene-plan.ts` à mão** (`W("sN", i)` = palavra i da cena N; `gen-plan-eiffel.py` sobrescreveria os ajustes manuais — não rodar)
  → `python3 scripts/sync-plan.py && python3 scripts/validate_plan.py && npx tsx scripts/plan-probe.ts && npx tsc --noEmit && npx eslint src`.
- Câmera: poses em `P` (`scene-plan.ts`) e chaves por cena — sempre duas keys para **segurar** uma pose (sem isso a câmera
  viaja continuamente); conferir com `npx tsx scripts/cam-probe.ts <frames> '{...}'` e stills (`stills.mjs`, escala 0,5×).
- Overlays: `src/scenes/Scene0N.tsx` (`useSceneClock`, `WorldLabel`, `DimLine`, `InfoPanel`, `LocationCard`, `HeightRuler`).
- Trilha: `scripts/music.py` (âncoras `word("sN", i)`) → `HOME=/home/user python3 scripts/music.py`.
- Render: `node scripts/render.mjs out/torre-eiffel-raw.mp4 --concurrency=2` (≈57 min) → `HOME=/home/user python3
  scripts/loudnorm.py out/torre-eiffel-raw.mp4 out/torre-eiffel.mp4` → `audiocheck.py` → `delivery-sheet.py` → `thumbnail.mjs`.
