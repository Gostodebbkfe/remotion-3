# A Muralha da China à noite — Short 90 s (vídeo 3)

**Estado: FASE 2 CONCLUÍDA — entregue para revisão (2026-12-04).** Fase 1 aprovada em 2026-12-04 ("pode prosseguir").
Entrega: `out/muralha-da-china-noite.mp4` — 1080×1920, 30 fps, 2700 frames (90,00 s), H.264 + AAC 48 kHz estéreo,
−14,0 LUFS / −1,4 dBTP, 68,6 MB. Projeto local (não publicado). Folha de contato:
`out/muralha-da-china-noite-sheet.png`. Valores medidos na seção [Entrega](#entrega).

Terceiro Short da série (os dois primeiros, do tema Cristo Redentor, estão em `../cristo-redentor/` e
`../cristo-redentor-2/`); mesmo motor e mesma gramática: diorama low-poly em React Three Fiber, um canvas 3D só,
troca de cena = movimento de câmera, camadas 2D nítidas por cima (badges técnicos, legendas palavra a palavra,
cotas, fichas). **Recorte:** uma noite na muralha — um sentinela vê dez mil cavaleiros e precisa avisar a capital
sem telefone; a resposta é o **código de fogo Ming** (fumaça de dia, chama à noite; 1 fogueira + 1 tiro = 100
inimigos, 5 = 10.000) correndo **de torre em torre**. Daí: não é uma muralha só (Qin, 221 a.C., 300 mil homens,
terra socada) → **Ming em pedra e tijolo, 8.850 km** → **argamassa de arroz glutinoso** → o **mito do espaço**
(Yang Liwei, 2003) → **1644: Wu Sangui abre os portões de Shanhaiguan** — "a muralha nunca caiu: foi aberta"
→ Badaling hoje (9,9 milhões de visitantes em 2018) → "Agora você sabe."

Documentos da Fase 1 (aprovados): `roteiro.md` (briefing, tabela cronológica, state/props, áudio, fontes — autoritativo),
`scene-plan.ts` (contrato de dados; `src/data/scenes.ts` é gerado dele), `scripts/narration.json` (216 palavras),
`storyboard/storyboard-sheet.png` (8 imagens-conceito). Andamento: `production-status.md`.

## As 8 cenas (cortes reais em frames: 0 · 313 · 666 · 935 · 1288 · 1660 · 1979 · 2265 · 2700)

| # | Cena | Narração (s) | O que se vê |
| --- | --- | --- | --- |
| 1 | Sentinela (`scene-01-sentinela`) | 9,9 | Noite, lua crescente, torre da sentinela com fogueira acesa; a muralha corre pela crista; galope no horizonte; a capital surge ao longe com o rótulo **CAPITAL** (alerta). |
| 2 | Código (`scene-02-codigo`) | 11,5 | Close da fogueira (fireTop); tabela do código Ming (1466): 1 fogueira + 1 tiro ≈ 100 · 2 → 500 · 3 → 1.000 · 4 → 5.000 · 5 → 10.000; o canhão dispara (recuo, fumaça). |
| 3 | Revezamento (`scene-03-revezamento`) | 8,5 | Plano aberto da crista (relayFar): as fogueiras acendem de torre em torre até a capital; rótulo **MAIS RÁPIDO QUE UM CAVALO**; "centenas de km em poucas horas". |
| 4 | Qin (`scene-04-qin`) | 11,3 | Dia. A muralha vira terra socada (`wall.era` 1 → 0), camadas de terra (earthWall), trabalhadores; painel **VÁRIAS MURALES, 2 MIL ANOS** (Qin · Han · Ming); ficha **NORTE COM 300 MIL HOMENS**. |
| 5 | Ming (`scene-05-ming`) | 12,0 | A torre volta a ser de tijolo; rótulos **PEDRA · BASE** e **TIJOLO**; faixa de tempo 1368 → 1644; régua **Hushan → Jiayuguan · 8.850 km** (Ming) e 21.196 km (todas as dinastias). |
| 6 | Arroz (`scene-06-arroz`) | 10,2 | Corte da muralha (cutAway/mortarClose) com cotas 7,5 m · 6,3 m de base · 5,8 m de topo; lupa da argamassa com cristais que encolhem ("com arroz: cristais menores"); chuva escorre. |
| 7 | Espaço (`scene-07-espaco`) | 9,2 | Órbita (orbitRise/orbitFar) com moldura de câmera, a capital e o mar; callout **5,8 m DE LARGURA** na muralha; ficha **NÃO VI A MURALHA** (Yang Liwei, 2003). |
| 8 | Portão (`scene-08-portao`) | 13,9 | Noite de 1644 em Shanhaiguan (gateNight/gateOpen): o portão abre, os manchus entram com tochas; flash para **hoje** (todayWide): turistas em Badaling, contador **9,9 milhões de visitantes em 2018**; fecho "AGORA VOCÊ SABE." com brilho dourado. |

## Estrutura

- `scene-plan.ts` (raiz) — **fonte única do plano**: cenas, poses de câmera (chaves com easing), trilhas
  (`code.rows`, `relay.progress`, `wall.era`, `wall.detail`, `time.pos`, `ruler.reveal`, `loupe.open`,
  `crystals.shrink`, `rain.amount`, `orbit.frame`, `callout.width`, `gate.open`, `manchu.advance`,
  `visitor.counter`, `final.glow`, `flash.today`, `night.amount`, `beacon.on`…), objetos, badges, destaques,
  legendas e cues de áudio. `python3 scripts/sync-plan.py` gera `src/data/scenes.ts`; `scripts/validate_plan.py`
  confere contra `narration.json` e as regras do contrato (continuidade de câmera por nome de pose, destaques =
  palavras da narração, badges ≤ 24, legendas ≤ 17 e contíguas, trilhas dentro da cena, chaves crescentes).
  **Nunca edite `src/data/scenes.ts` à mão.**
- `src/components/` — o 3D: `World.tsx` (monta tudo num canvas), `wallConstants.ts` (geometria: CREST, WALL,
  TOWERS, SENTRY/GATE/CAPITAL/HORDE, 1 u3d = 2,5 m), `Ridge.tsx`, `Wall.tsx` (corredor com `uEra` tijolo ↔
  terra socada e `uCut` para o corte da cena 6), `Towers.tsx`, `Fire.tsx` (fogueira em shader + fumaça +
  brilho no topo), `People.tsx` (sentinela, horda, trabalhadores, manchus a cavalo, turistas), `Gate.tsx`,
  `Capital.tsx`, `Sea.tsx`, `Atmosphere.tsx` (névoa, flash "hoje"), `Lighting.tsx` (dia/noite por
  `night.amount`), `Background.tsx` (céu, estrelas, lua), `CameraController.tsx`, `TechnicalBadge.tsx`,
  `AnimatedCaptions.tsx`, `WorldLabel.tsx` (rótulo 2D ancorado a um ponto 3D, projetado com a pose do frame).
- `src/scenes/` — camadas 2D por cena (`Scene01…08.tsx`) e `common.tsx` (`useSceneClock`, `DimLine`,
  `ScaleBar`, `LocationCard`, `InfoPanel`, `Tag`, `project`, `vis`, `at`). Dentro de `<Sequence>` o frame é
  local — `at(i)` devolve o frame **global** da palavra `i` da cena.
- `src/audio/Soundtrack.tsx` — narração + trilha (`public/audio/music.wav`, `HAS_MUSIC=true`) + efeitos
  (`public/audio/sfx/*.wav`); só toca cues `ready`; `scripts/check-audio.py` confere que todo WAV citado existe
  (narração, 23 cues de sfx e a trilha).

## Áudio

- **Narração** (voice-00, pt-BR): `scripts/narration.json` → `generate_speech` em `public/audio/vo-raw/s1..s8.wav`
  → `python3 scripts/prepare_vo_local.py --cap-sentence 0.30 --cap-comma 0.20` → `public/audio/vo/*.wav` +
  `src/data/vo.json` (tempos por palavra, estimados por casamento de pausas). Durações: s1 9,90 · s2 11,51 ·
  s3 8,52 · s4 11,33 · s5 11,98 · s6 10,16 · s7 9,21 · s8 13,86 s = 89,48 s.
- **Efeitos** (`scripts/sfx.py`, tudo sintetizado): os 36 do vídeo 2 + 8 novos — `fire-low` (leito de
  fogueira), `ignite` (acender), `crackle` (estalos), `boom` (canhão), `gallop` (casco em três), `paper`
  (rolo/ficha), `gate` (portão de madeira + correntes), `crowd` (murmúrio de visitantes).
- **Trilha** (`scripts/music.py`, 90 s, 92 BPM, Ré menor pentatônica, abre em Fá só no "Hoje"): bordão + vento
  na abertura, taiko e gongo no código (o "tiro" deixa meio compasso de silêncio), galope no revezamento, marcha
  pesada no Qin (dobra em "300 mil"), groove aberto no Ming, chuva e brilho em "cristais", ar sem ritmo no
  espaço ("Não" = baque e vazio; "Yang" = bipes), tensão Gm/A até "abriu", resolução em Fá no "Hoje", baque
  final em "sabe". Momentos presos a palavras reais da `vo.json` (impressos ao rodar o script).

## Reproduzir

```bash
cd producao/muralha-da-china
export PATH=/home/user/.local/bin:$PATH
python3 scripts/sync-plan.py && python3 scripts/validate_plan.py && npx tsc --noEmit && npx eslint src
python3 scripts/sfx.py && python3 scripts/music.py && python3 scripts/check-audio.py
# narração (uma vez): generate_speech s1..s8 -> public/audio/vo-raw/, depois
python3 scripts/prepare_vo_local.py --cap-sentence 0.30 --cap-comma 0.20
source scripts/chromium-env.sh && node scripts/stills.mjs 100 600 1380 2300          # stills 0,5× (~10 s/f)
source scripts/chromium-env.sh && node scripts/render.mjs out/muralha-da-china-noite-raw.mp4 --concurrency=2
python3 scripts/loudnorm.py out/muralha-da-china-noite-raw.mp4 out/muralha-da-china-noite.mp4
python3 scripts/audiocheck.py out/muralha-da-china-noite.mp4
node scripts/preview-mp4.mjs 3000 out/muralha-da-china-noite.mp4                       # player HTML5 (preview)
source scripts/chromium-env.sh && npm run studio                                          # Studio na porta 3001
```

Render completo: ~66 min em 2 núcleos com GL por software. Para corrigir um trecho sem re-renderizar tudo:
`node scripts/render.mjs out/seg.mp4 --frames=A-B` e remontar com ffmpeg (`concat`, CRF 18, `-pix_fmt yuv420p`).

## Entrega

**`out/muralha-da-china-noite.mp4`** — 1080×1920 · 30 fps · 2700 frames · 90,00 s · H.264 High (yuvj420p, 5,8 Mb/s) +
AAC 320 kb/s 48 kHz estéreo · **−14,0 LUFS · −1,4 dBTP · LRA 2,2 LU** · 68,6 MB. Render completo em 2 h 18 min
(2 núcleos, GL por software); a cena 6 foi re-renderizada em separado (rótulo da lupa) e remontada com ffmpeg
(quadros 0–1659 + 1660–1978 novos + 1979–2699; os intermediários brutos foram apagados) antes do loudnorm.
A v1 fica em `out/muralha-da-china-noite-v1.mp4` só para comparação.

Medições (`ebur128`, `audiocheck.py`): integrated −14,0 LUFS · true peak −1,4 dBFS · LRA 2,2 LU · 0 amostras
≥ −0,1 dBFS; RMS por segundo entre −22 dB (respiro entre as cenas 4 e 5) e −12,8 dB (baque do "Não" na cena 7),
voz presente em todas as 8 falas (0,45 s → 89,5 s). Quadros-chave conferidos no MP4 final: cortes
313/666/935/1288/1660/1979/2265 e momentos de cada cena (folha de contato).

**O que declarar na entrega:** os tempos por palavra da narração são estimados por casamento de pausas
(`prepare_vo_local.py`, sem alinhamento forçado) — legendas e badges estão presos a esses tempos; a trilha é
100% sintetizada (`scripts/music.py`), em 92 BPM, pentatônica de Ré, e abre em Fá só no "Hoje". Nomes próprios
("Shanhaiguan", "Jiayuguan", "Hushan", "Qin Shi Huang", "Wu Sangui") foram lidos pelo TTS sem fonetização
especial — vale ouvir.

**Pendências conhecidas (não bloqueantes):** na cena 3 o rótulo "E A PRÓXIMA…" fica encostado à borda esquerda
(a torre T0 está fora de quadro no plano `relayWide`); na cena 7 a subida para a órbita passa rente ao topo de
uma torre por ~0,5 s; na cena 6 a cota de altura (7,5 m) cruza a faixa das legendas por trás do texto.
