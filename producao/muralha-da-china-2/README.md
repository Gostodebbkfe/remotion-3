# A Muralha da China: como e por que foi construída — Short 90 s (vídeo 3, v2)

**Estado: ENTREGUE (2026-12-04) + 2ª revisão pós-entrega aplicada (celebração removida; camponeses detalhados chegando ao muro na cena 4; 8 trabalhadores e camadas horizontais em TERRA SOCADA; carregadores da cena 7 na mesma figura).** Fase 1 aprovada ("Prossiga"); Fase 2 concluída: `out/muralha-da-obra.mp4`
(90,00 s · 2700 quadros · 78,2 MB · −14,0 LUFS). Voz real em `src/data/vo.json` (85,9 s), cenas e componentes
3D/2D escritos para a v2, trilha em `public/audio/music.wav`. Documento autoritativo do conteúdo: `roteiro.md`;
contrato de dados: `scene-plan.ts` (`src/data/scenes.ts` é gerado dele). Detalhes e declarações: `production-status.md`.

**Por que uma v2.** A v1 (`../muralha-da-china/`, "A Muralha da China à noite") foi entregue e teve o ângulo
rejeitado — "ficou muito aleatória, soltou muita informação aleatória". A v2 refaz o terceiro Short da série com
**uma espinha só**: **como a Muralha foi construída e por quê**. Mesmo motor e mesma gramática dos vídeos 1–3:
diorama low-poly em React Three Fiber, um canvas 3D só, troca de cena = movimento de câmera, camadas 2D nítidas
por cima (badges técnicos, legendas palavra a palavra, cotas, fichas) — agora **de dia do primeiro ao último
frame**, porque o assunto é a obra.

**As 8 cenas — cortes REAIS (voz TTS, `vo.json`), em frames: 0 · 259 · 583 · 862 · 1262 · 1567 · 1914 · 2294 · 2700:**

| # | Cena | Duração | Pergunta → resposta |
| --- | --- | --- | --- |
| 1 | `scene-01-pergunta` | 8,6 s | Gancho: dois mil anos, 21 mil km — **Por quê? E como?** (régua 2D 21.196 km) |
| 2 | `scene-02-estepe` | 10,8 s | **Por quê (1):** a estepe ao norte; cavaleiros nômades atacavam e sumiam (horda avança) |
| 3 | `scene-03-fronteira` | 9,3 s | **Por quê (2):** mais que defesa — portões abrem, caravana atravessa; painel FRONTEIRA VIVA |
| 4 | `scene-04-qin` | 13,4 s | **Quem:** ficha 221 a.C. Qin Shi Huang; 300 mil homens; tijolo → terra socada; trabalhadores com pilões |
| 5 | `scene-05-hangtu` | 10,2 s | **Como (1):** formas de madeira, turma com pilões, camadas; painel com os 3 passos; selo "DURA COMO PEDRA" |
| 6 | `scene-06-ming` | 11,6 s | **Como (2):** corte transversal com cotas (≈ 7,5 · 6,5 · 5,8 m) e as 3 camadas; lupa da argamassa + arroz |
| 7 | `scene-07-serra` | 12,7 s | **Como (3):** trilha em zigue-zague na encosta sul com carregadores e burros; torre; fogueira acende |
| 8 | `scene-08-fecho` | 13,5 s | **Quanto / para quê:** régua 2D 8.850 km (Ming) + 21.196 km (todas); defender e controlar. "Agora você sabe." |

Saiu de propósito: mito do espaço, visitantes de Badaling, 1644/manchus, tabela do código de fogo, sentinela, noite.

## Estrutura

- `scene-plan.ts` (raiz) — **fonte única do plano**: cenas, poses de câmera (chaves com easing; a última chave de
  uma cena é a primeira da seguinte), trilhas (`wall.era`, `earth.layers`, `workers.count`, `card.qin`,
  `horde.approach`, `gate.open`, `cut.reveal`, `loupe.open`, `crystals.shrink`, `carriers.walk` (nova), `smoke.amount`,
  `beacon.on`, `haze.amount`, `ruler.reveal`, `final.glow`, `fade`, `night.amount` = 0…), objetos, badges, destaques,
  legendas e cues de áudio. `python3 scripts/sync-plan.py` gera `src/data/scenes.ts`; `scripts/validate_plan.py`
  confere contra `narration.json` e as regras do contrato (continuidade de câmera por nome de pose, destaques =
  palavras da narração, badges ≤ 24, legendas ≤ 17 e contíguas, trilhas dentro da cena, chaves crescentes).
  **Nunca edite `src/data/scenes.ts` à mão.** `scripts/gen-plan-v2.py` gerou o plano uma única vez a partir do
  plano da v1 (header/tipos/helpers) e de `narration.json`; a partir da aprovação o plano é editado à mão.
- `src/utils/timing.ts` — `HAS_VO = true`: os cortes vêm de `src/data/vo.json` (durações reais da voz).
- `src/components/` — o 3D da v1 adaptado ao dia: `World.tsx`, `wallConstants.ts` (CREST, WALL, TOWERS, GATE,
  CAPITAL, HORDE, CUT_X; 1 u3d = 2,5 m), `Ridge.tsx`, `Wall.tsx` (`uEra` tijolo ↔ terra socada, `uCut` para o
  corte), `Towers.tsx` (braseiros; `beacon.on` acende em cascata), `Fire.tsx`, `People.tsx` (horda de dia com
  lanças e bandeirolas; 132 camponeses chegando continuamente ao pé do muro com cestas, 1 em 4 no topo batendo com
  **pilões**), `Gate.tsx` (portas por `gate.open`), `Capital.tsx`, `Sea.tsx`, `Atmosphere.tsx`, `Lighting.tsx`
  (`night.amount` = 0 em todas as cenas), `Background.tsx`, `CameraController.tsx`, `TechnicalBadge.tsx`,
  `AnimatedCaptions.tsx`, `WorldLabel.tsx`. **Novos na v2:** `Site.tsx` (`terrainMesh`, `trailPoint`, `Trail` —
  fita de terra em zigue-zague na encosta sul, `Carriers` — 36 figuras com cestas + 3 burros com alforjes em
  `carriers.walk`, `Forms` — bloco de terra socada com camadas horizontais expostas + base de pedra + tábuas/prumos/escoras das formas em `earth.layers`, `RammerCrew` — turma detalhada de 8 pilões), `WorkerFigure.tsx` (figura instanciada
  compartilhada: pernas, túnica, cabeça, chapéu, cesta, pilão; cor por instância),
  `Caravan.tsx` (4 camelos com fardos + 2 condutores, atravessam o portão a passo depois que as portas abrem).
- `src/scenes/` — camadas 2D por cena (`Scene01…08.tsx`, reescritas para a v2: `KmBar`, rótulos de mundo, painéis
  `InfoPanel` com linhas acesas pela narração, cotas `DimLine` do corte, lupa SVG da argamassa) e `common.tsx`
  (`useSceneClock`, `DimLine`, `ScaleBar`, `LocationCard`, `InfoPanel`, `Tag`, `project`, `vis`, `at`). Dentro de
  `<Sequence>` o frame é local — `at(i)` devolve o frame **global** da palavra `i` da cena.
- `src/audio/Soundtrack.tsx` — narração + trilha (`public/audio/music.wav`, `HAS_MUSIC=true`) + efeitos
  (`public/audio/sfx/*.wav`, 44 WAVs da v1 reaproveitados); só toca cues `ready`; `scripts/check-audio.py` confere
  que todo WAV citado existe (26 arquivos prontos, 0 faltando).
- Composição `MuralhaObraShort` (`src/Root.tsx`; `scripts/render.mjs` e `scripts/render-audio.mjs` apontam para ela).

## Áudio (produzido — ver `roteiro.md` §4)

- **Narração** (voice-00, pt-BR, 203 palavras): `scripts/narration.json` → `generate_speech` em
  `public/audio/vo-raw/s1..s8.wav` → `python3 scripts/prepare_vo_local.py --cap-sentence 0.30 --cap-comma 0.20`
  → `public/audio/vo/*.wav` + `src/data/vo.json`. Regra de rate ≤ 1,12; cortes de texto declarados no roteiro.
- **Efeitos** (`scripts/sfx.py`): whoosh-soft ×8, whoosh-big, wind ×2, gallop ×2, gate, ding, crumble ×2, rack ×5,
  thud ×4, clank, paper ×4, badge ×9, shimmer ×3, bubbles, ignite, crackle, final — todos já em `public/audio/sfx/`.
- **Trilha** (`scripts/music.py`, reescrita para a v2; 96 bpm, Ré menor pentatônico; `public/audio/music.wav`,
  90 s): a assinatura rítmica é o **pilão** (`rammer()`: baque grave seco + "há" coletivo), que entra na cena 4
  (Qin), dobra em "300 mil homens", comanda a 5 (hangtu, com `crew_groove()` — canteiro) e volta na 7 (serra) e
  na 8; galope distante na estepe (cena 2); groove "do comércio" com marimba no portão (3); groove + arpejos
  ascendentes no Ming (6); acorde final longo Fadd9 em "Agora você sabe". Âncoras de palavra em `ANCHORS`
  (índices da `vo.json` v2).

## Reproduzir

```bash
cd producao/muralha-da-china-2
export PATH=/home/user/.local/bin:$PATH
# plano → dados + validação (estática e contra a voz real) + tipos + lint
python3 scripts/sync-plan.py && python3 scripts/validate_plan.py && npx tsx scripts/plan-probe.ts && npx tsc --noEmit && npx eslint src
python3 scripts/check-audio.py                                   # 0 faltando
# stills de revisão e sondagem de enquadramento
source scripts/chromium-env.sh && node scripts/stills.mjs 120 500 1720   # out/stills/fNNNN.png (0,5×)
npx tsx scripts/cam-probe.ts 500 '{"ponto":[x,y,z]}'                      # projeção na tela 1080×1920
# trilha
HOME=/home/user python3 scripts/music.py                          # → public/audio/music.wav
# render completo (~2 h 20 em 2 núcleos) → normalização → checagem → folha de entrega
source scripts/chromium-env.sh && node scripts/render.mjs out/muralha-da-obra-raw.mp4 --concurrency=2
python3 scripts/loudnorm.py out/muralha-da-obra-raw.mp4 out/muralha-da-obra.mp4
python3 scripts/audiocheck.py out/muralha-da-obra.mp4
HOME=/home/user python3 scripts/delivery-sheet.py out/muralha-da-obra.mp4 out/muralha-da-obra-sheet.png
# capa (thumbnail) 1080×1920: composição "Thumbnail" (src/Thumbnail.tsx) sobre o quadro 2200 do vídeo; FRAME=<quadro> OUT=<arquivo> para variantes
source scripts/chromium-env.sh && node scripts/thumbnail.mjs            # → out/muralha-da-obra-thumbnail.png
# prévia (porta 3000) e Studio (3001)
node scripts/preview-mp4.mjs 3000 out/muralha-da-obra.mp4
npm run studio
```

## Entrega

**`out/muralha-da-obra.mp4`** — 90,00 s · 1080×1920 · 30 fps · 78,2 MB · −14,0 LUFS · pico real −1,5 dBFS (revisões de 2026-12-04: cenas 4–7 re-renderizadas; entrega original em `out/muralha-da-obra-v2-entregue.mp4`).
Folha de entrega: `out/muralha-da-obra-sheet.png`; varredura densa: `out/review/scan37.png`; bruto:
`out/muralha-da-obra-raw.mp4`. Prévia: `node scripts/preview-mp4.mjs 3000 out/muralha-da-obra.mp4`; Studio: `npm run studio`.
A v1 entregue (ângulo rejeitado) continua em `../muralha-da-china/out/muralha-da-china-noite.mp4`.

**Capa (thumbnail, 2026-12-05):** `out/muralha-da-obra-thumbnail.png` (1080×1920, 1,6 MB) e `.jpg` (263 KB, para upload) — o diorama no quadro 2200
(cena 7: portão na serra com a turma de trabalhadores) **sem legendas/badges do vídeo**, com selo "21.196 KM", título "COMO A MURALHA DA CHINA FOI
CONSTRUÍDA", subtítulo "— e por que ela existiu" e o selo da série, na mesma tipografia/contorno do vídeo. Composição `Thumbnail` em `src/Root.tsx`
(quadro em `THUMB_FRAME`), layout em `src/Thumbnail.tsx`, script `scripts/thumbnail.mjs`. Variantes prontas em `out/thumb/` (f2270 portão com
fogueira; f2340 muralha serpenteando). Áreas evitadas para a interface do Shorts: faixa inferior (> 1650 px) e coluna direita (> 960 px abaixo de 1150 px).
