# Vídeo 6 — Coliseu de Roma: como foi construído (e por que ainda está lá)

Short vertical 1080×1920 · 90 s (2700 quadros) · 30 fps · pt-BR · Remotion + React Three Fiber (diorama low-poly).
Mesmo motor e processo dos vídeos 2–5 (`producao/torre-eiffel`, `chichen-itza`, `cristo-redentor-2`, `muralha-da-china-2`).

**Status: FASE 2 ENTREGUE — v1 (2026-12-06)**. Entregas em `out/`:
- `coliseu.mp4` — vídeo final (90,0 s · 2700 q · H.264 + AAC 48 kHz estéreo · −14,0 LUFS · LRA 2,9 LU · pico −1,46 dBFS · 60 MB)
- `coliseu-sheet.png` — folha de entrega (18 quadros-chave + 7 cortes, com timecodes e cena; `scripts/delivery-sheet.py`)
- `coliseu-thumbnail.png` — capa (composição `Thumbnail`, quadro 60 do gancho: o Coliseu inteiro do sudeste, acima do título)
- `coliseu-raw.mp4` — render antes da normalização de loudness

Documento principal: `roteiro.md` (cenas, áudio §4, fontes §5.1, declarações §5.2). Fase 1 aprovada em 2026-12-06
("pode prosseguir pra fase 2"); storyboard em `storyboard/storyboard-sheet.png` (quadros do diorama em prévia).

## Fase 2 — o que mudou depois da aprovação
- **Narração real** (`voice-02`, pt-BR, escolhida em audição): 8 falas, 216 palavras, fala total 85,4 s; `prepare_vo_local.py`
  aplica atempo 1,139 (a voz é mais lenta que a dos vídeos anteriores) → cortes reais **0 · 364 · 662 · 1024 · 1355 · 1642 ·
  1963 · 2377 · 2700**. O alinhador de palavras ganhou **pontuação opcional** (vírgula sem pausa no áudio é ignorada; ponto final
  sem pausa é caro), **fusão de pausas divididas por blips do VAD** e **custo posicional** (posição da pausa vs. posição esperada
  pela contagem de sílabas) — antes, uma vírgula sem pausa deslocava todas as âncoras seguintes (s3 chegava a dar 0,76 s para as
  11 últimas palavras).
- **Piso da arena** aparece junto com o hipogeu (`build > 0.02`) e o alçapão do guincho fica alinhado com a jaula do elevador
  (`[6, 0.13, 6.5]`); **contraforte de Stern** entra já no fim da S7 ("O norte aguenta") e continua na S8.
- **SFX**: `scripts/sfx.py` passa de 43 para **58 WAVs** — 15 nomes novos citados no plano (water-lap, drain, concrete-pour,
  cart-rattle, clank, cloth-flap, wind, crowd-cheer, trapdoor, chain-clank, winch, lion-roar, quake, stone-crash, crumble);
  72 cues no plano (36 nomes distintos), 45 arquivos de áudio citados como `ready` (voz + sfx), 0 faltando (`check-audio.py`).
- **Trilha**: `scripts/music.py` reescrita para o tema (92 bpm, **ré menor**): motivo de *tambor militar + bronze* (acento no tempo 2,
  bronze com a quinta ré3 → lá3) no gancho, volta na obra (acelera com o anel subindo, martelos em contratempo), nos arcos (o bronze
  conta os três andares) e na ruína (desacelera até parar na pedreira; cluster + trancos no terremoto; si♭ → fá → dó nos palácios;
  tambor firme em "o norte aguenta"); lago = gotas em pentatônica de ré + ré0 em "drenar" + baques do concreto; velário = sol maior
  aberto + cama de vento + sinos + multidão; hipogeu = blocos menores descendentes + ré0 + bronze grave em "leões"; hoje = bronze/sino
  em sol, **silêncio sob "Agora você"**, último acorde em "sabe" (a fala termina a 89,1 s). A grade (cortes e inícios de fala) agora é
  calculada a partir do `vo.json`, não mais escrita à mão.
- **Painel MATERIAIS**: "Ferro (grampos nas juntas)" → "Ferro (grampos)" (o valor "300 t" saía da borda do painel).
- **Transição S6 → S7 refeita após o QC do 1º render**: a cena 7 abria com o piso da arena já fechado e a jaula do leão
  sumida, ainda no close do hipogeu, seguida de uma chicotada de 6 quadros até o lado sul. Agora a cena 7 começa onde a 6
  terminou (hipogeu aberto, jaula no alçapão): em "Os jogos acabam" a jaula desce (`lift.on`), os gladiadores saem
  (`show.on`), o piso fecha (`floor.cut` 1→0) e a plateia esvazia (`crowd.on`); em "o prédio vira pedreira" a câmera
  recua para o lado sul (`ruinSouth`, soft, ~2 s) com o whoosh junto. Re-render completo (2º render, 90 min).

## Mapa
- `roteiro.md` — briefing, 8 cenas, plano de áudio (72 cues no plano final), critérios de aceite, fontes (16 URLs) e declarações (20 itens).
- `scripts/narration.json` — as 8 falas (216 palavras). `src/data/vo.json` + `public/audio/vo/s1..s8.wav` — voz real (voice-02)
  com tempos por palavra; `scripts/prepare_vo_local.py` gera os dois a partir de `public/audio/vo-raw/s1..s8.wav`.
- `scripts/gen-plan-coliseu.py` — **dono do `scene-plan.ts`** (câmera com `zoom`, objetos, trilhas, badges, legendas em chunks
  manuais, cues). Edite o plano **dentro do gerador** e rode `python3 scripts/gen-plan-coliseu.py && python3 scripts/sync-plan.py`;
  nunca edite `scene-plan.ts` à mão. `src/data/scenes.ts` é cópia gerada.
- `src/components/siteConstants.ts` — geometria (1 u3d = 1 m; elipse 189 × 156 m, muro 48 m, arena 87 × 55 m, fundação 31 m × 12 m,
  hipogeu a −7 m; pedreira a nordeste, palácios a sudeste; `bayIsSouth` para o anel que cai).
- `src/components/` — mundo: `Colosseum` (80 arcos × 3 níveis instanciados por `build`, ático, cavea, podium, piso com corte no
  quadrante SE, hipogeu de 2 andares com jaulas/cabrestantes/alçapão/elevador, 240 mastros + lona em 24 setores, anel sul caindo,
  mato, piso moderno, contrafortes), `Terrain` (lago da Domus Aurea com drenagem, raio-x do quadrante SE, fundação, estrada para
  Tívoli, pedreira, cidade, palácios, colinas), `Site` (canteiro, carroças), `Crowd` (multidão, marinheiros, turistas), `World`
  (liga trilhas → props), `Figure`, `Instanced` (`ringGeometry`, `sectorGeometry`, `ringSectorGeometry`), `Lighting`,
  `CameraController`.
- `src/scenes/Scene01..08.tsx` — camadas 2D por cena (régua 48 m, ficha ROMA, cota 12 m, painel MATERIAIS, rótulo TÍVOLI · 30 KM,
  cota 189 m, rótulos 240 MASTROS / 1 000 MARINHEIROS, painel HIPOGEU, rótulo ALÇAPÃO, rótulos TERRENO MAIS MOLE / PALÁCIOS DE ROMA /
  CONTRAFORTE · 1820). `common.tsx` — `InfoPanel`, `Tag`, `DimLine`, `LocationCard`, `ScreenTitle`, `project`, `useSceneClock`.
- `scripts/sfx.py` (58 WAVs em `public/audio/sfx/`), `scripts/music.py` (→ `public/audio/music.wav`), `src/audio/Soundtrack.tsx`
  (música 0,5 → 0,17 sob a voz; só cues `status === "ready"`).
- `storyboard/s1..s8.png` — quadros do diorama (prévia, 540×960; frames 352 · 439 · 762 · 1115 · 1470 · 1870 · 2170 · 2600 do
  timing real); `scripts/storyboard-sheet.py` compõe a folha com os cortes reais.
- `out/stills/sheet-a..d.png` — 32 quadros de conferência com o timing real (cenas 1–2 · 3–4 · 5–6 · 7–8); `sheet-e.png` — a transição S6 → S7.

## Comandos (cwd = esta pasta; `export PATH=/home/user/.local/bin:$PATH`)
- Plano: `python3 scripts/gen-plan-coliseu.py && python3 scripts/sync-plan.py && python3 scripts/validate_plan.py && npx tsx scripts/plan-probe.ts && npx tsc --noEmit && npx eslint src` (`validate_plan.py` **sem** argumento)
- VO: `python3 scripts/prepare_vo_local.py --tail 1.0` (lê `vo-raw/`, grava `vo/` + `vo.json`) → re-rodar a cadeia do plano
- SFX/trilha: `python3 scripts/sfx.py` → `HOME=/home/user python3 scripts/music.py` → `python3 scripts/sync-plan.py && python3 scripts/check-audio.py`
- Stills (meia resolução): `source scripts/chromium-env.sh && node scripts/stills.mjs <frames>` → `out/stills/fNNNN.png`
  (apague `/tmp/remotion-webpack-bundle-*` depois — cada run deixa ~100 MB e o disco enche); grade: `HOME=/home/user python3 scripts/stills-grid.py <cols> fNNNN.png …` → `out/stills/sheet.png`
- Thumbnail: `source scripts/chromium-env.sh && node scripts/thumbnail.mjs` → `out/coliseu-thumbnail.png` (`FRAME=n` muda o quadro)
- Render: `source scripts/chromium-env.sh && node scripts/render.mjs out/coliseu-raw.mp4 --concurrency=2` (processo em segundo plano; ~70 min)
- Loudness + QC: `HOME=/home/user python3 scripts/loudnorm.py out/coliseu-raw.mp4 out/coliseu.mp4` → `HOME=/home/user python3 scripts/audiocheck.py out/coliseu.mp4`
- Folha de entrega: `HOME=/home/user python3 scripts/delivery-sheet.py out/coliseu.mp4 out/coliseu-sheet.png`
- Preview do MP4: `node scripts/preview-mp4.mjs 3006 out/coliseu.mp4` (porta 3006; os previews dos vídeos anteriores são encerrados)

## Declarações
Diorama esquemático em escala real — 1 u3d = 1 m (lago de Nero menor que o real; cidade com menos edifícios; pedreira "esquemática"
a ~300 m em vez de 30 km; colinas baixas para não fechar as câmeras; palácios em blocos genéricos); "ano 80" = inauguração por Tito
(obras desde 70/72; hipogeu de Domiciano, 81–96); "cinquenta mil lugares" = mínimo das estimativas (50–80 mil); arena 87 × 55 m
(fontes variam 83 × 48); anel de concreto ">12 m" (6 m no leito de argila + 6 m acima); "~60 alçapões" é aproximação didática
(modelo de Beste: 40 elevadores de jaulas + 20 de cenário); terremoto de 1349 sem magnitude; "quinze milhões" = 14.733.395 em 2024;
mão de obra judaica (estimativa disputada) não entra. Tempos por palavra da VO estimados pelo alinhamento local (sem alinhamento
forçado). Detalhes em `roteiro.md` §5.2.
