# Vídeo 8 — Taj Mahal: como foi construído (e por que ainda está de pé)

Short vertical 1080×1920 · 90 s (2700 quadros) · 30 fps · pt-BR · Remotion + React Three Fiber (diorama low-poly).
Mesmo motor e processo dos vídeos 2–7 (`producao/torre-eiffel`, `chichen-itza`, `cristo-redentor-2`, `muralha-da-china-2`,
`coliseu`, `petra`).

**Status: FASE 2 ENTREGUE — v1 (2026-12-09)**. Fase 1 aprovada em 2026-12-08. Entregas em `out/`:
- `taj.mp4` — vídeo final v1 (90,00 s · 2700 q · 1080×1920 · H.264 + AAC 48 kHz estéreo · −14,0 LUFS · LRA 2,9 LU · pico
  −1,44 dBFS · 0 amostras ≥ −0,1 dBFS · 61,5 MB)
- `taj-sheet.png` — folha de entrega (`scripts/delivery-sheet.py`) · `taj-thumbnail.png` — capa (`Thumbnail`)
- `taj-raw.mp4` — render cru (2700 q em ~131 min, ~2,9 s/q); `loudnorm.py` gerou `taj.mp4`

Documento principal: `roteiro.md` (cenas, áudio §4, critérios §5, fontes §5.1, declarações §5.2). Storyboard (8 quadros do
diorama com os tempos reais da narração) em `storyboard/storyboard-sheet.png` (aprovado em 2026-12-08).

## Fase 1 — o que foi feito (2026-12-08)

- **Roteiro** (`roteiro.md`): gancho (1) → por que ali (2) → como (3–6: fundação → mármore → detalhe → jardim) → por que está
  de pé (7) → hoje (8). 8 falas, **228 palavras**, ~86 s de voz em 90 s de vídeo.
- **Narração**: voz `voice-04` (a da série), 8 falas em `scripts/narration.json` → `public/audio/vo-raw/` → `prepare_vo_local.py`
  → `src/data/vo.json` + `public/audio/vo/`. Cortes reais: **0 · 365 · 696 · 1066 · 1414 · 1746 · 2024 · 2350 · 2700**
  (falas a 0,45 · 12,43 · 23,46 · 35,78 · 47,38 · 58,46 · 67,70 · 78,58 s).
- **Mundo 3D novo** (`src/components/siteConstants.ts`, `theme.ts`, `Terrain/Garden/Tomb/Quarry/People/World.tsx`), 1 u = 1 m,
  x leste · z sul: rio Yamuna ao norte; terraço de arenito 300 × 450 m sobre 35 poços de alvenaria (7 × 5) até a camada firme;
  pedestal de mármore de 95 m; túmulo com planta chanfrada, núcleo de tijolo + revestimento de mármore (por fiadas), portais em
  arco pontiagudo (pishtaq) nas quatro faces, tambor e **domo duplo** (casca externa até 65 m, casca interna até 35 m, pináculo
  até 77 m — "73 m" = do terraço ao topo do pináculo), chhatris, **4 minaretes de 40 m** que se inclinam para fora, flores de
  pietra dura e faixas de caligrafia; charbagh com espelho d'água, portão ao sul, mesquita e jawab; pedreira de Makrana
  (esquemática) a oeste com a rota dos elefantes; Agra Fort a leste; cidade de Agra ao redor.
- **Corte/raio-x** (`clippingPlanes` + `EnableLocalClipping`): a fatia norte do edifício some e a seção mostra o núcleo de tijolo
  sob o anel de mármore (cena 4, "o mármore é só o revestimento") e as duas cascas do domo (cena 7); a casca interna fica azul
  no raio-x; chhatris do lado norte saem junto com a fatia.
- **Plano de cenas** (`scripts/gen-plan-taj.py` → `scene-plan.ts` → `sync-plan.py` → `src/data/scenes.ts`; `validate_plan.py`
  verde): 15 poses de câmera, 27 trilhas, 20 badges, 60 cues de efeito; câmera treme em `quake.on`.
- **Trilha** (`scripts/music.py`, reescrita): **raga Bhupali em ré, 72 bpm** (pentatônica ré · mi · fá♯ · lá · si) — bordão de
  tampura, sitar, sarangi e tabla em tintal lento; a cada frase da narração um evento musical (cascata de sitar em "73 metros",
  bronze grave em "morre", pulso dos cavadores, groove dos elefantes, corrida em "Makrana", sinos nos minaretes, dois sinos
  idênticos em canais opostos em "mesquita"/"jawab", cluster + trancos no terremoto, o tema volta intacto em "túmulo", bronze em
  "1983", tabla em semínimas em "sete milhões", silêncio em "Agora você sabe" e último acorde com 9ª em "sabe"). Música a 0,5,
  ducking para 0,17 sob a voz (`Soundtrack.tsx`).
- **SFX** (`scripts/sfx.py`): 59 WAVs — os 56 do vídeo 7 + **elephant-steps, elephant-call, river-lap**.
- **Correções da inspeção de stills** (3 rodadas): portal em arco pontiagudo (antes: caixas em degraus); pins separados na
  fundação; câmeras do terraço, da pedreira (plano-guia com hold), da rampa e do núcleo reenquadradas; selo 1983 e contador de
  visitas abaixo do Taj; régua 73 m com fundo; andaimes mais finos; anel de mármore visível na seção.

## Fase 2 — QC (2026-12-09)

- Render íntegro (2700 q) → `loudnorm.py` (−14,0 LUFS) → `audiocheck.py` (pico −1,44 dBFS, 0 amostras no limite, RMS por segundo
  −15…−21 dBFS) → `check-audio.py` (35 ready / 0 faltando) → folha de entrega `taj-sheet.png` (40 quadros: 33 chave + 7 cortes) →
  capa `taj-thumbnail.png` (título corrigido para "e por que **ele** ainda está de pé").
- flicker-probe: na abertura do raio-x (f2100–2130) diferença média ≤ 3,5 (corte avançando suavemente); no corte da cena 4
  (f1415–1419) só o whip de 6 quadros previsto.

## Mapa

- `roteiro.md` — documento principal (briefing, cena a cena, tempo, áudio, critérios, fontes, declarações)
- `scripts/narration.json` → `public/audio/vo*/s1..s8.wav` → `src/data/vo.json` → `src/utils/timing.ts` (cortes)
- `scripts/gen-plan-taj.py` → `scene-plan.ts` → `scripts/sync-plan.py` → `src/data/scenes.ts` (fonte da verdade: o `.py`)
- `src/components/` — mundo 3D (`siteConstants.ts`, `Tomb.tsx`, `Terrain.tsx`, `Garden.tsx`, `Quarry.tsx`, `People.tsx`, `World.tsx`)
- `src/scenes/` — `Scene01..08.tsx` (overlays 2D: pins, counters, selos, destaques), `taj2d.tsx`, `common.tsx`
- `scripts/music.py` → `public/audio/music.wav` · `scripts/sfx.py` → `public/audio/sfx/` · `scripts/check-audio.py`
- `storyboard/storyboard-sheet.png` (+ `s1..s8.png`, não versionados)

## Comandos (cwd = esta pasta)

- Plano: `HOME=/home/user python3 scripts/gen-plan-taj.py && python3 scripts/validate_plan.py && python3 scripts/sync-plan.py && npx tsc --noEmit && npx eslint src`
- SFX/trilha: `HOME=/home/user python3 scripts/sfx.py` → `HOME=/home/user python3 scripts/music.py` → `python3 scripts/check-audio.py`
- Stills (meia resolução): `source scripts/chromium-env.sh && SCALE=0.5 node scripts/stills.mjs <frames>` → `out/stills/fNNNN.png`
  (**nunca com um render em curso**; apague `/tmp/remotion-webpack-bundle-*` só depois)
- Thumbnail: `source scripts/chromium-env.sh && node scripts/thumbnail.mjs` → `out/taj-thumbnail.png`
- Render: `source scripts/chromium-env.sh && node scripts/render.mjs out/taj-raw.mp4 --concurrency=1` (~3,3 s/q → ~150 min)
- Piscar: `HOME=/home/user python3 scripts/flicker-probe.py out/taj.mp4 <f0> <f1> [x0 y0 x1 y1]`
- Loudness + QC: `HOME=/home/user python3 scripts/loudnorm.py out/taj-raw.mp4 out/taj.mp4` → `HOME=/home/user python3 scripts/audiocheck.py out/taj.mp4`
- Folha de entrega: `HOME=/home/user python3 scripts/delivery-sheet.py out/taj.mp4 out/taj-sheet.png` · storyboard: `HOME=/home/user python3 scripts/storyboard-sheet.py`
- Studio: `npm run studio` (porta 3014) · Preview do MP4: `node scripts/preview-mp4.mjs <porta> out/taj.mp4`

## Declarações

Diorama esquemático em escala real (1 u = 1 m) com a cidade de Agra resumida, a pedreira de Makrana e a rota fora de escala
(declaradas "esquemáticas" em tela) e o Agra Fort resumido; "73 m" = do terraço ao topo do pináculo; "35 poços" = grade
esquemática (as fontes falam em dezenas de poços ao longo da fundação); a madeira de sál nos poços **não** é afirmada (só os poços
de alvenaria com pedra e cal); a inclinação dos minaretes é apresentada na versão do ASI (de projeto, para caírem longe do
túmulo), declarada em `roteiro.md` §5.2; "43 pedras" = tipos de pedra; a lama de argila é mostrada como aplicação genérica.
Tempos por palavra da VO estimados pelo alinhamento local (sem alinhamento forçado). Detalhes em `roteiro.md` §5.2.
