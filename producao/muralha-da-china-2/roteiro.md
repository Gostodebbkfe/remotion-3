# Roteiro — A Muralha da China: como e por que foi construída (Short 90 s)

> Versão v2 — Fase 1 (planejamento, 2026-12-04). Convenção de timestamps MM:SS a 30 fps; quadros em intervalo
> semiaberto [início, fim); 90 s = 2700 frames (0–2699). Status: **AGUARDANDO APROVAÇÃO** — nenhum código
> final, áudio ou render foi produzido (o projeto em `producao/muralha-da-china-2/` já tem o motor copiado da
> v1, `scene-plan.ts`/`scenes.ts` validados e `tsc`/`eslint` limpos). Os tempos abaixo são estimativas até
> existir a narração real.

**Por que esta v2 existe.** A v1 (`producao/muralha-da-china/`, "A Muralha da China à noite") foi entregue e o
ângulo foi **rejeitado: "ficou muito aleatória, soltou muita informação aleatória"**. A v2 refaz o vídeo do zero,
no mesmo formato e processo, com **uma espinha única: como a Muralha foi construída e por que**. Cada cena
responde a um pedaço dessas duas perguntas — nada entra que não sirva a elas.

**Estrutura em 8 cenas (2 perguntas → 2 porquês → quem → 3 comos → resultado):**

| # | Pergunta | Resposta em uma linha |
| --- | --- | --- |
| 1 | Gancho | Dois milênios, 21 mil km — por quê? E como? |
| 2 | **Por quê (1)** | A estepe ao norte: cavaleiros nômades que atacavam e sumiam |
| 3 | **Por quê (2)** | Não era só defesa: os portões controlavam comércio, impostos, quem entra e sai |
| 4 | **Quem / quando** | Qin Shi Huang, 221 a.C., ligou os muros do norte com 300 mil homens — em terra socada |
| 5 | **Como (1)** | Terra socada (*hangtu*): formas de madeira, pilões, camada por camada |
| 6 | **Como (2)** | Ming: base de pedra, miolo de terra, tijolo cozido, argamassa de cal + arroz glutinoso |
| 7 | **Como (3)** | Nas cristas: tudo às costas e em cestas, de mão em mão; burros; torres e fogueiras |
| 8 | Resultado | 8.850 km só no Ming, 21 mil no total — para defender e controlar a fronteira. Agora você sabe. |

**O que saiu da v1 (de propósito):** o mito "dá para ver do espaço", o contador de visitantes de Badaling, a
abertura dos portões em 1644 / manchus, a tabela do código de fogo (1 fogueira = 100 inimigos …), a noite de lua
como cenário, o sentinela como fio condutor. **O que ficou:** o diorama low-poly da cordilheira com a muralha na
crista, a fortaleza-portão a leste, a horda ao norte, a capital ao sul, a muralha que troca de material
(tijolo Ming ↔ terra socada), o corte transversal com a lupa da argamassa, os trabalhadores na crista — agora
todos **de dia**, porque o assunto é a obra.

## 1. Briefing de produção

- **Tema/recorte:** **como e por que a Muralha foi construída.** Fatos (fontes na §5): **por quê** — a muralha
  segue a fronteira entre as terras agrícolas chinesas e a estepe nômade; a ameaça eram cavaleiros (xiongnu na
  época Qin, mongóis na Ming) que atacavam e desapareciam; além de defesa, os passos/portões faziam **controle de
  fronteira**: comércio da Rota da Seda, impostos sobre mercadorias, quem entrava e saía. **Quem** — Qin Shi Huang
  unificou a China em 221 a.C. e mandou ligar os muros antigos do norte; a ordem de grandeza mais citada é
  **~300 mil homens** (soldados, camponeses por corveia e condenados); fontes vão até 1,5 milhão no pico. **Como
  (1)** — *hangtu*, terra socada: terra (+ brita/argila, frequentemente loess) em **formas/tábuas de madeira**
  removíveis, **socada com pilões camada por camada** (camadas de ~7–18 cm conforme a fonte), até ficar "dura
  como pedra". **Como (2)** — a reconstrução **Ming** (1368–1644): **base de pedra**, **miolo de terra e pedra**,
  **paramento e ameias em tijolo cozido**, unidos por **argamassa de cal misturada com sopa de arroz glutinoso**
  (estudo de Zhejiang, 2010: a amilopectina forma cristais de CaCO₃ menores e mais compactos → mais resistente à
  água). **Como (3)** — tudo **nas cristas das montanhas** (aproveitando penhascos e rios como barreira natural;
  material sempre local); o material subia **nas costas, em cestas, de mão em mão**, por cordas através de
  vales; bois/cavalos/carroças nos trechos planos; **burros e cabras em Badaling** aparecem como **relato
  tradicional** (ver §5); **torres de vigia** e **fogueiras** (fumaça de dia, fogo à noite) fechavam o sistema.
  **Quanto** — 8.850 km só na Ming (Hushan → Jiayuguan; SACH 2009: 8.851,8 km); **21.196 km** somando todas as
  dinastias (SACH 2012); ~100 milhões de toneladas de material (estimativa; só em painel, se sobrar espaço).
- **Público/objetivo:** leigo, brasileiro; sair do vídeo sabendo responder **"por que existem?"** (ameaça da
  estepe + controle de fronteira) e **"como fizeram?"** (terra socada no Qin → pedra e tijolo no Ming → tudo
  carregado nas costas até as cristas) — e que **não é uma muralha só**: são várias, de dois milênios.
- **Formato:** 90 s, 1080 × 1920 (9:16), 30 fps, 2700 frames, pt-BR. Narração ágil, direta, em 2ª pessoa só no
  fecho; cadeia pergunta → resposta, sem desvios.
- **Sistema construído diante do espectador:** um **único diorama** — cordilheira low-poly (norte da China, tons
  de pedra e capim seco) cuja crista carrega **a muralha** (herói: tijolo, pedra, ameias, parapeito, torres de dois
  pavimentos com arcos e braseiros); a leste, o mar e a **fortaleza-portão** da v1 (duas folhas de porta; nesta v2
  representa **qualquer passo fortificado**, sem nome próprio — ver §5); ao norte, a **estepe** e a **horda** de cavaleiros low-poly; ao sul, os telhados low-poly da **capital**. A
  mesma muralha **troca de material por trilha** (`wall.era`: tijolo Ming ↔ terra socada Qin, com ameias que
  somem, torres de terra e **camadas de *hangtu*** que se destacam), ganha um **corte transversal** com tampa de
  seção (pedra · tijolo · miolo) e uma **lupa 2D** da argamassa. **Trabalhadores** (InstancedMesh) socam a terra
  na crista; **carregadores com cestas e burros** (novo, Fase 2) sobem a encosta sul por uma trilha; uma
  **fogueira** acende na torre mais próxima. Painéis 2D esquemáticos (régua de km, painel de fronteira, ficha
  Qin, painel *hangtu*, cotas do corte, lupa) entram sobre o 3D e são declarados como esquemas.
- **Direção de arte:** mesma paleta didática (✖ vermelho / ✔ verde / ℹ azul / ❓ amarelo). Mundo: **dia claro do
  começo ao fim** — céu de manhã seca, sol lateral desenhando ameias e camadas de terra, névoa leve só no plano
  geral final (`haze.amount` 0,5 na cena 8). Materiais contam a história: **terra ocre em camadas** (Qin) vs
  **tijolo cinza-azulado sobre base de pedra clara** (Ming); estepe em capim seco; telhados escuros; fogo quente
  como único acento quente (cena 7).
- **Escala (declarada):** 1 u3d = 2,5 m. Muralha em escala relativa real (3,0 u3d de altura = 7,5 m; 2,6 na base;
  2,3 no topo; torres 4,8 u3d = 12 m). Montes esquematizados (15–25 u3d); espaçamento das torres (km) é
  **aproximado** no diorama (≈18 u3d) e declarado; mar, capital, estepe e horda são cenário.
- **TTS planejado:** síntese pt-BR do ambiente (mesma voz dos vídeos 1–2 — identidade sonora da série). A voz
  real fala a ~146–155 palavras/min (lição dos vídeos anteriores); por isso este roteiro tem **203 palavras**
  (135 wpm nominais em 90 s) e evita números longos na voz ("vinte e um mil" em vez de "21.196"; "21 mil" no
  fecho). Cortes planejados: **10 · 9 · 10 · 12,5 · 10,5 · 13 · 12 · 13 s** — a cena mais densa (s6, 30
  palavras em 13 s = 138 wpm; s8, o fecho com respiro antes de "Agora você sabe", 28 em 13 s = 129 wpm). Estimativa
  de fala bruta ≈ 80–84 s → com compressão de pausas (0,30 s por oração, 0,20 s por vírgula) deve fechar em 90 s
  com **rate ≤ 1,12** (regra §4). Se passar, corto "e condenados" (s4) e "de mão em mão;" (s7) (≈ −5 palavras)
  **antes** de acelerar além de 1,12 — mudança de conteúdo sujeita a nova aprovação.

## 2. Tabela cronológica

Durações planejadas (s): 10 · 9 · 10 · 12,5 · 10,5 · 13 · 12 · 13 = **90 s** → 300 · 270 · 300 · 375 · 315 · 390 ·
360 · 390 = **2700 frames**. `W(sX, n)` = frame local em que começa a (n+1)-ª palavra da fala sX (estimado a
155 wpm até o TTS; depois, tempo real). Índices de palavra a partir de 0. **Câmera:** todas as poses são
`orbit(alvo, distância, azimute°, elevação°)`; a última chave de cada cena é a primeira da seguinte (sem corte
seco de câmera — só de enquadramento).

| Timestamp (Início - Fim) | Quadro (Frame Inicial - Final) | Narração (Locução TTS) | Descrição da Cena & Câmera | Props & Elementos 3D/2D | Animações & Transições | Badges & Textos (Highlights) |
| --- | --- | --- | --- | --- | --- | --- |
| 00:00 – 00:10 | 0 – 300 | Durante dois mil anos, a China construiu a mesma parede: vinte e um mil quilômetros de muralha. Por quê? E como? | **Dia claro, plano geral** da cordilheira (`hookFar` orbit([0,10,0], 110, 24°, 20°)): a muralha de tijolo serpenteia na crista com 5 torres, o portão-fortaleza a leste, a capital ao sul. Dolly-in ao longo da crista (`hookRidge` orbit([−14,12,0], 58, −28°, 12°) em W9 "parede"). Em "vinte e um mil quilômetros" a **régua 2D** desenha 21.196 km. Em "Por quê? E como?" (W17–W20) a imagem para: é a pergunta do vídeo. | ridge, wall (era 1 = tijolo), towers, sky (dia), sea, gate, capital, ruler (2D: régua 21.196 km · todas as dinastias). | `ruler.reveal` 0→1 (W14 "quilômetros" → W17, inOut); câmera hookFar → hookRidge (0 → W9+6, soft) → hold. | ℹ 21.196 KM DE MURALHA (subtítulo "Somando todas as dinastias (medição de 2012)", entra W14, sai end−4). Legenda em 7 blocos: DURANTE DOIS MIL / ANOS, A CHINA / CONSTRUIU A MESMA / PAREDE: VINTE E UM / MIL QUILÔMETROS / DE MURALHA. POR / QUÊ? E COMO? Destaques: DOIS, MIL, ANOS, VINTE, UM, QUILÔMETROS, MURALHA, QUÊ, COMO. |
| 00:10 – 00:19 | 300 – 570 | Ao norte, a estepe: cavaleiros nômades, como os mongóis. Atacavam, saqueavam e sumiam. A muralha nasceu para parar esses cavaleiros. | A câmera **atravessa a muralha para o norte**: em "Ao norte" (W2 "estepe") já estamos do lado da estepe olhando a face norte da muralha (`steppeSide` orbit([4,8,−14], 70, 200°, 14°)) — capim seco, a horda ao longe. Em "Atacavam" (W9) os cavaleiros **avançam** em direção ao muro (`horde.approach`); a câmera desce **entre os cavaleiros** (`steppeClose` orbit([8,6,−30], 26, 160°, 10°) em W12+2) com a muralha ao fundo. Em "para parar" (W17) a coluna freia diante da face norte. | ridge, wall (face norte), towers, sky, horde (≈30 cavalos low-poly com cavaleiros), steppeLabels (2D). | `horde.approach` 0→1 (W9 → W13, inOut); câmera hookRidge → steppeSide (0 → W2+4, soft, whoosh-big) → steppeClose (W12+2 → W12+20, soft) → hold. | ✖ FRONTEIRA DA ESTEPE (negative, subtítulo "Cavaleiros nômades: xiongnu, depois mongóis", entra W4, sai end−4). Rótulos 2D: "ESTEPE" no capim (W3 → W9); "CAVALEIROS NÔMADES" sobre a horda (W4 → W13). Legenda em 8 blocos: AO NORTE, A / ESTEPE: CAVALEIROS / NÔMADES, COMO OS / MONGÓIS. ATACAVAM, / SAQUEAVAM E SUMIAM. / A MURALHA NASCEU / PARA PARAR ESSES / CAVALEIROS. Destaques: NORTE, ESTEPE, CAVALEIROS, NÔMADES, MONGÓIS, PARAR. |
| 00:19 – 00:29 | 570 – 870 | Mas não era só defesa: os portões controlavam o comércio da Rota da Seda, cobravam impostos e decidiam quem entrava e quem saía. | Da estepe para o **portão-fortaleza a leste**, de dia (`gateDay` orbit(GATE_TARGET, 30, 16°, 8°) em W3+6): torre sobre o portão, muralha alta caindo em direção ao mar. Em "portões" (W6) as **duas folhas de porta vermelhas abrem** (`gate.open`) e uma **caravana low-poly** (camelos/carros com fardos) atravessa; o **painel 2D "FRONTEIRA VIVA"** lista 3 linhas (defesa · comércio/impostos · quem entra e sai). Em "cobravam impostos" (W14) um marcador de moeda/ selo pisca no painel (ding); em "quem entrava e quem saía" (W18–W22) setas 2D entram/saem pelo portão; câmera aproxima (`gateClose` orbit(GATE_TARGET, 20, 8°, 5°) em W14+4). | gate (herói: muralha, torre, portas de 2 folhas), ridge, wall, sky, sea, caravan (Fase 2: 4–6 camelos/carros low-poly), borderPanel (2D, 3 linhas), arrows (2D). | `gate.open` 0→1 (W6 → W13, inOut); câmera steppeClose → gateDay (0 → W3+6, soft) → gateClose (W14+4 → +24, soft) → hold. | ℹ MAIS QUE DEFESA (subtítulo "Rota da Seda · impostos · quem entra e sai", entra W6, sai end−4). Rótulos: "PORTÕES" nas folhas (W6 → W13); "IMPOSTOS" no selo (W14 → W17). Legenda em 9 blocos: MAS NÃO ERA SÓ / DEFESA: OS PORTÕES / CONTROLAVAM O / COMÉRCIO DA ROTA / DA SEDA, COBRAVAM / IMPOSTOS E DECIDIAM / QUEM ENTRAVA E / QUEM SAÍA. Destaques: DEFESA, PORTÕES, ROTA, SEDA, IMPOSTOS, ENTRAVA, SAÍA. |
| 00:29 – 00:41,5 | 870 – 1245 | Em 221 antes de Cristo, Qin Shi Huang unificou a China e mandou ligar os muros antigos do norte. Quem fez foram 300 mil homens: soldados, camponeses e condenados. | **Volta no tempo.** Sob a **ficha 2D "221 a.C. · QIN SHI HUANG"** (entra no frame 0, sai em W6+12), a câmera deixa o portão e sobe para um plano geral da cordilheira (`qinWide` orbit([0,12,0], 60, −24°, 14°) em W4+8): a muralha de tijolo Ming **vira um muro de terra socada** — tijolo some, ameias encolhem, torres perdem arcos e telhado (`wall.era` 1→0 em "Cristo, Qin"). Em "mandou ligar os muros" (W12) **centenas de trabalhadores** surgem ao longo da crista (`workers.count` 0→1, em duas levas — rack, rack). Em "300 mil homens" (W22) a câmera desce para o muro de terra (`earthWall` orbit([−2,13,0], 34, −35°, 8°) em W19+10): figuras com cestas e pilões em fila; em "condenados" um pilão bate (thud). | ridge, wall (era 0 = terra; camadas ocre), towers (terra), sky, sea, workers (InstancedMesh, ~200 figuras 0,6 u3d), cardQin (2D). | `card.qin` 0→1 (0 → 6) e 1→0 (W6 → W6+12, inOut); `wall.era` 1→0 (W4 → W4+26, inOut, crumble); `workers.count` 0→1 (W12 → W16, inOut); câmera gateClose → qinWide (0 → W4+8, soft) → earthWall (W19+10 → +30, soft) → hold. | ❓ 300 MIL HOMENS (warning, subtítulo "Soldados, camponeses e condenados", entra W22, sai end−4). Rótulo "221 a.C." na ficha (0 → W6); "QIN SHI HUANG" (W5 → W10). Legenda em 11 blocos: EM 221 ANTES DE / CRISTO, QIN SHI / HUANG UNIFICOU A / CHINA E MANDOU / LIGAR OS MUROS / ANTIGOS DO NORTE. / QUEM FEZ FORAM / 300 MIL HOMENS: / SOLDADOS, / CAMPONESES E / CONDENADOS. Destaques: 221, CRISTO, QIN, SHI, HUANG, UNIFICOU, NORTE, 300, MIL, SOLDADOS, CAMPONESES, CONDENADOS. |
| 00:41,5 – 00:52 | 1245 – 1560 | A técnica era a terra socada: terra e brita prensadas com pilões, camada por camada, dentro de formas de madeira. Ficava dura como pedra. | **Close da obra.** Câmera desce até a borda do muro de terra (`hangtuClose` orbit([−12,14.5,0], 14, −60°, 12°) em W4+8), de cima para a face sul: **formas de madeira** montadas no topo, trabalhadores socando com **pilões** (sobem e descem), e as **camadas de *hangtu*** se destacam na face (`earth.layers` 0→1 em "terra socada"). O **painel 2D "TERRA SOCADA · HANGTU"** mostra o esquema em 3 passos (formas → pilões → camadas), preenchendo em "formas de madeira". Em "Ficava dura como pedra" (W20) um close maior na face: as camadas ganham a cor da pedra (crumble → thud). | wall (era 0; camadas), ridge, workers (pilões animados), forms (tábuas de madeira no topo, Fase 2), hangtuPanel (2D, 3 passos). | `earth.layers` 0→1 (W5 → W9, inOut); `workers.count` = 1; câmera earthWall → hangtuClose (0 → W4+8, soft) → hold. | ✔ TERRA SOCADA · HANGTU (positive, subtítulo "Formas de madeira · pilões · camada por camada", entra W4, sai end−4). Rótulos: "FORMAS" nas tábuas (W17 → end); "PILÕES" (W11 → W14); "CAMADA POR CAMADA" na face (W12 → W16). Legenda em 9 blocos: A TÉCNICA ERA A / TERRA SOCADA: / TERRA E BRITA / PRENSADAS COM / PILÕES, CAMADA / POR CAMADA, DENTRO / DE FORMAS DE / MADEIRA. FICAVA / DURA COMO PEDRA. Destaques: TERRA, SOCADA, BRITA, PILÕES, CAMADA, FORMAS, MADEIRA, DURA, PEDRA. |
| 00:52 – 01:05 | 1560 – 1950 | Os Ming refizeram tudo em pedra e tijolo: base de pedra, miolo de terra e pedra, tijolo cozido por fora, unidos por argamassa de cal com sopa de arroz glutinoso. | **Da terra ao tijolo, vista por dentro.** Em "Ming" (W1) o muro **se reconstrói em tijolo** (`wall.era` 0→1, +24 frames) e a câmera vai para o **corte transversal** (`cutAway` orbit(CUT_TARGET, 22, 72°, 4°) em W1+6): a muralha abre-se como um corte de bolo — **cotas 2D** apontam **PEDRA (base)** em "base de pedra" (W8), **TERRA E PEDRA (miolo)** em "miolo" (W11), **TIJOLO (paramento)** em "tijolo cozido" (W16), com `cut.reveal` 0→1 em W8→W14. Em "argamassa de cal" (W22) abre a **lupa 2D** (`loupe.open`): juntas de tijolo com argamassa, uma panela de **sopa de arroz** sendo misturada à cal; em "glutinoso" (W28) os **cristais encolhem** e se compactam (`crystals.shrink`); a câmera fecha no corte (`mortarClose` orbit(CUT_TARGET, 13, 66°, 2°) em W22+6). A lupa fecha antes do corte de cena. | wall (era 1 = tijolo; corte com tampa de seção em faixas), towers (tijolo), ridge, sky, dims (2D: 3 cotas), loupe (2D) + crystals, pot (2D: sopa de arroz). | `earth.layers` 1→0 (0 → W1, inOut); `wall.era` 0→1 (W1 → W1+24, inOut, clank); `cut.reveal` 0→1 (W8 → W14, inOut); `loupe.open` 0→1 (W22 → W26, inOut) e 1→0 (min(W28+14, end−14) → end−2); `crystals.shrink` 0→1 (W28 → W28+12); câmera hangtuClose → cutAway (0 → W1+6, soft) → mortarClose (W22+6 → +30, soft) → hold. | ✔ PEDRA E TIJOLO · MING (positive, subtítulo "Argamassa de cal + sopa de arroz glutinoso", entra W1, sai end−4). Rótulos de cota: "PEDRA · BASE" (W8 → end), "TERRA E PEDRA · MIOLO" (W11 → end), "TIJOLO COZIDO" (W16 → end); "CAL" + "ARROZ" na lupa (W24 → end). Legenda em 12 blocos: OS MING REFIZERAM / TUDO EM PEDRA / E TIJOLO: BASE / DE PEDRA, MIOLO / DE TERRA E PEDRA, / TIJOLO COZIDO / POR FORA, UNIDOS / POR ARGAMASSA / DE CAL COM SOPA / DE ARROZ / GLUTINOSO. Destaques: MING, PEDRA, TIJOLO, ARGAMASSA, CAL, ARROZ, GLUTINOSO. |
| 01:05 – 01:17 | 1950 – 2310 | E tudo nas cristas das montanhas: tijolo, pedra e cal subiam nas costas e em cestas, de mão em mão; burros ajudavam. Torres de vigia e fogueiras avisavam. | **Do lado sul, de baixo, olhando para cima.** O corte fecha (frames 2–14) e a câmera atravessa a muralha para a **encosta sul** (`slopeUp` orbit([−8,12,6], 26, 40°, 4°) em W3+6): a crista no alto, a muralha pequena contra o céu, e uma **trilha** subindo pela encosta com a **fila de carregadores** (cestas nas costas, 0,6 u3d) e **3 burros** com alforjes subindo a trilha (`carriers.walk` 0→1 durante toda a cena, linear). Em "costas" e "cestas" (W12, W15) rótulos 2D apontam os dois; em "burros" (W20) um burro balança a cabeça. Em "Torres de vigia" (W22) a câmera olha para a torre no alto: em "fogueiras" (W26) a **fogueira acende** na torre (`beacon.on` 0→1, `smoke.amount` 0→1) — o único fogo do vídeo, fechando o sistema aviso → resposta. | ridge (encosta sul com trilha), wall (era 1), towers (torre da sentinela), sky, capital (ao fundo, baixo), carriers (novo: InstancedMesh ~40 figuras com cestas + 3 burros low-poly), fire + smoke (torre). | `cut.reveal` 1→0 (2 → 14, inOut); `carriers.walk` 0→1 (0 → end, linear); `smoke.amount` 0→1 (W22 → W26, inOut); `beacon.on` 0→1 (W26 → W26+10, inOut, ignite + crackle); câmera mortarClose → slopeUp (0 → W3+6, soft) → hold (leve tilt-up em W22). | ❓ TUDO NAS CRISTAS (warning, subtítulo "Costas, cestas, burros · torres de vigia e fogueiras", entra W3, sai end−4). Rótulos: "CRISTAS" (W3 → W6); "COSTAS" / "CESTAS" (W12 → W17); "BURROS" (W20 → W22); "TORRE DE VIGIA" (W22 → end); "FOGUEIRA" (W26 → end). Legenda em 11 blocos: E TUDO NAS / CRISTAS DAS / MONTANHAS: TIJOLO, / PEDRA E CAL / SUBIAM NAS / COSTAS E EM CESTAS, / DE MÃO EM MÃO; / BURROS AJUDAVAM. / TORRES DE VIGIA / E FOGUEIRAS / AVISAVAM. Destaques: CRISTAS, MONTANHAS, TIJOLO, PEDRA, CAL, COSTAS, CESTAS, MÃO, BURROS, TORRES, VIGIA, FOGUEIRAS. |
| 01:17 – 01:30 | 2310 – 2700 | Foram dois mil anos de obra: 8.850 quilômetros só no Ming, 21 mil somando todas as dinastias. Para defender a China e controlar a fronteira. Agora você sabe. | **Resultado.** Plano geral de dia com névoa leve (`resultFar` orbit([20,7,18], 100, 28°, 15°) em W3+8): a muralha inteira serpenteia da fortaleza-portão (leste) até sumir no oeste, capital ao sul, estepe ao norte. Em "8.850 quilômetros" (W6) a **régua 2D** desenha a Ming (8.850 km, Hushan → Jiayuguan) e, em "21 mil", estende a segunda linha (21.196 km · todas as dinastias). Em "Para defender" (W17) as duas respostas aparecem no badge; em "Agora você sabe" (W25) a câmera sobe para o plano final (`endFar` orbit([−4,10,0], 120, 26°, 20°)) com **brilho dourado suave** (`final.glow`) e fade para preto nos últimos 18 frames. | ridge, wall (era 1), towers, sky, sea, gate, capital, haze, ruler (2D: 2 linhas), glow. | `haze.amount` 0→0,5 (W3 → W10, inOut); `ruler.reveal` 0→1 (W6 → W11, inOut, paper); `final.glow` 0→1 (W25 → min(W25+16, end−1), inOut); `fade` 0→1 (end−18 → end); câmera slopeUp → resultFar (0 → W3+8, soft) → endFar (W25+4 → +30, soft) → hold. | ℹ 8.850 KM · MING (subtítulo "Hushan → Jiayuguan · 21.196 km no total", entra W6, sai W17−4) → ✔ DEFENDER E CONTROLAR (positive, subtítulo "A fronteira norte da China, por dois mil anos", entra W17, sai end−4). Rótulos na régua: "HUSHAN" / "JIAYUGUAN" (W6 → W17); "21.196 KM" (W11 → W17). Legenda em 10 blocos: FORAM DOIS MIL / ANOS DE OBRA: / 8.850 QUILÔMETROS / SÓ NO MING, 21 / MIL SOMANDO TODAS / AS DINASTIAS. / PARA DEFENDER A / CHINA E CONTROLAR / A FRONTEIRA. / AGORA VOCÊ SABE. Destaques: DOIS, MIL, ANOS, OBRA, 8850, QUILÔMETROS, MING, DINASTIAS, DEFENDER, CHINA, CONTROLAR, FRONTEIRA, SABE. |

## 3. Estrutura de State / Props para Remotion

- **Mesmo motor** dos vídeos 1–3 (`producao/muralha-da-china-2/src/`, copiado da v1 com `cp -a`): `utils/timing.ts`
  (cortes derivados da voz real; antes do TTS, de `PLANNED_SECONDS`), `utils/animation.ts` (`evaluateTrack`,
  `orbit`, `interpolate`/`spring` com frames locais; trilhas ausentes de uma cena **seguram o último valor**), 
  `utils/camera.ts` (pose esférica global, FOV 24), `data/scenes.ts` (contrato `ScenePlan`, **gerado de
  `scene-plan.ts` da raiz com `scripts/sync-plan.py`; nunca editar à mão**), `components/` (`CameraController`,
  `WorldLabel`, `TechnicalBadge`, `AnimatedCaptions`, `Background`, `Lighting` com dia/noite por `night.amount`),
  `scenes/common.tsx` (`useSceneClock`, `DimLine`, `ScaleBar`, `ScreenTitle`, `LocationCard`), `audio/Soundtrack.tsx`.
  Composição **`MuralhaObraShort`**; `SECONDS = 90`, `VO_KEYS = s1…s8`, `PLANNED_SECONDS = [10, 9, 10, 12.5, 10.5, 13, 12, 13]`.
  **Ferramental novo:** `scripts/gen-plan-v2.py` gerou o `scene-plan.ts` desta versão a partir de `narration.json`
  (uma única vez; a partir da aprovação o plano é editado à mão).
- **Peças 3D reaproveitadas da v1 (Fase 2 adapta para dia):** `Ridge`, `Wall` (**herói**: base de pedra,
  paramentos de tijolo com textura de canvas, miolo, parapeito com ameias; `uEra` mistura tijolo ↔ terra socada com
  camadas; corte transversal com tampa de seção), `Tower` (**herói**: dois pavimentos com arcos, plataforma com
  ameias, telhado, braseiros), `Fire`/smoke, `Horde` (cavalos + cavaleiros), `Capital`, `Sea`, `Gate`
  (fortaleza com duas folhas de porta), `Cut`, `Haze`, `Sky` (agora **céu de dia** — sem estrelas/lua), `Lighting`
  (valores de dia: `night.amount` = 0 do primeiro ao último frame).
- **Peças 3D novas (Fase 2):** `Workers` ganha **pilões** (figuras 0,6 u3d com pilão que sobe/desce em
  ciclo, sobre a crista, `workers.count`), `Forms` (tábuas de madeira montadas no topo do muro de terra, cena 5),
  `Carriers` (**novo**: InstancedMesh de ~40 figuras com cesta nas costas + 3 burros low-poly com alforjes, subindo
  uma trilha em zigue-zague na encosta sul entre z ≈ 6 e a crista; `carriers.walk` 0→1 move cada um pela trilha com
  defasagem), `Caravan` (4–6 camelos/carros low-poly com fardos atravessando o portão, cena 3). **2D por cena:**
  `Ruler` (duas variantes: 21.196 km na s1; 8.850 km Ming + 21.196 km total na s8), `SteppeLabels` (s2),
  `BorderPanel` + setas (s3), `CardQin` (s4, reaproveitado da v1), `HangtuPanel` (s5, 3 passos), `CutDims`
  (s6, 3 cotas), `Loupe` + `Crystals` + panela de arroz (s6, reaproveitados da v1).
- **Trilhas usadas no plano (todas já existem, exceto `carriers.walk`):** `night.amount` (= 0), `wall.era`,
  `beacon.on`, `ruler.reveal`, `horde.approach`, `gate.open`, `card.qin`, `workers.count`, `earth.layers`,
  `cut.reveal`, `loupe.open`, `crystals.shrink`, **`carriers.walk` (nova)**, `smoke.amount`, `haze.amount`,
  `final.glow`, `fade`. Não usadas nesta v2 (ficam no motor): `fire.count`, `relay.progress`, `cannon.*`,
  `sentry.point`, `manchu.advance`, `tourists.count`, `visitor.counter`, `code.rows`, `speedTag.reveal`,
  `dynasty.*`, `time.pos`, `orbit.frame`, `callout.width`, `card.gate`, `flash.today`, `rain.amount`, `capital.alert`.
- **Continuidade de estado entre cenas** (o mundo nunca é desmontado): `night.amount` 0 sempre; `wall.era` 1 (s1–s3)
  → 0 (s4, sob a ficha Qin) → 0 (s5) → 1 (s6, em "Ming") → 1 (s7–s8); `earth.layers` 0 → 1 (s5) → 0 (s6, frame 0);
  `workers.count` 0 → 1 (s4) → 1 até o fim (no plano geral da s8 são pontos na crista — "obra"); `cut.reveal`
  0 → 1 (s6) → 0 (s7, frames 2–14, o corte fecha enquanto a câmera ainda está sobre ele); `gate.open` 0 → 1 (s3) e
  o portão fica aberto; `beacon.on`/`smoke.amount` 0 → 1 (fim da s7) e **a fogueira segue acesa na s8**; `carriers.walk`
  1 na s8 (fila parada na trilha, longe da câmera); `haze.amount` 0 → 0,5 (s8).
- **Pose de câmera:** a última chave de cada cena é a primeira da seguinte (validado pelo `validate_plan.py`:
  continuidade, ordem estritamente crescente, trilhas dentro da cena). Viagens longas (crista → estepe; estepe →
  portão; portão → 221 a.C.) acontecem em 6–8 frames após a palavra-chave, sob whoosh; a troca de material
  tijolo ↔ terra acontece sob a ficha Qin; a volta ao tijolo acontece em "Ming".

## 4. Áudio e montagem

**Narração integral (203 palavras; 135 wpm nominais em 90 s; cena mais densa 138 wpm; fala bruta estimada em
~80–84 s pela voz real → compressão de pausas + atempo ≤ 1,12 → ~85 s, mais 0,45 s de abertura, 7 pausas de 0,45 s
e ≥ 0,5 s de respiro final):**

Durante dois mil anos, a China construiu a mesma parede: vinte e um mil quilômetros de muralha. Por quê? E como? Ao
norte, a estepe: cavaleiros nômades, como os mongóis. Atacavam, saqueavam e sumiam. A muralha nasceu para parar
esses cavaleiros. Mas não era só defesa: os portões controlavam o comércio da Rota da Seda, cobravam impostos e
decidiam quem entrava e quem saía. Em 221 antes de Cristo, Qin Shi Huang unificou a China e mandou ligar os muros
antigos do norte. Quem fez foram 300 mil homens: soldados, camponeses e condenados. A técnica era a terra socada:
terra e brita prensadas com pilões, camada por camada, dentro de formas de madeira. Ficava dura como pedra. Os Ming
refizeram tudo em pedra e tijolo: base de pedra, miolo de terra e pedra, tijolo cozido por fora, unidos por
argamassa de cal com sopa de arroz glutinoso. E tudo nas cristas das montanhas: tijolo, pedra e cal subiam nas
costas e em cestas, de mão em mão; burros ajudavam. Torres de vigia e fogueiras avisavam. Foram dois mil anos de
obra: 8.850 quilômetros só no Ming, 21 mil somando todas as dinastias. Para defender a China e controlar a
fronteira. Agora você sabe.

- **Intenção de voz:** informal, direta, ritmo de obra; "Por quê? E como?" com as duas perguntas em suspensão;
  "Mas não era só defesa" como virada; "Ficava dura como pedra." seco; "burros ajudavam" com um sorriso; "Para
  defender a China e controlar a fronteira." como resposta final, pausa, "Agora você sabe." Provedor: síntese
  pt-BR do ambiente, voz `voice-00` (mesma dos vídeos 1–2; a voz não é determinística — se a nova síntese mudar de
  timbre, aviso). Não ouço o resultado — reporto só durações medidas. Nomes estrangeiros (Qin Shi Huang, Ming,
  Hushan, Jiayuguan) são lidos como estão escritos; se o TTS tropeçar, troco a grafia só no texto falado (legendas
  mantêm o nome correto) — sem mudar o conteúdo. "221 antes de Cristo" em vez de "221 a.C." já é a grafia falada.
- **Tempos por palavra:** clips por oração, medição, distribuição por sílabas (`scripts/prepare_vo_local.py --cap-sentence 0.30
  --cap-comma 0.20`, como nos vídeos 1–3). Regra de rate ≤ 1,12: se a fala não couber, corto "e condenados" (s4) e
  "de mão em mão;" (s7) (≈ −5 palavras) **antes** de passar de 1,12 — mudança de conteúdo sujeita a nova aprovação.
- **Efeitos (`scripts/sfx.py`, 44 WAVs já gerados na v1 e reaproveitados; todos `status: ready` —
  `scripts/check-audio.py` confere que todo WAV citado existe):** whoosh-soft ×8 (uma por cena), whoosh-big ×1
  (atravessar a muralha para a estepe), wind ×2 (crista, encosta), gallop ×2 (horda), gate ×1 (portão abrindo),
  ding ×1 (imposto), crumble ×2 (tijolo → terra; camadas), rack ×5 (levas de trabalhadores; tijolos; carregadores),
  thud ×4 (pilões), clank ×1 (Ming), paper ×4 (régua ×2, painel de fronteira, lupa), badge ×9, shimmer ×3 (cristais;
  fecho ×2), bubbles ×1 (sopa de arroz), ignite ×1 + crackle ×1 (fogueira), final ×1 (fecho). **Correção mantida da
  v1:** `sync-plan.py` marca narração e efeitos como `ready` (no vídeo 2 ficaram `planned` e não entraram na mixagem).
- **Trilha (`scripts/music.py`, 90 s, a reescrever para este tema; 96 bpm):** motivo de **pilão** (percussão surda
  em colcheias) apresentado logo no gancho (s1, sobre pad aberto em ré menor) — é o "coração" da obra e volta em
  s4, s5 e s8; s2 estepe: tambor galopante + cordas graves em uníssono (ameaça); s3 portão: o mesmo tambor vira
  ritmo de mercado (percussão leve, agudos tipo "moeda"), acordes em fá maior; s4 Qin: tambor grave + pilões em
  compasso binário, escala pentatônica; s5 hangtu: **os pilões são a trilha** (ostinato), sem melodia — só um bordão
  que cresce em "dura como pedra"; s6 Ming: cordas em ostinato ascendente (tijolo sobre tijolo) + marimba
  cristalina na lupa (arroz); s7 cristas: tema heroico em metais suaves + vento, e o fogo entra com um acorde
  quente; s8 fecho: acorde maior longo em sol, pilões finais, **silêncio em "Agora você sabe"** e um último acorde.
  Música a 0,5 e ducking para 0,17 sob a voz (como nas versões anteriores).
- **Legendas:** blocos ≤ 17 caracteres, 66 px, 900, palavra falada em destaque; palavras-chave coloridas (números
  amarelo; MURALHA/CHINA/QUILÔMETROS ciano; ESTEPE/CAVALEIROS/NÔMADES/MONGÓIS vermelho; DEFESA/PORTÕES/ROTA/SEDA/
  IMPOSTOS azul; QIN/MING amarelo; TERRA/SOCADA/HANGTU-formas ocre; PEDRA/TIJOLO/ARGAMASSA/CAL/ARROZ creme;
  CRISTAS/COSTAS/CESTAS/BURROS/TORRES/VIGIA/FOGUEIRAS laranja; DEFENDER/CONTROLAR/FRONTEIRA verde;
  AGORA/SABE amarelo).

## 5. Critérios de aceite e notas de verificação

Checklist: gancho (número + duas perguntas nos 10 primeiros segundos — "Por quê? E como?" em W17–W20) ✔; **uma
espinha só**: por quê (s2–s3) → quem/quando (s4) → como (s5–s7) → quanto/para quê (s8); **nenhuma cena de
"curiosidade"** — cada uma responde à pergunta do gancho ✔; cadeia causal (ameaça da estepe → muralha; mais que
defesa → portões; Qin → terra socada → Ming → pedra e tijolo; cristas → costas/cestas/burros → torres e fogueiras →
defender e controlar) ✔; explicação antes do nome técnico ("terra socada" na voz, "*hangtu*" só no badge e no
painel; "amilopectina" nunca) ✔; sistema visual persistente (o mesmo diorama do primeiro ao último frame; a muralha
troca de material diante do espectador) ✔; 8 planos de 9–13 s somando 2700 ✔; narração de 203 palavras compatível
com 90 s a ≤ 1,12 ✔ (estimativa; confirmar com o TTS); `scene-plan.ts` consistente com a tabela (ids, ordem, timing,
índices de palavra, badges ≤ 24 chars, legendas ≤ 17, continuidade de câmera) — `validate_plan.py` OK ✔;
`tsc`/`eslint` OK ✔; `check-audio.py`: 44 sfx citados existem, só faltam os 8 VO + música (Fase 2) ✔; visual
esquemático declarado (régua, painel de fronteira, ficha Qin, painel hangtu, cotas do corte, lupa, espaçamento
aproximado das torres) ✔; **assunto principal em qualidade superior ao cenário** (muralha e torres com textura de
tijolo, ameias, arcos, braseiros; montes, mar, capital, estepe, figuras em low-poly fosco) ✔.

**Rigor:** números usados só com ≥ 2 fontes (221 a.C.; 300 mil homens; 8.850 km Ming; 21.196 km total — a voz diz
"vinte e um mil"/"21 mil", o badge mostra 21.196; "dois mil anos"). **Divergências tratadas:** mão de obra Qin — as
fontes vão de ~300 mil (soldados de Meng Tian) a 400–500 mil trabalhadores adicionais e até 1,5 milhão no pico → a
voz usa a ordem de grandeza mais citada ("300 mil homens") e o badge não dá subtotais; espessura das camadas de
*hangtu* (7–10 cm vs 13–18 cm conforme a fonte) → nenhum número, só "camada por camada"; **burros em Badaling →
as duas fontes apresentam burros/cabras carregando tijolos como *relato tradicional*, não como fato** → a voz diz
apenas "burros ajudavam" (sem número), o painel da s7 não afirma a lenda; **se o usuário preferir rigor absoluto,
a troca sugerida é "bois e carroças nos vales"** (fato em chinahighlights e travelchinaguide), +3 palavras na s7
(31 palavras / 12 s = 155 wpm — precisaria tirar "de mão em mão;" para manter 27). Comprimento Ming 8.850 vs
8.851,8 km → "8.850" na voz e no badge (arredondamento declarado aqui); **o portão da s3 não é
nomeado**: o comércio da Rota da Seda cruzava sobretudo os passos do oeste (corredor de Hexi/Jiayuguan), mas o
diorama tem um único portão-fortaleza (o da v1, a leste) → a caravana é declarada esquemática (painel 2D), sem
rotular o forte nem situar a Rota da Seda ali. **Não usados:** ~100 milhões de toneladas
(estimativa; pode entrar como rótulo na s8 se sobrar espaço), mortos na construção (sem número confiável), lenda
de Meng Jiangnü, cabras/camelos no deserto (fora do recorte), mito do espaço, visitantes de Badaling, 1644.

**Fontes consultadas (secundárias; nenhum arquivo primário acessado):**
- Wikipédia (en) "Great Wall of China" — propósitos (defesa contra nômades da estepe; controle de fronteira:
  imigração/emigração, taxas sobre bens da Rota da Seda; regulação do comércio); torres de vigia, quartéis,
  sinalização por fumaça/fogo, corredor de transporte; 21.196,18 km (SACH 2012); Qin 221 a.C.; Ming 1368–1644.
  https://en.wikipedia.org/wiki/Great_Wall_of_China
- Wikipédia (en) "Ming Great Wall" — pedra e tijolo, 8.851,8 km (2009), Hushan → Jiayuguan.
  https://en.wikipedia.org/wiki/Ming_Great_Wall
- China Highlights "How the Great Wall Was Built" — materiais locais; cristas/passos, rios e penhascos como barreira;
  Jiayuguan em loess; tijolo Ming + argamassa de cal, fornos ao pé da montanha; transporte: costas/ombros, cestas
  de bambu, correntes humanas, carrinhos de uma roda, cestas/polias sobre vales, cordas; cavalos/bois/carros nos
  trechos planos, camelos no deserto; cabras em Badaling (lenda, duvidosa). https://www.chinahighlights.com/greatwall/fact/how-the-great-wall-was-built.htm
- TravelChinaGuide "Construction Principles" — muralha na fronteira entre terras agrícolas e nômades; muralha
  apoiada em montanhas (Simatai); passos em vales/cruzamentos de rios; materiais locais; deserto: areia/cascalho +
  juncos; correntes humanas; estrada de gelo no inverno; carrinhos, rolos, cordas; cabras/burros em Badaling
  (lenda); Qin; Ming/Qi Jiguang. https://www.travelchinaguide.com/china_great_wall/construction/principle.htm
- China-Mike — história da construção: *hangtu* (terra + cascalho em formas de madeira removíveis, socada camada
  por camada, 18 → 13 cm); loess/argila; citação do *Shi Ji* sobre Meng Tian usando barreiras naturais (215 a.C.);
  ~300–500 mil soldados + 400–500 mil trabalhadores no Qin; pedra seca e depois argamassada; Ming: granito/
  calcário/mármore locais. https://china-mike.com/ (Great Wall → construction history)
- Association for Asian Studies, *Education About Asia*, "Building the Great Wall" — Qin: terra, pedra, madeira,
  telhas; camadas de 7–10 cm socadas "duras como pedra"; duas faces de pedra com miolo de terra/cascalho; carrinhos
  de mão, alavancas, guinchos, cordas sobre ravinas. https://www.asianstudies.org/
- HistCN / Ancient History Sites — 8.850 km Ming de Shanhaiguan a Jiayuguan; extensão Han para proteger a Rota da
  Seda (corredor de Hexi/Jiayuguan). https://histcn.com/ · https://ancient-history-sites.com/
- China Daily USA (13/06/2012) — pesquisa do SACH: 21.196,18 km, anunciada em Juyong Pass.
  https://usa.chinadaily.com.cn/epaper/2012-06/13/content_15498514.htm
- Visit Beijing — 8.851,8 km da muralha Ming (2009). https://english.visitbeijing.com.cn/article/47ONeMxjwn2
- CountryReports — técnica *hangtu* (terra socada em camadas), soldados/presos/corveia.
  https://www.countryreports.org/articles/the-great-wall-of-china
- World History Volume "Great Wall of China (221 B.C.)" — 300 mil sob Meng Tian; muros prévios de Qin/Zhao/Yan.
  https://worldhistoryvolume.com/bc/great-wall-221-bc/
- TravelChinaGuide — fortificações: fumaça de dia/fogo à noite. https://www.travelchinaguide.com/china_great_wall/construction/fortifications.htm
- National Geographic (2010) — argamassa de arroz glutinoso. https://www.nationalgeographic.com/history/article/100608-sticky-rice-mortar-china-science
- Phys.org / ACS (2010) — estudo de Zhejiang: amilopectina, cristais menores. https://phys.org/news/2010-05-revealing-ancient-chinese-secret-sticky.html
- Yang, Zhang & Ma, *Acc. Chem. Res.* 2010, 43(6), 936 — DOI 10.1021/ar9001944 (fonte primária do estudo;
  citada pelas anteriores).
- Confinity "Not one wall but many" — Ming padronizou tijolo queimado + pedra; terra socada antes.
  https://www.confinity.com/landmarks/great-wall-of-china

**Riscos:** (1) voz real mais lenta que o planejado — mitigado pelo texto curto (203 palavras, cena mais densa
138 wpm) e pelos cortes declarados em §4; (2) **a cena 7 depende de uma peça nova (`Carriers` + burros)** — se o
custo em SwiftShader ficar alto, reduzir para ~24 figuras + 2 burros (meta ≤ 1,5 s/frame nos stills); (3) a
"mudança de material" tijolo ↔ terra já foi validada na v1 (cena 4 aprovada visualmente) — reutilizar os mesmos
parâmetros; (4) **dia claro em todas as cenas** — conferir em 1:1 que a face norte da muralha (s2, contra-luz
possível) e a encosta sul (s7) não ficam escuras demais; ajustar `Lighting` (dia) antes dos stills; (5) nomes
estrangeiros no TTS — testar "Qin Shi Huang" no primeiro clip; (6) a transição s6 → s7 (lupa fecha → corte fecha →
câmera atravessa a muralha) tem três eventos em ~1 s — verificar no still/clip que nada "pula".
