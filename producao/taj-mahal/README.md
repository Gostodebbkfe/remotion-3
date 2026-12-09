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

## v2 — ajustes pedidos em 2026-12-09 (sem mexer na narração nem nos cortes)

1. **"Stuttering/texturas bugadas" nas animações** — diagnóstico: as cenas são função pura do quadro (sem `Math.random`,
   `Date.now` ou relógio), as sombras têm câmera fixa e o SSAA 2× está ativo; o que restava era o **quadro intermediário em
   JPEG**, cujo ruído de compressão nas linhas finas (gradis, canais, fileiras de casas, contornos) mudava a cada quadro e
   aparecia como "tremer" durante as câmeras em movimento. Correção: `remotion.config.ts` passa a capturar em **PNG**
   (`Config.setVideoImageFormat("png")`, ~0,15 s/q a mais); SSAA 2× mantido (3× custaria ~2,3× o render).
   Segundo round de QC (sonda em hold de câmera parada, cartão final f2660–2696) achou a segunda causa: a **deriva
   micro da câmera** em `camera.ts` (`azimuth + 0,012·sen(frame/41)`, `elevation + 0,006·sen(frame/33+1,3)`, "a câmera
   nunca fica parada") — a deriva sub-pixel fazia arestas rasantes (listras do jardim no `todayView`) cruzarem linhas
   de pixel em período 2: padrão A→B→A medido no MP4 **e nos stills do motor** (média da região 163,2/167,0 alternando).
   Correção: deriva removida — holds ficam estáticos bit a bit (stills 2686–2689 idênticos; o único diff residual são
   os visitantes que caminham, animação intencional). Tremor do terremoto (`quake.on`) é intencional e mantido.
2. **Shah Jahan apontando o terreno (cena 2)** — close de perfil do imperador com o arquiteto na margem do Yamuna
   (`shahView`, W0→W16); no "manda erguer" (W13→W15) ele ergue o braço e aponta para o terreno da obra
   (trilhas `shah.on`/`shah.point`, selo "SHAH JAHAN · IMPERADOR"). **Solo macio (cena 3):** no "O solo da margem é
   macio" a câmera fecha no terreno (`softClose`), uma pedra de prova cai, afunda e abre uma onda de solo
   (`soft.probe`, `Effects.tsx`), com dois engenheiros observando e o selo "SOLO MACIO".
3. **Terraço construído (cena 3)** — o terraço de arenito sobe em **8 faixas (do rio para o sul) × 10 blocos**, cada bloco
   levantando na sua vez (`Terrain.tsx`, `terraceLift`), com 16 operários pisando nas faixas já erguidas; câmera
   `terraceTop` (de cima, do nordeste) mostra a progressão e o pedestal subindo em 3 camadas de mármore.
   **Makrana (cena 4):** close da pedreira (`quarryClose`: blocos, pedreiros, 3 elefantes sendo carregados), depois o
   mapa com a rota desenhada, **acampamentos** ao longo do caminho e a fila de elefantes maior; elefantes com
   **caparação colorida, franja, olhos, cauda, sela de madeira e cordas** no bloco. **Rampa (0:43):** cresce do pé
   (`ramp.on` W13→W18) com um elefante subindo atrás da ponta e a fila chegando ao pé (`caravan.on`).
4. **Monumento e construção** — filete e anel de lótus no tambor do domo, anéis nos balcões dos minaretes, contorno do
   pishtaq, blocos de mármore sobre os andaimes no nível em obra, 14 pedreiros nos andaimes durante o núcleo/revestimento,
   operários no pedestal e na rampa.
5. **Introdução — os desastres (cena 1)** — no "enchentes" a água barrenta com espuma sobe até o pedestal (`flood.on`);
   no "terremotos" a câmera treme (`quake.on`) e levanta poeira na base do pedestal e dos minaretes (`dust.on`); na
   "poluição" o mármore amarela (`pollution.tint` 0,25 → 0,95) e volta ao branco no "e ele continua de pé".

**Render v2.1 entregue** — `out/taj.mp4` (2700 q @ 30 fps, captura PNG, ~3,15 s/q em 2 núcleos, 8513 s de render):
loudness −14 LUFS · pico −1,44 dBFS · 0 amostras ≥ −0,1 dBFS; 35 áudios ready. Flicker-probe nos holds de câmera
parada: mundo 3D bit a bit estático (diffs só de animações intencionais — visitantes caminhando, entradas de legenda,
título final e fade de saída). Folha `out/taj-sheet.png` e capa `out/taj-thumbnail.png` regeneradas do v2.1.

## v2.2 — z-fighting ("teto piscando", "chão do jardim piscando")

O pisca que restava não era aliasing: eram **faces coplanares** (z-fighting), estáticas em hold e fervendo em movimento
de câmera. As "listras" do gramado eram exatamente esse moiré. Pares corrigidos com offsets invisíveis:

1. `Garden.tsx` — gramados 6 cm acima dos caminhos (topos T+0.22 vs T+0.16, antes coplanares em T+0.16);
2. `Terrain.tsx` — micro-degrau determinístico (≤ 2,4 cm) no topo dos blocos do terraço, que se sobrepõem 6 cm em
   planta; muro de contenção do rio 2 cm acima do topo das faixas e 10 cm para fora da face (antes coplanar topo e face);
3. `Tomb.tsx` — topo do núcleo de tijolo 12 cm abaixo do topo do revestimento (antes coplanares em `TOMB.roof`);
   `mudShell` (lama da cena 8) só monta com `mud > 0` — com opacity 0 ele ainda escrevia profundidade e recortava
   transparentes atrás da silhueta do domo.

**Render v2.2 entregue** — 2700 q em 8490 s; loudness −14 LUFS · pico −1,44 dBFS · 0 amostras ≥ −0,1; grama do cartão
final bit a bit estática em hold (média 156,759 em f2670–2684) e uniforme nos movimentos; folha e capa regeneradas.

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
