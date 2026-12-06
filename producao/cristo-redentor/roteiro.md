# Roteiro — Como ergueram o Cristo Redentor? (Short 90 s)

> Versão v1 — Fase 1 (planejamento). Convenção de timestamps MM:SS:FF a 30 fps; quadros em intervalo
> semiaberto [início, fim); 90 s = 2700 frames (0–2699). Status: **AGUARDANDO APROVAÇÃO** — nenhum código
> final, áudio ou render foi produzido ainda. Os tempos abaixo são estimativas até existir a narração real.

## 1. Briefing de produção

- **Tema/recorte:** como o Cristo Redentor foi construído no topo do Corcovado — a cadeia de problemas de
  engenharia que moldou o monumento: acesso ao pico → legibilidade da silhueta a 700 m → braços sobre o
  vazio (concreto armado) → rosto e mãos em gesso vindos de Paris → pele em mosaico de pedra-sabão → raios,
  para-raios e restauração. Fatos: estátua de 30 m, pedestal de 8 m (38 m no total), braços de 28 m,
  inaugurada em 12/10/1931; projeto de Heitor da Silva Costa, escultura de Paul Landowski (rosto de
  Gheorghe Leonida), desenho final de Carlos Oswald.
- **Público/objetivo:** leigo, brasileiro; entender por que o Cristo tem a forma e os materiais que tem —
  cada "problema" explica uma decisão visível no monumento.
- **Formato:** 90 s, 1080 × 1920 (9:16), 30 fps, 2700 frames, pt-BR. Narração masculina ou feminina ágil,
  curiosa, em segunda pessoa ("Você quer erguer…").
- **Sistema construído diante do espectador:** um único diorama persistente do Morro do Corcovado (baía,
  cidade e trilho na base; platô de granito no topo). A estátua é montada peça a peça sobre esse platô:
  silhueta-projeto → silhueta simplificada → esqueleto de concreto armado → moldes de gesso → casca cinza →
  mosaico de pedra-sabão → para-raios e restauro → monumento completo.
- **Direção de arte:** 3D low-poly, materiais foscos (`flatShading`), luz de fim de tarde. Mata Atlântica em
  verdes profundos, granito cinza-rosado, baía azul, pedra-sabão creme-esverdeada, gesso branco, concreto
  cinza-chumbo, silhuetas-projeto em ciano translúcido, tempestade em cinza-chumbo. Problema = vermelho + ✖,
  solução = verde + ✔, termo = azul + ℹ, pergunta = amarelo + ❓.
- **Escala (declarada):** estátua em escala relativa real (1 u3d = 3,75 m: figura 8 u3d, pedestal 2,1 u3d,
  braços 7,5 u3d, platô ≈ 4 u3d de largura). A altura do morro (710 m) é **esquematizada** em 20 u3d para
  caber no diorama — dito no texto de produção, sem afirmar escala no vídeo. Os triângulos do mosaico são
  representados em ≈ 0,12 u3d (na realidade têm 3 cm) — abstração esquemática para leitura em celular.
- **TTS planejado:** síntese de voz pt-BR do próprio ambiente (ferramenta integrada, sem custo declarado;
  a voz é escolhida pelo usuário numa audição de dois candidatos). Alternativa: ElevenLabs
  (`eleven_multilingual_v2`, voz "Liam" ou "Brian", speed ≤ 1,12) **somente** se o usuário fornecer a chave e
  autorizar — vantagem: timestamps reais por palavra. edge-tts está fora por restrição de rede do sandbox.

## 2. Tabela cronológica

| Timestamp (Início - Fim) | Quadro (Frame Inicial - Final a 30 fps) | Narração (Locução TTS) | Descrição da Cena & Câmera | Props & Elementos 3D/2D | Animações & Transições (Remotion Props / Spring / Interpolate) | Badges & Textos (Highlights) |
| --- | --- | --- | --- | --- | --- | --- |
| 00:00:00 – 00:08:15 | 0 – 255 | Você quer erguer uma estátua de 30 metros no topo de um morro de 710 metros. Parece que basta esculpir e subir. | Plano aberto do diorama: Corcovado low-poly coberto de mata, platô de granito no topo, baía e cidade na base, nuvens a meia altura; silhueta ciano translúcida da estátua "brota" no platô já no frame 0. Dolly-in contínuo com deriva: orbit([0,14,0], d 110, az 32°, el 12°) → orbit([0,16,0], 80, 30°, 12°) em 3,5 s → orbit([0,22,0], 52, 28°, 8°) no fim. | mountain, plateau, city (baía + quarteirões + Pão de Açúcar ao fundo), clouds, railway/train parados na base, ghost (silhueta braços abertos). Fundo: céu por altura da câmera. | `ghost.opacity` spring 0→1 (local −6→36, damping 12); `ghost.scale` spring 0,92→1 (−6→50); `clouds.drift` interpolate 0→1 u3d (0→255, linear). | ❓ COMO ERGUER 30 METROS? (warning, icon "?", entra em W(s1,2)="erguer", sai em 249). Legenda: VOCÊ QUER ERGUER / UMA ESTÁTUA DE 30 / METROS NO TOPO DE / UM MORRO DE 710 / METROS. PARECE / QUE BASTA / ESCULPIR E SUBIR. Destaques: ESTÁTUA, 30, METROS, 710, MORRO. |
| 00:08:15 – 00:20:00 | 255 – 600 | Só que o pico é estreito, cercado de mata, sem estrada. A solução já existia: o Trem do Corcovado, de cremalheira, subindo a serra desde 1884. Foi ele que levou as peças. | Do platô a câmera mergulha a encosta até o trilho (orbit([7,9.5,5], 22, 50°, 12°) em 1,6 s); tracking lateral acompanhando o trem que sobe (az 50°→42°); chega à estação do topo (orbit([2.4,19.5,1.4], 17, 38°, 18°)) quando os vagões carregados param; termina em orbit([2.0,20.5,1.0], 15, 30°, 20°). | railway (trilho + cremalheira em zigue-zague na encosta frontal-direita, curva CatmullRom), train (locomotiva + 2 vagões com peças embrulhadas), estação/plataforma do topo, mountain, plateau, city, ghost (esmaece no fim). | `train.progress` interpolate 0→1 (0-1) de W(s2,16)="Trem" a s(9,6), easing soft (posição na curva do trilho; rodas giram por progresso); `railway.glow` interpolate 0→1 em W(s2,20)="cremalheira"→+12 e 1→0 em end−s(1,0)→end−s(0,3); `ghost.opacity` interpolate 1→0 (end−12→end). | ✖ SEM ESTRADA ATÉ O PICO (entra W(s2,5)="estreito", sai W(s2,16)−3) → ✔ TREM DO CORCOVADO · 1884 (subtítulo "Foi ele que levou as peças", entra W(s2,16), sai end−4). Rótulos 2D ancorados: "CREMALHEIRA" no trilho (W(s2,20)→end−s(1)); "ESTAÇÃO · 700 m" na plataforma (s(9,6)→end). Destaques: PICO, ESTREITO, MATA, ESTRADA, TREM, CORCOVADO, CREMALHEIRA, 1884, PEÇAS. |
| 00:20:00 – 00:32:00 | 600 – 960 | E como fazer uma figura que a cidade reconheça de baixo? O projeto original tinha cruz, globo e coração. Mas detalhe some de longe. Então o desenho se simplificou: braços abertos, 28 metros. | Do topo a câmera desce a encosta e olha para cima, contra o céu (orbit([0,24,0], 50, 0°, −10°) em 1,3 s); a cidade aparece pequena na base. A silhueta do projeto original (Cristo com cruz, globo e coração) surge sobre o platô; em "some" os detalhes encolhem e ela esmaece; em "simplificou" nasce a silhueta de braços abertos. Órbita lenta: az 0°→20°, el −10°→−4°, d 50→42. | ghostOriginal (cruz + globo + coração em ciano), ghost (braços abertos), mountain, plateau, city/sea, Pão de Açúcar, clouds. | `ghostOriginal.opacity` spring 0→1 (s(0,8)→s(2,2)); `ghostOriginal.detail` interpolate 1→0,3 (W(s3,21)→W(s3,24)); `ghostOriginal.opacity` interpolate 1→0 (W(s3,21)="some"→W(s3,28)="simplificou"); `ghost.opacity` interpolate 0→1 (W(s3,29)="braços"→min(W(s3,31)+6, end−4)); `ghost.scale` spring 0,92→1 (W(s3,29)→min(+30, end−2)). | ✖ DETALHE SOME DE LONGE (entra W(s3,21), sai W(s3,29)−3) → ✔ BRAÇOS ABERTOS · 28 M (subtítulo "Art déco · desenho simplificado", entra W(s3,29), sai end−4). Rótulos: "PROJETO ORIGINAL · CRUZ, GLOBO, CORAÇÃO" (s(2,2)→W(s3,21)); "28 m" entre as mãos (W(s3,31)="28"→end). Destaques: CRUZ, GLOBO, CORAÇÃO, DETALHE, LONGE, SIMPLIFICOU, BRAÇOS, ABERTOS, 28, METROS. |
| 00:32:00 – 00:44:00 | 960 – 1320 | Só que braços abertos ficam sobre o vazio! A base do pico tem 15 metros, menos da metade do necessário. Heitor da Silva Costa respondeu com concreto armado: um esqueleto fincado na rocha. | Corte transversal: a metade frontal do morro some (plano de corte z=0) revelando a seção do platô de granito e a silhueta translúcida (orbit([0,24,0], 46, 0°, 2°) em 1,5 s). Linhas de cota: "15 m" na largura do platô e "28 m" entre as mãos — os braços passam da borda. Em "respondeu com concreto armado" a câmera aproxima (d 46→34, az 0°→10°) enquanto o esqueleto interno surge — mostrar antes de nomear: fundação na rocha, coluna vertical sobe, duas vigas se estendem até as mãos; o badge nomeia o material em "concreto". Termina derivando para o braço direito/estação (orbit([1.6,24,1.0], 18, 30°, 10°)). | cut (metade frontal do morro, opacidade controlada), plateau em seção (granito), measure (2 cotas 3D + rótulos 2D), skeleton (fundação + coluna + 2 vigas + nervuras), ghost (translúcido → some), railway/train parados no topo, city. | `cut.reveal` interpolate 0→1 (0→s(1,5)) e 1→0 (end−s(1,0)→end); `measure.span` interpolate 0→1 (W(s4,2)="braços"→+24); `measure.base` interpolate 0→1 (W(s4,13)="15"→+14); `measure.*` 1→0 (W(s4,26)="concreto"→+12); `ghost.opacity` 1→0,35 (W(s4,26)→+s(0,8)) e 0,35→0 (end−s(0,75)→end−6); `skeleton.anchor` interpolate 0→1 (W(s4,24)="respondeu"→+14); `skeleton.spine` interpolate 0→1 (W(s4,24)+6→min(W(s4,24)+s(2,2), end−20)); `skeleton.arms` interpolate 0→1 (min(W(s4,24)+s(1,2), end−40)→end−s(0,3)). | ✖ BRAÇOS SOBRE O VÁCIO (entra W(s4,7)="vazio", sai W(s4,26)−3) → ✔ CONCRETO ARMADO (subtítulo "Heitor da Silva Costa", entra W(s4,26), sai end−4). Rótulos: "15 m · BASE DO PICO" (W(s4,13)→W(s4,26)+6); "28 m · BRAÇOS" (W(s4,2)+20→W(s4,26)+6); "ESQUELETO DE CONCRETO" (W(s4,26)="concreto"→end); "FINCADO NA ROCHA" (W(s4,30)="fincado"→end). Destaques: VÁCIO, BASE, PICO, 15, METROS, METADE, NECESSÁRIO, HEITOR, SILVA, COSTA, CONCRETO, ARMADO, ESQUELETO, FINCADO, ROCHA. |
| 00:44:00 – 00:54:15 | 1320 – 1635 | Rosto e mãos: detalhe demais para modelar ali. Paul Landowski fez em Paris moldes de gesso em tamanho real. Subiram de trem e serviram de forma para o concreto. | Estação do topo: os vagões com as peças de gesso (cabeça e duas mãos, brancas) estão parados (orbit([1.6,21.5,1.6], 15, 32°, 16°) em 1,3 s). Um guindaste de obra ergue as peças e a câmera acompanha a subida (alvo y 21,8→23,5, az 34°→28°) até a cabeça ser posicionada no topo da coluna (orbit([0,28.6,0], 16, 15°, 8°)); as mãos encaixam nas pontas das vigas. A casca de concreto cinza cresce dos pés à cabeça ao redor do esqueleto; recuo para a figura inteira cinza (orbit([0,26,0], 50, 20°, 6°)). | train (no topo), molds (cabeça ≈ 1 u3d, mãos ≈ 0,85 u3d, gesso), guindaste (mastro + lança + cabo que encurha), skeleton (montado), shell (casca cinza crescendo), mountain, plateau, railway. | `molds.lift` interpolate 0→1 (0-1, caminho vagão→posição) de W(s5,19)="Subiram"→W(s5,19)+s(1,8); `molds.place` spring 0→1 (W(s5,23)="serviram"→+30, damping 12); `shell.build` interpolate 0→1 (W(s5,23)→end−2) — altura da casca dos pés à cabeça; cabo do guindaste = função de `molds.lift`. | ℹ PAUL LANDOWSKI (subtítulo "Escultor francês", entra W(s5,9), sai end−4) + ✔ MOLDES DE GESSO · PARIS (subtítulo "Cabeça e mãos em tamanho real", entra W(s5,13)="moldes", sai end−4). Rótulos: "GESSO · CABEÇA E MÃOS" (W(s5,13)→W(s5,23)); "CONCRETO ARMADO" na casca (W(s5,28)="concreto"→end). Destaques: ROSTO, MÃOS, DETALHE, PAUL, LANDOWSKI, PARIS, MOLDES, GESSO, TAMANHO, REAL, TREM, FORMA, CONCRETO. |
| 00:54:15 – 01:05:00 | 1635 – 1950 | Faltava a pele. Concreto puro ficaria cinza sob sol, chuva e maresia. A resposta veio de Minas: pedra-sabão, leve e resistente, cortada em triângulos de 3 centímetros, num mosaico. | A estátua inteira em concreto cinza, com intempéries sobre ela (raios de sol, chuva fina, névoa de maresia); leve órbita (az 20°→26°). Em "pedra-sabão" a câmera entra num close da túnica (orbit([0.3,25.6,1.0], 7, 12°, 6°)): os triângulos cinza viram pedra-sabão (creme-esverdeado) de baixo para cima, com brilho ao completar; recuo final para a estátua inteira revestida (orbit([0,26,0], 50, 22°, 6°)). | shell (cinza), mosaic (grade de triângulos ≈ 0,12 u3d sobre a casca, cor por instância — esquemático), weather (sol/chuva/maresia), mountain, plateau, city, railway, train. | `weather.intensity` interpolate 0→1 (0→s(1,0)) e 1→0 (W(s6,17)→+s(1,0)); `mosaic.cover` interpolate 0→1 (W(s6,17)="pedra-sabão"→end−s(0,5)) — cada triângulo troca de cor quando sua altura < cover; `mosaic.glow` interpolate 0→1 (min(W(s6,28), end−s(1,5))→+12) e 1→0 (end−s(0,5)→end−s(0,1)). | ❓ FALTA A PELE (warning, icon "?", entra W(s6,2)="pele", sai W(s6,17)−3) → ✔ PEDRA-SABÃO (subtítulo "Triângulos de 3 cm · Minas Gerais", entra W(s6,17), sai end−4). Rótulos: "3 cm" num triângulo (W(s6,25)="3"→end−s(0,5)); "MOSAICO" (W(s6,28)→end). Destaques: PELE, CONCRETO, CINZA, SOL, CHUVA, MARESIA, MINAS, PEDRA-SABÃO, LEVE, RESISTENTE, TRIÂNGULOS, 3, CENTÍMETROS, MOSAICO. |
| 01:05:00 – 01:18:00 | 1950 – 2340 | Pronto? Quase. No ponto mais alto da região, caem cerca de 6 raios por ano. Em 2014, um raio quebrou dedos da mão direita. A resposta: mais para-raios e alpinistas trocando pedrinha por pedrinha. | Nuvens de tempestade cobrem o topo e o céu escurece (orbit([0,24,0], 52, −15°, 4°) em 1 s); a câmera empurra em direção à mão logo antes de "raios" (orbit([0,25,0], 44, −10°, 2°)); um raio ramificado atinge a mão direita (flash) e em 0,7 s chegamos ao close da mão (orbit([3.6,28.3,0], 8, 30°, 8°)); em "quebrou" segundo raio e uma lasca de pedra cai em parábola. Em "para-raios" a câmera sobe à cabeça (orbit([0,29.4,0], 10, 10°, 20°)): hastes metálicas surgem na coroa e nas pontas dos dedos (spring) com brilho. Em "alpinistas", dois restauradores descem de corda sob o braço (orbit([2.2,27.2,0.6], 12, 45°, 6°)) e recolocam a pedrinha; a tempestade abre e a luz quente volta; recuo para a estátua inteira (orbit([0,25,0], 50, 24°, 8°)). | storm (nuvens escuras em volta do topo), lightning (condutor ramificado + flash de cena), chip (lasca de pedra-sabão), rods (hastes metálicas), alpinists (2 figuras + cordas), shell/mosaic, sun. | `storm.cover` interpolate 0→1 (0→s(1,5)) e 1→0 (W(s7,27)="para-raios"→end−s(0,5)); `lightning.flash` interpolate 0→1 (W(s7,12)="raios"→+2), 1→0 (+2→+9), 0→1 (W(s7,19)="quebrou"→+2), 1→0 (+2→+10) — condutor visível só com flash > 0,3; `chip.fall` interpolate 0→1 (W(s7,19)+4→+s(1,4)) — parábola por progresso; `rods.install` spring 0→1 (W(s7,27)→+30, damping 11); `rods.glow` 0→1 (+28→+40) e 1→0 (+40→min(+70, end−2)); `alpinists.descend` interpolate 0→1 (W(s7,29)="alpinistas"→end−s(0,8)); `tile.replace` interpolate 0→1 (W(s7,30)="trocando"→end−s(0,3)). | ✖ CERCA DE 6 RAIOS POR ANO (subtítulo "Ponto mais alto da região", entra W(s7,12), sai W(s7,27)−3); ✖ DEDO QUEBRADO · 2014 (entra W(s7,19), sai W(s7,27)−3); ✔ PARA-RAIOS + ALPINISTAS (subtítulo "Pedra-sabão da pedreira original", entra W(s7,27), sai end−4). Rótulos: "PARA-RAIOS" na coroa (W(s7,27)+20→W(s7,29)+10); "ALPINISTAS RESTAURADORES" (W(s7,29)→end−s(0,5)). Destaques: PONTO, ALTO, REGIÃO, 6, RAIOS, ANO, 2014, RAIO, QUEBROU, DEDOS, MÃO, DIREITA, PARA-RAIOS, ALPINISTAS, PEDRINHA. |
| 01:18:00 – 01:30:00 | 2340 – 2700 | E é assim que o Cristo Redentor segue de pé desde 12 de outubro de 1931: 30 metros de estátua, 28 de braços abertos, uma das Novas Sete Maravilhas do Mundo. | Dolly-out contínuo da estátua ao diorama completo (morro, trilho, baía, Pão de Açúcar, cidade), órbita 30°→42°: orbit([0,25,0], 50, 24°, 8°) → orbit([0,21,0], 64, 30°, 10°) em 3 s → orbit([0,15,0], 100, 36°, 14°) em "1931" → orbit([0,14,0], 110, 42°, 16°) no fim. Luz quente de fim de tarde; brilho suave na estátua em "Redentor"; fade final para escuro nos últimos 18 frames. | Tudo persistente: mountain, plateau, railway, train (no topo), city, shell+mosaic, rods, clouds brancas; sem storm. | `final.glow` interpolate 0→1 (W(s8,6)="Redentor"→+20) — emissive suave na estátua; `sun.warm` interpolate 0→1 (0→s(6)); `fade` interpolate 0→1 (end−18→end) — vive no MainSequence (cruza a fronteira da cena). | ℹ CRISTO REDENTOR (large, subtítulo "12 de outubro de 1931", entra W(s8,6), fica até o fim); ℹ NOVAS 7 MARAVILHAS DO MUNDO (entra W(s8,26)="Novas", fica até o fim). Destaques: CRISTO, REDENTOR, PÉ, 12, OUTUBRO, 1931, 30, METROS, ESTÁTUA, 28, BRAÇOS, ABERTOS, NOVAS, SETE, MARAVILHAS, MUNDO. |

Durações planejadas (s): 8,5 · 11,5 · 12 · 12 · 10,5 · 10,5 · 13 · 12 = **90 s** (255 · 345 · 360 · 360 · 315 ·
315 · 390 · 360 = **2700 frames**). `W(sX, n)` = frame local em que começa a (n+1)-ª palavra da fala sX
(`utils/timing.ts`); antes do TTS é estimado a ~155 palavras/min, depois vem do áudio real.

## 3. Estrutura de State / Props para Remotion

Tipos (`VideoConfig`, `CameraPlan`, `SceneObject`, `TrackAnimation`, `SceneBadge`, `CaptionBlock`, `AudioCue`,
`ScenePlan`) exatamente como em `remotion-problem-resolve-video/references/scene-plan-contract.md` e em
`assets/template/src/data/scenes.ts`. O array `scenes` completo, com as 8 cenas, todos os objetos, trilhas,
badges, destaques, legendas provisórias e cues de áudio está em **`producao/cristo-redentor/scene-plan.ts`** —
mesmo formato do template, pronto para virar `src/data/scenes.ts` sem tradução.

- **Linha do tempo determinística.** Tudo é função pura do frame atual (`useCurrentFrame`): sem timers,
  `Date.now`, efeitos que incrementam estado ou `Math.random` (só `random(seed)` do Remotion). Dentro de cada
  `<Sequence>` os componentes leem frames locais; `SCENE_FRAMES[i].from` converte para global ao ler trilhas.
- **Camada 3D real** (`@remotion/three` + Three.js/R3F, um único `ThreeCanvas` com o mundo persistente em
  `components/World.tsx`; extras de cena em `scenes/<Cena>.tsx` → `Stage`). **Camada 2D** por cima: badges
  (`TechnicalBadge`), legendas (`AnimatedCaptions`), rótulos ancorados (`WorldLabel`, projetados com a pose da
  câmera do frame), cotas. Nada é 2.5D.
- **Objetos persistentes (ids estáveis):** `mountain`, `plateau`, `railway`, `train`, `city`, `clouds`, `ghost`,
  `ghostOriginal`, `cut`, `measure`, `skeleton`, `molds`, `shell`, `weather`, `mosaic`, `storm`, `lightning`,
  `chip`, `rods`, `alpinistas`, `sun`. `visible` monta/desmonta; trilhas animam.
- **Trilhas contínuas entre cenas:** `ghost.opacity` (s1 sobe → s2 fim desce → s3 volta → s4 esmaece/sum);
  `train.progress` (s2); `skeleton.*` (s4); `molds.*`, `shell.build` (s5); `mosaic.*` (s6); `storm.cover`,
  `lightning.flash`, `chip.fall`, `rods.*`, `alpinistas.descend`, `tile.replace` (s7); `final.glow`, `sun.warm`,
  `fade` (s8).
- **Câmera:** `CameraController` interpola chaves em coordenadas orbitais `orbit(alvo, distância, azimute°,
  elevação°)`, FOV 24°. A última chave de cada cena é a primeira da seguinte. Enquadramento (px por u3d ≈
  4516/d): figura inteira com pedestal (≈ 10 u3d) em d ≈ 50 → ≈ 890 px, entre os badges (até 470 px) e a
  legenda (a partir de 1360 px); close de mão em d ≈ 8; diorama inteiro em d ≈ 110.
- **Configuração de `utils/timing.ts`** (Fase 2): `SECONDS = 90`, `VO_KEYS = s1…s8`, `PLANNED_SECONDS =
  [8.5, 11.5, 12, 12, 10.5, 10.5, 13, 12]`, `FIRST_VO = 0.45`, `LEAD = 0.25`, `GAPS = 7 × 0.5`. Com `vo.json`
  medido, os cortes passam a ser derivados da voz.

## 4. Áudio e montagem

**Narração integral (243 palavras ≈ 162 palavras/min nominais em 90 s; fala real estimada em ~85 s a ~170 wpm,
mais 0,45 s de abertura, 7 pausas de 0,5 s e ≥ 0,5 s de respiro final):**

Você quer erguer uma estátua de 30 metros no topo de um morro de 710 metros. Parece que basta esculpir e subir.
Só que o pico é estreito, cercado de mata, sem estrada. A solução já existia: o Trem do Corcovado, de
cremalheira, subindo a serra desde 1884. Foi ele que levou as peças. E como fazer uma figura que a cidade
reconheça de baixo? O projeto original tinha cruz, globo e coração. Mas detalhe some de longe. Então o desenho
se simplificou: braços abertos, 28 metros. Só que braços abertos ficam sobre o vazio! A base do pico tem 15
metros, menos da metade do necessário. Heitor da Silva Costa respondeu com concreto armado: um esqueleto
fincado na rocha. Rosto e mãos: detalhe demais para modelar ali. Paul Landowski fez em Paris moldes de gesso
em tamanho real. Subiram de trem e serviram de forma para o concreto. Faltava a pele. Concreto puro ficaria
cinza sob sol, chuva e maresia. A resposta veio de Minas: pedra-sabão, leve e resistente, cortada em
triângulos de 3 centímetros, num mosaico. Pronto? Quase. No ponto mais alto da região, caem cerca de 6 raios
por ano. Em 2014, um raio quebrou dedos da mão direita. A resposta: mais para-raios e alpinistas trocando
pedrinha por pedrinha. E é assim que o Cristo Redentor segue de pé desde 12 de outubro de 1931: 30 metros de
estátua, 28 de braços abertos, uma das Novas Sete Maravilhas do Mundo.

- **Intenção de voz:** informal, ágil, curiosa; frases curtas; leve ênfase nos números e nos conectores
  ("Só que", "Mas", "Então"). Provedor: síntese pt-BR do ambiente (voz escolhida em audição) ou ElevenLabs
  se autorizado. Sem audição do resultado por mim — reporto só durações medidas.
- **Tempos por palavra:** com ElevenLabs vêm de `/with-timestamps`. Com a síntese do ambiente, gerar um clip
  por oração (≈ 20–25 clips), medir cada duração e distribuir as palavras no tempo proporcionalmente às
  sílabas dentro do clip — sincronismo exato por oração, aproximado dentro dela (limitação declarada). Se a
  fala total não couber nos 90 s: primeiro encurtar frases acessórias (mudança de conteúdo exige nova
  aprovação), depois subir a taxa ≤ 1,12 (ex.: fala de 94 s a 155 wpm → 84 s a 1,12 cabe; fala de 88 s → 1,05).
  Janelas de animação ancoradas em palavra foram limitadas ao fim da cena (`Math.min(..., end−k)`), então o
  plano é válido tanto na estimativa pré-TTS (155 wpm) quanto no ritmo planejado (170 wpm) — conferido por
  `python3 scripts/validate_plan.py <wpm>` (155, 165 e 170: OK).
- **Efeitos (`scripts/sfx.py`, sintetizados; `status: planned`):** whoosh-soft nas entradas de cena (0,25–0,3);
  badge em cada badge (0,28); vento (s1/s3, 0,14–0,16); rumble-soft + rack ×3 + clank (trem, s2); crumble
  (corte, s4); clank ×2 + thud (esqueleto/fundação, s4); hydraulic + clunk + fill (guindaste, encaixe,
  concreto, s5); rain (s6); shimmer (silhueta, mosaico, brilho final); tick ×3 (triângulos, s6); thunder ×2 +
  zap ×2 + crumble (raios e lasca, s7); ding (para-raios) + click (pedrinha recolocada, s7); whoosh-big +
  final (s8). Novos timbres a adicionar ao `sfx.py`: `thunder`, `zap`, `wind`, `rack`.
- **Trilha (`scripts/music.py`, 90 s, 92 bpm, ré maior/si menor, ducking para ~0,17 sob a voz):** s1 pad +
  piano esparso (curiosidade, swell para s2); s2 ostinato de marimba/pluck com "clack" por tempo (trem);
  s3 pad aberto + sino em "braços abertos"; s4 drone grave em tensão → acorde de resolução em "concreto
  armado"; s5 arpejo dedilhado (ofício); s6 arpejo agudo de sinos (triângulos); s7 drone + tremolo e hits
  graves nos raios, calma após os para-raios; s8 tema completo, acorde final.
- **Legendas:** blocos ≤ 17 caracteres, 66 px, peso 900, contorno escuro, palavra falada em destaque,
  palavras-chave coloridas (números em amarelo; TREM/CREMALHEIRA ciano; CONCRETO/ARMADO/ESQUELETO verde;
  RAIOS/RAIO/QUEBROU vermelho; PEDRA-SABÃO/MOSAICO creme). Antes do TTS usam os blocos provisórios do
  `scene-plan.ts`; depois, os tempos medidos.

## 5. Critérios de aceite e notas de verificação

Checklist conferido nesta versão: gancho imediato (ação + promessa nos 2 primeiros segundos, frame 0 já mostra
a silhueta surgindo) ✔; cadeia causal em 6 ciclos problema → solução, cada solução alterando o mesmo
diorama ✔; explicação antes do nome técnico ("concreto armado" só depois do braço sobre o vazio) ✔; sistema
visual persistente e conclusão mostrando o monumento completo ✔; tabela completa com 8 planos de 8,5–13 s
✔; frames contíguos de 0 a 2699 somando 2700 ✔; narração de 243 palavras compatível com 90 s (162 wpm
nominais) ✔; `scene-plan.ts` consistente com a tabela (mesmos ids, narração, ordem e timing) ✔ — `scripts/validate_plan.py`
confere índices de palavra, largura de badges (≤ 24) e legendas (≤ 17), destaques presentes na narração,
trilhas dentro da cena, chaves de câmera em ordem e continuidade de pose entre cenas: OK em 155/165/170 wpm;
sintaxe TypeScript conferida (`node --experimental-strip-types`; só falta resolver `../utils/*` na Fase 2) ✔; nenhum asset alegado como existente
(todos os cues `planned`) ✔.

**Premessas:** tema interpretado como "como o Cristo Redentor foi construído" (o Short didático segue a
gramática problema → solução); 90 s, pt-BR, público leigo; escala do morro esquematizada; trilha e efeitos
sintetizados por código (sem direitos de terceiros); TTS do ambiente salvo indicação contrária.

**Fontes consultadas (imprensa e sites educativos — secundárias; nenhum arquivo primário foi acessado):**
inauguração 12/10/1931, projeto de Heitor da Silva Costa, Landowski (braços e rosto), concreto armado e
pedra-sabão de Carandaí (MG) — Núcleo de Memória PUC-Rio
(https://nucleodememoria.vrac.puc-rio.br/70anos/no-tempo/ha-80-anos/1931/evento/inauguracao-do-cristo-redentor.html);
concreto armado, pastilhas coladas por mulheres voluntárias, 30 m + 8 m + 28 m, Art déco — CIDESP
(https://pp.cidesp.com.br/historia-cristo-redentor); trem de 1884, base de 15 m do pico e braços sobre o
precipício, triângulos de 3 cm, moldes de gesso de Landowski transportados em pedaços, projeto original com
cruz e globo, Sete Maravilhas 2007 — Travessario
(https://travessario.wordpress.com/roteiros-sugeridos/cristo-redentor/); base de ~15 m — Rio de Janeiro Aqui
(https://www.riodejaneiroaqui.com/portugues/cristo-redentor-fatos-2.html); trilho de cremalheira de 1884,
635 t, 700–710 m — Geography Worlds (https://geographyworlds.com/blog/christ-the-redeemer-landmark-guide/);
projeto original com cruz, globo e coração simplificado para braços abertos — HistoriaNet
(https://historianet.com.br/historia-do-cristo-redentor-origem-construcao-e-curiosidades-do-monumento-brasileiro/);
≈ 6 raios/ano (INPE), restauração de 2010 com ~100 profissionais, pedra-sabão de Ouro Preto — Guia Estudo
(https://www.guiaestudo.com.br/cristo-redentor); tempestade de 16/01/2014, dedos e cabeça atingidos,
para-raios ampliados até a ponta dos dedos e coroa na cabeça, ~R$ 1,9 mi — O Globo
(https://oglobo.globo.com/rio/atingido-por-raios-em-janeiro-cristo-redentor-tera-reforma-entregue-nesta-sexta-feira-13191318),
G1/Jornal Nacional (https://g1.globo.com/jornal-nacional/noticia/2014/01/estatua-do-cristo-redentor-vai-ganhar-protecao-maior-contra-raios.html)
e R7 (https://noticias.r7.com/rio-de-janeiro/atingido-por-raio-cristo-redentor-e-reinaugurado-apos-6-meses-de-reforma-11072014/).
Números evitados por falta de verificação suficiente: peso total, quantidade de pastilhas, resistência a vento.

**Riscos do ambiente (Fase 2) declarados:** o sandbox não tem GPU (render via GL por software, `--gl=swangle`,
2 vCPU — 2700 frames em 1080×1920 podem levar 1–3 h); não há Chrome/Chromium instalado e o download padrão do
Remotion (fora da lista de hosts liberados) pode falhar — mitigação: Chromium empacotado em pacote npm
(`@sparticuz/chromium`) apontado por `--browser-executable`, ou liberação do host pelo usuário; edge-tts
bloqueado pela rede (usar a síntese do ambiente ou ElevenLabs autorizado); ffmpeg de sistema ausente (o
Remotion traz o seu; para muxagem/loudness usar `imageio-ffmpeg` do PyPI + numpy/scipy/soundfile). Se
algum desses impeditivos não tiver alternativa, salvo o projeto e o diagnóstico e **não** marco como concluído.

**Não realizado nesta fase:** nenhuma instalação, geração de áudio, build, still, render ou medição.
