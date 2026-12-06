# Vídeo 5 — Chichén Itzá: como foi construída (e por que ela ainda está lá)

Short vertical 1080×1920 · 90 s (2700 quadros) · 30 fps · pt-BR · Remotion + React Three Fiber (diorama low-poly).
Mesmo motor e processo dos vídeos 2–4 (`producao/cristo-redentor-2`, `muralha-da-china-2`, `torre-eiffel`).

**Status: FASE 2 ENTREGUE — v3 (revisão 2 do usuário, 2026-12-06)**. Entregas em `out/`:
- `chichen-itza.mp4` — vídeo final (90,0 s · 2700 q · H.264 + AAC 48 kHz estéreo · −14,0 LUFS · pico −1,5 dBFS · 57 MB)
- `chichen-itza-sheet.png` — folha de entrega (12 quadros-chave + 7 cortes, com timecodes e legendas)
- `chichen-itza-thumbnail.png` — capa (composição `Thumbnail`, quadro 1300)
- `chichen-itza-raw.mp4` — render antes da normalização de loudness

Documento principal: `roteiro.md` (cenas, áudio §4, fontes §5.1, declarações §5.2). Storyboard aprovado: `storyboard/storyboard-sheet.png`.

## Revisão 1 → v2 (quatro pedidos do usuário)
1. **Água do cenote visível quando citada** — `cenoteFar` sobe para el 26° e ganha a pose `cenoteInner` (câmera dentro do poço,
   el 9°); interior do cenote refeito: parede em tronco de cone com `wallR(y)`, cipós e lajes ancorados na parede, ondulações e
   segunda luz baixa. Sondagem numérica: `scripts/cenote-probe.ts`.
2. **Operários com mais detalhe e ação legível** — `Figure.tsx` reescrita (proporções, cotovelo, faixas, tangas, ferramentas:
   martelo de pedra, cinzel, vara, tábua de cal); **bug de pivôs corrigido** (braços e pernas eram posicionados pela origem dos pés e
   ficavam sob o chão); martelo passa a existir também no braço −x. Close novo dos cortadores (`cuttersClose`, vista lateral a oeste:
   dupla aparelhando um bloco — cinzel na face, martelo de pedra) e reboco em perfil na face norte (`plasterLow`, 6 rebocadores com
   tábua de cal; eles continuam até o fim do plano). Sondagem: `scripts/quarry-probe.ts <quadro>`.
3. **Rampa que "sai do nada"** — `ramp.on` passa a crescer durante "rampas, cordas e gente" (W(s3,9–16)), com a etiqueta
   "RAMPA DE TERRA" já no plano geral.
4. **Texto amarelo "COMO? E POR QUE" removido** do gancho (a narração já faz a pergunta).
Cortes inalterados: 0 · 291 · 608 · 969 · 1367 · 1610 · 1910 · 2358 · 2700. `scripts/delivery-sheet.py` agora descarta os
quadros em cache quando o MP4 muda (antes reusava frames do render anterior).

## Revisão 2 → v3 (operários somem ao sair de cena)
Os operários continuavam no vídeo depois das suas cenas até o trecho do abandono — eram os **rebocadores**, presos à parede norte
pela trilha `plaster.on` (que precisa ficar em 1 para a pirâmide continuar branca) e, portanto, renderizados em todos os planos
gerais de S4 a S7. Ajustes:
- Trilha nova **`crew.on`** (prop `crew` do `Quarry`): vale 1 na S3 e na S4 e vai a 0 em `W(s4,2)−10…+3` — os rebocadores
  encolham até sumir durante o recuo da câmera para o plano do calendário (≈0:32,5–0:33,2), quando já têm < 50 px.
  `plastering` passa a exigir `crew > 0.02` ( baldes e manchas de cal somem junto).
- **`quarry.cut` → 0 em `W(s3,9)+1…+2`** (corte seco da pedreira para o plano geral, 0:23,9→0:24,0): a turma da pedreira sai de
  quadro e nada dela é renderizado depois. O sítio inteiro (jazida, blocos, entulho, forno, fogo, luz, fumaça) passa a depender de
  `k > 0.02` — antes forno/fogo/fumaça eram incondicionais e ficavam acesos até o fim do vídeo.
- `scripts/crew-probe.ts [início] [fim] [passo]`: lista em que quadros as figuras (pedreira, rebocadores) caem dentro do quadro —
  foi assim que se confirmou que os rebocadores estavam em cena de f984 a f2700 na v2.
Cortes, câmera e narração inalterados.

## Mapa
- `roteiro.md` — briefing, 8 cenas, plano de áudio (29 cues), critérios de aceite, fontes e declarações.
- `scripts/narration.json` — as 8 falas (212 palavras). `src/data/vo.json` + `public/audio/vo/s1..s8.wav` — voz real (voice-01)
  com tempos por palavra; `scripts/prepare_vo_local.py` gera os dois.
- `scripts/gen-plan-chichen.py` — **dono do `scene-plan.ts`** (câmera, objetos, trilhas, badges, legendas em chunks manuais,
  cues). Edite o plano **dentro do gerador** e rode `python3 scripts/gen-plan-chichen.py && python3 scripts/sync-plan.py`;
  nunca edite `scene-plan.ts` à mão. `src/data/scenes.ts` é cópia gerada.
- `src/components/siteConstants.ts` — geometria (1 u3d = 1 m; pirâmide 30 m; cenote em escala real, 60 m de boca a z = −300).
- `src/components/` — mundo: `Pyramid` (9 terraços, 4 escadas, serpente de luz, andaimes, pirâmide interna, trono),
  `Terrain` (chão, Cenote Sagrado com corte/interior, UnderCenote), `Jungle`/`City`, `Quarry` (pedreira, rampa, forno de cal),
  `Today` (visitantes), `World` (liga trilhas → props), `Figure`, `Lighting`, `CameraController`.
- `src/scenes/Scene01..08.tsx` — camadas 2D por cena (réguas, cotas, painéis, tags, litografia 1843). `common.tsx` — `InfoPanel`,
  `Tag`, `DimLine`, `LocationCard`, `ScreenTitle`, `project`, `useSceneClock`.
- `scripts/sfx.py` (43 WAVs em `public/audio/sfx/`), `scripts/music.py` (→ `public/audio/music.wav`, 92 bpm, lá menor),
  `src/audio/Soundtrack.tsx` (música 0,5 → 0,17 sob a voz; só cues `status === "ready"`).
- `storyboard/s1..s8.png` — imagens-conceito (IA) no estilo do diorama; `scripts/storyboard-sheet.py` compõe a folha.

## Comandos (cwd = esta pasta; `export PATH=/home/user/.local/bin:$PATH`)
- Plano: `python3 scripts/gen-plan-chichen.py && python3 scripts/sync-plan.py && python3 scripts/validate_plan.py 155 && npx tsx scripts/plan-probe.ts && npx tsc --noEmit && npx eslint src`
- Áudio: `python3 scripts/prepare_vo_local.py` → `HOME=/home/user python3 scripts/sfx.py` → `HOME=/home/user python3 scripts/music.py` → `python3 scripts/sync-plan.py && python3 scripts/check-audio.py`
- Stills (meia resolução): `source scripts/chromium-env.sh && node scripts/stills.mjs <frames>` → `out/stills/fNNNN.png`
  (apague `/tmp/remotion-webpack-bundle-*` depois — cada run deixa ~100 MB e o disco enche).
- Thumbnail: `source scripts/chromium-env.sh && node scripts/thumbnail.mjs` → `out/chichen-itza-thumbnail.png` (`FRAME=n` muda o quadro)
- Render: `source scripts/chromium-env.sh && node scripts/render.mjs out/chichen-itza-raw.mp4 --concurrency=2` (processo em segundo plano; ~70 min)
- Loudness + QC: `HOME=/home/user python3 scripts/loudnorm.py out/chichen-itza-raw.mp4 out/chichen-itza.mp4` → `HOME=/home/user python3 scripts/audiocheck.py out/chichen-itza.mp4`
- Folha de entrega: `HOME=/home/user python3 scripts/delivery-sheet.py out/chichen-itza.mp4 out/chichen-itza-sheet.png`
- Preview do MP4: `node scripts/preview-mp4.mjs 3005 out/chichen-itza.mp4`

## Declarações
Diorama esquemático em escala real — 1 u3d = 1 m, cenote a 300 m, cotas medidas no modelo (praça com menos estruturas e mata
mais densa que o real; pedreira/forno de cal esquemáticos; interior do cenote ilustrativo); "há mil anos" = ~900–1000 d.C.;
"calendário em pedra" é a leitura mais aceita (INAH pede cautela); a intencionalidade da serpente de luz é desconhecida;
boa parte de El Castillo hoje é reconstruída (1920–40); "1843" = ano do livro de Stephens & Catherwood; imagens do storyboard
são conceitos; tempos por palavra da VO estimados pelo alinhamento local. Detalhes em `roteiro.md` §5.2.
