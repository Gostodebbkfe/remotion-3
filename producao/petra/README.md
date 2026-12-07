# Vídeo 7 — Petra: como foi construída (e por que ela ainda está de pé)

Short vertical 1080×1920 · 90 s (2700 quadros) · 30 fps · pt-BR · Remotion + React Three Fiber (diorama low-poly).
Mesmo motor e processo dos vídeos 2–6 (`producao/torre-eiffel`, `chichen-itza`, `cristo-redentor-2`, `muralha-da-china-2`, `coliseu`).

**Status: FASE 2 ENTREGUE — v1 (2026-12-07)**. Entregas em `out/`:
- `petra.mp4` — vídeo final (90,00 s · 2700 q · H.264 + AAC 48 kHz estéreo · −14,0 LUFS · LRA 3,1 LU · pico −1,29 dBFS · 49,7 MB)
- `petra-sheet.png` — folha de entrega (quadros-chave + 7 cortes, com timecodes e cena; `scripts/delivery-sheet.py`)
- `petra-thumbnail.png` — capa (composição `Thumbnail`: o Tesouro de frente, 157 m, fachada inteira com a urna, abaixo do selo
  e acima do título)
- `petra-raw.mp4` — render antes da normalização de loudness

Documento principal: `roteiro.md` (cenas, áudio §4, critérios §5, fontes §5.1, declarações §5.2). Fase 1 aprovada em
2026-12-06 (roteiro). Storyboard (8 quadros do diorama com os tempos reais) em `storyboard/storyboard-sheet.png`.

## Fase 2 — o que mudou depois da aprovação
- **Narração real** (`voice-04`, pt-BR, escolhida em audição): 8 falas, 218 palavras, fala total 85,9 s; `prepare_vo_local.py`
  → cortes reais **0 · 382 · 659 · 1026 · 1330 · 1633 · 1948 · 2337 · 2700** (382/277/367/304/303/315/389/363 q). Todas as
  âncoras de câmera, trilhas, badges e cues são por palavra real (`W("sN", i)` sobre o `vo.json`).
- **Plano**: `scripts/gen-plan-petra.py` gera o `scene-plan.ts` inteiro (8 cenas, 46 trilhas, 25 badges, 100 cues de sfx,
  1083 linhas); `validate_plan.py` lê o `vo.json` real; `plan-probe.ts` confere o timing. Nunca edite o `scene-plan.ts` à mão.
- **Câmera**: `scripts/camera-probe.ts` (novo) percorre os 2700 quadros e acusa câmera dentro dos maciços (`MASSIFS`, em
  `siteConstants.ts`) ou abaixo do piso — **0 quadros**. Poses pensadas para o Siq de 12 m entre paredes de 80 m: só se entra/sai
  do cânion pelo eixo ou por cima (80 m); as transições de 6 quadros entre cenas são cortes.
- **SFX**: `scripts/sfx.py` passa a **56 WAVs** — 10 novos para Petra (thunder-far, flood-rush, camel-steps, caravan-bell, coins,
  water-flow, echo-drip, wind-high, rock-slide, wood-beam); 35 nomes distintos citados no plano, `check-audio.py` 44 ready / 0 faltando.
- **Trilha**: `scripts/music.py` reescrita para o tema — **94 bpm, hijaz em ré** (ré · mi♭ · fá♯ · sol · lá · si♭ · dó). Instrumentos
  novos sintetizados: **daf** (dum/tak), **ud** (palhetada seca), **ney** (flauta), sininho de camelo. Bordão em ré com quinta aberta
  (o vale fechado) atravessa o vídeo; o groove de caravana (dum – tak – tak – dum + ud em colcheias + sininhos) volta na rota e na
  cidade; a ney leva as melodias (sobe em "as fachadas seguem de pé", desce em "num vale escondido atrás de um desfiladeiro",
  toca o tema das fachadas intactas na S7 e o tema resolvido na manhã da S8); bronzes em "Tesouro", "noventa", "urna", "abalos",
  "1985", "2007"; a tensão da enchente acelera até a represa; o daf desacelera até parar no terremoto de 363 e sobe em afinação em
  "oitocentos degraus"; **silêncio sob "Agora você"** e último acorde (ré com 9ª) em "sabe".
- **QC do 1º render e correções (2º render)**: a folha de entrega (33 quadros) e uma varredura a 1 quadro/s acusaram quatro defeitos,
  todos corrigidos de uma vez: (a) as fachadas pequenas dos paredões (nichos e betilos do Siq, Túmulos Reais, praça) renderizavam
  **brancas** — o `Instanced` só aplica a cor por instância quando recebe `color={null}`, o que nenhum componente passava (o mesmo
  valia para os blocos do Qasr al-Bint, as casas da cidade, as casas de Wadi Musa e os tubos de cerâmica); (b) o plano das
  **cisternas** (fim da S3) era um quadro vazio: o bloco de subsoil opaco escondia as garrafas e a câmera mirava entre as fileiras →
  subsoil em `BackSide` (corte do solo visto de dentro), grade 3 × 3 compacta (x −425…−375 · z 195…245) e pose `cisternas` a 300 m;
  (c) os seis **Counters** (y 1180) encostavam na legenda → y 1060 (na S6, y 430: os pins dos túmulos passam no meio), o counter de
  erosão em tamanho 84 com o rótulo "TAXA DE EROSÃO", e o pin "SAL (HALITA)" saiu (caía sobre a legenda); (d) os selos 1985/2007
  passam a durar até a palavra seguinte (W16/W19). Stills de conferência: `out/stills/sheet-I..L.png`.
  O 2º render completo (4998 s) ainda mostrava a **caravana do incenso parada no portão** no recuo final da S8 (`caravan.on`
  nunca era zerado) → `caravan_on=0` no estado da S8 e re-render **só dos quadros 2341–2699** (a partir do keyframe), emendado ao
  2º render por cópia de fluxo: vídeo por concat no limite do IDR, áudio decodificado e emendado amostra a amostra (a parte A é
  idêntica ao original; a B casa com o render anterior em lag 0, residual −54 dBFS), um único loudnorm no final. Conferido:
  2700 quadros, quadros 0–2340 idênticos ao render completo, nenhum salto na emenda.
- **Continuidade**: a represa só existe a partir da S3; o êxodo da S7 (24 moradores) dura a segunda metade da cena e a coluna chega
  à boca do Siq em "A cidade esvazia"; a noite (0,7) vira manhã no fim da S7; Wadi Musa cresce na S8 ("Agora"); fade final.

## Mapa
- `roteiro.md` — briefing, 8 cenas, plano de áudio, critérios de aceite, fontes (tabela por fato) e declarações.
- `scripts/narration.json` — as 8 falas (218 palavras). `src/data/vo.json` + `public/audio/vo/s1..s8.wav` — voz real (voice-04)
  com tempos por palavra; `scripts/prepare_vo_local.py` gera os dois a partir de `public/audio/vo-raw/`.
- `scripts/gen-plan-petra.py` — **dono do `scene-plan.ts`** (poses `P` em `orbit([x,y,z], dist, az, el)`, keys por palavra,
  objetos, trilhas `Z`, badges, legendas em chunks manuais, cues). Rode `python3 scripts/gen-plan-petra.py && python3 scripts/sync-plan.py`;
  `src/data/scenes.ts` é cópia gerada.
- `src/components/siteConstants.ts` — geometria (1 u3d = 1 m; x leste, z sul): `MASSIFS` (M1a parede norte do Siq + esporão do
  túnel, M1b praça/Túmulos Reais/pátio do Mosteiro, M2 parede sul, M3 maciço oeste, M5 platôs de Wadi Musa), Tesouro [60, ·, −20]
  39 × 25 m, cidade x −560…−80 / z 40–260, Qasr, Leões Alados, Grande Templo, teatro (45 fileiras), Túmulos Reais (z = 40),
  Mosteiro [−560, 60, −60] 47 × 48 m, represa (x 905, 13 m), túnel Al-Mudhlim (88 m), `ROUTE`/`routePoint`, `GATE_X`, `WADI_MUSA`.
- `src/components/` — mundo: `Facade` (fachada paramétrica: colunas, entablamento, frontões partidos, tholos, urna, nichos, porta),
  `Cliffs` (maciços extrudados em camadas, fachadas pequenas por segmento, raio-x por camada, onda de destaque, entalhe de cima
  para baixo), `Siq` (canal coberto, tubos, represa em 48 blocos, túnel, portão, enchente, poços, água), `City` (Qasr bloco a bloco,
  Leões, Grande Templo, teatro em 720 segmentos, rua com 82 colunas e 46 lojas, casas, cisternas rebocadas, ruína por `ruin`),
  `Caravan`, `People` (represa, bancada, rua, moradores, êxodo, turistas, arqueólogos), `Today` (Wadi Musa, centro de visitantes,
  trincheira, erosão), `World` (liga trilhas → props), `WorldLabel` (rótulo 2D ancorado em 3D), `Lighting` (dia/dourado/
  tempestade/noite/manhã), `Atmosphere`, `Background`, `Instanced`, `CameraController`/`utils/camera.ts` (`orbit`, `cameraPoseAt`,
  `projectPoint`).
- `src/scenes/` — `Scene01..08.tsx` (camadas 2D por cena), `petra2d.tsx` (`Pin`, `Counter`, `Stamp`, `SectionPanel`, `RouteLine`,
  `NoScaffoldTag`), `MainSequence.tsx`, `Root.tsx` (`THUMB_FRAME = 1330`); `src/Thumbnail.tsx` (capa).
- `scripts/sfx.py` (56 WAVs em `public/audio/sfx/`), `scripts/music.py` (→ `public/audio/music.wav`), `src/audio/Soundtrack.tsx`
  (música 0,5 → 0,17 sob a voz; só cues `status === "ready"`).
- `scripts/camera-probe.ts` (câmera × rocha, todos os quadros), `plan-probe.ts`, `cuts-probe.ts`, `words-probe.ts`, `cam-probe.ts`.
- `out/stills/sheet-A..H.png` (motor), `sheet-I..L.png` (correções do 1º render), `sweep-1..3.png` (varredura 1 quadro/s do 1º render) e
  `sheet-render-r1.png` (folha de entrega do 1º render) — rodadas de conferência; `out/petra-r1.mp4`/`petra-raw-r1.mp4` — 1º render.

## Comandos (cwd = esta pasta)
- Plano: `python3 scripts/gen-plan-petra.py && python3 scripts/sync-plan.py && python3 scripts/validate_plan.py && npx tsx scripts/plan-probe.ts && npx tsc --noEmit && npx eslint src && npx tsx scripts/camera-probe.ts`
- SFX/trilha: `python3 scripts/sfx.py` → `HOME=/home/user python3 scripts/music.py` → `python3 scripts/check-audio.py`
- Stills (meia resolução): `source scripts/chromium-env.sh && SCALE=0.5 node scripts/stills.mjs <frames>` → `out/stills/fNNNN.png`
  (apague `/tmp/remotion-webpack-bundle-*` depois — **nunca com um render em curso**: o render serve o bundle dessa pasta e cai com 404); grade: `HOME=/home/user python3 scripts/stills-grid.py <cols> fNNNN.png …`
- Thumbnail: `source scripts/chromium-env.sh && node scripts/thumbnail.mjs` → `out/petra-thumbnail.png`
- Render: `source scripts/chromium-env.sh && node scripts/render.mjs out/petra-raw.mp4 --concurrency=1` (processo em segundo plano; ~83 min; durante o render não rode stills/thumbnail)
- Loudness + QC: `HOME=/home/user python3 scripts/loudnorm.py out/petra-raw.mp4 out/petra.mp4` → `HOME=/home/user python3 scripts/audiocheck.py out/petra.mp4`
- Folha de entrega: `HOME=/home/user python3 scripts/delivery-sheet.py out/petra.mp4 out/petra-sheet.png` · storyboard: `scripts/storyboard-sheet.py`
- Studio: `npm run studio` (porta 3012) · Preview do MP4: `node scripts/preview-mp4.mjs 3013 out/petra.mp4` (no ar; o preview 3007 do
  Coliseu foi encerrado) · storyboard: `storyboard/s1..s8.png` (quadros do diorama nos frames 300 · 530 · 800 · 1230 · 1545 · 1830 ·
  2270 · 2440) + `scripts/storyboard-sheet.py` → `storyboard/storyboard-sheet.png`

## Declarações
Diorama esquemático em escala real — 1 u3d = 1 m, com o Siq comprimido de 1,2 km para ~700 m (proporção declarada em tela), o vale
da cidade encurtado, Wadi Musa resumida a ~100 casas no platô leste, fachadas pequenas genéricas nos paredões, a rota do incenso
reduzida a uma caravana de camelos; "quase quarenta metros" = 39 m × 25 m do Tesouro; "oitocentas fachadas" ≈ 800 (Rababeh 2005);
"quase noventa" = 88 m do túnel Al-Mudhlim; "duzentas cisternas" = ordem de grandeza (estimativas 100–200+); terremotos de
419/551/747 e "363" como na tradição (o de 363 é debated); "582 mil visitas em 2025" = cifra do Parque Arqueológico divulgada na
imprensa (+27% sobre 2024). Tempos por palavra da VO estimados pelo alinhamento local (sem alinhamento forçado). Detalhes em
`roteiro.md` §5.2.
