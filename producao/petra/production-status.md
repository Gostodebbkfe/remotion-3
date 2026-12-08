# Status — Vídeo 7 (Petra, Jordânia)

**Fase 1 APROVADA (2026-12-06)** · **FASE 2 ENTREGUE — v1 (2026-12-07)** · **AJUSTES v2 ENTREGUES (2026-12-07)** ·
**AJUSTES v3 ENTREGUES (2026-12-07)** · **AJUSTES v4 ENTREGUES (2026-12-08)**

## Fase 1
- [x] Pesquisa (tabela por fato em `roteiro.md` §5.1; ≥ 2 fontes por número da narração)
- [x] Roteiro: briefing, 8 cenas (espina: por que ali → 4 comos → por que ainda está de pé), inventário do mundo 3D, plano de
      áudio, critérios de aceite, declarações → `roteiro.md`
- [x] Narração 8 falas, 218 palavras → `scripts/narration.json`
- [x] Aprovação da Fase 1 (2026-12-06, "pode prosseguir pra fase 2")

## Fase 2 — áudio
- [x] Voz: audição (`add_voice`, pt-BR, narration) → **voice-04** escolhida pelo usuário
- [x] `generate_speech` ×8 → `public/audio/vo-raw/s1..s8.wav`
- [x] `prepare_vo_local.py` → `src/data/vo.json` + `public/audio/vo/s1..s8.wav` (12,07 · 8,81 · 11,79 · 9,68 · 9,63 ·
      10,04 · 12,54 · 11,30 s = 85,86 s; fala até ~89,45 s)
- [x] Plano com os cortes reais: **0 · 382 · 659 · 1026 · 1330 · 1633 · 1948 · 2337 · 2700** (validate · probe · tsc · eslint verdes)
- [x] SFX: `scripts/sfx.py` **56 WAVs** (10 novos: thunder-far, flood-rush, camel-steps, caravan-bell, coins, water-flow,
      echo-drip, wind-high, rock-slide, wood-beam); 100 cues sfx no plano, 35 nomes distintos, `check-audio.py` 44 ready / 0 faltando
- [x] Trilha: `scripts/music.py` reescrita (**94 bpm, hijaz em ré**: daf + ud + ney; bordão em ré com quinta aberta; grade
      calculada do `vo.json`) → `music.wav` 90,0 s · −14,5 dBFS RMS · silêncio 88,60 → 89,16 s (sob "Agora você") · último acorde em "sabe"

## Fase 2 — imagem
- [x] Mundo 3D novo (`siteConstants.ts`, `theme.ts`): maciços de rocha (Siq de 12 m entre paredes de 80 m, praça do Tesouro,
      vale da cidade, pátio do Mosteiro no alto, platôs de Wadi Musa), `Facade` (Tesouro 39 × 25 m, Mosteiro 47 × 48 m, Qasr,
      Túmulos Reais, fachadas pequenas), `Cliffs` (raio-x em camadas, onda de destaque, entalhe), `Siq` (canal coberto, tubos de
      cerâmica, represa de 48 blocos, túnel Al-Mudhlim, portão do pedágio, enchente, poços), `City` (16 blocos do Qasr, Leões
      Alados, Grande Templo, teatro de 45 fileiras, rua de 82 colunas + 46 lojas, casas, cisternas com água, ruína), `Caravan`
      (camelos + gente na rota do incenso), `People` (represa, bancada, rua, cidade, turistas, arqueólogos, êxodo), `Today`
      (Wadi Musa com telhados, trincheira, erosão), `World` (liga trilhas → props, terremoto), `Lighting` (dia / dourado /
      tempestade / noite / manhã), `Atmosphere` (chuva, poeira, névoa), `Background`
- [x] Cenas 2D ×8 (`petra2d.tsx`: Pin, Counter, Stamp, SectionPanel, RouteLine, NoScaffoldTag; régua 39/25 m, contador de anos,
      cotas, fichas ROMA/JORDÂNIA, painel de corte FACHADA = ROCHA, ficha 1985/2007, contador de visitas)
- [x] Stills com o timing real: 6 rodadas (`out/stills/sheet-A..H.png`). Correções: fendas do polígono M1 e pátio do Mosteiro
      aberto; gente "pipocando" (aparição escalonada); cisternas legíveis (água azul + casas transparentes no raio-x); túnel
      (cor escura sobre a rocha translúcida + câmera no eixo); luz lavada (key 2,0, hemi 0,62); Wadi Musa com telhados;
      contadores/selos/pinos fora do monumento; **câmeras**: planos gerais altos ilegíveis → poses mais baixas/próximas com o
      monumento no quadro; `valeFechado` dentro da boca do Siq; `rotaWide` sobre o wadi (caravana + portão); `tunnelView` no
      eixo do túnel via `damTop` (sobe na vertical); `siqTop` para entrar/sair do cânion; `monasteryWide` pelo pátio;
      `exitView` dentro do Siq; `finalEast` a 100 m do platô. **`scripts/camera-probe.ts`**: 0 frames com a câmera em rocha/piso
- [x] Continuidade: a represa só existe a partir da S3 (`dam_build=0` em S1/S2); o êxodo (S7) chega à boca do Siq em "A cidade
      esvazia" (0→0,47 em 8,5 s; ninguém parado no fim do caminho); rótulo INTACTAS ancorado aos Túmulos Reais
- [x] Capa: composição `Thumbnail` (o Tesouro de frente, 157 m, fachada inteira com a urna; título "COMO PETRA FOI CONSTRUÍDA —
      e por que ela ainda está de pé"; selo "AGORA VOCÊ SABE")
- [x] 1º render 2700 q (concurrency 1, 4989 s) → `loudnorm` → **−14,0 LUFS · LRA 3,1 LU · pico −1,36 dBFS · 0 amostras
      ≥ −0,1 dBFS** (51,5 MB) · QC: folha de entrega (33 quadros) + varredura 1 quadro/s (90 quadros) → **4 defeitos**:
      (a) fachadas pequenas dos paredões (nichos do Siq, Túmulos Reais, praça) renderizavam **brancas** — o `Instanced` só aplica a
      cor por instância com `color={null}`, nunca passado (o mesmo valia para o Qasr, as casas da cidade, as casas de Wadi Musa e
      os tubos de cerâmica); (b) o plano das **cisternas** (S3, ~2,5 s) era um quadro vazio marrom-escuro: o bloco de subsoil opaco
      escondia as garrafas e a câmera mirava entre as fileiras; (c) os seis **Counters** (y 1180) encostavam na legenda (1358) e o
      "≈ 0,0 CM / MILÊNIO" cortava o "≈" na borda; o pin "SAL (HALITA)" caía sobre a legenda; (d) selos 1985/2007 duravam 1,1 s.
- [x] Correções: `color={null}` em Cliffs (molduras/rebaixos), City (Qasr, casas), Siq (tubos), Today (Wadi Musa); lojas da rua em
      arenito; subsoil `BackSide` (corte do solo) + grade 3 × 3 compacta (x −425…−375 · z 195…245) + pose `cisternas` 300 m;
      Counters em y 1060 (S6 em y 430: os pins dos túmulos passam no meio); erosão em tamanho 84 ("TAXA DE EROSÃO"); pin do sal
      removido; selos 1985/2007 até W16/W19 · stills `out/stills/sheet-I..L.png` conferidos · tsc/eslint/camera-probe verdes
- [x] 2º render 2700 q (4998 s) → `loudnorm` → **−14,0 LUFS · LRA 3,1 LU · pico −1,36 dBFS**; QC (folha + varredura) → único resto:
      a caravana do incenso parada no portão no recuo final da S8 → `caravan_on=0` na S8, re-render dos quadros 2341–2699 (keyframe)
      emendado por cópia de fluxo (vídeo no limite do IDR; áudio amostra a amostra, lag 0 / −54 dBFS contra o render anterior)
- [x] Final `out/petra.mp4`: **90,00 s · 2700 q · 1080×1920 · −14,0 LUFS · LRA 3,1 LU · pico −1,29 dBFS · 0 amostras ≥ −0,1 dBFS ·
      49,7 MB** · `check-audio.py` 44 ready / 0 faltando · quadros 0–2340 idênticos ao render completo, emenda sem salto
- [x] Folha de entrega `out/petra-sheet.png` (33 quadros: 26-chave + 7 cortes) · capa `out/petra-thumbnail.png` (regenerada após as
      correções) · storyboard `storyboard/s1..s8.png` + `storyboard-sheet.png` (quadros do diorama, frames 300 · 530 · 800 · 1230 ·
      1545 · 1830 · 2270 · 2440)
- [x] Preview `scripts/preview-mp4.mjs 3013 out/petra.mp4` (HTTP 200/206) · preview 3007 do Coliseu encerrado (só o 3013 no ar)
- [ ] Preview `scripts/preview-mp4.mjs 3013 out/petra.mp4` (HTTP 200/206)

## Ajustes v2 (2026-12-07) — trabalhadores detalhados + fim do piscar
- [x] Pedido: *"dê mais detalhes aos trabalhadores"* · *"artefatos visuais que ficam piscando a textura do vídeo, corrija"*
- [x] Diagnóstico do piscar sobre a v1 (`scripts/flicker-probe.py`, quadros exatos por `select`; máscaras A→B→A em
      `out/stills/flicker-*.png` e `out/stills/ssaa/mask-*.png`): **poeira da erosão** = 36 quadrados de 0,5 u saltando
      2,5–5 u por quadro (f2552→2553: 15 872 px); **arestas finas** < 1 px trocando de cor com a câmera em movimento (MSAA 4×
      a 1×); **figuras brancas** ao redor do Qasr (cores por instância fixadas no 1º quadro do `Figure`) e malha instanciada
      cortada por frustum com esfera velha; riscos de chuva reaparecendo dentro do quadro. Sombras (câmera de sombra estática)
      e z-fighting descartados nos quadros examinados (f858–861, f1488–1491, f2248–2251, f2552): faces limpas; os saltos grandes
      de 1482–1490 são a transição rápida de câmera Qasr → teatro (por plano), não artefato
- [x] `Worker.tsx` (novo) + `People.tsx` reescrito com as cenas detalhadas (duplas de maço e ponteira, lenços de cabeça,
      cestos na cabeça, 6 arqueólogos…) · `tsc`/`eslint` verdes · stills `out/stills/workers/` conferidos (f1150 entalhadores,
      f1483 Qasr, f2600 turista)
- [x] Motes contínuos (`Today.tsx`), chuva sem pop (`Atmosphere.tsx`), `SsaaCanvas` 2× sem MSAA (`MainSequence`, `Thumbnail`)
      · teste: 20 q em 71 s incl. bundle (≈1,6 s/q) · `out/stills/ssaa/compare-aa.png` (arestas 1× MSAA vs 2× SSAA)
- [x] Render v2 completo 2700 q (concurrency 1, **11 245 s = 187 min, 4,16 s/q** com o canvas 2×) → `out/petra-raw-v2.mp4` (50,67 MB)
      → `loudnorm.py` → `out/petra.mp4` **90,01 s · 2700 q · 1080×1920 · −14,0 LUFS · LRA 3,1 LU · pico −1,36 dBFS · 0 amostras
      ≥ −0,1 dBFS · 50 596 655 B** (a v1 ficou em `out/petra-v1.mp4`)
- [x] QC v2: `check-audio.py` 44 ready / 0 faltando · `flicker-probe` antes/depois nos mesmos quadros: poeira do Tesouro
      f2553 A→B→A **15 872 → 1 021 px** (mediana da S8 a 540×960: 823 → 123; grãos agora movem 5–12 px por quadro);
      nas outras cenas a métrica é dominada pelo movimento de câmera e ficou igual (S1 25/24 · S2 264/300 · S3 464/547 ·
      S4 451/432 · S5 147/151 · S6 451/443 · S7 664/772 px de mediana) · arestas: `out/stills/ssaa/theater-v1-vs-v2.png`
      (3 quadros consecutivos, v1 em cima, v2 embaixo) · folha `petra-sheet.png` (33 q) regenerada e conferida · capa
      `petra-thumbnail.png` (507 089 B) regenerada · storyboard `s1..s8.png` + `storyboard-sheet.png` regenerados (quadros
      300 · 530 · 800 · 1230 · 1545 · 1830 · 2270 · 2440) · poster do preview regenerado (quadro 2440)
- [x] Docs (README, status, roteiro, README raiz) · commit local (sem push) · preview 3013 serve a v2 (HTTP 200/206)

## Ajustes v3 (2026-12-07) — "janelas" flutuantes, terremoto close a close, trincheira em detalhe
- [x] Pedido: *artefatos visuais em 0:35 e 0:59 ("janelas")* · *0:50 teatro com "janelas flutuantes"* · *a cena do terremoto deve
      focalizar o que foi destruído (Templo, teatro, rua) em vez de plano geral* · *1:27 escavação: foco na trincheira e mais
      detalhes*
- [x] Diagnóstico (`out/stills/`, `/tmp/user-artifacts.png`, `/tmp/niches.png`, `/tmp/zoom-1052-1770.png`, probes `small-probe.ts`):
      (a) 0:50 — três caixas escuras de 4 m de fundo (nichos) soltas no ar à frente da parede do teatro; (b) 0:35/0:59 — as
      fachadas pequenas de `Cliffs.tsx` nasciam por cima do Tesouro e dos Túmulos Reais (sem porta nem frontão: retângulos
      chapados); (c) dois segmentos da parede sul com endpoints trocados; (d) S7 — closes curtos e desalinhados da narração
      (chaves fixas 112/159/189 vs W9/W10/W11 = 153/174/199; `W()` é 0-based), laje do Qasr suspensa (`Piece` limita a queda a
      60 % da altura), anoitecer 0,7 deixando os closes cinza; (e) S8 — voo final `plazaHighWest → finalEast` sobre os topos
      dos maciços do Siq (~10 quadros só de areia, trincheira ilegível), piso da praça tapando o furo da trincheira, trincheira
      rasa; (f) `ruin.on` terminava antes de a câmera chegar à rua
- [x] Correções: `City.tsx` (túmulos do teatro como fachadas rupestres na parede do fundo, `Piece fall`, fiadas do Qasr caindo
      bloco a bloco, entulho do frons, trilha `ruin.street`, orquestra do teatro livre de casas), `Cliffs.tsx` (`EXCLUDE`,
      porta + frontão nas fachadas pequenas, `rectWithHoles`, parede sul), `Today.tsx` (trincheira 2,6 m real), `People.tsx`
      (6 arqueólogos), `utils/camera.ts` (tremor na pose), `Scene05/07/08` (pinos/rótulos), `siteConstants.ts`
      (`TRENCH_*`, `TOMB_CUT`), `camera-probe.ts` (acusa câmera a < 10 m do topo de um maciço)
- [x] `gen-plan-petra.py`: cams S7 (112 → W9 → W10+1 → W11+1 → 268 → W21−6 → W26 → W26+1) e S8 (… 296 close → 310 planta →
      W25 CORTE → finalEast), trilha `ruin.street` (196→262), `night.amount` 0 → 0,5 → 0,75 → 0, stone-crash em W7/W10+1/W11+1;
      `validate_plan.py` OK · `sync-plan.py` · `tsc`/`eslint` verdes · `camera-probe 2700`: 0 quadros em rocha, 0 baixos
- [x] Stills 0,5× (S4 1026–1058 · S5 1230/1500/1560 · S6 1770/1775/1830 · S7 2000–2300 · S8 2590–2690) e 1× (1050, 1770,
      2630, 2655) conferidos: sem janelas flutuantes; Qasr desabando com a laje caindo; teatro quase frontal com entulho;
      rua com as colunas tombando; trincheira em close (contador 582.550 e pin legíveis) e em planta; corte para Wadi Musa
- [x] Render v3 completo 2700 q (concurrency 1, **10 816 s = 180 min, 4,01 s/q**) → `out/petra-raw-v3.mp4` (52 013 287 B)
      → `loudnorm.py` (medido −17,35 LUFS / −2,82 dBTP) → `out/petra.mp4` **90,01 s · 2700 q · 1080×1920 · −14,0 LUFS ·
      LRA 3,1 LU · pico −1,46 dBFS · 0 amostras ≥ −0,1 dBFS · 51 946 588 B**
- [x] QC v3: `check-audio.py` 44 ready / 0 faltando · `audiocheck.py` pico por segundo ≤ −1,5 dBFS · `flicker-probe` na S8
      (2652–2672): corte limpo f2657→2658 (média 102), A→B→A 81–458 px (ruído); nos closes da S7 as diferenças grandes
      (média 12–79) são o tremor do terremoto na pose + blocos caindo, não piscar · folha `petra-sheet.png` (38 q: 31-chave
      + 7 cortes, com os closes TEMPLO/TEATRO/RUA DESABA e a trincheira em médio/close/planta) · capa `petra-thumbnail.png`
      (504 669 B) · storyboard `s1..s8.png` + `storyboard-sheet.png` (671 231 B) regenerados · preview 3013 serve a v3 (200,
      51 946 588 B; 206 em range)
- [x] Docs (README, status, roteiro, README raiz) · commit local (sem push) · resposta

## Ajustes v4 (2026-12-08) — mais detalhe: pedágio, represa com andaimes, entalhe, Qasr e teatro
- [x] Pedido: *S2 portão/pedágio detalhado* · *S3 represa com andaimes e contexto de enchente* · *S4/S6 entalhe mais detalhado* ·
      *S5 Qasr/teatro* · *corrigir a rocha "na frente dos trabalhadores" no entalhe* · manter estilo e pipeline
- [x] Narração s2–s5 reescrita e regerada com a mesma voz (`voice-04`): **306 palavras** (v3 218), 8 falas de
      28/41/61/45/51/23/29/28 palavras, `vo.json` = 123,48 s → vídeo **124 s / 3720 quadros**, cortes
      **0 · 390 · 828 · 1522 · 2084 · 2629 · 2951 · 3350 · 3720**; `timing.ts` 124 s; `music.py` regerada (124 s, mesma grade)
- [x] `gen-plan-petra.py` → 3720 q · 32 badges · `validate_plan.py` OK (continuidade de câmera entre cenas, chaves crescentes,
      legendas dentro da cena) · `sync-plan.py` · `tsc`/`eslint` verdes
- [x] Artefato do entalhe corrigido: o tholos furava a laje do 2º pavimento e a rocha aparecia "na frente dos trabalhadores" →
      decorativos do `Facade.tsx` com `dz` próprio
- [x] S2: portão detalhado no `Siq.tsx` (torres com ameias, barreira que sobe em `gate.open` W37→W40, mesa do cobrador, guardas) +
      três planos (`gateWide` 200/84/8 · `gateClose` 120/84/6 · `gateLow` 60/80/3) + caravana mais compacta (`k*0.02`) e com
      `progress` adiantado; badge VALE ESCONDIDO termina em W23
- [x] S3: represa com andaimes (`scaffoldItems`: pranchas a cada 2,6 m + montantes/diagonais), costelas de madeira no túnel
      (a cada 9 m), canal/tubos, 200 cisternas; `floodWide` elevada (26 → 34) e cams reescritas → `camera-probe.ts`: **0 quadros em
      rocha** (1 aviso baixo em f899). O plano do túnel ficou na represa com a água baixando (a boca, no Wadi Mudhlim, está sob o
      terreno: 3 tentativas de câmera — dentro, de lado e na boca — mostraram só rocha/terreno)
- [x] S4: entalhe em três passos (silhueta → molduras → detalhes), badges/pins/counters reancorados na fala nova
      (`Scene04.tsx`), `tesouroLow` 84/68/7
- [x] S5: Qasr com pódio de degraus + cordas e cunhas, teatro com frons scaenae, pins/counter reancorados (`Scene05.tsx`)
- [x] Stills de conferência (0,5×): f500/700/800 (portão + caravana), f950–1480 (enchente/andaimes/túnel/canal/cisternas),
      f1650–2450 (entalhe/Qasr/teatro) — sheets `/tmp/v4f…v4n.png`
- [x] `Root.tsx` `THUMB_FRAME` 1330 → 1780 · `delivery-sheet.py` e `storyboard-sheet.py` com os cortes v4 · `preview-mp4.mjs` 124 s
- [x] Render v4 completo 3720 q (concurrency 1, **14 950 s = 4,03 s/q**) → `out/petra-raw-v4.mp4`
- [x] QC do 1º render: dois planos ruins — o do túnel (a câmera de dentro via só a lâmina de água; a boca do túnel, no Wadi
      Mudhlim, está sob o terreno) e o close da parede de cena (a câmera ficava atrás do frons) → túnel na represa com a água
      baixando + `theatreFront` do lado da cavea; **re-render só de S3 (828–1521) e S5 (2084–2628)** e emenda por cópia de
      fluxo (`petra-raw-v4b.mp4`, áudio original intacto, crf 16)
- [x] `loudnorm.py` → `out/petra.mp4` **124,01 s · 3720 q · −14,0 LUFS · LRA 3,2 LU · pico −1,40 dBFS · 73,7 MB** ·
      `audiocheck.py` 0 amostras ≥ −0,1 dBFS · `check-audio.py` 44 ready / 0 faltando · folha de entrega (42 q) · capa · storyboard
- [x] Docs (README, status, roteiro, README raiz) · commit local (sem push)

## Entregas
`out/petra.mp4` (v4) · `out/petra-sheet.png` · `out/petra-thumbnail.png` · `out/petra-raw-v4b.mp4` (render v4 com S3/S5 corrigidas) ·
`out/petra-raw-v4.mp4` (1º render v4) · `storyboard/storyboard-sheet.png` ·
`out/petra-v3.mp4` (final da v3, arquivado) · `out/petra-raw-v3.mp4` (render v3 cru) ·
`out/petra-v2.mp4` (final da v2, arquivado) · `out/petra-raw-v2.mp4` (render v2 cru) · `out/petra-v1.mp4` (final da v1, arquivado) ·
`out/petra-raw.mp4` (render v1 cru, com a caravana na S8)

## Pendências / observações
- A v2 é um render completo do zero (sem emendas): `out/petra-raw-v2.mp4` reproduz o final antes do loudnorm.
- Tempos por palavra da VO estimados (alinhamento local, não forçado) — declarado no README e em `roteiro.md` §5.2.
- A v3 é um render completo do zero (S1–S3 mudam com as fachadas pequenas de porta + frontão e a parede sul corrigida).
- Itens visuais conhecidos (não bloqueiam): o painel de corte "FACHADA = ROCHA" (S7) cobre a base do paredão por ~2 s (as
  fachadas ficam na metade de cima); o rótulo "INTACTAS HÁ 2 MIL ANOS" fica colado sob o badge; a laje do topo do Qasr, ao cair,
  fica levemente inclinada sobre as fiadas que restaram (lê-se como laje tombando); a transição S1→S2 é um corte de 6 quadros
  por cima das paredes do Siq (acima de 80 m, sem cruzar rocha); a S4 abre com a pose final da S3 (chão do vale) e um whip de
  6 quadros até o Tesouro.
