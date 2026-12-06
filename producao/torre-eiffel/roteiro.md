# Roteiro — A Torre Eiffel: como foi construída (e por que ainda está lá) — Short 90 s

> Vídeo 4 — Fase 1 (planejamento, 2026-12-05). Convenção de timestamps MM:SS a 30 fps; quadros em intervalo
> semiaberto [início, fim); 90 s = 2700 frames (0–2699). Status: **AGUARDANDO APROVAÇÃO** — nenhum código
> final, áudio ou render foi produzido. O projeto em `producao/torre-eiffel/` já tem o motor copiado do vídeo 3
> (`tsc`/`eslint` limpos, `scene-plan.ts`/`scenes.ts` validados e sondados), um **esboço** do mundo 3D só para
> conferir escala/enquadramento das câmeras, e a folha do storyboard (`storyboard/storyboard-sheet.png`). Os tempos
> abaixo são estimativas até existir a narração real.

**Mesmo formato e processo dos vídeos 1–3:** Short vertical 1080 × 1920, 90 s, 30 fps, pt-BR, narração única,
diorma low-poly 3D (React Three Fiber) construído diante do espectador, painéis 2D esquemáticos, badges técnicos,
legendas palavra a palavra, fecho "Agora você sabe". **Uma espinha só** (lição da v1 do vídeo 3, rejeitada por
"soltar informação aleatória"): **como a Torre Eiffel foi construída — e por que ela ainda está lá.** Cada cena
responde a um pedaço dessas duas perguntas; nada entra que não sirva a elas.

**Estrutura em 8 cenas (2 perguntas → 2 porquês → 4 comos → por que ainda existe):**

| # | Pergunta | Resposta em uma linha |
| --- | --- | --- |
| 1 | Gancho | Uma torre de 300 metros em 1889, com 20 anos para ser desmontada. Como? E por que ainda está lá? |
| 2 | **Por quê (1)** | Exposição Universal de 1889 (centenário da Revolução); o concurso escolheu o arco de ferro de Eiffel como entrada |
| 3 | **Por quê (2)** | Artistas protestaram ("inútil e monstruosa"); Eiffel respondeu; o contrato dava 20 anos — depois, desmontada |
| 4 | **Como (1)** | Bases: 4 pilares de pedra; os dois do Sena desceram abaixo do rio em cápsulas de ar comprimido |
| 5 | **Como (2)** | Tudo pré-fabricado: 18 mil peças, 2,5 milhões de rebites, furos com décimos de milímetro |
| 6 | **Como (3)** | 2 anos, 2 meses e 5 dias, 300 operários, guindastes que sobem junto; cada rebite = 4 homens |
| 7 | **Como (4)** | Topo em março de 1889: 300 m, a mais alta do mundo; as curvas são cálculo — o topo balança poucos cm |
| 8 | **Por que ainda está lá** | 1909: o prazo venceu; salva por virar antena do telégrafo sem fio. Hoje: 6 milhões de visitas/ano. Agora você sabe. |

**O que fica de fora (de propósito):** o custo (7,8 milhões de francos), os 72 nomes de cientistas no 1º andar, os
elevadores, a pintura a cada 7 anos (60 t), a lenda de Maupassant almoçando na torre, a Primeira Guerra e Mata Hari,
a ocupação de 1940, as luzes/dourado da torre de hoje, o casamento na torre, o salto de Franz Reichelt. Nada disso
responde "como foi construída" ou "por que ainda está lá".

## 1. Briefing de produção

- **Tema/recorte:** **como a Torre Eiffel foi construída e por que ela ainda está de pé.** Fatos (fontes na §5):
  **Por quê** — a França preparava a **Exposição Universal de 1889** (centenário da Revolução Francesa); o concurso
  oficial de 1886 recebeu **107 projetos** e escolheu o da empresa de **Gustave Eiffel** (engenheiros Maurice
  Koechlin e Émile Nouguier, arquiteto Stephen Sauvestre): uma torre de ferro de **300 m** de base quadrada de
  125 m, como **arco de entrada** da exposição. Em **14 de fevereiro de 1887** o jornal *Le Temps* publicou a
  "Protestação contra a Torre do Senhor Eiffel" (o "Comitê dos Trezentos", um nome por metro): **"inútil e
  monstruosa"**, assinada por Gounod, Maupassant, Dumas filho, Garnier, Coppée, Bouguereau, Meissonier etc.; Eiffel
  respondeu no mesmo jornal: *"acredito que a Torre terá a sua própria beleza"* e que a condição que teve de
  considerar acima de tudo era a **resistência ao vento**. O contrato (8 jan 1887) dava a Eiffel a exploração
  comercial por **20 anos** (até 31 dez 1889 + 20); depois a torre passaria para a cidade — e **poderia ser
  desmontada**. **Como (1)** — foundations: quatro pilares de alvenaria sobre lajes de concreto; os **dois do lado
  do Sena** precisaram de **cápsulas estanques com ar comprimido** para trabalhar **abaixo do nível do rio**
  (fontes divergem sobre a profundidade exata: 12–22 m — por isso a narração diz "abaixo do rio", sem número);
  as quatro bases ficaram **no mesmo nível** (as observações mostraram que os alicerces não cederam). **Como (2)** —
  tudo **pré-fabricado** na fábrica de Eiffel em **Levallois-Perret**: **18.038 peças** de ferro puddlado,
  **5.300 desenhos** (1.700 gerais + 3.629 de detalhe), **7.300 t** de ferro, **2,5 milhões de rebites**; peças
  desenhadas com precisão de **décimos de milímetro** (0,1 mm no site oficial; 1 mm para a posição dos furos na
  Wikipedia), furos feitos na fábrica — **nada era furado nem ajustado no canteiro**; o que não servia voltava.
  **Como (3)** — montagem de **26/28 jan 1887 a 31 mar 1889 = 2 anos, 2 meses e 5 dias** (5 meses de bases, 21 de
  metal); **150 a 300 operários** no canteiro (≈300 no pico); as peças subiam por **pequenos guindastes a vapor
  "trepadores"** que escalavam as pernas pelos trilhos dos futuros elevadores; **andaimes de madeira** no 1º
  andar; as quatro pernas se encontraram no **1º andar** (dez 1887–mar 1888) com macacos hidráulicos e caixas de
  areia; cada rebite era fixado por **uma turma de quatro**: um aquecia, um segurava, um formava a cabeça, um
  martelava (a narração resume "dois martelavam"); só 1/3 dos rebites foi cravado no canteiro (o resto vinha da
  fábrica). **Nenhuma morte** durante a montagem do ferro (um operário morreu depois, na instalação de um
  elevador, em maio de 1889) — fato notado, mas não entra na narração. **Como (4)** — topo em **março de 1889**:
  **300 m** (312 m com a bandeira), **a estrutura mais alta do mundo** até 1930 (Chrysler Building); a **curvatura
  das quatro arestas foi calculada pelo vento** (a tangente de cada ponto segue a resultante do vento acima dele);
  o topo **balança 6–9 cm** no vento forte (e "cresce" até 15 cm com o calor). **Por que ainda está lá** — em
  **1909** a concessão venceu; Eiffel vinha transformando a torre em laboratório e **antena**: 1898 (Ducretet,
  telégrafo sem fio para o Panthéon), 1903 (capitão Ferrié, 400 km), 1909 (estação militar subterrânea no Champ de
  Mars); a cidade **renovou a concessão em 1º jan 1910 por 70 anos**. Hoje: **330 m** com as antenas, ~**6,3
  milhões de visitas/ano** (SETE 2022–2024), 60 t de tinta a cada 7 anos.
- **Público/objetivo:** leigo, brasileiro; sair do vídeo sabendo responder **"como fizeram?"** (bases com ar
  comprimido → peças prontas da fábrica → 2 anos de montagem com guindastes trepadores e turmas de rebite → topo
  calculado para o vento) e **"por que ela ainda está lá?"** (nasceu temporária, para uma exposição; salvou-se por
  virar antena). Fecho: "Agora você sabe".
- **Formato:** 90 s, 1080 × 1920 (9:16), 30 fps, 2700 frames, pt-BR. Narração ágil, direta; cadeia pergunta →
  resposta, sem desvios.
- **Sistema construído diante do espectador:** um **único diorama** de Paris em miniatura — o **Champ de Mars**
  (grama e cascalho) com a **torre** no centro (herói: quatro **pernas curvas** em treliça de ferro marrom, arcos
  decorativos na base, 1º andar a 57 m, 2º a 115 m, campanário no topo, bandeira em 1889, **antena** hoje), o
  **Sena** ao norte com a Pont d'Iéna e as colinas do **Trocadéro**, a **École Militaire** ao sul, blocos
  haussmannianos low-poly (creme + zinco) ao redor; a **Exposição Universal de 1889** como fileiras de pavilhões
  coloridos com bandeiras e cúpula dourada no Champ de Mars. A torre **se monta e se desmonta por trilha**
  (`tower.build`: revela a geometria por altura — 0 = nada, 0,04 = valas, 0,08 = 4 bases de alvenaria, 0,2 = pernas
  até o 1º andar, 0,4 = até o 2º, 1 = topo), o que permite **voltar no tempo** na cena 3 (a torre completa some sob
  o jornal e restam só as bases, janeiro de 1887) e o **timelapse da montagem** na cena 6. Painéis 2D esquemáticos
  (régua 300 m, ficha 1889, painel do concurso, jornal, contrato, cotas do corte do solo, planta dos furos, linha do
  tempo, esquema da turma de rebites, linhas de vento, ondas de rádio) entram sobre o 3D e são declarados como
  esquemas.
- **Direção de arte:** mesma paleta didática (✖ vermelho / ✔ verde / ℹ azul / ❓ amarelo). Mundo: **dia claro do
  começo ao fim** — céu de manhã parisiense, sol lateral desenhando a treliça. Materiais contam a história: ferro
  "marrom Torre Eiffel" (mais escuro no pé, mais claro no topo), pedra de Paris creme, telhados de zinco, grama
  verde, Sena cinza-azul; pavilhões da exposição em vermelho/creme/azul-petróleo com dourado; o forno de rebites é o
  único acento quente (cena 6). Névoa leve só nas vistas do alto (cena 7) e no fecho (cena 8).
- **Escala (declarada):** 1 u3d = 2,5 m. Torre em escala real relativa: 120 u3d de altura (300 m), base 50 u3d
  (125 m), 1º andar 22,8, 2º 46, topo 110,4, bandeira 124,8, antena 132 (330 m). Mundo **esquemático**: a orientação
  real do Champ de Mars (a 45° do meridiano) é alinhada aos eixos; o Sena tem largura reduzida; os pavilhões da
  exposição são genéricos; a fábrica de Levallois-Perret (a 5 km) aparece "ao fundo" como cenário. O balanço do
  topo na cena 7 é **exagerado (~20×) e declarado em tela**.
- **TTS planejado:** síntese pt-BR do ambiente (mesma voz dos vídeos 1–3 — identidade sonora da série). A voz
  real fala a ~146–155 palavras/min; por isso este roteiro tem **210 palavras** (140 wpm nominais em 90 s) e evita
  números longos na voz ("dezoito mil peças", "dois milhões e meio de rebites"; só "1889", "300", "20", "1909" em
  algarismos). Cortes planejados: **10 · 10,5 · 11 · 11,5 · 10,5 · 13 · 11,5 · 12 s** — a cena mais densa (s6, 31
  palavras em 13 s = 143 wpm); o fecho (s8, 27 palavras em 12 s = 135 wpm) com respiro antes de "Agora você
  sabe". Estimativa de fala bruta ≈ 80–84 s → com compressão de pausas (0,30 s por oração, 0,20 s por vírgula)
  deve fechar em 90 s com **rate ≤ 1,12** (regra §4). Se passar, corto "de precisão" (s5) e "pequenos" (s6) (≈ −3
  palavras) **antes** de acelerar além de 1,12 — mudança de conteúdo sujeita a nova aprovação.

## 2. Tabela cronológica

Durações planejadas (s): 10 · 10,5 · 11 · 11,5 · 10,5 · 13 · 11,5 · 12 = **90 s** → 300 · 315 · 330 · 345 · 315 ·
390 · 345 · 360 = **2700 frames**. `W(sX, n)` = frame local em que começa a (n+1)-ª palavra da fala sX (estimado a
155 wpm até o TTS; depois, tempo real). Índices de palavra a partir de 0. **Câmera:** todas as poses são
`orbit(alvo, distância, azimute°, elevação°)`; azimute 0° = câmera ao sul (Champ de Mars), 180° = ao norte
(Sena/Trocadéro); a última chave de cada cena é a primeira da seguinte (sem corte seco de câmera — só de
enquadramento). As poses abaixo são **iniciais** e serão verificadas com `cam-probe.ts` na Fase 2 contra a geometria
definitiva (o esboço atual só confirma escala e ordem de grandeza das distâncias).

| Timestamp (Início - Fim) | Quadro (Frame Inicial - Final) | Narração (Locução TTS) | Descrição da Cena & Câmera | Props & Elementos 3D/2D | Animações & Transições | Badges & Textos (Highlights) |
| --- | --- | --- | --- | --- | --- | --- |
| 00:00 – 00:10 | 0 – 300 | Em 1889, Paris ergueu uma torre de 300 metros. Tinha 20 anos para ser desmontada. Como foi construída? E por que ainda está lá? | **Dia claro, plano geral do Trocadéro** (`hookFar` orbit([0,58,0], 350, 168°, 6°)): a torre completa (120 u3d) do outro lado do Sena, a Pont d'Iéna, os telhados de Paris, os pavilhões da exposição. Dolly-in e o olhar sobe (`hookTilt` orbit([0,78,0], 250, 176°, 3°) em W5 "torre"). Em "300 metros" (W7–W8) a **régua vertical 2D** desenha 300 m ao lado da torre. Em "20 anos para ser desmontada" (W10–W14) a régua ganha um selo vermelho de prazo (pisca 2×). Em "Como foi construída? E por que ainda está lá?" (W15–W23) a imagem para: são as duas perguntas do vídeo. | ground, city, river, tower (completa), fair (pavilhões 1889), ruler (2D: régua 300 m + selo "20 anos"). | `ruler.reveal` 0→1 (W7 → W10, inOut); câmera hookFar → hookTilt (0 → W5+6, soft) → hold. | ℹ 300 METROS · 1889 (subtítulo "A estrutura mais alta do mundo até 1930", entra W7, sai end−4). Legenda em 8 blocos: EM 1889, PARIS / ERGUEU UMA TORRE / DE 300 METROS. / TINHA 20 ANOS / PARA SER / DESMONTADA. COMO / FOI CONSTRUÍDA? / E POR QUE AINDA / ESTÁ LÁ? Destaques: 1889, PARIS, TORRE, 300, METROS, 20, DESMONTADA, COMO, AINDA, LÁ. |
| 00:10 – 00:20,5 | 300 – 615 | Foi para a Exposição Universal, cem anos da Revolução Francesa. O concurso escolheu a entrada: um arco de ferro de 300 metros, de Gustave Eiffel. | **Por que existiu.** A **ficha 2D "1889 · EXPOSIÇÃO UNIVERSAL · 100 anos da Revolução Francesa"** entra no frame 0 (sai em W10+12). Em "Exposição" (W3) a câmera cruza para o **Champ de Mars** (`fairWide` orbit([0,42,24], 300, 38°, 8°), whoosh-big): a torre ao fundo como **arco de entrada**, os pavilhões coloridos em fileiras, a cúpula dourada, multidão low-poly. Em "O concurso" (W11) o **painel 2D "107 PROJETOS → 1 VENCEDOR"** mostra silhuetas de projetos riscadas e a de Eiffel marcada (paper, badge). Em "um arco de ferro" (W15) a câmera **avança por entre os pavilhões e passa por baixo do arco** (`underArch` orbit([0,20,0], 42, 182°, −24°) em W15+8): treliça por cima, céu entre as pernas. | ground, city, river, tower, fair (pavilhões, cúpula, bandeiras, multidão), card1889 (2D), contest (2D). | `card.1889` 0→1 (0 → 6) e 1→0 (W10 → W10+12, inOut); `panel.contest` 0→1 (W11 → W15, inOut) e 1→0 (end−12 → end−2); câmera hookTilt → fairWide (0 → W3+6, soft) → underArch (W15+8, soft) → hold. | ℹ EXPOSIÇÃO UNIVERSAL 1889 (subtítulo "Cem anos da Revolução Francesa · 107 projetos", entra W3, sai W11−4) → ✔ 107 PROJETOS, 1 VENCEDOR (subtítulo "O arco de entrada de Gustave Eiffel", entra W11, sai end−4). Legenda em 10 blocos: FOI PARA A / EXPOSIÇÃO / UNIVERSAL, CEM / ANOS DA / REVOLUÇÃO / FRANCESA. O / CONCURSO ESCOLHEU / A ENTRADA: UM / ARCO DE FERRO DE / 300 METROS, DE / GUSTAVE EIFFEL. Destaques: EXPOSIÇÃO, UNIVERSAL, REVOLUÇÃO, FRANCESA, CONCURSO, ENTRADA, ARCO, FERRO, 300, GUSTAVE, EIFFEL. |
| 00:20,5 – 00:31,5 | 615 – 945 | Artistas de Paris protestaram: inútil e monstruosa. Eiffel respondeu: a torre terá sua própria beleza. E o contrato dizia: vinte anos. Depois, seria desmontada. | **Volta no tempo — a torre ainda nem existia.** Do lado do Sena (`protestView` orbit([0,8,0], 220, 200°, 8°) em W1+8): sob o **painel-jornal 2D "LE TEMPS · 14 FEV 1887"** (manchete "INÚTIL E MONSTRUOSA", colunas de texto e a lista de assinaturas: Gounod, Maupassant, Dumas filho, Garnier…), a torre **se desfaz de cima para baixo** (`tower.build` 1 → 0,04: some o topo, o fuste, os andares, as pernas; restam as 4 bases de alvenaria) e os **pavilhões somem** (`fair.on` 1 → 0) — estamos em janeiro de 1887 (crumble). Em "Eiffel respondeu" (W7) a manchete do jornal é coberta por um **recorte de resposta** ("a torre terá a sua própria beleza") em verde. Em "vinte anos" (W19) entra a **ficha vermelha "20 ANOS"** com um calendário que vira páginas até 1909 (ding). | ground, city, river, tower (→ só bases), fair (→ some), paper (2D jornal), contract (2D ficha 20 anos). | `fair.on` 1→0 (0 → W3, inOut); `tower.build` 1→0,04 (0 → W3+8, inOut, crumble); `paper.protest` 0→1 (W3 → W7, inOut) e 1→0 (W15 → W15+8); `card.contract` 0→1 (W19 → W21, inOut); câmera underArch → protestView (0 → W1+8, soft) → hold. | ✖ INÚTIL E MONSTRUOSA (subtítulo "Artistas de Paris, Le Temps, 14 de fev. de 1887", entra W3, sai W19−4) → ✖ 20 ANOS DE PRAZO (subtítulo "Depois disso, a torre seria desmontada", entra W19, sai end−4). Legenda em 11 blocos: ARTISTAS DE / PARIS / PROTESTARAM: / INÚTIL E / MONSTRUOSA. EIFFEL / RESPONDEU: A / TORRE TERÁ SUA / PRÓPRIA BELEZA. / E O CONTRATO / DIZIA: VINTE / ANOS. DEPOIS, SERIA / DESMONTADA. Destaques: ARTISTAS, PARIS, PROTESTARAM, INÚTIL, MONSTRUOSA, EIFFEL, BELEZA, CONTRATO, VINTE, ANOS, DESMONTADA. |
| 00:31,5 – 00:43 | 945 – 1290 | Primeiro, as bases: quatro pilares de pedra. Os dois perto do Sena desceram abaixo do rio, em cápsulas de ar comprimido. Tudo no mesmo nível. | **Como (1) — o que ninguém vê.** Do lado do Sena (`foundWide` orbit([0,5,-20], 230, 200°, 10°) em W1+6): as **valas** abertas e as **4 bases de alvenaria** subindo (`tower.build` 0,04 → 0,08 em "quatro pilares"; rack, thud). Em "Os dois perto do Sena" (W7–W11) os dois pilares do rio ganham **destaque** (contorno amarelo). Em "desceram abaixo do rio" (W12) a câmera **desce ao corte do solo** (`caissonClose` orbit([-18,-3.5,-17], 30, 212°, 7°) em W12+4): o chão abre-se como um corte de bolo — camadas de aterro, brita, argila e giz; a **cápsula estanque** de ferro rebitada desce (`caisson.sink` 0→1) com **trabalhadores dentro** cavando e a **mangueira de ar comprimido** pulsando (hiss, pressure); o nível do Sena ao lado, acima deles. **Cotas 2D**: "ABAIXO DO NÍVEL DO RIO", "CÁPSULA DE AR COMPRIMIDO", "ARGILA FIRME". Em "Tudo no mesmo nível" (W21) uma **linha de nível 2D** passa pelas quatro bases (thud). | ground (com corte do solo), river, city, tower (bases), foundations (valas → laje, cápsula, mangueira, trabalhadores), dimsFound (2D). | `tower.build` 0,04 → 0,08 (W1 → W6, inOut); `caisson.sink` 0→1 (W12 → W20, inOut); `dims.found` 0→1 (W13 → W17, inOut); câmera protestView → foundWide (0 → W1+6, soft) → hold (W9+8) → caissonClose (W12+4, soft) → hold. | ✔ AR COMPRIMIDO (subtítulo "Cápsulas estanques abaixo do nível do Sena", entra W17, sai end−4). Legenda em 10 blocos: PRIMEIRO, AS / BASES: QUATRO / PILARES DE PEDRA. / OS DOIS PERTO DO / SENA DESCERAM / ABAIXO DO RIO, EM / CÁPSULAS DE AR / COMPRIMIDO. TUDO / NO MESMO / NÍVEL. Destaques: BASES, QUATRO, PILARES, PEDRA, SENA, CÁPSULAS, AR, COMPRIMIDO, NÍVEL. |
| 00:43 – 00:53,5 | 1290 – 1605 | O ferro veio pronto da fábrica: dezoito mil peças, dois milhões e meio de rebites. Cada furo já vinha perfurado, com precisão de décimos de milímetro. | **Como (2) — nada foi feito ali.** O pátio a sul da torre (`yardWide` orbit([-8,4,38], 58, 6°, 14°) em W1+8): **pilhas de vigas e barras** marcadas, carroças de cavalo carregadas, rolos de desenho numa mesa, e a **fábrica de Levallois** ao fundo com chaminé fumegante e guindaste (steam, clank). Em "dezoito mil peças" (W6–W8) um **contador 2D** conta até 18.038 enquanto as pilhas crescem (`yard.pieces` 0→1); em "dois milhões e meio de rebites" (W9–W14) um **montinho de rebites** cresce e o contador troca para 2.500.000. Em "Cada furo já vinha perfurado" (W15) a câmera fecha na mesa (`yardClose` orbit([-6,5,30], 38, 18°, 10°) em W15+6) e a **planta 2D** abre sobre o 3D (`blueprint.open`): uma viga em desenho técnico, um **furo destacado com a cota "0,1 mm"** e um rebite entrando (tick, tick). | ground, city, tower (bases), yard (pilhas, carroças, mesa, desenhos), factory (galpão, chumace, fumaça, guindaste), blueprint (2D: contador + planta dos furos). | `yard.pieces` 0→1 (W6 → W14, inOut); `blueprint.open` 0→1 (W15 → W19, inOut); câmera caissonClose → yardWide (0 → W1+8, soft) → yardClose (W15+6, soft) → hold. | ✔ TUDO PRÉ-FABRICADO (subtítulo "18.038 peças · 2,5 milhões de rebites · 0,1 mm", entra W6, sai end−4). Legenda em 12 blocos: O FERRO VEIO / PRONTO DA / FÁBRICA: / DEZEOITO MIL / PEÇAS, DOIS / MILHÕES E MEIO DE / REBITES. CADA / FURO JÁ VINHA / PERFURADO, COM / PRECISÃO DE / DÉCIMOS DE / MILÍMETRO. Destaques: FERRO, FÁBRICA, DEZOITO, MIL, PEÇAS, DOIS, MILHÕES, MEIO, REBITES, FURO, DÉCIMOS, MILÍMETRO. |
| 00:53,5 – 01:06,5 | 1605 – 1995 | A montagem levou dois anos, dois meses e cinco dias, com 300 operários. Guindastes pequenos subiam junto com a torre. Cada rebite pedia quatro homens: um aquecia, um segurava, dois martelavam. | **Como (3) — a torre sobe.** De volta ao Trocadéro (`assemblyWide` orbit([0,36,0], 300, 206°, 8°) nos frames 0–6, whoosh-big): o grande **timelapse** — `tower.build` 0,08 → 1 em "dois anos … cinco dias" (W1 → W9): as quatro **pernas curvas** crescem e se encontram no 1º andar sob **andaimes de madeira** (scaffold), depois o 2º andar, o fuste, o topo; **guindastes trepadores** sobem pelas pernas junto (cranes.on, crane ×2) e os **operários** são pontos nas vigas. A câmera sobe junto (`assemblyHigh` orbit([0,70,0], 330, 214°, 7°) em W9+6) e **segura** até "Cada rebite" (W20+4). A **linha do tempo 2D** na base preenche de "JAN 1887" a "MAR 1889" (`timeline.fill`). Em "Cada rebite pedia quatro homens" (W20–W24) a câmera **mergulha** para a viga do 1º andar (`rivetClose` orbit([15.5,24,4], 26, 64°, 9°) em W23+4): a **turma de 4** em low-poly — um na **fornalha** (brilho laranja, `rivet.glow`), um segurando o rebite incandescente com a tenaz, dois de martelo; a cada "martelavam" um golpe (hammer, hiss). O **esquema 2D** ao lado nomeia as quatro funções (rivet.diagram). | ground, city, river, tower (bases → completa), cranes, scaffold, crew (4 figuras + fornalha), timeline (2D), diagram (2D). | `tower.build` 0,08 → 1 (W1 → W9, inOut); `cranes.on` 0→1 (W1 → W3) e 1→0 (W9 → W11); `scaffold.on` 0→1 (W3 → W7) e 1→0 (W7 → W9); `timeline.fill` 0→1 (W3 → W10); `rivet.diagram` 0→1 (W23 → W26); `rivet.glow` pulsos em W26 e W26+2…+10; câmera yardClose → assemblyWide (0 → 6, soft) → assemblyHigh (W9+6, soft) → hold (W20+4) → rivetClose (W23+4, soft) → hold. | ✔ 2 ANOS, 2 MESES E 5 DIAS (subtítulo "Janeiro de 1887 a março de 1889 · 300 operários", entra W9, sai W23−4) → ❓ QUATRO HOMENS POR REBITE (warning, subtítulo "Um aquecia · um segurava · dois martelavam", entra W23, sai end−4). Legenda em 13 blocos: A MONTAGEM / LEVOU DOIS / ANOS, DOIS / MESES E CINCO / DIAS, COM 300 / OPERÁRIOS. / GUINDASTES / PEQUENOS SUBIAM / JUNTO COM A / TORRE. CADA / REBITE PEDIA / QUATRO HOMENS: / UM AQUECIA, UM / SEGURAVA, DOIS / MARTELAVAM. Destaques: DOIS, ANOS, MESES, CINCO, DIAS, 300, OPERÁRIOS, GUINDASTES, REBITE, QUATRO, AQUECIA, SEGURAVA, MARTELAVAM. |
| 01:06,5 – 01:18 | 1995 – 2340 | Em março de 1889, o topo: 300 metros, a estrutura mais alta do mundo. E o vento? As curvas das pernas são cálculo: o topo balança poucos centímetros. | **Como (4) — o topo e o vento.** Da viga para o **campanário** (`topView` orbit([0,110.4,0], 74, 150°, 5°) nos frames 0–6, whoosh-big + wind): o topo da treliça, Paris lá embaixo em miniatura, névoa leve. Em "o topo" (W5) a **bandeira francesa sobe no mastro** (`flag.rise`, W5 → W8) e os **pavilhões da exposição** aparecem lá embaixo (fair.on, março de 1889). Em "300 metros" (W6–W7) a **cota vertical 2D** desenha 300 m da base ao topo (`dims.height`). Em "E o vento?" (W14–W16) a câmera **recua** até a torre inteira de lado (`windView` orbit([0,46,0], 330, 96°, 4°) em W16+4): **linhas de vento** atravessam a treliça (wind.amount 0→1; wind) e as **quatro arestas curvas** acendem em amarelo com a **tangente do vento** desenhada (a curva que segue a resultante). Em "poucos centímetros" (W26) a torre **balança** de modo visível — movimento **exagerado ~20×, declarado em tela** ("escala do balanço exagerada") — e a **chamada 2D "6–9 cm"** aparece no topo (callout.sway, shimmer). | ground, city, river, tower (completa), flag (bandeira), fair (→ pavilhões prontos), wind (linhas), haze, dimsHeight (2D cota 300 m), calloutSway (2D). | `haze.amount` 0→0,3 (W3 → W12); `flag.rise` 0→1 (W5 → W8); `fair.on` 0→1 (W3 → W9); `dims.height` 0→1 (W9 → W13); `wind.amount` 0→1 (W16 → W20); `callout.sway` 0→1 (W25 → W27); câmera rivetClose → topView (0 → 6, soft) → windView (W16+4, soft) → hold. | ℹ A MAIS ALTA DO MUNDO (subtítulo "300 m · recorde mantido até 1930", entra W9, sai W18−4) → ℹ AS CURVAS SÃO CÁLCULO (subtítulo "Forma desenhada pelo vento · o topo balança 6–9 cm", entra W18, sai end−4). Legenda em 12 blocos: EM MARÇO DE / 1889, O TOPO: / 300 METROS, A / ESTRUTURA MAIS / ALTA DO MUNDO. / E O VENTO? AS / CURVAS DAS PERNAS / SÃO CÁLCULO: O / TOPO BALANÇA / POUCOS / CENTÍMETROS. Destaques: 1889, TOPO, 300, METROS, ALTA, MUNDO, VENTO, CURVAS, PERNAS, CÁLCULO, CENTÍMETROS. |
| 01:18 – 01:30 | 2340 – 2700 | Em 1909, o prazo venceu. Só não foi desmontada porque virou antena para o telégrafo sem fio. Hoje, seis milhões de visitas por ano. Agora você sabe. | **Por que ainda está lá.** Plano geral do Trocadéro (`todayFar` orbit([0,62,0], 340, 166°, 6°) em W1+6): em "o prazo venceu" os **pavilhões da exposição somem** (fair.on 1 → 0, crumble) — o Champ de Mars fica vazio; a **ficha "1909"** acende em vermelho. Em "virou antena" (W10) a **antena cresce no topo** no lugar da bandeira (antenna.on 0→1, rack) e **ondas de rádio 2D** saem dela em arcos concêntricos (radio.waves; radio-beep ×2 — telégrafo). Em "Hoje" (W17) **Paris muda** (city.modern 0→1: alguns prédios mais altos, árvores no Champ de Mars, turistas low-poly na grama; shimmer). Em "Agora você sabe" (W24) a câmera para (`endFar` orbit([0,54,0], 300, 158°, 5°)), **brilho dourado suave** na torre (final.glow), a trilha silencia, último acorde; fade para preto nos 18 frames finais. | ground, city (1889 → hoje), river, tower, fair (→ some), flag (→ some), antenna (no topo), waves (2D ondas de rádio), glow (brilho do fecho). | `wind.amount` 1→0 (0 → 4); `fair.on` 1→0 (W1 → W5, inOut); `antenna.on` 0→1 (W10 → W14, inOut); `radio.waves` 0→1 (W14 → W18, inOut); `city.modern` 0→1 (W17 → W22, inOut); `final.glow` 0→1 (W24 → min(W24+16, end−1), inOut); `fade` 0→1 (end−18 → end); câmera windView → todayFar (0 → W1+6, soft) → endFar (min(W17+4, end−12), soft) → hold. | ✖ 1909 · PRAZO VENCIDO (negative, subtítulo "A concessão de 20 anos chegou ao fim", entra W1, sai W10−4) → ✔ SALVA PELO TELÉGRAFO (subtítulo "Antena militar · concessão renovada em 1910", entra W11, sai W17−4) → ℹ 6 MILHÕES DE VISITAS/ANO (subtítulo "Símbolo de Paris · 330 m com as antenas", entra W17, sai end−4). Legenda em 11 blocos: EM 1909, O / PRAZO VENCEU. / SÓ NÃO FOI / DESMONTADA / PORQUE VIROU / ANTENA PARA O / TELÉGRAFO SEM / FIO. HOJE, SEIS / MILHÕES DE VISITAS / POR ANO. AGORA / VOCÊ SABE. Destaques: 1909, PRAZO, VENCEU, DESMONTADA, ANTENA, TELÉGRAFO, FIO, SEIS, MILHÕES, VISITAS, ANO, AGORA, SABE. |

## 3. Estrutura de State / Props para Remotion

- **Mesmo motor** dos vídeos 1–3 (`producao/torre-eiffel/src/`, copiado do vídeo 3 v2): `utils/timing.ts` (cortes
  derivados da voz real; antes do TTS, de `PLANNED_SECONDS`), `utils/animation.ts` (`evaluateTrack`, `orbit`,
  `interpolate`/`spring` com frames locais; trilhas ausentes de uma cena **seguram o último valor**),
  `utils/camera.ts` (pose esférica global, FOV 24), `data/scenes.ts` (contrato `ScenePlan`, **gerado de
  `scene-plan.ts` da raiz com `scripts/sync-plan.py`; nunca editar à mão**), `components/` (`CameraController`,
  `WorldLabel`, `TechnicalBadge`, `AnimatedCaptions`, `Background`, `Lighting`, `Atmosphere`), `scenes/common.tsx`
  (`useSceneClock`, `DimLine`, `ScaleBar`, `ScreenTitle`, `InfoPanel`, `Tag`, `LocationCard`), `audio/Soundtrack.tsx`.
  Composição **`TorreEiffelShort`**; `SECONDS = 90`, `VO_KEYS = s1…s8`, `PLANNED_SECONDS = [10, 10.5, 11, 11.5, 10.5, 13,
  11.5, 12]`. `components/towerConstants.ts` guarda a geometria de referência (1 u3d = 2,5 m: base ±25, 1º andar 22,8,
  2º 46, topo 110,4, bandeira 124,8, antena 132; alvos de câmera). **Gerador:** `scripts/gen-plan-eiffel.py` produziu o
  `scene-plan.ts` desta versão a partir de `narration.json` (uma única vez; a partir da aprovação o plano é editado à
  mão). `sync-plan.py` copia o import de constantes do plano automaticamente; `validate_plan.py`/`timing.ts` usam os
  PLANNED_SECONDS deste roteiro.
- **Esboço atual (Fase 1):** `components/World.tsx` tem só um **esboço** (solo, Sena, Trocadéro, École Militaire e
  uma torre de vigas grossas) para conferir escala/enquadramento das câmeras — **será substituído** na Fase 2.
- **Peças 3D novas (Fase 2):** `Tower` (**herói**: quatro **pernas curvas** com a exponencial de Koechlin
  aproximada por 12–16 segmentos, treliça por `InstancedMesh` de barras (montantes, diagonais, travessas), **arcos
  decorativos** na base, 1º andar (plataforma com friso), 2º andar, fuste, campanário, mastro com **bandeira**,
  **antena**; revela por altura via `tower.build`; `wind.amount` aplica o balanço exagerado no topo), `Foundations`
  (valas, lajes de concreto, pilares de alvenaria com **sapatas**; **corte do solo** no lado do Sena com camadas
  de aterro/brita/argila/giz, **cápsula** de ferro rebitado descendo, mangueira de ar, 4 trabalhadores dentro;
  `caisson.sink`), `Fair` (fileiras de pavilhões low-poly instanciados em vermelho/creme/azul-petróleo, cúpula
  dourada, bandeiras, multidão; `fair.on`), `City` (blocos haussmannianos instanciados com telhados de zinco, École
  Militaire, Trocadéro, Invalides ao longe; `city.modern` troca um subconjunto), `River` (Sena, cais, Pont d'Iéna),
  `Yard` (pilhas de vigas, carroças, mesa com desenhos; `yard.pieces`), `Factory` (galpão, chaminé com fumaça,
  guindaste), `Cranes` (guindastes trepadores nas pernas; `cranes.on`), `Scaffold` (andaimes de madeira no 1º andar;
  `scaffold.on`), `Crew` (**turma de rebites**: 4 figuras low-poly detalhadas + fornalha com brilho; `rivet.glow`),
  `Wind` (linhas de vento esquemáticas), `Flag`, `Antenna`, `Haze`. **2D por cena:** `Ruler` (300 m + selo de prazo,
  s1), `Card1889` + `ContestPanel` (s2), `Newspaper` + `ContractCard` (s3), `FoundDims` (s4), `Blueprint` +
  contador (s5), `Timeline` + `RivetDiagram` (s6), `HeightDim` + `SwayCallout` (s7), `RadioWaves` + `Glow` (s8).
- **Trilhas usadas no plano (novas, implementadas na Fase 2 exceto as do motor):** `tower.build`, `fair.on`,
  `antenna.on`, `city.modern`, `cranes.on`, `scaffold.on`, `rivet.glow`, `caisson.sink`, `yard.pieces`, `flag.rise`,
  `wind.amount`, `ruler.reveal`, `card.1889`, `panel.contest`, `paper.protest`, `card.contract`, `dims.found`,
  `blueprint.open`, `timeline.fill`, `rivet.diagram`, `dims.height`, `callout.sway`, `radio.waves`, `final.glow`,
  `haze.amount`, `fade`. `night.amount` fica em 0 (motor).
- **Continuidade de estado entre cenas** (o mundo nunca é desmontado): `tower.build` 1 (s1–s2) → 0,04 (s3, sob o
  jornal) → 0,08 (s4, bases) → 0,08 (s5) → 1 (s6, timelapse) → 1 até o fim; `fair.on` 1 (s1–s2) → 0 (s3) → 1
  (s7, março de 1889) → 0 (s8, 1909); `flag.rise` 0 → 1 (s7); `antenna.on` 0 → 1 (s8) — a bandeira sai quando a
  antena entra; `wind.amount` 0 → 1 (s7) → 0 (s8, frames 0–4); `haze.amount` 0 → 0,3 (s7) e segue no fecho;
  `city.modern` 0 → 1 (s8).
- **Pose de câmera:** a última chave de cada cena é a primeira da seguinte (validado pelo `validate_plan.py` e pelo
  `plan-probe.ts`: continuidade, ordem estritamente crescente, trilhas dentro da cena). Viagens longas (Trocadéro →
  Champ de Mars; arco → Sena; pátio → Trocadéro) acontecem em 6–8 frames após a palavra-chave, sob whoosh; a torre
  se desfaz sob o jornal (s3) e se monta no timelapse (s6). **Poses a verificar com `cam-probe.ts` na Fase 2:**
  `underArch` (por baixo do arco — depende da treliça real), `caissonClose` (corte do solo), `yardWide`/`yardClose`
  (pátio), `rivetClose` (viga do 1º andar), `topView` (campanário).

## 4. Áudio e montagem

**Narração integral (210 palavras; 140 wpm nominais em 90 s; cena mais densa 143 wpm; fala bruta estimada em
~80–84 s pela voz real → compressão de pausas + atempo ≤ 1,12 → ~85 s, mais 0,45 s de abertura, 7 pausas de 0,45 s
e ≥ 0,5 s de respiro final):**

Em 1889, Paris ergueu uma torre de 300 metros. Tinha 20 anos para ser desmontada. Como foi construída? E por que
ainda está lá? Foi para a Exposição Universal, cem anos da Revolução Francesa. O concurso escolheu a entrada: um arco
de ferro de 300 metros, de Gustave Eiffel. Artistas de Paris protestaram: inútil e monstruosa. Eiffel respondeu: a
torre terá sua própria beleza. E o contrato dizia: vinte anos. Depois, seria desmontada. Primeiro, as bases: quatro
pilares de pedra. Os dois perto do Sena desceram abaixo do rio, em cápsulas de ar comprimido. Tudo no mesmo nível.
O ferro veio pronto da fábrica: dezoito mil peças, dois milhões e meio de rebites. Cada furo já vinha perfurado, com
precisão de décimos de milímetro. A montagem levou dois anos, dois meses e cinco dias, com 300 operários. Guindastes
pequenos subiam junto com a torre. Cada rebite pedia quatro homens: um aquecia, um segurava, dois martelavam. Em
março de 1889, o topo: 300 metros, a estrutura mais alta do mundo. E o vento? As curvas das pernas são cálculo: o
topo balança poucos centímetros. Em 1909, o prazo venceu. Só não foi desmontada porque virou antena para o
telégrafo sem fio. Hoje, seis milhões de visitas por ano. Agora você sabe.

- **Intenção de voz:** informal, direta, ritmo de obra; "Como foi construída? E por que ainda está lá?" com as duas
  perguntas em suspensão; "inútil e monstruosa" com o tom de citação (desprezo); "Eiffel respondeu" como virada;
  "Primeiro, as bases" marcando o começo do "como"; "Tudo no mesmo nível." seco; "E o vento?" como provocação;
  "Só não foi desmontada porque virou antena" como a resposta final, pausa, "Agora você sabe." Provedor: síntese
  pt-BR do ambiente, mesma voz dos vídeos 1–3 (a voz não é determinística — se a nova síntese mudar de timbre,
  aviso). Não ouço o resultado — reporto só durações medidas. Nomes estrangeiros (Gustave Eiffel, Exposição
  Universal, Levallois não aparece na voz) são lidos como estão escritos; se o TTS tropeçar em "Eiffel", troco a
  grafia só no texto falado ("Efél") — legendas mantêm o nome correto — sem mudar o conteúdo. "300" é lido
  "trezentos", "20 anos" "vinte anos" (o TTS pt-BR lê algarismos curtos sem problema; "1889" e "1909" como anos).
- **Tempos por palavra:** clips por oração, medição, distribuição por sílabas (`scripts/prepare_vo_local.py
  --cap-sentence 0.30 --cap-comma 0.20`, como nos vídeos 1–3). Regra de rate ≤ 1,12: se a fala não couber, corto
  "de precisão" (s5) e "pequenos" (s6) (≈ −3 palavras) **antes** de passar de 1,12 — mudança de conteúdo sujeita a
  nova aprovação.
- **Efeitos (`scripts/sfx.py`, 44 WAVs do motor reaproveitados + 3 novos a sintetizar na Fase 2; `scripts/check-audio.py`
  confere que todo WAV citado existe):** whoosh-soft ×8 (um por cena) + ×2 extra (s2 arco, s4 descida), whoosh-big
  ×4 (Trocadéro → Champ de Mars; pátio → Trocadéro; viga → topo; s1 abertura), wind ×4 (altura; rajada na s7), crowd
  ×2 (exposição), paper ×5 (régua, ficha, painel do concurso, jornal, planta, cota), badge ×12, ding ×1 (contrato),
  crumble ×2 (a torre se desfaz; os pavilhões somem), rack ×4 (bases subindo; antena; peças), thud ×3 (bases; nível),
  **hiss ×2 (novo: ar comprimido / rebite quente)**, pressure ×1 (cápsula), steam ×1 (fábrica), clank ×2 (fábrica;
  guindaste), **crane ×3 (novo: guindaste trepador)**, **hammer ×3 (novo: martelo de rebite)**, tick ×2 (furos),
  radio-beep ×2 (telégrafo), shimmer ×4 (centímetros; hoje; fecho ×2), final ×1 (fecho). **Correção mantida dos
  vídeos anteriores:** `sync-plan.py` marca narração e efeitos como `ready` (o Soundtrack só toca cues "ready").
- **Trilha (`scripts/music.py`, 90 s, a reescrever para este tema; 96 bpm):** motivo de **martelo de rebite**
  (percussão metálica curta em colcheias com acento em 2) apresentado logo no gancho (s1, sobre pad aberto em lá
  menor com um baixo de valsa parisiense em 3/4 — a cidade) — é o "coração" da obra e volta em s4, s5, s6 e s8;
  s2 exposição: valsa leve com acordeão-esquemático (ondas quadradas suaves) e multidão; s3 protesto: acordes
  menores em blocos (cordas graves), o baixo de valsa "erra" a nota; s4 bases: bordão grave + sopro de ar
  comprimido (o hiss entra na trilha), sem melodia; s5 fábrica: clanks em ostinato binário, marimba cristalina na
  planta dos furos; s6 montagem: **os martelos de rebite são a trilha** (ostinato que acelera quando a torre sobe),
  cordas em ostinato ascendente (a torre crescendo), o baixo de valsa volta no topo; s7 topo: acorde maior longo e
  aberto em ré, vento, shimmer no balanço; s8 fecho: bipes de telégrafo viram o motivo, acorde maior longo em
  sol, **silêncio em "Agora você sabe"** e um último acorde. Música a 0,5 e ducking para 0,17 sob a voz (como nas
  versões anteriores).
- **Legendas:** blocos ≤ 17 caracteres, 66 px, 900, palavra falada em destaque; palavras-chave coloridas (números
  amarelos; PARIS/TORRE/EIFFEL/METROS ciano; EXPOSIÇÃO/UNIVERSAL/REVOLUÇÃO/FRANCESA/CONCURSO/ENTRADA/ARCO/GUSTAVE
  azul; ARTISTAS/PROTESTARAM/INÚTIL/MONSTRUOSA/CONTRATO/DESMONTADA/PRAZO/VENCEU vermelho; BASES/PILARES/PEDRA/SENA/
  CÁPSULAS/AR/COMPRIMIDO/NÍVEL/ferro/fábrica/peças/rebites/furo/milímetro creme; ANOS/MESES/DIAS/OPERÁRIOS/
  GUINDASTES/REBITE/AQUECIA/SEGURAVA/MARTELAVAM laranja; TOPO/ALTA/MUNDO/VENTO/CURVAS/PERNAS/CÁLCULO/CENTÍMETROS
  verde; ANTENA/TELÉGRAFO/FIO/VISITAS/ANO ciano; AGORA/SABE amarelo).

## 5. Critérios de aceite e notas de verificação

Checklist: gancho (número + prazo + duas perguntas nos 10 primeiros segundos — "Como foi construída? E por que
ainda está lá?" em W15–W23) ✔; **uma espinha só**: por que existiu (s2–s3) → como (s4–s7, em ordem de obra: bases →
peças → montagem → topo) → por que ainda está lá (s8); **nenhuma cena de curiosidade solta**; cada número da voz
tem ≥ 2 fontes (§5.1) e aparece em tela (badge/painel) com a forma exata; o mundo é **um só diorama** e nunca é
desmontado; a torre **se desfaz** na s3 e **se monta** na s6 pela mesma trilha; "Agora você sabe" fecha o vídeo com
respiro; duração final 90,00 s; loudness −14 LUFS, pico ≤ −1 dBTP (regra da série).

### 5.1 Fontes (pesquisa de 2026-12-05) — cada fato da narração com ≥ 2 fontes

- **Site oficial da Torre Eiffel** — https://www.toureiffel.paris/en/the-monument/history e …/key-figures: 107
  projetos; Koechlin/Nouguier/Sauvestre/Eiffel; 18.038 peças; 5.300 desenhos; 2.500.000 de rebites (1/3 cravados
  no canteiro); turma de 4 (aquecer, segurar, formar a cabeça, bater); 7.300 t de ferro (10.100 t total); 150–300
  operários; 2 anos, 2 meses e 5 dias (26 jan 1887 → 31 mar 1889); peças desenhadas com 0,1 mm; fábrica de
  Levallois-Perret; cápsulas estanques com ar comprimido no lado do Sena; guindastes a vapor trepadores; andaimes;
  caixas de areia e macacos hidráulicos (1 mm); 20 anos de concessão, salva pela ciência e pelo rádio; protesto
  publicado em *Le Temps* em 14 fev 1887 e a resposta de Eiffel ("a Torre terá a sua própria beleza… a resistência
  ao vento"); 2 milhões de visitantes na exposição; 57/115/276 m; 300 m (312 m com a bandeira); 330 m hoje.
- **Site oficial — "A Torre Eiffel e a ciência"** — https://www.toureiffel.paris/en/the-monument/eiffel-tower-and-science:
  1898 Ducretet (4 km, Panthéon); 1903 Eiffel oferece a torre ao capitão Ferrié (400 km); 1909 estação militar
  subterrânea; concessão renovada em 1º jan 1910; 6.000 km em 1913; 1921 primeiros programas de rádio; 1935 TV.
- **Wikipedia (EN) — Eiffel Tower / Gustave Eiffel** — https://en.wikipedia.org/wiki/Eiffel_Tower e
  …/Gustave_Eiffel (cópias em structurae.net): bases leste/sul sobre lajes de concreto de 2 m; pernas oeste/norte
  (lado do Sena) com cápsulas de ar comprimido (15 m × 6 m) até 22 m, lajes de 6 m, blocos de calcário; 1.700 +
  3.629 desenhos; furos com 0,1–1 mm; nada furado no canteiro; pernas a 54°; guindastes trepadores; 2,5 milhões de
  rebites; 7.300 t; 1.665 degraus; 60 t de tinta a cada 7 anos; balança até 6–9 cm; dilatação de 15 cm (18 cm de
  inclinação com o sol); mais alta do mundo até 1930 (41 anos); comitê dos trezentos; concessão de 20 anos.
- **Scientific American (jun 1889), "The Eiffel Tower"** — https://www.scientificamerican.com/article/the-eiffel-tower-1889-06/:
  quatro alicerces independentes; pernas 2 e 3 sobre brita a 7 m; pernas 1 e 4 (lado do Sena) com escavação por
  cápsulas e ar comprimido abaixo do nível do rio (40–52 pés ≈ 12–16 m); 7.300 t de ferro; curvas calculadas para o
  vento; alicerces não cederam.
- **Encyclopædia Britannica (1911), "Eiffel Tower"** — https://www.studylight.org/encyclopedias/eng/bri/e/eiffel-tower.html:
  alicerces com cápsulas e ar comprimido a ~15 m no lado do Sena e ~9 m no outro; pernas a 54°; 1º andar 57 m,
  2º 115 m, 3º 276 m; início em 28 jan 1887; altura total atingida em 13 mar 1889.
- **Worldfairs.info — "Construction" (relato de 1889)** — https://en.worldfairs.info/expopavillondetails.php?expo_id=6&pavillon_id=1008:
  cápsulas de 15 m × 6 m com ~30 trabalhadores por 2 horas, afundadas 5 m abaixo da água; quatro cápsulas por pilar;
  blocos de calcário de Château-Landon; início da montagem do metal em 30 jun 1887; caixas de areia para alinhar as
  vigas.
- **SN Explores — "Fun facts about the Eiffel Tower"** — https://www.snexplores.org/article/fun-facts-about-eiffel-tower:
  54° calculados para o vento (forma "moldada pelo vento"); 2 anos, 2 meses e 5 dias; mais alta até 1930 (Chrysler);
  10.100 t; 1.665 degraus; 18.000 peças; 2,5 milhões de rebites; 60 t de tinta a cada 7 anos; 15 cm de variação
  térmica; 7 cm de balanço.
- **Plus.maths.org — "Shaped by the wind"** — https://plus.maths.org/content/shaped-wind: a forma como solução
  matemática do momento do vento (Eiffel projetou para 4 kN/m²; recorde de vento 214 km/h em 1999).
- **fStructures — engenharia estrutural** — https://fstructures.com/structures/eiffel-tower-structural-engineering/:
  a tangente da perna alinhada à resultante do vento acima de cada seção; treliça aberta reduz o arrasto; deflexão
  de projeto 70 mm; período natural 10–12 s.
- **Learn Architecture — "Why Was the Eiffel Tower Controversial?"** — https://learnarchitecture.online/blogs/architecture-design/eiffel-tower-controversy:
  "Protest against the Tower of Monsieur Eiffel" em 14 fev 1887 no *Le Temps*, endereçada a Alphand; ~40
  assinaturas (o site oficial), "inútil e monstruosa", "chaminé de fábrica", "sombra odiosa por vinte anos";
  resposta de Eiffel; a abertura ao público em 15 mai 1889 com ~2 milhões de visitas.
- **Confinity / Timescope — "The Arch That Was Meant to Come Down" / "Why Was the Eiffel Tower Built?"** —
  https://www.confinity.com/landmarks/eiffel-tower e https://www.timescope.com/en/blog/why-was-the-eiffel-tower-built:
  concurso de maio de 1886 com 107 projetos; 18.038 peças em Levallois-Perret com 0,1 mm; parafusos trocados por
  rebites; guindastes trepadores; menos de 300 operários; concessão de 20 anos com vencimento em 1909; salva pelo
  telégrafo sem fio; 330 m hoje (antena de 2022).
- **SETE (operadora) — dados financeiros e de visitas** — https://sete.toureiffel.paris/en/sete/financial-data e
  AFP/France 24 (19 jan 2024): 6,19 mi (2022), 6,32 mi (2023), 6,29 mi (2024), 6,74 mi (2025) de visitas/ano →
  "seis milhões de visitas por ano".

### 5.2 Declarações e simplificações (declaradas em tela ou neste roteiro)

1. **Diorama esquemático:** orientação do Champ de Mars alinhada aos eixos (na realidade, a 45° do meridiano),
   Sena mais estreito, pavilhões da exposição genéricos (inspirados nos palácios de 1889), fábrica de
   Levallois-Perret "ao fundo" (na verdade a 5 km), Trocadéro reduzido a colinas. Declarado no README e nos
   painéis ("esquemático").
2. **Profundidade das cápsulas:** as fontes divergem (12–22 m) → a narração diz apenas "abaixo do rio"; a cota 2D
   mostra "ABAIXO DO NÍVEL DO RIO", não um número.
3. **Início da obra:** 26 jan (site oficial) vs 28 jan (Wikipedia/Britannica) → a narração e os painéis dizem
   "janeiro de 1887" e "2 anos, 2 meses e 5 dias" (figura oficial).
4. **Turma de rebites:** a divisão real é 1 aquecendo, 1 segurando, 1 formando a cabeça, 1 martelando → a narração
   resume "dois martelavam" (ritmo); o esquema 2D mostra as 4 funções corretas.
5. **"300 operários":** as fontes dizem 150–300 no canteiro (≈300 no pico) → badge "300 operários" com subtítulo
   "150 a 300".
6. **Resposta de Eiffel:** paráfrase em português de "I believe that the Tower will have its own beauty" — o
   painel-jornal marca como citação traduzida.
7. **Balanço do topo na cena 7:** exagerado ~20× para ser visível, **declarado em tela**; a chamada 2D dá o valor
   real (6–9 cm).
8. **"As curvas das pernas são cálculo":** Eiffel descreveu a curvatura das quatro arestas como determinada
   matematicamente pelo vento; a visualização da tangente é esquemática.
9. **"Em 1909, o prazo venceu":** a concessão terminaria em 1909/1º jan 1910; a renovação por 70 anos foi assinada
   em 1º jan 1910 → o badge diz "renovada em 1910".
10. **"Seis milhões de visitas por ano":** 6,2–6,3 milhões em 2022–2024 (SETE); 2025 ≈ 6,7 milhões.
11. **Imagens do storyboard são conceitos** no estilo do diorama, não quadros finais; o enquadramento definitivo é
    definido no diorama real (Fase 2, com `cam-probe.ts`).
