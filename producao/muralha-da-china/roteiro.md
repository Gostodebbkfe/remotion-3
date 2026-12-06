# Roteiro — A Muralha da China à noite (Short 90 s)

> Versão v1 — Fase 1 (planejamento, 2026-12-04). Convenção de timestamps MM:SS a 30 fps; quadros em intervalo
> semiaberto [início, fim); 90 s = 2700 frames (0–2699). Status: **AGUARDANDO APROVAÇÃO** — nenhum código
> final, áudio ou render foi produzido (o projeto em `producao/muralha-da-china/` já tem o motor copiado do
> vídeo 2, `scene-plan.ts`/`scenes.ts` validados e `tsc`/`eslint` limpos). Os tempos abaixo são estimativas até
> existir a narração real.

**Vídeo 3 do tema "Muralha da China"** (escolha livre do usuário, depois dos dois vídeos do Cristo Redentor).
Mesmo motor e mesma gramática dos vídeos 1–2: diorama low-poly com o assunto principal em qualidade visivelmente
maior, estilo esquemático declarado, números só com ≥ 2 fontes, narração em 2ª pessoa com cadeia
problema → solução, fecho "Agora você sabe". **Recorte: uma noite na muralha** — o gancho é um sentinela que vê
dez mil cavaleiros e precisa avisar a capital; a resposta é o **código de fogo Ming** (fumaça de dia, chama à
noite, 1 fogueira + 1 tiro = 100 inimigos, 5 = 10.000) correndo **de torre em torre** mais rápido que qualquer
mensageiro. Daí o vídeo abre para o que a muralha é de fato (não é uma muralha só: Qin 221 a.C. em terra socada
com 300 mil homens → Ming em pedra e tijolo, 8.850 km de Hushan a Jiayuguan), o **segredo da argamassa de arroz
glutinoso**, o **mito "dá para ver do espaço"** (Yang Liwei, 2003) e o fim da história: **a muralha nunca caiu —
em 1644 Wu Sangui abriu os portões de Shanhaiguan aos manchus**. Fecha em Badaling hoje (9,9 milhões de
visitantes em 2018) e no bordão da série.

## 1. Briefing de produção

- **Tema/recorte:** a muralha como **sistema de aviso noturno** e como obra de duas dinastias. Fatos (fontes na
  §5): regra Ming do séc. XV (1466 na maioria das fontes; uma fonte acadêmica diz 1468): fumaça de dia, fogo à
  noite, tiros de canhão; 1 fogueira + 1 tiro ≈ 100 inimigos, 2 = 500, 3 = 1.000, 4 = 5.000, 5 = 10.000; o aviso
  percorria centenas de quilômetros em poucas horas, mais rápido que um mensageiro a cavalo. Qin Shi Huang
  (221 a.C.) ligou os muros do norte com ~300 mil homens (soldados, presos e camponeses por corveia), em terra
  socada (*hangtu*). Ming (1368–1644) reconstruiu em pedra e tijolo: 8.851,8 km (SACH 2009), de Hushan a
  Jiayuguan; todas as dinastias somam 21.196,18 km (SACH 2012). Badaling: ≈7,5–7,8 m de altura, 6,5 m na base,
  5,8 m no topo. Argamassa Ming: cal + sopa de arroz glutinoso (amilopectina) → cristais de CaCO₃ menores e
  microestrutura compacta; mais resistente à água, menos retração (Zhejiang Univ., 2010). Yang Liwei (Shenzhou 5,
  out/2003): "não vi a Muralha"; foto de Leroy Chiao (ISS, 2004) só com teleobjetiva de 180 mm. 1644: Wu Sangui
  abriu os portões de Shanhaiguan aos manchus de Dorgon. Badaling: 9,9 milhões de visitantes em 2018; teto de 65
  mil/dia desde junho/2019.
- **Público/objetivo:** leigo, brasileiro; entender que a muralha era **uma rede de comunicação** tanto quanto
  uma barreira, que **não é uma muralha só** (são várias, de duas milênios), que o trecho que conhecemos é **Ming
  de tijolo** com argamassa de arroz, que o mito do espaço é falso — e que ela **nunca foi tomada: foi aberta**.
- **Formato:** 90 s, 1080 × 1920 (9:16), 30 fps, 2700 frames, pt-BR. Narração ágil, curiosa, segunda pessoa.
- **Sistema construído diante do espectador:** um **único diorama**: uma cordilheira low-poly (norte da China,
  tons de pedra e capim seco) cuja crista carrega **a muralha** — o objeto herói, com tijolo, pedra, ameias,
  parapeito, torres de dois pavimentos com arcos e braseiros. A leste, o mar e a **fortaleza de Shanhaiguan**
  com o portão; ao sul (dentro), um conjunto low-poly de telhados — **a capital**; no horizonte norte, a horda.
  A mesma muralha muda de material por trilha (`wall.era`: tijolo Ming ↔ terra socada Qin) e de noite para dia
  (`night.amount`). As fogueiras das torres acendem em cadeia na cena 3 — a imagem-assinatura do vídeo. Painéis
  2D esquemáticos (lista de dinastias, faixa 1368→1644, régua Hushan→Jiayuguan, tabela do código, lupa da
  argamassa) entram sobre o 3D e são declarados como esquemas.
- **Direção de arte:** mesma paleta didática (✖ vermelho / ✔ verde / ℹ azul / ❓ amarelo). Mundo: **noite de lua**
  (azul-frio profundo, estrelas, lua cheia) nas cenas 1–3 e na primeira metade da 8, com **fogo quente** como
  único contraponto (luzes pontuais laranja tremulando nos braseiros, coluna de fumaça iluminada por baixo);
  **dia claro** nas cenas 4–7 e no "hoje" da cena 8 (céu de manhã seca, sol lateral desenhando as ameias). Tijolo
  cinza-azulado, pedra clara na base, terra ocre em camadas, telhados escuros.
- **Escala (declarada):** 1 u3d = 2,5 m. Muralha em escala relativa real (3,0 u3d de altura = 7,5 m; 2,6 na base;
  2,3 no topo; torres 4,8 u3d = 12 m). Montes esquematizados (15–25 u3d de altura); o espaçamento real das
  torres (km) é **aproximado** no diorama (≈18 u3d) e declarado; o mar, a capital e a horda são cenário.
- **TTS planejado:** síntese pt-BR do ambiente (mesma voz dos vídeos 1–2 — identidade sonora da série).
  **Lição dos vídeos anteriores:** a voz real fala a ~146–155 palavras/min; por isso este roteiro tem **216
  palavras** e evita ler anos longos ("1368 a 1644" virou "quase 300 anos"; "1466" só no badge). Estimativa de
  fala bruta ≈ 88 s → com compressão de pausas deve fechar em ≤ 90 s com **rate ≤ 1,12** (regra §4). Se passar,
  corto "É essa que você reconhece" e "sem telefone" (−7 palavras) **antes** de acelerar além de 1,12 — mudança
  de conteúdo sujeita a nova aprovação.

## 2. Tabela cronológica

Durações planejadas (s): 11 · 10,5 · 8,5 · 13 · 11 · 11 · 11,5 · 13,5 = **90 s** → 330 · 315 · 255 · 390 · 330 ·
330 · 345 · 405 = **2700 frames**. `W(sX, n)` = frame local em que começa a (n+1)-ª palavra da fala sX (estimado a
155 wpm até o TTS; depois, tempo real). Índices de palavra a partir de 0 (`npx tsx scripts/words-probe.ts sN`).

| Timestamp (Início - Fim) | Quadro (Frame Inicial - Final) | Narração (Locução TTS) | Descrição da Cena & Câmera | Props & Elementos 3D/2D | Animações & Transições | Badges & Textos (Highlights) |
| --- | --- | --- | --- | --- | --- | --- |
| 00:00 – 00:11 | 0 – 330 | Você é um sentinela na Muralha da China, à noite. No horizonte, dez mil cavaleiros. Como avisar a capital, a centenas de quilômetros, sem telefone? | **Noite fechada.** Plano aberto do diorama: a muralha corre pela crista com 5 torres, lua cheia, estrelas; braseiros em brasa baixa. Dolly-in até a torre da sentinela (orbit([-6,10,0], 95, 18°, 16°) → orbit([-4,14,0], 52, 10°, 10°) em "sentinela" → orbit([-4,20.2,0], 24, 8°, 5°) em "noite"). No horizonte norte, a coluna de cavaleiros com tochas avança devagar; a sentinela aponta para o horizonte em "horizonte". Termina na torre. | ridge, wall, towers, sky (estrelas, lua), sea, horde (30 cavalos low-poly com tochas), capital (telhados ao sul), sentry (figura 0,7 u3d com lanterna). | `night.amount` = 1 desde o frame 0; `horde.approach` 0→1 (0→end); `sentry.point` 0→1 (W10−4→+14); `clouds.drift` 0→1. | ❓ COMO AVISAR A CAPITAL? (warning, icon "?", entra W15="Como", sai end−6). Rótulos 2D: "10.000" sobre a horda (W12→W15); "CAPITAL" nos telhados (W18→end); "SENTINELA" na torre (W3→W9). Legenda em 12 blocos: VOCÊ É UM / SENTINELA NA / MURALHA DA CHINA, / À NOITE. NO / HORIZONTE, / DEZ MIL / CAVALEIROS. / COMO AVISAR / A CAPITAL, / A CENTENAS / DE QUILÔMETROS, / SEM TELEFONE? Destaques: SENTINELA, MURALHA, CHINA, NOITE, HORIZONTE, DEZ, MIL, CAVALEIROS, AVISAR, CAPITAL, CENTENAS, QUILÔMETROS, TELEFONE. |
| 00:11 – 00:21,5 | 330 – 645 | Com fogo. De dia, fumaça; de noite, chama. Na regra Ming, do século quinze, uma fogueira e um tiro avisavam: cem inimigos. Cinco fogueiras: dez mil. | **Close do topo da torre** (orbit([-4,21.3,0.5], 9, 14°, 8°)) — a torre em qualidade máxima: tijolos, ameias, 5 braseiros de pedra, canhão de ferro, a sentinela com a tocha. Em "fogo" (W1) o primeiro braseiro acende com explosão de chama e faíscas, luz laranja tremulando nos tijolos, coluna de fumaça. Em "tiro" (W18) o canhão dispara: clarão, recuo, anel de fumaça. Em "Cinco fogueiras" (W22) os outros 4 braseiros acendem em cascata e a **tabela 2D do código** (lateral direita) preenche 5 linhas. | towers (herói), braziers ×5, flame (shader aditivo), smoke (partículas), cannon, sentry, codePanel (2D: 1→100 · 2→500 · 3→1.000 · 4→5.000 · 5→10.000). | `fire.count` 0→1 (W1−2→+10, out); `smoke.amount` 0→1 (W1+6→+40); `cannon.recoil` 0→1 (W18−1→+8); `cannon.flash` 0→1→0 (W18−2→+3→+12); `code.rows` 0→1 (W14→+8) e 1→5 (W22→+18); `fire.count` 1→5 (W22−2→+20). | ℹ 1 FOGO + 1 TIRO = 100 (subtítulo "Regra Ming · 1466 · de dia, fumaça", entra W14+4, sai W22−4) → ❓ 5 FOGOS = 10.000 (warning, "Código de alarme da dinastia Ming", entra W22, sai end−4). Rótulos: "FOGO" no braseiro (W1→W8); "FUMAÇA" na coluna (W4→W8); "CANHÃO" (W17→W22). Destaques: FOGO, DIA, FUMAÇA, NOITE, CHAMA, REGRA, MING, SÉCULO, QUINZE, FOGUEIRA, TIRO, CEM, INIMIGOS, CINCO, FOGUEIRAS, DEZ, MIL. |
| 00:21,5 – 00:30 | 645 – 900 | De torre em torre, o aviso corria pelas montanhas, mais rápido que qualquer mensageiro. Centenas de quilômetros em poucas horas. | **Plano aberto da cordilheira à noite** (orbit([-10,15,-4], 70, 32°, 18°)): a partir da torre da sentinela, as outras torres acendem em cadeia (T4 e T2 em ⅓, T5 e T1 em ⅔ de `relay.progress`), cada uma com clarão + fumaça iluminada; uma **linha pontilhada 2D** liga os topos das torres conforme o fogo avança. Em "Centenas de quilômetros" recua (orbit([-12,10,4], 115, 38°, 22°)) e a **capital** acorda: janelas acesas, sino. Etiqueta 2D de velocidade em "mais rápido". | towers (braseiros), relayFires, relayLine (2D), capital + capitalAlert, ridge, sea. | `relay.progress` 0→1 (W1→W13, linear); `speedTag.reveal` 0→1 (W9→+8); `capital.alert` 0→1 (W14→+10, out); `smoke.amount` = 1. | ✔ DE TORRE EM TORRE (subtítulo "Fogo à noite · fumaça de dia · canhão", entra W1+2, sai W14−4) → ℹ CENTENAS DE KM EM HORAS (info, "Mais rápido que um mensageiro a cavalo", entra W14, sai end−4). Rótulo: "CAPITAL" (W14→end). Destaques: TORRE, AVISO, CORRIA, MONTANHAS, RÁPIDO, MENSAGEIRO, CENTENAS, QUILÔMETROS, POUCAS, HORAS. |
| 00:30 – 00:43 | 900 – 1290 | Ela não é uma muralha só: são várias, de dois mil anos. Em 221 antes de Cristo, Qin Shi Huang ligou os muros do norte com 300 mil homens, em terra socada. | Ainda no plano geral da noite, uma **lista 2D de dinastias** entra linha a linha em "são várias" (Qin · Han · Jin · Ming — "não é uma muralha só"). Em "Em 221" entra a **ficha de época** "221 a.C. · DINASTIA QIN" que cobre a transição: **vira dia** e a muralha de tijolo **vira um muro de terra socada** (sem ameias, torres de terra) — camera orbit([6,10.5,0], 26, −18°, 6°). Em "terra socada" as **camadas de *hangtu*** se destacam no paramento. Em "300 mil homens" recua (orbit([0,12,0], 60, −24°, 14°)) e **fileiras de trabalhadores** com cestas e soquetes surgem ao longo do muro. | wall (era 0 = terra), towers (terra), dynastyList (2D, 4 linhas), cardQin (ficha), earthLayers (faixas), workers (figuras 0,6 u3d, ~120 instanciadas), ridge. | `dynasty.rows` 0→4 (W6→W11+6); `dynasty.hide` 1→0 (W12−12→−4); `card.qin` 0→1 (W12−12→−4) e 1→0 (W12+14→+28); `night.amount` 1→0 (W12−10→+14); `wall.era` 1→0 (idem); `earth.layers` 0→1 (W29→W31+10); `workers.count` 0→1 (W26−4→W28+10). | ❓ NÃO É UMA MURALHA SÓ (warning, "?", subtítulo "Várias dinastias · dois mil anos", entra W6, sai W12−4) → ℹ 300 MIL HOMENS (info, "Qin Shi Huang · general Meng Tian · 221 a.C.", entra W26, sai W30−3) → ✔ TERRA SOCADA (positive, "Camada por camada · hangtu", entra W30, sai end−4). Rótulo "221 a.C." na ficha; "TERRA" no paramento (W29→end). Destaques: MURALHA, SÓ, VÁRIAS, DOIS, MIL, ANOS, 221, ANTES, CRISTO, QIN, SHI, HUANG, LIGOU, MUROS, NORTE, 300, HOMENS, TERRA, SOCADA. |
| 00:43 – 00:54 | 1290 – 1620 | Foi a dinastia Ming que a refez em pedra e tijolo, ao longo de quase 300 anos: 8.850 quilômetros, de Hushan a Jiayuguan. É essa que você reconhece. | **De dia, plano médio da muralha** (orbit([-4,18,0], 24, 16°, 6°)): em "Ming" o muro de terra **se reconstrói em tijolo**: textura de tijolo surge, base de pedra, ameias e parapeito crescem, as torres ganham arcos e telhado (`wall.era` 0→1). Em "pedra e tijolo" cotas 2D apontam PEDRA (base) e TIJOLO (paramento). Em "ao longo de quase 300 anos" recua (orbit([-8,12,0], 72, 28°, 16°)) e a **faixa de tempo 2D** corre de 1368 a 1644. Em "8.850 quilômetros" a **régua esquemática 2D** desenha Hushan → Jiayuguan (linha 2: "todas as dinastias · 21.196 km"). Em "É essa" volta ao plano médio icônico. | wall (era 1 = tijolo; herói), towers (tijolo, telhado), brickDetail (cotas 2D), mingStrip (2D 1368→1644), ruler (2D), ridge, sea, capital. | `wall.era` 0→1 (W3→+30); `wall.detail` 0→1 (W8−2→+8) e 1→0 (W11−6→W11); `time.pos` 0→1 (W11+10→W16); `ruler.reveal` 0→1 (W17→W22+6); `workers.count` 1→0 (0→2). | ✔ PEDRA E TIJOLO (positive, "Dinastia Ming · 1368 – 1644", entra W8, sai W17−4) → ℹ 8.850 KM · MING (info, "Hushan (leste) → Jiayuguan (oeste)", entra W17, sai W23−4) → ✔ É ESSA QUE VOCÊ VÊ (positive, "O trecho de tijolo que virou símbolo", entra W23, sai end−4). Rótulos: "PEDRA" / "TIJOLO" (W8→W11); "1368" e "1644" nas pontas da faixa; "HUSHAN" / "JIAYUGUAN" na régua. Destaques: DINASTIA, MING, REFEZ, PEDRA, TIJOLO, QUASE, 300, ANOS, 8850, QUILÔMETROS, HUSHAN, JIAYUGUAN, ESSA, RECONHECE. |
| 00:54 – 01:05 | 1620 – 1950 | E um segredo na argamassa Ming: cal misturada com sopa de arroz glutinoso. O arroz forma cristais menores: o muro resiste à água e quase não racha. | **Corte transversal da muralha** (plano de recorte; orbit([-4,17.4,0], 22, 4°, 4°)): paramentos de tijolo, base de pedra, miolo de pedra e terra; cotas 2D: **7,5 m** (altura), **6,5 m** (base), **5,8 m** (topo). Em "argamassa" abre a **lupa 2D** (círculo com borda de madeira): tijolos com juntas de argamassa, uma panela de sopa de arroz sendo misturada à cal. Em "cristais menores" a lupa mostra cristais grandes de só-cal → cristais pequenos e compactos com arroz (`crystals.shrink`); em "resiste à água" a lupa fecha e **chuva** cai sobre o corte, escorrendo sem rachar. Close no topo em "O arroz" (orbit(CUT, 13, 18°, 2°)) e volta. | cut (plano de recorte + tampa de seção), wall, dimLines (2D), loupe (2D), crystals (2D), rain (partículas 2D/3D). | `cut.reveal` 0→1 (0→s(1,2)); `loupe.open` 0→1 (W6−4→+10, out); `crystals.shrink` 0→1 (W16→W17+8); `rain.amount` 0→1 (W20−2→+12) e 1→0 (W24→+10). | ✔ ARGAMASSA DE ARROZ (positive, "Cal + sopa de arroz glutinoso · estudo de 2010", entra W6, sai W16−4) → ℹ CRISTAIS MENORES (info, "Carbonato de cálcio em grãos pequenos e compactos", entra W16, sai W20−4) → ✔ RESISTE À ÁGUA (positive, "Menos retração · quase não racha", entra W20, sai end−4). Rótulos de cota: "7,5 m" (W1→end), "6,5 m" e "5,8 m" (W2→end); "CAL" + "ARROZ" na lupa (W6→W13). Destaques: SEGREDO, ARGAMASSA, MING, CAL, MISTURADA, SOPA, ARROZ, GLUTINOSO, FORMA, CRISTAIS, MENORES, MURO, RESISTE, ÁGUA, QUASE, RACHA. |
| 01:05 – 01:16,5 | 1950 – 2295 | E dá para ver do espaço? Não. Em 2003, o astronauta Yang Liwei voltou e disse: não vi a Muralha. Poucos metros de largura somem de lá. | A câmera **sobe do corte até a "órbita"** (orbit([-4,10,0], 150, 30°, 36°) em "Não" → orbit([-4,8,0], 250, 36°, 42°) em "voltou"): o corte fecha, a névoa atmosférica cresce (`haze.amount`), o diorama vira um fio fino na crista; uma **moldura 2D "ÓRBITA · ESQUEMÁTICO"** entra em "Não" com a curvatura do horizonte. Em "Poucos metros" uma **chamada 2D** circunda o fio da muralha com "5,8 m de largura". | haze (névoa), orbitFrame (2D), callout (2D), ridge, wall, towers, sea, capital. | `cut.reveal` = 1→1 (0→2); `haze.amount` 0→1 (W1→W13); `orbit.frame` 0→1 (W6→+10); `callout.width` 0→1 (W20→+10). | ❓ VISÍVEL DO ESPAÇO? (warning, "?", entra W1, sai W7−2) → ✖ NÃO VI A MURALHA (negative, "Yang Liwei · Shenzhou 5 · 2003", entra W7, sai W20−4) → ℹ SÓ COM TELEOBJETIVA (info, "Foto da ISS em 2004 · lente de 180 mm", entra W20, sai end−4). Rótulo "ESQUEMÁTICO" na moldura. Destaques: DÁ, PARA, VER, ESPAÇO, NÃO, 2003, ASTRONAUTA, YANG, LIWEI, VOLTOU, DISSE, VI, MURALHA, POUCOS, METROS, LARGURA, SOMEM, LÁ. |
| 01:16,5 – 01:30 | 2295 – 2700 | Em 1644, o general Wu Sangui abriu os portões de Shanhaiguan aos manchus. A muralha nunca caiu: foi aberta. Hoje, Badaling recebe dez milhões de visitantes por ano. Agora você sabe. | **Ficha "1644 · SHANHAIGUAN"** cobre a viagem da órbita até o portão e a volta à **noite** (orbit([40,5.5,0], 32, 22°, 10°)): a fortaleza de tijolo junto ao mar, o portão vermelho fechado, cavaleiros manchus com tochas à espera fora. Em "abriu" os portões se abrem (`gate.open`) e a cavalaria passa (orbit(GATE, 17, 8°, 5°)); em "nunca caiu" recua para a fortaleza inteira. Em "Hoje" um **flash branco** e vira **dia**: o trecho restaurado de Badaling (orbit([14,11.5,0], 36, 18°, 10°)) enche de turistas coloridos e um **contador 2D** rola até "9,9 milhões (2018)". Em "Agora você sabe" recuo final (orbit([-4,10,0], 120, 26°, 20°)) com brilho e fade. | gate (fortaleza + 2 portões), manchus (cavalaria instanciada), cardGate (ficha), tourists (figuras coloridas), visitorCounter (2D), summary (badge grande), sea, ridge, wall, towers. | `haze.amount` 1→0 (0→10); `night.amount` 0→1 (0→6); `card.gate` 0→1 (0→6) e 1→0 (20→34); `gate.open` 0→1 (W6−2→+24); `manchu.advance` 0→1 (W6+6→W13); `flash.today` 0→1 (W19−4→+4) e 1→0 (W19+4→+14); `night.amount` 1→0 (W19→+10); `tourists.count` 0→1 (W19+10→W22); `visitor.counter` 0→1 (W22→W23+10); `final.glow` 0→1 (W28→+20); `fade` 0→1 (end−18→end). | ℹ 1644 · SHANHAIGUAN (info, "O portão do leste, onde a muralha encontra o mar", entra W1+2, sai W13−4) → ✖ NUNCA CAIU: FOI ABERTA (negative, "Wu Sangui deixou os manchus passar", entra W13, sai W19−4) → ℹ 9,9 MILHÕES EM 2018 (info, "Badaling · limite de 65 mil por dia desde 2019", entra W22, sai W28−6) → ✔ AGORA VOCÊ SABE (positive, grande, entra W28). Rótulo "MAR" (W2→W13); "BADALING · HOJE" (W19→W28). Destaques: 1644, GENERAL, WU, SANGUI, ABRIU, PORTÕES, SHANHAIGUAN, MANCHUS, MURALHA, NUNCA, CAIU, FOI, ABERTA, HOJE, BADALING, RECEBE, DEZ, MILHÕES, VISITANTES, ANO, AGORA, SABE. |

## 3. Estrutura de State / Props para Remotion

- **Mesmo motor** dos vídeos 1–2 (`producao/muralha-da-china/src/`, copiado de `cristo-redentor-2/` e limpo das
  peças do Cristo): `utils/timing.ts` (cortes derivados da voz real), `utils/animation.ts` (`evaluateTrack`,
  `orbit`, `interpolate`/`spring` com frames locais), `utils/camera.ts` (pose esférica global, FOV 24),
  `data/scenes.ts` (contrato `ScenePlan`, **gerado de `scene-plan.ts` pela raiz com `scripts/sync-plan.py`**),
  `components/` (`CameraController`, `WorldLabel`, `TechnicalBadge`, `AnimatedCaptions`, `Background`,
  `Lighting` com dia/noite por `night.amount`), `scenes/common.tsx` (`useSceneClock`, `DimLine`, `ScaleBar`,
  `ScreenTitle`, `LocationCard`), `audio/Soundtrack.tsx`. Composição `MuralhaNoiteShort`;
  `SECONDS = 90`, `VO_KEYS = s1…s8`, `PLANNED_SECONDS = [11, 10.5, 8.5, 13, 11, 11, 11.5, 13.5]`.
- **Peças 3D novas (Fase 2):** `Ridge` (cordilheira low-poly: malha plana deslocada por ruído determinístico
  com crista em y = perfil(x); tom pedra/capim; sem flat shading nos polígonos grandes), `Wall` (**herói**: perfil
  extrudado ao longo da crista — base de pedra, paramentos de tijolo com textura de canvas, miolo, parapeito com
  ameias e seteiras; `uEra` mistura tijolo ↔ terra socada (cor ocre, camadas por altura, ameias escalam a 0)),
  `Tower` (**herói**: base quadrada de tijolo, dois pavimentos com arcos, plataforma com ameias, telhado;
  braseiros de pedra no topo), `Fire` (chama em shader aditivo com ruído, luz pontual tremulante, fumaça em
  sprites), `Cannon` (ferro sobre carreta, recuo + clarão), `Sentry` (figura 0,7 u3d com lanterna e braço que
  aponta), `Horde`/`Manchus` (InstancedMesh de cavalos + cavaleiros com tochas), `Capital` (telhados low-poly,
  janelas acesas e sino com `capital.alert`), `Sea` (plano azul com ondas de vértice), `Gate` (fortaleza de
  Shanhaiguan: muralha alta, torre sobre o portão, duas folhas de porta vermelhas que giram em `gate.open`),
  `Tourists` (figuras coloridas ao longo do passeio), `Cut` (plano de recorte + tampa de seção em faixas),
  `Haze` (névoa/fog + véu), `Sky` (estrelas, lua em `Background.tsx`). **2D por cena:** `DynastyList`,
  `TimelineStrip` (1368→1644), `Ruler` (Hushan→Jiayuguan), `CodePanel`, `Loupe` (+ `Crystals`), `Rain`,
  `OrbitFrame`, `Callout`, `VisitorCounter`, além de `LocationCard` reaproveitado.
- **Trilhas novas:** `horde.approach`, `sentry.point`, `fire.count`, `smoke.amount`, `cannon.recoil/flash`,
  `code.rows`, `relay.progress`, `speedTag.reveal`, `capital.alert`, `dynasty.rows/hide`, `card.qin`,
  `night.amount` (agora 1 na maior parte do vídeo; 0 nas cenas 4–7 e no "hoje"), `wall.era`, `earth.layers`,
  `workers.count`, `wall.detail`, `time.pos`, `ruler.reveal`, `cut.reveal`, `loupe.open`, `crystals.shrink`,
  `rain.amount`, `haze.amount`, `orbit.frame`, `callout.width`, `card.gate`, `gate.open`, `manchu.advance`,
  `flash.today`, `tourists.count`, `visitor.counter`, `final.glow`, `fade`.
- **Continuidade de estado entre cenas** (o mundo nunca é desmontado): `night.amount` 1 (s1–s3) → 0 (s4, sob a
  ficha) → 0 (s5–s7) → 1 (s8, sob a ficha) → 0 ("Hoje", sob o flash); `wall.era` 1 (s1–s3) → 0 (s4) → 1 (s5 em
  diante); `fire.count` 0 → 1 (s2) → 5 (s2) e permanece 5; `relay.progress` avança as outras torres na s3;
  `cut.reveal` 0 → 1 (s6) → 1 (s7) → o corte fecha na s8 (portão); `haze.amount` 0 → 1 (s7) → 0 (s8).
- **Pose de câmera:** a última chave de cada cena é a primeira da seguinte (validado pelo `validate_plan.py`:
  continuidade, ordem, trilhas dentro da cena). Viagens longas (órbita → portão; noite → 221 a.C.) acontecem
  sob fichas de localização; a troca para "hoje" sob flash branco.

## 4. Áudio e montagem

**Narração integral (216 palavras; 144 wpm nominais em 90 s; fala bruta estimada em ~88 s pela voz real →
compressão de pausas + atempo ≤ 1,12 → ~85 s, mais 0,45 s de abertura, 7 pausas de 0,45 s e ≥ 0,5 s de
respiro final):**

Você é um sentinela na Muralha da China, à noite. No horizonte, dez mil cavaleiros. Como avisar a capital, a
centenas de quilômetros, sem telefone? Com fogo. De dia, fumaça; de noite, chama. Na regra Ming, do século
quinze, uma fogueira e um tiro avisavam: cem inimigos. Cinco fogueiras: dez mil. De torre em torre, o aviso
corria pelas montanhas, mais rápido que qualquer mensageiro. Centenas de quilômetros em poucas horas. Ela não é
uma muralha só: são várias, de dois mil anos. Em 221 antes de Cristo, Qin Shi Huang ligou os muros do norte com
300 mil homens, em terra socada. Foi a dinastia Ming que a refez em pedra e tijolo, ao longo de quase 300 anos:
8.850 quilômetros, de Hushan a Jiayuguan. É essa que você reconhece. E um segredo na argamassa Ming: cal
misturada com sopa de arroz glutinoso. O arroz forma cristais menores: o muro resiste à água e quase não racha.
E dá para ver do espaço? Não. Em 2003, o astronauta Yang Liwei voltou e disse: não vi a Muralha. Poucos metros
de largura somem de lá. Em 1644, o general Wu Sangui abriu os portões de Shanhaiguan aos manchus. A muralha
nunca caiu: foi aberta. Hoje, Badaling recebe dez milhões de visitantes por ano. Agora você sabe.

- **Intenção de voz:** informal, ágil; "sem telefone?" com leve ironia; "Não." seco na cena 7; "foi aberta" como
  remate. Provedor: síntese pt-BR do ambiente, voz `voice-00` (mesma dos vídeos 1–2). Não ouço o resultado —
  reporto só durações medidas. Nomes estrangeiros (Qin Shi Huang, Hushan, Jiayuguan, Shanhaiguan, Yang Liwei,
  Wu Sangui, Badaling) são lidos como estão escritos; se o TTS tropeçar em algum, troco a grafia só no texto
  falado (legendas mantêm o nome correto) — sem mudar o conteúdo.
- **Tempos por palavra:** clips por oração, medição, distribuição por sílabas (`scripts/prepare_vo_local.py`,
  como nos vídeos 1–2). Regra de rate ≤ 1,12: se a fala não couber, corto "É essa que você reconhece" e "sem
  telefone" (≈ −7 palavras) **antes** de passar de 1,12 — mudança de conteúdo sujeita a nova aprovação.
- **Efeitos (`scripts/sfx.py`; todos `status: ready` só depois de gerados — `scripts/check-audio.py` confere que
  todo WAV citado existe):** whoosh-soft ×6 e whoosh-big ×3 (entradas de cena, subida à órbita, ficha 1644);
  wind ×4 (noite, cordilheira, espaço); **novos timbres:** `fire-low` (brasa baixa), `ignite` ×8 (braseiros
  acendendo), `crackle` (fogo), `boom` ×2 (canhão), `gallop` ×2 (horda e manchus), `paper` ×12 (painéis 2D),
  `crowd` ×2 (trabalhadores, turistas), `gate` (portão abrindo); reaproveitados: badge ×17, rumble-soft, rack ×3
  (obra Ming), clank (tijolos), crumble ×2 (terra socada, corte), bubbles (sopa de arroz), rain, shimmer ×3,
  radio-beep ×2 (espaço), ding ×3, tick ×4 (contador), final (fecho). **Correção em relação ao vídeo 2:** lá os
  efeitos ficaram marcados `planned` e o Soundtrack só tocava `ready` — os SFX não entraram na mixagem final
  (só narração + trilha). Aqui `sync-plan.py` marca narração e efeitos como `ready`.
- **Trilha (`scripts/music.py`, 90 s, a reescrever para este tema):** s1–s3 **noite**: drone grave em ré menor
  + tambor surdo (coração da sentinela), sopro de flauta pentatônica quando o fogo acende, pulso acelerando na
  cadeia de torres; s4 terra: percussão de soquetes (hangtu) em compasso binário, escala pentatônica; s5 Ming:
  tema em tijolo — cordas em ostinato ascendente com o cursor 1368→1644; s6 arroz: marimba cristalina (cristais),
  chuva de sinos; s7 espaço: pad etéreo, quase sem ritmo, bipes de rádio; s8 portão: tambor grave + porta
  (creak) → acorde maior quente no "Hoje" → acorde final longo no fecho. 96 bpm, ré menor → fá maior no "Hoje".
- **Legendas:** blocos ≤ 17 caracteres, 66 px, 900, palavra falada em destaque; palavras-chave coloridas
  (números amarelo; FOGO/FOGUEIRA/CHAMA laranja; MING/PEDRA/TIJOLO/ARGAMASSA/ARROZ creme; TORRE/RESISTE verde;
  MURALHA/CHINA/HUSHAN/JIAYUGUAN/SHANHAIGUAN/BADALING/ESPAÇO ciano; NÃO/CAIU/MANCHUS vermelho; AGORA/SABE amarelo).

## 5. Critérios de aceite e notas de verificação

Checklist: gancho (ação + promessa nos 2 primeiros segundos — sentinela, lua, horda; pergunta em W(s1,15))
✔; cadeia causal em 6 ciclos problema → solução (avisar sem telefone → código de fogo; distância → cadeia de
torres; "uma muralha só" → várias/Qin; terra que esfarela → pedra e tijolo Ming; argamassa comum → arroz
glutinoso; "invisível do espaço" → mito derrubado; "invencível" → aberta em 1644) ✔; explicação antes do nome
técnico ("hangtu" só depois de "terra socada"; "amilopectina" só no painel, nunca na voz) ✔; sistema visual
persistente e conclusão com a muralha de hoje ✔; 8 planos de 8,5–13,5 s somando 2700 ✔; narração de 216
palavras compatível com 90 s a ≤ 1,12 ✔ (estimativa; confirmar com o TTS); `scene-plan.ts` consistente com a
tabela (ids, ordem, timing, índices de palavra, badges ≤ 24 chars, legendas ≤ 17) — `validate_plan.py` OK ✔;
`tsc`/`eslint` OK ✔; visual esquemático declarado (régua, faixa de tempo, tabela do código, lupa, moldura de
órbita, espaçamento aproximado das torres) ✔; **assunto principal em qualidade superior ao cenário** (muralha e
torres com textura de tijolo, ameias, arcos, braseiros e fogo em shader; montes, mar, capital, figuras em
low-poly fosco) ✔.

**Rigor:** números usados só com ≥ 2 fontes (1 fogueira + 1 tiro = 100 / 5 = 10.000; 221 a.C.; 300 mil homens;
1368–1644; 8.850 km; Hushan–Jiayuguan; 21.196 km (painel); 7,5/6,5/5,8 m (cotas com ≈); 2003; 1644; 9,9
milhões/2018; 65 mil/dia). **Divergências tratadas:** ano da regra Ming (1466 na maioria; 1468 numa fonte
acadêmica) → a voz diz "século quinze", o badge mostra 1466; altura em Badaling (7,5 vs 7,8 m) → cota "≈ 7,5 m";
dia da abertura de Shanhaiguan (22 vs 27/05/1644) → só "1644"; espaçamento das torres (150 m a 50 km conforme
a fonte) → nenhum número, diorama aproximado e declarado; "10 milhões" na voz é arredondamento de 9,9 mi (badge
mostra 9,9). **Não usados:** 1 milhão de trabalhadores Ming (fonte única), mortos na construção (sem número
confiável; a lenda de Meng Jiangnü fica fora por falta de tempo), 22% do muro Ming desaparecido (2012) — pode
entrar como rótulo na cena 8 se sobrar espaço.

**Fontes consultadas (secundárias; nenhum arquivo primário acessado):**
- Wikipédia (en) "Great Wall of China" — 21.196,18 km (SACH 2012), 8.851,8 km Ming (2009), Hushan→Jiayuguan,
  UNESCO 1987, 22% desaparecidos, materiais leste/oeste, Qin/Meng Tian. https://en.wikipedia.org/wiki/Wall_of_China
- Wikipédia (en) "Ming Great Wall" — Ming 1368–1644, pedra/tijolo, 1644 Wu Sangui abriu os portões.
  https://en.wikipedia.org/wiki/Ming_Great_Wall
- Baidu Baike (en) "The Great Wall". https://baike.baidu.com/en/item/The%20Great%20Wall/985841
- China Daily USA (13/06/2012) — pesquisa do SACH: 21.196,18 km, 43.721 sítios, 15 regiões, anunciada em Juyong Pass.
  https://usa.chinadaily.com.cn/epaper/2012-06/13/content_15498514.htm
- Visit Beijing — 8.851,8 km da muralha Ming (2009). https://english.visitbeijing.com.cn/article/47ONeMxjwn2
- TravelChinaGuide — fortificações: fumaça de dia/fogo à noite, regra de 1466, 1→100 … 5→10.000, enxofre/salitre.
  https://www.travelchinaguide.com/china_great_wall/construction/fortifications.htm
- China-Mike "Defending the Wall". https://china-mike.com/china-tourist-attractions/great-wall-china/defending-the-wall/
- ChinaTravelKey — sinalização por dinastia. https://www.chinatravelkey.com/beijing/attractions/greatwall/architecture/beconfire/diffenentdynasty.htm
- Baidu Baike "Beacon Tower" — regra Ming (Chenghua 2 = 1466).
- Ensor, D. S. (ed.), *Aerosol Science and Technology: History and Reviews*, cap. 14 (RTI) — codificação formal
  em 1468 (divergência), torres a décimos de km até vários km, avisos percorriam centenas de km em poucas horas.
  https://www.rti.org/sites/default/files/resources/bk-0003-1109-chapter14.pdf
- WorldAtlas "How the Great Wall actually worked" — aviso mais rápido que cavalo; centenas de milhas em horas;
  1644 aberta por Wu Sangui; argamassa de cal com arroz. https://www.worldatlas.com/ancient-world/how-the-great-wall-of-china-actually-worked.html
- MasterCivilEngineer — Ming: 1 tiro + 1 sinal ≈ 100; 500 km em poucas horas; mais rápido que cavaleiro.
  https://mastercivilengineer.com/the-great-wall-of-china-its-history-architecture-design/
- Ancient World History (blog, 2012, com citação de Sima Qian) — Meng Tian, 300 mil homens, terra socada.
  https://earlyworldhistory.blogspot.com/2012/03/great-wall-of-china.html
- World History Volume "Great Wall of China (221 B.C.)" — 300 mil sob Meng Tian; muros prévios de Qin/Zhao/Yan.
  https://worldhistoryvolume.com/bc/great-wall-221-bc/
- CountryReports — técnica *hangtu* (terra socada em camadas), soldados/presos/corveia, lenda de Meng Jiangnü,
  sem corpos no muro. https://www.countryreports.org/articles/the-great-wall-of-china
- Grokipedia "Qin Shi Huang" — ~300 mil soldados e conscritos a partir de 214 a.C.; terra socada.
  https://grokipedia.com/page/Qin_Shi_Huang
- Confinity "Not one wall but many" — Ming padronizou tijolo queimado + pedra; terra socada antes; 6–8 m.
  https://www.confinity.com/landmarks/great-wall-of-china
- MyBeijingChina "Badaling" — 7,5 m de altura média, 6,5 m na base, 5,8 m no topo; construído em 1505.
  https://www.mybeijingchina.com/beijing-attractions/the-great-wall/badaling-great-wall.htm
- Grokipedia "Badaling" — 7,8 m / 6,5 m / 5,8 m; base de granito; argamassa com arroz glutinoso.
  https://grokipedia.com/page/Badaling
- National Geographic (2010) — argamassa de arroz glutinoso. https://www.nationalgeographic.com/history/article/100608-sticky-rice-mortar-china-science
- Phys.org / ACS (2010) — estudo de Zhejiang: amilopectina, cristais menores. https://phys.org/news/2010-05-revealing-ancient-chinese-secret-sticky.html
- NBC News (2010). https://www.nbcnews.com/id/wbna37569779
- Yang, Zhang & Ma, *Acc. Chem. Res.* 2010, 43(6), 936 — DOI 10.1021/ar9001944 (fonte primária do estudo;
  citada pelas anteriores).
- Sky at Night Magazine — Chiao 2004 (180 mm), Gerst 2018, Alan Bean. https://skyatnightmagazine.com/space-science/can-you-see-great-wall-china-from-space
- The Guardian (23/10/2003). https://www.theguardian.com/science/2003/oct/23/thisweekssciencequestions
- Scientific American. https://www.scientificamerican.com/article/is-chinas-great-wall-visible-from-space/
- Al Jazeera (17/10/2003) — declaração de Yang Liwei. https://www.aljazeera.com/news/2003/10/17/chinas-spaceman-shatters-a-myth
- China Daily (2022). https://govt.chinadaily.com.cn/s/202211/01/WS632aca2c498ea274927a3e54
- Wikipédia (en) "Battle of Shanhai Pass" e "Wu Sangui" — 1644, Dorgon, portões abertos (22 vs 27/05).
  https://en.wikipedia.org/wiki/Battle_of_Shanhai_Pass · https://en.wikipedia.org/wiki/Wu_Sangui
- ThoughtCo "The Fall of the Ming Dynasty in 1644". https://www.thoughtco.com/the-fall-of-the-ming-dynasty-3956385
- China Daily (29/05/2019) — Badaling: 9,9 milhões em 2018; teto de 65 mil/dia.
  https://www.chinadaily.com.cn/a/201905/29/WS5ceddf96a3104842260be639.html
- China.org.cn / ECNS (29/05/2019). http://www.china.org.cn/travel/2019-05/29/content_74835123.htm
- CNN (31/05/2019) — "about 10 million"; pico de 100 mil num dia. https://edition.cnn.com/travel/article/badaling-great-wall-quota

**Riscos:** (1) voz real mais lenta que o planejado — mitigado pelo texto curto (216 palavras) e por evitar anos
longos na voz; (2) cena 8 tem muitos elementos (fortaleza + cavalaria + flash + turistas + contador) — mitigação:
a ficha e o flash cobrem as transições, e os turistas são InstancedMesh; (3) fogo em shader + luzes pontuais em
SwiftShader — verificar custo de render nos stills da cena 2 antes do render completo (meta ≤ 1,5 s/frame);
(4) a "mudança de material" tijolo ↔ terra precisa ler bem em 1 s — testar no still da cena 4; (5) nomes
estrangeiros no TTS — testar "Shanhaiguan"/"Jiayuguan" no primeiro clip.
