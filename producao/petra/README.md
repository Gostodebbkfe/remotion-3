# Vídeo 7 — Petra: como foi construída (e por que ela ainda está de pé)

Short vertical 1080×1920 · 124 s (3720 quadros) · 30 fps · pt-BR · Remotion + React Three Fiber (diorama low-poly).
Mesmo motor e processo dos vídeos 2–6 (`producao/torre-eiffel`, `chichen-itza`, `cristo-redentor-2`, `muralha-da-china-2`, `coliseu`).

**Status: FASE 2 ENTREGUE — v4 (2026-12-08, ajustes: portão do pedágio detalhado, represa com andaimes, túnel de dentro,
entalhe em três passos, Qasr com pódio e teatro com parede de cena; narração reescrita — 306 palavras, 124 s)**.
Entregas em `out/`:
- `petra.mp4` — vídeo final v4 (124,01 s · 3720 q · 1080×1920 · H.264 + AAC 48 kHz estéreo · −14,0 LUFS · LRA 3,2 LU ·
  pico −1,40 dBFS · 0 amostras ≥ −0,1 dBFS · 73,7 MB)
- `petra-sheet.png` — folha de entrega (quadros-chave + 7 cortes, com timecodes e cena; `scripts/delivery-sheet.py`)
- `petra-thumbnail.png` — capa (composição `Thumbnail`: o Tesouro de frente, 157 m, fachada inteira com a urna, abaixo do selo
  e acima do título)
- `petra-raw-v4.mp4` — render v4 cru (S1/S2/S4/S6/S7/S8); `petra-raw-v4b.mp4` = o mesmo com S3 e S5 re-renderizadas depois do QC
  (emenda por cópia de fluxo, áudio original intacto) e normalizado em `petra.mp4` (`petra-raw-v3.mp4`, `-v2`, `-v1` = renders anteriores crus;
  `petra-v3.mp4`/`-v2`/`-v1` = finais anteriores, arquivados)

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

## Ajustes v4 (2026-12-08) — mais detalhe no pedágio, na represa, no entalhe e na cidade
Pedido: *narrar e mostrar o pedágio no portão, a represa com andaimes e o contexto de enchente, o entalhe de cima para baixo sem
andaimes em mais detalhe, o Qasr al-Bint e o teatro*; manter estilo e pipeline.
- **Narração reescrita (s2–s5)** com a mesma voz (`voice-04`): **306 palavras** (v3: 218), `vo.json` = 123,48 s, vídeo **124 s /
  3720 quadros**. Novos cortes **0 · 390 · 828 · 1522 · 2084 · 2629 · 2951 · 3350 · 3720** (390/438/694/562/545/322/399/370 q);
  todas as âncoras continuam por palavra real (`W("sN", i)`), e o `validate_plan.py` segue verde (continuidade de câmera, chaves
  crescentes, legendas dentro da cena).
- **S2 — o pedágio no portão:** `Siq.tsx` ganhou um portão detalhado (duas torres de pedra com ameias, barreira de madeira que
  **sobe** em "a passagem se abre" (`gate.open`, W37→W40), mesa do cobrador, guardas e a caravana parada no vão). Três planos
  encadeados: `gateWide` (200 m) → `gateClose` (120 m, barreira e mesa) → `gateLow` (60 m, no vão, com a caravana passando).
- **S3 — a enchente e a represa com andaimes:** plano geral do wadi sob chuva com a enxurrada descendo o leito (`floodWide`,
  elevada para não furar os maciços — `camera-probe.ts`: **0 quadros em rocha**), represa de 13 m erguida bloco a bloco **sobre
  andaimes de madeira** (`scaffoldItems`: pranchas a cada 2,6 m, montantes e diagonais, operários em dupla), o **túnel Al-Mudhlim**
  (costelas de madeira a cada 9 m no tubo escavado; a boca do túnel ficou sob o terreno do Wadi Mudhlim, então o plano do túnel é
  o da represa com a água baixando — o desvio — com o selo e o pin do túnel), canal coberto, tubos de cerâmica e o plano das
  200 cisternas.
- **S4 — o entalhe em três passos:** a fachada nasce **silhueta → molduras → detalhes** (três trilhas de carve encadeadas), com os
  operários em pé na mureta de rocha não cortada; badges e pins reancorados na fala nova; o artefato "rocha na frente dos
  trabalhadores" (tholos furando a laje) foi corrigido no `Facade.tsx` (decorativos com `dz` próprio).
- **S5 — Qasr e teatro:** o Qasr al-Bint sobe **sobre um pódio de degraus**, com cordas e cunhas erguendo os blocos; o teatro ganhou
  a **frons scaenae** (parede de cena em alvenaria com colunas e nichos) e o contador de fileiras reancorado em "quarenta e cinco".
- **Câmera e continuidade:** `caravan.progress` adiantada (0,45 → 0,88 até W7; 0,94 até W17; 0,96 até W37) e espaçamento da
  caravana fechado (`k*0.035` → `k*0.02`) para o trem caber no vão do portão; `gateLow` a 60 m; `THUMB_FRAME` 1330 → **1780**
  (a capa passa a ser o Tesouro já entalhado, com o tholos e a urna).
- **QC:** `camera-probe.ts` 0 quadros em rocha (1 aviso baixo em f899, a < 10 m do topo); `check-audio.py` 44 ready / 0 faltando;
  `music.py` regerada para **124 s** (mesmo corte de acordes por palavra).

## Ajustes v2 (2026-12-07) — trabalhadores detalhados e fim do "piscar"
Pedido: *"dê mais detalhes aos trabalhadores"* e *"artefatos visuais que ficam piscando a textura do vídeo"*.
- **Trabalhadores** — `src/components/Worker.tsx` (novo; o `Figure.tsx` do motor fica intocado e o `People.tsx` passou a
  montar as cenas com `WorkerPose`, que estende a mesma pose). Mesma escala (0,7 u = 1,75 m) e convenções do Figure; peças
  novas: túnica até o joelho com cinto e nó, faixa a tiracolo (cor 2 do esquema), mangas curtas com antebraço e mão em pele,
  cabelo e barba (4 tons), **lenço de cabeça com ponta solta atrás e cordão** (ou turbante, ou chapéu de aba/cartola), sandálias,
  **maço de madeira** e **cesto na cabeça** além das ferramentas/cargas do Figure (martelo de pedra, ponteira, vara, tábua,
  embrulho de pano na mão, bloco com alça, cesto nas costas). Cenas: operários da represa em duplas de maço e ponteira (+ vara
  e cesto), entalhadores da banqueta com a ponteira na direita e o maço batendo na esquerda, carregadores do pátio despidos com
  tanga e lenço/cabelo, 10 operários ao redor do Qasr (maço + ponteira, marteladores, tábua de nivelar, cesto) e 4 carregadores
  na rua (bloco, cesto nas costas, **cesto na cabeça com o braço levantado**), moradores saindo com blocos/cestos/embrulhos,
  turistas com chapéu de aba em 1/4, barba em metade e bolsa em 1/4 (sem faixa), **6 arqueólogos** na trincheira (3 agachados
  com ponteira e maço, 2 com tábua/maço, 1 em pé anotando), condutores da caravana de lenço e vara.
  Dois defeitos do Figure que o Worker elimina: as cores por instância eram fixadas no 1º quadro (quando o número de figuras
  mudava, com grupos ligando/desligando, as novas saíam **brancas** — era o que se via ao redor do Qasr na v1); e a malha
  instanciada era cortada por frustum com uma esfera de contenção calculada uma vez (figuras longe do centro podiam sumir e
  reaparecer) → `frustumCulled={false}`.
- **Piscar — diagnóstico** (`scripts/flicker-probe.py`, novo: quadros exatos por índice, diferenças A→B e A→B→A, folha em
  `out/stills/flicker-<f>.png`; mais `out/stills/ssaa/mask-*.png`): (a) a **poeira da erosão** do Tesouro (S7/S8) eram 36
  quadrados de 0,5 u (~20 px) que caíam 2,5–5 u (~100–200 px) por quadro e recomeçavam no topo — lia-se como dezenas de pontos
  brancos piscando sobre a fachada (f2552→2553: 15 872 px trocando); (b) **arestas finas** (fileiras do teatro, colunas,
  estratos, gradis, gente) com menos de 1 px mudavam de cor a cada quadro com a câmera em movimento (MSAA 4× a 1× resolve só
  4 níveis de cobertura); (c) figuras brancas/cortadas (acima); (d) os riscos de chuva da S3 reapareciam no topo já dentro do
  quadro. Sombras e z-fighting foram descartados (câmera de sombra estática; faces limpas nos quadros examinados).
- **Correções**: `Today.tsx` — 64 grãos de 0,16 u descendo 36 u a 0,12–0,30 u por quadro (5–12 px: o olho acompanha),
  encolhendo nas pontas do percurso e balançando; `Atmosphere.tsx` — percurso da chuva de −170 a 1930 px (nunca aparece no
  quadro ao reiniciar); `SsaaCanvas.tsx` (novo) — o canvas 3D é desenhado em **2× (2160×3840, sem MSAA)** e reduzido 2:1 pela
  composição do navegador (filtro 2×2 = 4 subamostras por pixel em grade fina): arestas de 0,5 px passam a ter cobertura
  estável; custo de render igual ao da v1 (2× + MSAA 4× = 16 amostras ficou ~4× mais lento no SwiftShader). `MainSequence` e
  `Thumbnail` usam o `SsaaCanvas`.
- Medições antes/depois, loudness e tamanho: ver `production-status.md` (secção "Ajustes v2"): render 187 min (4,16 s/q), final
  −14,0 LUFS · pico −1,36 dBFS · 50,6 MB; poeira do Tesouro f2553 A→B→A 15 872 → 1 021 px.

## Ajustes v3 (2026-12-07) — "janelas" flutuantes, terremoto close a close, trincheira em detalhe
Pedido: *artefatos visuais em 0:35 e 0:59 ("janelas")*, *0:50 teatro com "janelas flutuantes"*, *a cena do terremoto deve
focalizar o que foi destruído (Templo, teatro, rua) em vez do plano geral*, *1:27 escavação: foco na trincheira e mais detalhes*.
- **Diagnóstico**: (a) os três túmulos antigos que o teatro atingiu (S5, 0:50) eram três caixas escuras de 4 m de fundo
  soltas no ar à frente da parede da reentrância; (b) as fachadas pequenas de `Cliffs.tsx` nasciam em qualquer ponto dos
  paredões — inclusive dentro do Tesouro (0:35) e dos Túmulos Reais Seda/Coríntio/Palácio (0:59) — e eram retângulos chapados
  sem porta nem frontão; (c) dois segmentos da parede sul do vale tinham os endpoints trocados (o trecho leste atravessava a
  reentrância do teatro); (d) na S7 os três closes eram curtos e **desalinhados da narração** (chaves fixas 112/159/189 contra
  "Templo, teatro, rua" em W9/W10/W11 = 153/174/199 — `W()` é 0-based), a laje do topo do Qasr ficava **suspensa no ar**
  (a `Piece` limita a queda a 60 % da própria altura) e o anoitecer a 0,7 deixava os closes cinza; (e) na S8 o voo final
  (`plazaHighWest → finalEast`) atravessava os topos dos maciços do Siq — ~10 quadros só de areia e a trincheira ilegível; o
  piso da praça tapava o buraco da trincheira (só o `groundGeo` tinha o furo); a trincheira era uma caixa rasa.
- **Correções 3D** — `City.tsx`: túmulos do teatro como fachadas rupestres na parede do fundo (z = 326, acima da cavea:
  moldura, recesso, porta, frontão — `TOMB_CUT`); `Piece` ganhou `fall` (a laje do Qasr cai junto com o bloco de baixo); as
  três fiadas de cima do Qasr se soltam bloco a bloco em instantes aleatórios; entulho do frons scaenae (70 blocos que
  crescem com a ruína); **trilha própria `ruin.street`** para as colunas da rua (cada uma tomba num instante aleatório dentro
  do close — antes a onda terminava antes de a câmera chegar); casas de taipa fora da orquestra do teatro. `Cliffs.tsx`:
  `EXCLUDE` (zonas das fachadas monumentais, onde nenhuma fachada pequena nasce), fachadas pequenas com **porta + frontão**
  (pedimento) e recesso em brasa no destaque da S6, `rectWithHoles` (o piso da praça também recebe o furo da trincheira),
  parede sul corrigida (leste −80 → −138, oeste −262 → −560). `Today.tsx`: trincheira com **profundidade real de 2,6 m**
  (`TRENCH_DEPTH`), paredes estratigráficas, estacas de 1,2 m, cordéis a 0,95 m, achados no piso. `People.tsx`: 6 arqueólogos
  dentro da trincheira. `utils/camera.ts`: o **tremor do terremoto** entrou na pose (posição e alvo deslocados juntos,
  amplitude 0,8–4 m ∝ distância) — antes o `<group>` do mundo tremia e os rótulos 2D, não.
- **Câmeras S7** (cortes **sobre a palavra** que nomeia o que cai): vale do nordeste (0–56) → centro da cidade com o tremor
  (70–106) → close do **Qasr al-Bint** desabando (112 → W9/W10: "quase metade rui. Templo,") → CORTE no "teatro" para o
  **frons scaenae** caindo (W10+1 → W11, quase frontal a 70 m; a rua fica fora do quadro) → CORTE no "rua:" para as
  **colunas tombando** (W11+1 → 268) → paredão intacto sob a lua (W21−6 → W26) → Saída pelo Siq (W26+1). Rótulos 2D
  "TEMPLO / TEATRO / RUA DESABA" ancorados em cada objeto, cada um visível só no seu close. Anoitecer a 0,5 nos closes e
  0,75 só no paredão (sob a lua).
- **Câmeras S8**: Tesouro de frente (0 → W18) → corte para a trincheira em "quase seiscentas" (W19+1): plano médio de
  ENE → arco e push-in até o close (296) → **sobe em vertical até a planta da escavação** (310–320, 68 m, a trincheira
  inteira no quadro) → **CORTE** no "Agora" (W25) para o plano final de Wadi Musa. Sem whip: qualquer voo até o planalto
  leste mostra só topos de maciço.
- **Stills 0,5× e 1× conferidos**: f1500/1560 teatro sem nichos; f1770/1775 Túmulos Reais com fachadas pequenas de
  porta + frontão; f1050 (0:35) e f300 sem fachadas intrusas; S7 f2060–2216 (os três closes e os cortes); S8 f2630 close
  com contador/pin legíveis, f2655 planta da trincheira, f2664 → Wadi Musa; `camera-probe` (agora também acusa câmera a
  < 10 m do topo de um maciço): 0 quadros em rocha.
- Medições: render completo 2700 q (concurrency 1) em **10 816 s = 180 min (4,01 s/q)** → `out/petra-raw-v3.mp4` (52,0 MB) →
  `loudnorm.py` → `out/petra.mp4` **90,01 s · −14,0 LUFS · LRA 3,1 LU · pico −1,46 dBFS · 0 amostras ≥ −0,1 dBFS ·
  51 946 588 B**; `check-audio.py` 44 ready / 0 faltando; `flicker-probe` no fim da S8 (2652–2672): corte limpo em f2657→2658
  (diferença média 102) e sem A→B→A acima do ruído (81–458 px); folha `petra-sheet.png` (38 q), capa, storyboard e poster
  regenerados. Detalhes em `production-status.md` (secção "Ajustes v3").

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
  `Caravan`, `People` (represa, bancada, rua, moradores, êxodo, turistas, arqueólogos) com `Worker` (trabalhadores detalhados;
  `Figure` do motor sem uso), `Today` (Wadi Musa, centro de visitantes, trincheira, erosão), `World` (liga trilhas → props), `WorldLabel` (rótulo 2D ancorado em 3D), `Lighting` (dia/dourado/
  tempestade/noite/manhã), `Atmosphere`, `Background`, `Instanced`, `SsaaCanvas` (canvas 3D 2×), `CameraController`/`utils/camera.ts` (`orbit`, `cameraPoseAt`,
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
- Render: `source scripts/chromium-env.sh && node scripts/render.mjs out/petra-raw-v3.mp4 --concurrency=1` (processo em segundo
  plano; ~187 min com o canvas 2×, 4,16 s/q; durante o render não rode stills/thumbnail)
- Piscar: `HOME=/home/user python3 scripts/flicker-probe.py out/petra.mp4 <f0> <f1> [x0 y0 x1 y1]` → diferenças quadro a quadro
  (A→B e A→B→A) e folha `out/stills/flicker-<f0>.png` (quadros exatos por índice; `-ss` antes de `-i` não serve)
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
