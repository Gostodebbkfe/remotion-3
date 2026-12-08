# Roteiro — Petra: como foi construída (e por que ainda está de pé) — Short 90 s

> Vídeo 7 — **FASE 1 APROVADA · FASE 2 ENTREGUE (2026-12-07) · AJUSTES v2 ENTREGUES (2026-12-07: trabalhadores detalhados, fim do
> piscar — narração, cortes e plano da cena inalterados; ver README "Ajustes v2") · AJUSTES v3 ENTREGUES (2026-12-07: "janelas"
> flutuantes removidas, S7 em closes com cortes sobre "Templo / teatro / rua", S8 close + planta da trincheira — narração e
> cortes entre cenas inalterados; §2 cenas 7 e 8 já descreve a v3; ver README "Ajustes v3").** Convenção de timestamps MM:SS a 30 fps; quadros em
> intervalo semiaberto [início, fim); 90 s = 2700 frames (0–2699). Os tempos de §2 são os planejados (estimativa pré-TTS a
> 155 palavras/min); **os cortes reais, medidos sobre a voz escolhida (voice-04), são 0 · 382 · 659 · 1026 · 1330 · 1633 · 1948 ·
> 2337 · 2700 (12,73 · 21,97 · 34,20 · 44,33 · 54,43 · 64,93 · 77,90 · 90,00 s)** — todas as âncoras do `scene-plan.ts` (câmera,
> trilhas, badges, cues) são por palavra real. O mundo 3D de Petra (§1.3) está implementado em `src/components/`.

**Mesmo formato e processo dos vídeos 1–6:** Short vertical 1080 × 1920, 90 s, 30 fps, pt-BR, narração única, diorama low-poly 3D
(React Three Fiber) construído diante do espectador, painéis 2D esquemáticos, badges técnicos, legendas palavra a palavra, fecho
"Agora você sabe". **Pedido desta edição: "o mesmo foco, dando mais detalhes às construções e aos arredores"** — a espinha continua
sendo *como foi construída — e por que ainda está de pé*, mas cada cena carrega **mais peças de arquitetura** (colunas, frontões,
tholos, urna, canal, tubos, vigas, fileiras do teatro) e **mais arredores** (rota do incenso, desfiladeiro, cidade construída, paredão
dos Túmulos Reais, Mosteiro no alto, Wadi Musa hoje). O gancho segue a gramática da série: número + lugar + o contraste
"caiu / segue de pé" + "Como?".

**Uma espinha só:** **como os nabateus fizeram uma cidade no deserto — entalhando o penhasco e erguendo o vale — e por que o
terremoto de 363 levou a cidade construída mas não levou as fachadas: porque elas SÃO o penhasco.**

## 1. Briefing de produção

### 1.1 Estrutura em 8 cenas (gancho → por que ali → 4 comos → por que ainda existe)

| # | Pergunta | Resposta em uma linha | Duração |
| --- | --- | --- | --- |
| 1 | Gancho | Petra, Jordânia: cidade entalhada na rocha, quase 40 m de fachada no Tesouro. Terremotos derrubaram a cidade; as fachadas seguem de pé há 2 mil anos. Como? | 11,5 s |
| 2 | **Por quê (ali)** | A rota do incenso passa por aqui: pedágio e controle dos poços. A cidade nasce num vale escondido atrás de um desfiladeiro (o Siq) | 10 s |
| 3 | **Como (1) — água** | Chuva no deserto é enchente: represa de 13 m e túnel de desvio de ~90 m na boca do Siq; canal e tubos de cerâmica lá dentro; 200 cisternas na cidade | 13 s |
| 4 | **Como (2) — o entalhe** | O Tesouro: 40 m de fachada entalhados DE CIMA PARA BAIXO, sem andaimes; 6 colunas coríntias, tholos no 2º andar, urna no topo; 3 anos | 11,5 s |
| 5 | **Como (3) — a cidade construída** | Qasr al-Bint com vigas de junípero contra os abalos; teatro de 45 fileiras cortado na rocha; uma longa rua de colunas | 11 s |
| 6 | **Como (4) — a escala** | 800 fachadas nas paredes; Túmulos Reais na parede leste; o Mosteiro, 47 m, no alto de 800 degraus | 10 s |
| 7 | **Por que ainda está de pé (1)** | 363: o terremoto derruba templo, teatro, rua — tudo que foi CONSTRUÍDO. As fachadas ficam: elas são o penhasco. Mais abalos; a cidade esvazia | 12 s |
| 8 | **Por que ainda está de pé (2) — hoje** | Vento e sal roem ~1 cm por milênio; Patrimônio (1985), Maravilha (2007), ~600 mil visitas por ano. Agora você sabe | 11 s |

Soma: 11,5 + 10 + 13 + 11,5 + 11 + 10 + 12 + 11 = **90 s** → frames **345 · 300 · 390 · 345 · 330 · 300 · 360 · 330 = 2700**.

### 1.2 O que fica de fora (de propósito)

Os reis e a dinastia (Aretas IV, Obodas), a anexação romana de 106 d.C., a câmara com 12 esqueletos (2024) e os túmulos sob o pátio
(2003), a lenda do tesouro na urna (marcas de bala), o Arco Monumental do Siq (desabou em 1896), o Templo dos Leões Alados e o
Grande Templo (aparecem no diorama como volume, sem nome), Djinn Blocks e a Tumba do Obelisco, o Alto Lugar do Sacrifício, a
Igreja de Petra (Túmulo da Urna → catedral em 446), a "descoberta" de Burckhardt (1812), Indiana Jones, a evacuação de 1.800
turistas em maio/2025, o reboco e a pintura original das fachadas. Nada disso responde "como foi construída" ou "por que ainda
está de pé" — ou pesaria demais nos 90 s. Ficam em §5.2 como nota.

### 1.3 Inventário do mundo 3D (um só diorama, 1 u3d = 1 m; tudo presente desde o quadro 0, nada aparece/some de repente)

- **Vale central** (eixo leste–oeste, ~900 m): piso de areia clara com o leito do wadi (Pedra) ao centro; paredões de arenito
  rosa-alaranjado (Umm Ishrin) em U ao redor — norte (Jebel al-Khubtha), leste (Jebel al-Madhbah, onde fica o teatro), oeste
  (Jebel al-Barra / caminho do Mosteiro); faixas horizontais mais claras/escuras (estratificação) e topo Disi mais claro.
- **Siq** (leste): fenda de 1,2 km comprimida para ~700 m no diorama (proporção declarada), paredes de 80 m, largura 3–10 m,
  piso em declive; **arco monumental** na boca externa (só os pegamentos na rocha — desabou em 1896); **nichos votivos** com
  betilos nas paredes; **canal coberto** (lado sul, lajes) e **tubos de cerâmica** (lado norte), visíveis em raio-x.
- **Boca do Siq (Bab as-Siq):** **represa** de 13 m (muro de pedra seca) e **túnel de desvio Al-Mudhlim** (88 m × 12,8 m) através
  do esporo, despejando no Wadi Mudhlim/Mataha; **poços/cisternas** na abordagem.
- **Tesouro (Al-Khazneh)** na saída do Siq, na parede norte do Outer Siq: fachada 39 m × 25 m, 2 pavimentos (6 colunas coríntias +
  frontão; tholos entre frontões partidos + urna), interior = câmara quadrada lisa; **plataforma de trabalho** e **mureta de rocha
  não cortada** na frente para a cena do entalhe (Rababeh); pátio com a camada de aluvião.
- **Cidade construída** no centro do vale: **Qasr al-Bint** (23 m, blocos de arenito rebocados, **vigas de junípero** nas paredes,
  plataforma traseira), Templo dos Leões Alados em frente (volume), **teatro** na encosta sul (45 fileiras em 3 divisões,
  95 m de diâmetro, **tocos de túmulos anteriores** na parede acima da suma cavea, frons scaenae de alvenaria),
  **rua colonnada** leste–oeste com lojas e a Porta do Temenos, Grande Templo ao sul (volume), casas/tendas de taipa no vale.
- **Paredão leste — Túmulos Reais:** Túmulo da Urna (16 m × 26 m, com a cripta aberta), Túmulo da Seda, Túmulo Coríntio, Túmulo do
  Palácio (o maior, 5 pavimentos); **centenas de fachadas menores** (instâncias) em todas as paredes e na Rua das Fachadas
  após o Tesouro.
- **Mosteiro (Ad-Deir)** no alto a oeste (~1,5 km do vale; comprimido), fachada 47 m × 48 m (8 pilares, tholos, urna de 9 m),
  **escadaria de 800 degraus** em zigue-zague cortada na rocha; platô com o vale lá embaixo.
- **Hoje:** **Wadi Musa** (casas claras de 2–4 andares com caixas-d'água) no platô a leste/da boca do Siq; centro de visitantes,
  turistas (Figures com roupas coloridas), cavalos/jumentos na entrada, trincheira de escavação com estacas (só 15% escavado).
- **Pedreiras** (blocos ≤ 4 t) nos flancos norte e sul do vale (metade da pedra veio das fachadas, metade de pedreiras primárias).
- **Luz:** sol de dia claro (o vídeo é de dia, com **anoitecer só na cena 7**), céu azul-profundo, sombras longas; **trilhas**:
  `siq.xray`, `dam.build`, `tunnel.flow`, `water.flood`, `canal.flow`, `cistern.on`, `treasury.carve`, `scaffold.none`,
  `city.build`, `theatre.carve`, `street.build`, `facades.highlight`, `quake.on`, `ruin.on`, `water.break`, `night.amount`,
  `people.leave`, `town.on`, `tourists.on`, `fade`.

## 2. Cena a cena

> W(n) = quadro local da n-ésima palavra da fala (índice 0) — estimado em 155 palavras/min até o TTS; os badges aparecem
> 1 quadro após a palavra e somem `fim − 4` (ou na palavra indicada). Textos de badge ≤ 24 caracteres.

### Cena 1 · Gancho — quase quarenta metros de fachada na rocha (00:00,0–00:11,5 · 345 frames)
- **Narração (28 palavras):** "Petra, Jordânia: uma cidade entalhada na rocha, quase quarenta metros de fachada no Tesouro.
  Terremotos derrubaram a cidade; as fachadas seguem de pé há dois mil anos. Como?"
- **Imagem:** câmera **dentro do Siq**, baixa (y 2 m), avançando entre paredes de 80 m com uma faixa de céu; luz refletida em
  rosa nas paredes; nichos passam no 1º plano. Em "quase quarenta metros" (W7) o vão se abre e o **Tesouro surge de frente**
  (dolly-in de 160 → 120 m); **régua 2D "39 M"** sobe pela fachada (W7→W10) com as marcas **2º ANDAR** (tholos) e **SÉC. I d.C.**;
  em "Terremotos derrubaram a cidade" (W14) a câmera **sobe em grua** e recua (crane 120 → 260 m) revelando o paredão inteiro
  coberto de fachadas e, no vale atrás, o **toco do Qasr al-Bint** e as colunas tombadas da rua (tudo já presente); em "Como?"
  (W27) título 2D **COMO?**.
- **Badge:** ℹ **TESOURO · 39–40 M** — "Al-Khazneh · túmulo real, séc. I d.C." (W2 → fim−4).
- **Áudio:** whoosh de abertura; vento no desfiladeiro (eco); badge; régua subindo; "question".

### Cena 2 · Por quê (ali) — a rota do incenso e o vale escondido (00:11,5–00:21,5 · 300 frames)
- **Narração (24):** "Tudo começa com incenso: a rota passa por aqui. Os nabateus cobram pedágio e controlam os poços, num vale
  escondido atrás de um desfiladeiro."
- **Imagem:** corte para **visto de alto, do leste** (plano geral 1.400 m): planalto desértico, a boca do Siq com o Arco
  Monumental (pegamentos) e, atrás das montanhas, o vale fechado. Uma **rota pontilhada 2D** entra pelo leste com o rótulo
  **ARÁBIA → MEDITERRÂNEO · 2.400 KM** (W3→W8); **caravana de camelos** (low-poly, 6 animais + 4 condutores) caminha para a
  boca do Siq; em "pedágio" (W12) um **portão de pedra** com dois guardas fecha o vão (rótulo **PEDÁGIO**); em "poços"
  (W16) **poços** (anéis de pedra) acendem ao longo da rota com o rótulo **POÇOS**; em "vale escondido" (W18) a câmera mergulha
  para a fenda (orbit + dolly-in 1.400 → 320 m) e mostra o vale fechado do outro lado.
- **Badges:** ❓ **ROTA DO INCENSO** — "Arábia → Mediterrâneo · pedágio e poços" (W3 → W9); ✔ **VALE ESCONDIDO** — "Siq: 1,2 km
  de desfiladeiro, 3 m no ponto mais estreito" (W18 → fim−4).
- **Áudio:** whoosh-soft; passos de camelo (ritmo grave); sino de caravana; badge; moedas (pedágio); badge.

### Cena 3 · Como (1) — domar a enchente: represa, túnel, canal, cisternas (00:21,5–00:34,5 · 390 frames)
- **Narração (32):** "Chuva no deserto é enchente. Na entrada do desfiladeiro, represa de treze metros e um túnel de desvio de
  quase noventa. Lá dentro, canal e tubos de cerâmica; na cidade, duzentas cisternas."
- **Imagem:** continua da boca do Siq (cena 2), mais perto (320 m). Em "Chuva" (W0) **chuva** (partículas) e a **enxurrada**
  desce o wadi de leste (plano d'água marrom com espuma, 0 → 1,5 m) e bate na boca do Siq (W0→W4); badge ✖ **ENCHENTES
  RELÂMPAGO**; em "represa" (W9) operários erguem a **represa de 13 m** bloco a bloco (`dam.build` 0→1, W9→W13) e a água fica
  represada atrás dela (sobe 0 → 11 m); em "túnel de desvio" (W15) **raio-x** do esporo mostra o **túnel de 88 m** (W15→W19) e a
  água é **desviada** por ele para o Wadi Mudhlim (a lâmina desce de 11 → 3 m; nada some — o volume é redirecionado); em "Lá
  dentro" (W21) a câmera entra no Siq em raio-x: **canal coberto** na parede sul (azul, correndo) e **tubos de cerâmica**
  (tubos cônicos encaixados) na norte (W23→W27), nichos com betilos no 1º plano; em "na cidade" (W28) corte para o vale em
  raio-x: **cisternas** (câmaras cônicas rebocadas sob o chão) enchem (W28→W31).
- **Badges:** ✖ **ENCHENTES RELÂMPAGO** — "O Siq vira rio num temporal de inverno" (W1 → W5); ✔ **REPRESA · 13 M** — "Bab as-Siq
  + túnel de desvio Al-Mudhlim · 88 m" (W10 → W20); ✔ **CANAL + TUBOS** — "Canal coberto ao sul · tubos de cerâmica ao norte"
  (W23 → W27); ✔ **200 CISTERNAS** — "Cidade de 20–30 mil habitantes" (W30 → fim−4).
- **Áudio:** chuva + trovão distante; enxurrada; whoosh-soft; badge; marteladas de pedra; badge; água correndo no túnel; gotas
  com eco (Siq); água enchendo; badge.

### Cena 4 · Como (2) — o Tesouro: de cima para baixo, sem andaimes (00:34,5–00:46,0 · 345 frames)
- **Narração (27):** "O Tesouro: fachada entalhada de cima para baixo, sem andaimes. Seis colunas coríntias, um templo circular
  no segundo andar, uma urna no topo. Três anos de obra."
- **Imagem:** corte para a **parede do Tesouro ainda inteira** (rocha lisa, com a plataforma de trabalho no topo e o desenho
  da fachada em linha clara); câmera de 3/4, 110 m. Em "de cima para baixo" (W4→W9) a fachada é **revelada de cima para baixo**
  (`treasury.carve` 0→1): a face bruta desce — a **cornija** aparece, depois o **2º pavimento** (tholos, frontões partidos,
  **urna**), depois o **1º pavimento** (6 colunas + frontão); **operários em pé sobre a mureta de rocha não cortada** que
  desce junto (Rababeh), cinzelando; **blocos e lascas** rolam para o pátio e ficam lá (fragmentos); rótulo 2D **SEM ANDAIMES**
  com um "✖" sobre o desenho de um andaime; em "Seis colunas" (W10) a câmera aproxima do 1º pavimento (dolly 110 → 70 m) e
  **pins** marcam: **CAPITÉL CORÍNTIO**, **FRONTÃO**; em "templo circular" (W14) pan para cima: pin **THOLOS**, **FRONTÕES
  PARTIDOS**; em "urna" (W20) pin **URNA** (arenito maciço); em "Três anos" (W23) **contador 2D "3 ANOS"** e os operários saem
  pela rampa (caminham; nada some).
- **Badges:** ℹ **DE CIMA PARA BAIXO** — "Sem andaime: operários em pé na rocha não cortada" (W4 → W9); ℹ **6 COLUNAS CORÍNTIAS**
  — "Frontão inferior · 2 pavimentos · 39 m × 25 m" (W10 → W18); ℹ **THOLOS E URNA NO TOPO** — "Templo circular entre frontões
  partidos · urna de arenito maciço" (W15 → W22); ✔ **3 ANOS DE OBRA** — "Estimativa de Rababeh (2005) e da missão jordana"
  (W23 → fim−4).
- **Áudio:** whoosh-soft; cinzel ×n (ritmo); pedra caindo; badge; cinzel; tick nos pins; badge; raspagem; badge; acorde curto
  em "Três anos".

### Cena 5 · Como (3) — a cidade construída: templo, teatro, rua de colunas (00:46,0–00:57,0 · 330 frames)
- **Narração (27):** "A cidade construída: Qasr al-Bint, com vigas de junípero contra os abalos. Um teatro de quarenta e cinco
  fileiras na rocha. E uma longa rua de colunas."
- **Imagem:** corte para o **centro do vale** (orbit leste → sul, 420 → 300 m). Em "Qasr al-Bint" (W3) o **templo de 23 m**
  sobe bloco a bloco (`city.build` 0→1, W3→W11) com **guincho de madeira** e operários; em "vigas de junípero" (W6) **raio-x**
  da parede mostra as **vigas escuras** em fiadas horizontais (pin **VIGAS DE JUNÍPERO**) e a legenda **REDUZEM O CISALHAMENTO**;
  em "Um teatro" (W12) pan/orbit para a encosta sul: as **45 fileiras** são **cortadas de baixo para cima** (`theatre.carve`
  0→1, W12→W20) — na parede acima da suma cavea ficam os **tocos de túmulos anteriores** cortados ao meio (pin **TÚMULOS
  CORTADOS**); contador 2D das fileiras (1 → 45); em "rua de colunas" (W21) a **rua colonnada** se estende leste–oeste
  (`street.build` 0→1, W21→W26): colunas erguem em sequência, lojas dos dois lados, a Porta do Temenos no fim.
- **Badges:** ℹ **QASR AL-BINT · 23 M** — "Vigas de junípero: rede antisísmica nas paredes" (W3 → W11); ℹ **TEATRO · 45
  FILEIRAS** — "Cortado na encosta · atravessa túmulos antigos · 95 m" (W12 → W20); ℹ **RUA DE COLUNAS** — "Eixo da cidade:
  lojas, Temenos e templos" (W21 → fim−4).
- **Áudio:** whoosh-soft; guincho (rope-creak); blocos assentando (stone-drop ×n); badge; tick (madeira); badge; cinzel ×n;
  contador (ticks acelerando); badge; colunas (clank/stone-drop em série).

### Cena 6 · Como (4) — a escala: 800 fachadas, Túmulos Reais, Mosteiro (00:57,0–01:07,0 · 300 frames)
- **Narração (23):** "E paredes viram arquitetura: oitocentas fachadas. Os Túmulos Reais, na parede leste. O Mosteiro, quarenta
  e sete metros, no alto de oitocentos degraus."
- **Imagem:** a câmera **sobe e orbita** para a parede leste (300 → 520 m). Em "oitocentas fachadas" (W4) **pins pequenos
  acendem em onda** por todas as paredes do vale (centenas de instâncias; contador 2D sobe até **800**) — rótulo **FACHADAS
  RUPESTRES**; em "Túmulos Reais" (W6) dolly-in para o paredão leste: **Túmulo da Urna**, **da Seda**, **Coríntio**, **do
  Palácio** (pins com nome); em "O Mosteiro" (W12) a câmera **voa para oeste e sobe** (520 → 900 m) até o **Ad-Deir no alto**
  — fachada 47 m × 48 m — com a **escadaria de 800 degraus** em zigue-zague (pin **800 DEGRAUS**) e o vale lá embaixo ao amanhecer
  (luz dourada).
- **Badges:** ℹ **800 FACHADAS** — "Monumentos rupestres catalogados (Rababeh 2005)" (W4 → W5+8); ℹ **TÚMULOS REAIS** — "Parede
  leste · Urna · Seda · Coríntio · Palácio" (W7 → W11); ℹ **MOSTEIRO · 47 M** — "Ad-Deir · 48 m de largura · 800 degraus"
  (W13 → fim−4).
- **Áudio:** whoosh-soft; shimmer (pins acendendo); ticks em onda; badge; vento alto; badge; acorde aberto subindo (voo);
  badge.

### Cena 7 · Por que ainda está de pé (1) — 363: a cidade cai, o penhasco fica (01:07,0–01:19,0 · 360 frames)
- **Narração (29):** "Em 363, um terremoto atinge Petra: quase metade rui. Templo, teatro, rua: o que foi construído vai ao
  chão. As fachadas ficam: elas são o penhasco. A cidade esvazia."
- **Imagem:** corte para o centro do vale (visto do nordeste, 380 m), **a tarde cai** (`night.amount` 0 → 0,5 em W0→W2);
  em "terremoto" (W3) a **terra treme** (`quake.on`; o tremor está na pose da câmera, então rótulos 2D e mundo tremem
  juntos), **poeira** em duas camadas; a câmera **desce ao centro da cidade** (f70) e faz **um close para cada coisa
  destruída, com o corte sobre a palavra que a nomeia**: **Qasr al-Bint** (f112 → W10): o topo desaba — a laje cai com o
  bloco de baixo, as fiadas de cima se soltam bloco a bloco (rótulo **TEMPLO DESABA**; "quase metade rui. Templo,"); CORTE em
  "teatro" (W10+1) para o **frons scaenae** de alvenaria tombando com o entulho aos pés (quase frontal a 70 m, a rua fora do
  quadro; rótulo **TEATRO DESABA**); CORTE em "rua:" (W11+1) para as **colunas da rua tombando** uma a uma (trilha própria
  `ruin.street`, cada coluna num instante aleatório do close; rótulo **RUA DESABA**; "o que foi construído vai ao chão");
  o **Templo dos Leões Alados** e o **Grande Templo** desabam ao fundo (`ruin.on`), o **canal do Siq racha** e a **água para
  de correr** (`water.break`); badge ✖ **TERREMOTO · 363**; badge ✖ **O QUE FOI CONSTRUÍDO CAI** (W12 → W18); em "As
  fachadas ficam" (W20) a câmera **sobe para o paredão leste** (a noite adensa para 0,75, sob a lua): as fachadas dos Túmulos Reais
  **intactas** sob a lua; **corte transversal 2D** (painel) mostra a fachada como face do próprio penhasco — rótulo
  **FACHADA = ROCHA**; badge ✔ **ELAS SÃO O PENHASCO**; em "A cidade esvazia" (W26) **moradores saem pelo Siq** com jumentos
  (caminham até sumir na fenda), casas de taipa esvaziam; umas tendas beduínas ficam nas cavernas; a noite passa para a manhã.
- **Badges:** ✖ **TERREMOTO · 363** — "19 de maio · Cirilo de Jerusalém: 'quase metade'" (W3 → W8); ✖ **O QUE FOI CONSTRUÍDO
  CAI** — "Templo, teatro, rua e o sistema de água" (W12 → W18); ✔ **ELAS SÃO O PENHASCO** — "Fachada rupestre = face do morro:
  nada para desabar" (W20 → W25); ✖ **ABALOS: 419 · 551 · 747** — "A cidade esvazia; beduínos ficam nas cavernas" (W26 → fim−4).
- **Áudio:** vento; terremoto (quake + rumble); pedra caindo ×n (stone-crash); colunas tombando (crumble); água parando;
  badge ×2; silêncio curto; nota grave sustentada (fachadas); badge; passos distantes; badge.

### Cena 8 · Por que ainda está de pé (2) — hoje: um centímetro por milênio (01:19,0–01:30,0 · 330 frames)
- **Narração (28):** "Hoje, o vento e o sal roem cerca de um centímetro por milênio. Patrimônio em 1985, maravilha em 2007,
  quase seiscentas mil visitas por ano. Agora você sabe."
- **Imagem:** **dia claro**; corte para o Tesouro de frente (120 m): **turistas** na praça (`tourists.on`), **poeira fina**
  caindo da cornija (partículas) com a **medida 2D "≈ 1 CM / MILÊNIO"** (W6→W12) e pin **SAL** nas eflorescências brancas
  da base; em "Patrimônio em 1985" (W13) **selo ✔ 1985**; em "maravilha em 2007" (W16) **selo ✔ 2007**; em "visitas por ano"
  (W19) **contagem 2D até 582.550** com a praça cheia; **CORTE** para a trincheira (W19+1): plano médio de ENE → arco e push-in
  até o **close** da escavação (2,6 m de profundidade real, paredes estratigráficas, malha de cordéis, estacas, sacos de areia,
  achados no piso, **6 arqueólogos**; pin **SÓ 15% ESCAVADO**); em "ano" a câmera **sobe em vertical até a planta da
  trincheira** (68 m, a escavação inteira no quadro) e em "Agora" (W25) **CORTE** para o plano final: **Wadi Musa** no platô
  em primeiro plano, a fenda do Siq e o paredão atrás (520 m, de leste); brilho dourado suave; fade para preto nos últimos 14
  frames (`fade` fim−14 → fim−2).
- **Badges:** ℹ **EROSÃO · 1 CM/MILÊNIO** — "Vento e sal · até 40 mm em 50–100 anos pelo tato" (W6 → W12); ✔ **PATRIMÔNIO ·
  1985** — "UNESCO · Parque Arqueológico de Petra" (W13 → W15); ✔ **MARAVILHA MUNDIAL · 2007** — "New7Wonders · voto global"
  (W16 → W18); ℹ **582 MIL VISITAS · 2025** — "+27% sobre 2024 · só 15% escavado" (W19 → W24).
- **Áudio:** whoosh-soft; multidão de hoje; vento; badge ×4; clique de câmera; brilho; **silêncio** em "Agora você sabe"; acorde
  final; fade.

## 3. Tempo

Planejado (s): 11,5 · 10 · 13 · 11,5 · 11 · 10 · 12 · 11 = 90 → frames 345 · 300 · 390 · 345 · 330 · 300 · 360 · 330 = 2700.
Primeira fala a 0,45 s; corte de cada cena 0,25 s antes da primeira sílaba; pausa de 0,45 s entre falas. **218 palavras** (vídeo 6:
216). Cada duração foi escolhida para a última palavra da fala caber na cena a 155 palavras/min (margem ≥ 0,25 s; s3 é a fala
mais longa, 32 palavras, e recebe 13 s). Com a narração real, os cortes passam a ser derivados das durações medidas
(`utils/timing.ts`); se a voz for mais lenta (vídeo 6: `atempo` 1,139), ajusto `atempo` até ~1,10 ou corto palavras — sem mudar a
estrutura. A última legenda de cada cena precisa terminar antes do fim da cena (sondado com `scripts/plan-probe.ts`).

## 4. Áudio, legendas e trilha

- **Narração:** pt-BR, voz a escolher em audição (a do vídeo 6, `voice-02`, se disponível; senão a mais próxima: grave, documental
  direto). Uma fala por cena.
- **Efeitos** (`scripts/sfx.py`: 58 WAVs herdados + **novos desta edição**: `rain`, `thunder-far`, `flood-rush`, `camel-steps`,
  `caravan-bell`, `coins`, `water-flow`, `echo-drip`, `wind-high`, `rock-slide`, `wood-beam`, `crowd-today` já existe): whoosh,
  whoosh-soft ×7, badge ×22, question, ruler-rise, wind, wind-high, camel-steps, caravan-bell, coins, rain, thunder-far,
  flood-rush, hammer, water-flow, echo-drip, chisel, chisel-2, stone-drop ×n, rock-slide, rope-creak, winch, tick ×n, clank,
  shimmer ×2, quake, stone-crash, crumble, rumble-soft, crowd-today, camera-click, final.
- **Trilha** (`scripts/music.py`, 90 s, escrita para este tema; **escala hijaz / frígia dominante** (D E♭ F♯ G A B♭ C) para o clima
  nabateu; 94 bpm; grade de cortes calculada do `vo.json`): s1 **drone grave** em ré + cascata de notas curtas de "oud" (onda
  triangular com decay rápido) que abre num acorde quando o Tesouro aparece; s2 **ritmo de caminhada** (tambor de moldura em
  colcheias, acento em 2 e 4) + oud em ostinato; s3 tempestade (ruído filtrado descendente) → **arpejos de água** (pentatônica)
  quando a represa desvia a enchente; s4 o oud leva a melodia, o cinzel é o metrônomo, acorde suspenso em "Três anos"; s5 tambor de
  obra em semínimas + acordes em blocos com o teatro subindo; s6 melodia ampla de cordas (voo até o Mosteiro); s7 cluster grave
  + terremoto → silêncio → nota sustentada (fachadas); s8 acorde maior com "sino", multidão, **silêncio em "Agora você sabe"** e
  último acorde. Música a 0,5 e ducking para 0,17 sob a voz.
- **Legendas:** blocos ≤ 17 caracteres, 66 px, 900, palavra falada em destaque; palavras-chave coloridas (números amarelos;
  PETRA/JORDÂNIA/NABATEUS/TESOURO/QASR/MOSTEIRO ciano; INCENSO/ROTA/PEDÁGIO/POÇOS laranja; ENCHENTE/REPRESA/TÚNEL/DESVIO/CANAL/
  TUBOS/CISTERNAS azul; ROCHA/FACHADA/COLUNAS/CORÍNTIAS/ANDAR/URNA/TOPO/OBRA/FACHADAS/TÚMULOS/DEGRAUS rosa-claro; CIMA/BAIXO/
  ANDAIMES/JUNÍPERO/ABALOS/TEATRO/FILEIRAS/RUA creme; TERREMOTO/RUI/CONSTRUÍDO/CHÃO/ESVAZIA vermelho; FICAM/PENHASCO verde;
  VENTO/SAL/ROEM/CENTÍMETRO/MILÊNIO areia; PATRIMÔNIO/MARAVILHA/1985/2007 verde; VISITAS amarelo; AGORA/SABE amarelo).
- **Capa:** `Thumbnail.tsx` com o **Tesouro de frente ao sair do Siq** (quadro a definir na Fase 2), selo "39 M · SÉC. I — Al-Khazneh
  (o Tesouro) · Jordânia", título "COMO PETRA FOI CONSTRUÍDA — e por que ela ainda está de pé", selo "AGORA VOCÊ SABE".

## 5. Critérios de aceite e notas de verificação

Checklist: gancho (número + lugar + o contraste "derrubaram / seguem de pé" + "Como?" — "Como?" em W27, dentro dos 11,5 s) ✔;
**uma espinha só**: por que ali (s2) → como (s3–s6, em ordem: água → entalhe → cidade construída → escala) → por que ainda está de
pé (s7–s8); **nenhuma cena de curiosidade solta**; **mais detalhes às construções** (colunas coríntias, frontão, tholos, frontões
partidos, urna, canal coberto, tubos cônicos, vigas de junípero, 45 fileiras, colunas da rua, 8 pilares do Mosteiro) **e aos
arredores** (rota do incenso, caravana, poços, boca do Siq com arco, paredão leste, escadaria do Mosteiro, Wadi Musa) ✔; cada
número da voz tem ≥ 2 fontes (§5.1) e aparece em tela (badge/painel) com a forma exata; o mundo é **um só diorama** e nunca é
desmontado; **rigor de continuidade** (lição do vídeo 3): nada entra/sai de cena sem animação — a água é desviada (não some), as
colunas tombam (não somem), os moradores saem andando, o entalhe só remove rocha para o chão (fragmentos ficam); **nada enterrado
no terreno** (lição do vídeo 6): conferir em stills que represa, túnel, canal e cisternas em raio-x são cortes visíveis, não
geometria sob o solo sem recorte; a cidade e os paredões não cobrem o monumento em nenhuma câmera; "Agora você sabe" fecha o vídeo
com respiro; duração final 90,00 s; loudness −14 LUFS, pico ≤ −1 dBTP (regra da série).

### 5.1 Fontes (pesquisa de 2026-12-07) — cada fato da narração com ≥ 2 fontes

| Fato (cena) | Fontes |
| --- | --- |
| Tesouro ~39–40 m × 25–28 m, 2 pavimentos, 6 colunas coríntias, tholos entre frontões partidos, urna no topo; túmulo real de Aretas IV (séc. I) — s1, s4 | universes.art/en/art-destinations/jordan/petra/al-khazneh (39 × 25 m; Aretas IV 18–40 d.C.; "from above", ledge por nível) · thearchitecturearchives.com/2026/06/08/al-khazneh-petra-nabataean-treasury-tomb/ (40 × 28 m; 6 colunas, tholos, broken pediment) · alkhazneh.org/treasury-facade/ (39,5 m) |
| Entalhado de cima para baixo, sem andaime de madeira; mureta de rocha não cortada em frente — s4 | bmcr.brynmawr.edu/2007/2007.06.18/ (resenha de Rababeh 2005: ~800 fachadas sem andaime; "narrow working surface of stone left in front") · universes.art (idem: começava de cima, nível por nível) · antiquelands.tv/episodes/petra-stonemason/ |
| ~3 anos de obra — s4 | bmcr.brynmawr.edu/2007/2007.06.18/ (Rababeh, p. 71: "approximately three years to complete el-Khazneh") · universes.art (Haddad; Farajat & Nawafleh; Bessac: "about three years") · thearchitecturearchives.com (200 operários, ~3 anos) |
| Rota do incenso Arábia → Mediterrâneo (~2.400 km), pedágio e controle dos poços — s2 | geoglypha1.org/petra-nabataean-atlas.html · en.wikipedia.org/wiki/Incense_trade_route · worldhistory.org/Kingdom_of_Nabatea/ |
| Siq: 1,2 km, mínimo de 3 m, paredes ~80 m; nichos com betilos; arco monumental desabado em 1896; canal coberto (sul) + tubos de cerâmica (norte) — s1, s2, s3 | en.wikipedia.org/wiki/Siq · visitpetra.jo/en/Trail/1 · mdpi.com/2073-4441/12/12/3498 |
| Enchente relâmpago (séc. I a.C.) → represa Bab as-Siq (~13 m) + túnel de desvio Al-Mudhlim (88–90 m × 12,8 m) para Wadi Mudhlim/Mataha; 5 represas no Siq; +200 cisternas; 20–30 mil habitantes — s3 | mdpi.com/2073-4441/12/12/3498 · amusinghistory.com/mastering-desert-water-nabataean-engineering-in-petra-and-its-neighbors/ · content.time.com/time/subscriber/article/0,33009,830516,00.html (45 pés × 140 pés) |
| Qasr al-Bint ~23 m, séc. I a.C., blocos de arenito rebocados, vigas de junípero antisísmicas; teatro: 45 fileiras, 95 m, cortado na encosta através de túmulos anteriores (séc. I d.C.); rua colonnada com lojas — s5 | ancient-history-sites.com/sites/petra/ · kaleidos2.net/english/gallery/36-0-The-city-centre.html · universes.art/en/art-destinations/jordan/petra/theater · images.cnrs.fr/en/photo/20130001_0591 (45 rangées, L. Nehmé) |
| ~800 fachadas rupestres; Túmulos Reais na parede leste; Mosteiro (Ad-Deir) 47 m × 48 m, ~800 degraus — s6 | bmcr.brynmawr.edu/2007/2007.06.18/ (Rababeh: "approximately 800 rock-cut tomb facades") · researchgate.net/publication/232883565 (Brünnow & von Domaszewski 1904: "more than 800 rock-cut monuments") · en.wikipedia.org/wiki/Ad_Deir · petitfute.co.uk/v42054-petra/…/112295-le-monastere-ad-deir.html · peregrinetreks.com/blog/things-to-do-in-petra |
| Terremoto de 19/05/363: "quase metade" destruída (Cirilo de Jerusalém); teatro, Qasr al-Bint, rua e sistema de água danificados; Templo dos Leões Alados abandonado; abalos de 419, 551, 747/748; por ~700 vila/abandono; prédios construídos caíram, fachadas rupestres ficaram — s1, s7 | ancient-history-sites.com/sites/petra/ · esovitae.com/petra-the-rose-city/ · smithsonianmag.com/history/reconstructing-petra-155444564/ |
| Erosão 10–20 mm/milênio (vertical) por sal (halita) e intempérie; tato dos visitantes até 40 mm em 50–100 anos; só ~15% escavado — s8 | geoexpro.com/petra-the-rose-red-wonder/ · geosciences.uark.edu/research/petra-project.php · khammash.com/research/petra-iron-and-manganese · smithsonianmag.com/history/reconstructing-petra-155444564/ |
| UNESCO 1985; New7Wonders 2007; 582.550 visitantes em 2025 (+27%; 2024 = 457.215) — s8 | pt1.petra.gov.jo/en/news/petra-visitors-rise-27-in-2025-foreign-arrivals-up-45-pdtra (PDTRA, fonte primária oficial) · travelguidesfinder.com/blog/jordan-tourism-petra-visitor-numbers (série histórica) · esovitae.com/petra-the-rose-city/ (1985/2007) |

### 5.2 Declarações e simplificações (declaradas em tela ou neste roteiro)

- **Siq comprimido:** 1,2 km reais para ~700 m no diorama (e o Mosteiro a ~1,5 km do vale fica a ~1 km) — escala declarada no
  `README`; as medidas em tela (1,2 km, 800 degraus) são as reais.
- **"Quase metade rui"** é o testemunho de Cirilo de Jerusalém ("quase metade" de Petra destruída), citado no badge; não é medição.
- **"3 anos de obra"** é estimativa (Rababeh 2005, p. 71; Haddad/Farajat & Nawafleh/Bessac), declarada no badge.
- **"800 fachadas"** é o catálogo de Rababeh (2005) / Brünnow & von Domaszewski (1904, "mais de 800 monumentos rupestres") —
  inclui túmulos, biclínios e casas, não só fachadas monumentais; badge diz "monumentos rupestres catalogados".
- **"Duzentas cisternas"** = "+200 cisternas rebocadas" (fontes de hidráulica); **"quase noventa"** = 88–90 m; **"treze metros"** =
  45 pés (13,7 m) / ~13 m.
- **"Quase seiscentas mil visitas por ano"** = 582.550 em 2025 (ano recorde pós-2023); 2024 foi 457.215. Em tela: "582 MIL VISITAS · 2025".
- **"Cerca de um centímetro por milênio"** = 10–20 mm/milênio na face vertical (mínimo da faixa); o tato dos visitantes acelera
  até 40 mm em 50–100 anos (no badge).
- **Vento e sal:** o sal (halita) é o principal agente; o vento leva a areia que lixa a base — simplificado como "vento e sal".
- **Cena 7:** a sequência de colapso (Qasr al-Bint, Leões Alados, frons scaenae, colunas, canal) é uma reconstituição esquemática
  em 7 s do que as fontes descrevem para 363; o Templo dos Leões Alados e a frons scaenae não são nomeados em voz.
- **Wadi Musa** aparece só como volume no recuo final (sem nome em voz).
- **Fora do roteiro (§1.2):** reis, anexação de 106, câmara de 2024, lenda da urna, Arco de 1896, Burckhardt 1812, Indiana Jones,
  evacuação de 2025, reboco/pintura original.
