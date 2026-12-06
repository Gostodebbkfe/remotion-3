# Roteiro — Chichén Itzá: como foi construída (e por que ainda está lá) — Short 90 s

> Vídeo 5 — Fase 1 (planejamento, 2026-12-05). Convenção de timestamps MM:SS a 30 fps; quadros em intervalo
> semiaberto [início, fim); 90 s = 2700 frames (0–2699). Status: **AGUARDANDO APROVAÇÃO** — nenhum áudio ou render
> final foi produzido. O projeto em `producao/chichen-itza/` já tem o motor copiado do vídeo 4 (`tsc`/`eslint`
> limpos, `scene-plan.ts`/`scenes.ts` validados e sondados com o timing planejado), um **esboço** do mundo 3D só para
> conferir escala/enquadramento das câmeras (still em 9 quadros-chave conferidos), e a folha do storyboard
> (`storyboard/storyboard-sheet.png`). Os tempos abaixo são estimativas até existir a narração real.

**Mesmo formato e processo dos vídeos 1–4:** Short vertical 1080 × 1920, 90 s, 30 fps, pt-BR, narração única,
diorama low-poly 3D (React Three Fiber) construído diante do espectador, painéis 2D esquemáticos, badges técnicos,
legendas palavra a palavra, fecho "Agora você sabe". **Uma espinha só** (lição da v1 do vídeo 3): **como os maias
ergueram Chichén Itzá sem metal, sem roda e sem rio — e por que ela ainda está de pé.** Cada cena responde a um
pedaço dessas duas perguntas; nada entra que não sirva a elas.

**Estrutura em 8 cenas (gancho → por que ali → 4 comos → por que ainda existe):**

| # | Pergunta | Resposta em uma linha |
| --- | --- | --- |
| 1 | Gancho | Há mil anos, no Yucatán, uma pirâmide de 30 metros sem metal, sem roda, sem rio. Como? E por que ainda está lá? |
| 2 | **Por quê (ali)** | Sem rios no Yucatán: a água vem dos cenotes. "Chichén Itzá" = na boca do poço dos Itzá; a cidade nasceu ao redor do poço sagrado |
| 3 | **Como (1)** | A pedra: calcário local cortado com pedra mais dura; sem roda nem animais, rampas, cordas e gente; entulho por dentro, blocos por fora, cal branca por cima |
| 4 | **Como (2)** | El Castillo é um calendário: 9 terraços, 4 escadas de 91 degraus = 365 com o topo; 18 seções por face; 52 painéis |
| 5 | **Como (3)** | No equinócio o sol da tarde desenha a serpente de luz que desce a escada norte até as cabeças de Kukulcán |
| 6 | **Como (4)** | Pirâmide dentro de pirâmide: cada geração cobriu o templo anterior (trono do jaguar vermelho); embaixo, um cenote |
| 7 | **Por que ainda está lá (1)** | ~1200: abandonada; a selva cobriu, mas o morro maciço aguentou; 1843: os desenhos a mostraram ao mundo; anos 1920: restauração |
| 8 | **Por que ainda está lá (2)** | Hoje: Patrimônio da Humanidade (1988), Maravilha do Mundo (2007), 2 milhões de visitas/ano — e ninguém mais sobe (2006). Agora você sabe. |

**O que fica de fora (de propósito):** o Jogo de Bola (168 × 70 m, o maior da Mesoamérica, o "sussurro" que atravessa
140 m), o El Caracol (observatório com janelas para Vênus), o Templo dos Guerreiros e o Grupo das Mil Colunas, os
sacrifícios humanos e os restos do cenote (metade crianças, segundo o estudo de 2024 na *Nature*), o debated "estilo
tolteca"/Kukulcán-Quetzalcóatl, a compra do sítio pelo governo em 2010, a acústica do quetzal ao bater palma, a
terceira pirâmide interna (2016), a teoria da seca (~1020) como causa do abandono. Nada disso responde "como foi
construída" ou "por que ainda está lá" — ou pesaria demais no tom.

## 1. Briefing de produção

- **Tema/recorte:** **como Chichén Itzá foi construída e por que ainda está de pé.** Fatos (fontes na §5):
  **Por que ali** — o Yucatán **não tem rios**: a água doce fica nos **cenotes**, dolinas naturais no calcário; o nome
  quer dizer **"na boca do poço dos Itzá"**; a cidade cresceu ao redor do **Cenote Sagrado** (~**60 m** de diâmetro,
  água ~20 m abaixo da borda, ligado à pirâmide por um **sacbe** de 300 m), onde jade, ouro, cobre, turquesa e copal
  eram oferecidos ao deus da chuva **Chaac**. **Como (1)** — a cidade é toda de **calcário local**; blocos cortados
  com **pedra mais dura** (sílex/obsidiana para o acabamento), **sem metal, sem roda e sem animais de carga**:
  rampas, cordas e gente; a pirâmide é um **núcleo maciço de entulho** (sascab) revestido por **blocos ajustados**
  e acabado em **reboco de cal branca** (calcário queimado). **Como (2)** — El Castillo: **9 terraços**, **4
  escadas de 91 degraus** (364) **+ a plataforma do topo = 365**, os dias do ano solar (Haab'); **18 seções** por face
  (9 terraços divididos pela escada) como os 18 meses de 20 dias; **52 painéis** por lado como o ciclo de 52 anos
  (Calendar Round). **Como (3)** — nos **equinócios** (março/setembro), o sol da tarde projeta uma sequência de
  **triângulos de luz e sombra** na alfarda da **escada norte**, que "desce" até as **cabeças de serpente** de pedra
  no pé da escada (a intencionalidade é debatida — declarado). **Como (4)** — a pirâmide atual **envolve uma
  pirâmide menor** (escavada nos anos 1930: **trono de jaguar vermelho** com incrustações de jade e um Chac Mool); em
  **2015**, tomografia elétrica (UNAM/INAH) detectou um **cenote** sob a pirâmide (20–25 m, fora do centro); em 2016,
  um terceiro núcleo. **Por que ainda está lá** — por volta de **1200** a cidade perde a hegemonia (Mayapán cresce;
  secas e conflito); a **selva cobre** o sítio por séculos, mas o miolo maciço resiste; **1843**: *Incidents of Travel
  in Yucatán* (Stephens & Catherwood) publica as lito-gravuras de El Castillo coberto de mata; **1923–24** o governo
  mexicano autoriza a Carnegie Institution (Templo dos Guerreiros, 1925–28) e restaura El Castillo e o Jogo de Bola
  (anos 1920–30) — boa parte do que se vê hoje é reconstruída. Hoje: **UNESCO 1988**, **New7Wonders 2007**, ~**2,2
  milhões de visitas/ano** (o sítio mais visitado do México), e **desde 2006 ninguém mais sobe** (queda fatal; ban
  formalizado em 2008).
- **Público/objetivo:** leigo, brasileiro; sair do vídeo sabendo responder **"como fizeram?"** (cenote → pedra e cal →
  calendário em pedra → serpente de luz → pirâmides encaixadas) e **"por que ainda está lá?"** (miolo maciço aguentou a
  selva; redescoberta em 1843; restaurada nos anos 1920; hoje protegida — ninguém sobe). Fecho: "Agora você sabe".
- **Formato:** 90 s, 1080 × 1920 (9:16), 30 fps, 2700 frames, pt-BR. Narração ágil, direta; cadeia pergunta →
  resposta, sem desvios.
- **Sistema construído diante do espectador:** um **único diorama** da planície de calcário do Yucatán — a **praça**
  de saibro branco com **El Castillo** no centro (herói: 9 terraços, 4 escadas com alfardas, templo no topo, **cabeças
  de serpente** ao norte), o **Cenote Sagrado** ao norte (poço cilíndrico com água), o **sacbe** ligando os dois, a
  **pedreira** e o **forno de cal** a leste, a **cidade de palha** ao sul, a **mata** ao redor. A pirâmide **se
  constrói por trilha** (`pyramid.build`: 0 = nada, 1 = templo no topo), **ganha cal branca** (`plaster.on`), **vira
  fantasma** para revelar a pirâmide interior (`ghost.outer`, `inner.reveal`), recebe o **corte do solo** com o cenote
  embaixo (`cenote.below`), é **coberta pela mata** (`jungle.amount`) e **limpa na restauração** (`scaffold.on`); o
  **sol baixa** no equinócio (`sun.low`) e os **triângulos de sombra** aparecem na alfarda (`serpent.shadow`). Painéis
  2D esquemáticos (régua 30 m, ficha do nome, cotas do corte, CAL = calcário queimado, cotas do calendário, fichas do
  equinócio, rótulos das camadas, lito-gravura de 1843, fichas 1843/1920, selos de hoje) entram sobre o 3D e são
  declarados como esquemas.
- **Direção de arte:** mesma paleta didática (✖ vermelho / ✔ verde / ℹ azul / ❓ amarelo). Mundo: **dia claro do começo
  ao fim** — céu tropical, sol lateral desenhando os terraços; a pirâmide **cinza-creme como hoje** no gancho e no
  fecho, **branca de cal** nas cenas 3–6 (como foi construída), **coberta de verde** na cena 7. Materiais contam a
  história: calcário, cal, saibro branco, sacbe branco, palha, mata verde-escura, água verde-azulada do cenote, sol
  dourado baixo no equinócio, trono vermelho. Legendas: palavra falada em destaque; palavras-chave coloridas (§4).

## 2. Cena a cena

### Cena 1 · Gancho — 30 metros sem metal nem roda (00:00,0–00:10,5 · 315 frames)
- **Narração (26 palavras):** "Há mil anos, os maias ergueram no Yucatán uma pirâmide de 30 metros. Sem metal, sem
  roda, sem rio. Como? E por que ainda está lá?"
- **Imagem:** a pirâmide completa (como hoje) vista da praça norte, mata rara ao redor; dolly-in suave com o olhar
  subindo ao templo (`hookFar → hookTilt`). Régua 2D **30 M** sobe ao lado da pirâmide em "30 metros" (W11→W13);
  título 2D **COMO? / POR QUÊ** nas duas perguntas (W19).
- **Badge:** ℹ **EL CASTILLO · 30 M** — "Templo de Kukulcán · erguido ~900–1000 d.C." (W11+4 → fim−4).
- **Áudio:** whoosh de abertura; pássaros de mata; régua subindo; badge; dois "question" (Como? / por quê?).

### Cena 2 · Por quê — a água dos cenotes (00:10,5–00:21,5 · 330 frames)
- **Narração (27):** "Sem rios, a água vinha dos cenotes, buracos naturais no calcário. Chichén Itzá: na boca do poço
  dos Itzá. Ao redor do poço sagrado, a cidade nasceu."
- **Imagem:** sem pirâmide (antes da cidade). Do lado nordeste do **Cenote Sagrado**: o **corte** abre o poço
  (`cenote.cut` W3→W8) — paredes verticais de calcário e água a −20 m; cotas 2D **~60 M**; a câmera desce **para
  dentro do poço** (`cenoteInner`) em "buracos naturais". Ficha 2D com o nome traduzido (W11). A **cidade de palha
  cresce** ao redor (`city.on` W19→W25) e **oferendas** (jade, ouro, copal) caem na água (`offerings.drop` W22→W26).
- **Badges:** ❓ **SEM RIOS NO YUCATÁN** — "Água só dos cenotes, poços naturais" (W5+2 → W11); ℹ **CENOTE SAGRADO ·
  60 M** — "Oferendas a Chaac, deus da chuva" (W23+2 → fim−4).
- **Áudio:** gota d'água; badge; ficha; murmúrio da cidade; oferendas caindo; splash.

### Cena 3 · Como (1) — pedra contra pedra (00:21,5–00:33,5 · 360 frames)
- **Narração (27):** "Tudo é calcário local, cortado com pedra mais dura. Sem roda, sem animais: rampas, cordas e
  gente. Por dentro, entulho; por fora, blocos; por cima, cal branca."
- **Imagem:** a **pedreira** a leste: blocos saindo da jazida (`quarry.cut` W1→W8), operários com martelos de pedra,
  forno de cal com fumaça. Em "Sem roda, sem animais", a câmera recua para a **pirâmide subindo em timelapse** pela
  **rampa** de terra contra a face leste (`ramp.on` W9; `pyramid.build` W9→W19), com operários puxando blocos com
  cordas. Em "cal branca", close da face norte enquanto o **reboco branco varre os terraços** (`plaster.on` W23→W26);
  painel 2D **CAL = CALCÁRIO QUEIMADO** (W24).
- **Badges:** ℹ **CALCÁRIO LOCAL** — "Cortado com pedra mais dura" (W2+2 → W9); ✖ **SEM RODA, SEM ANIMAIS** — "Rampas,
  cordas e gente" (W12+2 → W17); ✔ **REBOCO DE CAL** — "Calcário queimado → cal branca" (W24+2 → fim−4).
- **Áudio:** cinzel ×2; bloco caindo; ranger de corda; rumor da obra; varredura de cal; badges.

### Cena 4 · Como (2) — um calendário de pedra (00:33,5–00:45,5 · 360 frames)
- **Narração (28):** "El Castillo é um calendário: nove terraços, quatro escadas de 91 degraus. Com a plataforma do
  topo, 365: os dias do ano. Dezoito seções, cinquenta e dois painéis."
- **Imagem:** **frontal da face norte**, pirâmide branca de cal completa; cotas 2D acendem com a voz: **9 TERRAÇOS**
  (`cal.tiers` W5→W7), **91 DEGRAUS** na escada (`cal.steps` W9→W12), a plataforma do topo acende (`cal.top` W16→W17)
  e o contador fecha **365**; **18 SEÇÕES** por face (`cal.sections` W22→W24) e **52 PAINÉIS** (`cal.panels`
  W24→W27). A câmera passa a um 3/4 (`calendarThreeQ`) para ler o conjunto.
- **Badges:** ✔ **365 DEGRAUS** — "4 × 91 + a plataforma do topo" (W17+2 → W22); ℹ **18 SEÇÕES · 52 PAINÉIS** — "Meses do
  Haab' · ciclo de 52 anos" (W24+2 → fim−4).
- **Áudio:** ticks nos terraços e nos degraus; chimbal em "365"; badges.

### Cena 5 · Como (3) — a serpente de luz (00:45,5–00:54,5 · 270 frames)
- **Narração (23):** "No equinócio, o sol da tarde desenha na escada norte uma serpente de luz, que desce até as
  cabeças de pedra de Kukulcán."
- **Imagem:** a **escada norte** em 3/4; o **sol baixa a oeste** (`sun.low` W2→W6) e a luz fica dourada; **sete
  triângulos de sombra** aparecem um a um na alfarda noroeste (`serpent.shadow` W6→W16), formando o corpo da
  serpente; close das **cabeças de serpente** brilhando (`serpent.glow` W17→W20). Fichas 2D **20 MAR · 22 SET**.
- **Badge:** ❓ **EQUINÓCIO · MAR / SET** — "Serpente de luz na escada norte" (W5+2 → fim−4).
- **Áudio:** shimmer do sol; 5 "shadow-tick"; brilho das cabeças.

### Cena 6 · Como (4) — pirâmide dentro de pirâmide (00:54,5–01:05,5 · 330 frames)
- **Narração (24):** "Ela esconde outra pirâmide: cada geração ergueu um templo maior por cima do anterior. Lá dentro,
  um trono de jaguar vermelho. Embaixo, um cenote."
- **Imagem:** a pirâmide externa vira **fantasma translúcido** (`ghost.outer` W1→W4) e a **pirâmide interior** surge
  (`inner.reveal` W4→W9) com rótulo 2D "TEMPLO ANTERIOR"; brilho no **trono do jaguar vermelho** no topo da interior
  (`throne.glow` W17→W19); em "Embaixo", o **corte do solo** revela o **cenote** sob a pirâmide (`cenote.below`
  W21→W23), rótulo 2D "CENOTE · 2015". A pirâmide externa volta a ficar opaca no fim da cena.
- **Badges:** ℹ **PIRÂMIDES ENCAIXADAS** — "Cada geração cobriu o templo anterior" (W4+2 → W14); ℹ **CENOTE ABAIXO** —
  "Detectado em 2015 por tomografia" (W22+2 → fim−4).
- **Áudio:** "ghost"; subida da pirâmide interior; shimmer do trono; rumor grave do cenote; badges.

### Cena 7 · Por que ainda está lá (1) — a selva cobriu, a selva não derrubou (01:05,5–01:17,5 · 360 frames)
- **Narração (29):** "Por volta de 1200, a cidade foi abandonada. A selva cobriu tudo; o morro maciço aguentou. Em
  1843, desenhos a mostraram ao mundo; nos anos 1920, começou a restauração."
- **Imagem:** a **cidade esvazia** (`city.on` 1→0 W2→W7), a cal some e a **mata cresce sobre os terraços**
  (`jungle.amount` → 1 W8→W15) — a pirâmide coberta de árvores, como nas lito-gravuras; **lito-gravura 2D de 1843**
  entra em "desenhos" (`lithograph.on` W16→W19, sai W22); em "anos 1920", a mata recua e **andaimes e arqueólogos**
  aparecem (`jungle.amount` → 0,35 e `scaffold.on` W23→W27) — a pirâmide limpa e cinza.
- **Badges:** ✖ **ABANDONADA ~1200** — "O poder mudou para Mayapán" (W3+2 → W8); ℹ **DESENHOS DE 1843** — "Stephens &
  Catherwood · Incidents of Travel" (W18+2 → W23); ✔ **RESTAURAÇÃO ANOS 1920** — "Carnegie + governo mexicano"
  (W28+2 → fim−4).
- **Áudio:** vento seco; folhas; página; martelos de restauro ×2; badges.

### Cena 8 · Por que ainda está lá (2) — hoje: ninguém mais sobe (01:17,5–01:30,0 · 375 frames)
- **Narração (28):** "Hoje é Patrimônio da Humanidade e Maravilha do Mundo: 2 milhões de visitas por ano. E ninguém
  mais sobe, desde 2006. Ela aguentou mil anos. Agora você sabe."
- **Imagem:** os andaimes saem, **turistas** chegam à praça atrás do **cordão de isolamento** (`today.on` W0→W4);
  selos em sequência; recuo final (`todayFar → endFar`) com a pirâmide inteira, o cenote ao fundo e brilho dourado
  suave em "aguentou mil anos" (`final.glow` W21→W24); fade para preto nos últimos 14 frames.
- **Badges:** ✔ **PATRIMÔNIO DA HUMANIDADE** — "UNESCO · 1988" (W2+2 → W6); ✔ **MARAVILHA MUNDIAL · 2007** — "Voto
  global · New7Wonders" (W6+2 → W9); ℹ **2 MILHÕES DE VISITAS/ANO** — "O sítio arqueológico mais visitado do
  México" (W9+2 → W15); ✖ **NINGUÉM MAIS SOBE** — "Desde 2006 · preservação" (W16+2 → fim−12).
- **Áudio:** multidão de hoje; 3 badges; clique de câmera; brilho; acorde final em "Agora você sabe".

## 3. Tempo

Planejado (s): 10,5 · 11 · 12 · 12 · 9 · 11 · 12 · 12,5 = 90 → frames 315 · 330 · 360 · 360 · 270 · 330 · 360 · 375 =
2700. Primeira fala a 0,45 s; corte de cada cena 0,25 s antes da primeira sílaba; pausa de 0,45 s entre falas. Com a
narração real (212 palavras; vídeo 4 falou 210 em 85,8 s), os cortes passam a ser derivados das durações medidas
(`utils/timing.ts`), como nos vídeos anteriores; se a fala passar de 89,6 s, ajusto `atempo` (máx. ~1,03) ou corto
palavras — sem mudar a estrutura.

## 4. Áudio, legendas e trilha

- **Narração:** pt-BR, mesma voz dos vídeos 2–4 (`voice-01`), tom de documentário direto. Uma fala por cena.
- **Efeitos (29 cues; nomes novos a gerar em `scripts/sfx.py`):** whoosh ×2 (abertura, corte), whoosh-soft ×6,
  jungle-birds, ruler-rise, question ×2, water-drop, card, crowd-murmur, offering-drop, splash, chisel ×2,
  stone-drop, rope-creak, build-rumble, plaster-sweep, tick ×5, chime, sun-shimmer, shadow-tick ×5, serpent-glow,
  ghost, inner-rise, throne-shimmer, deep-rumble, wind-dry, leaves, page, hammer ×2, crowd-today, camera-click,
  final, shimmer, badge ×17. **Correção mantida:** `sync-plan.py` marca narração e efeitos como `ready` (o Soundtrack
  só toca cues "ready"); `check-audio.py` confirma que todo WAV citado existe.
- **Trilha (`scripts/music.py`, 90 s, a escrever para este tema; ~92 bpm):** motivo de **cinzel de pedra** (toc curto
  de madeira/pedra em colcheias com acento em 2) apresentado no gancho sobre um **bojo grave de "coração"** em
  lá menor com quinta aberta (a planície) — volta nas cenas 3, 4 e 7; s2 água: gotas sintéticas em arpejo lento
  (pentatônica menor) e pad aberto; s3 obra: o cinzel é a trilha (ostinato que acelera com a pirâmide subindo),
  sopro de forno; s4 calendário: **marimba cristalina** conta os degraus (91 · 91 · 91 · 91 → 365: um acorde), o bojo
  volta; s5 equinócio: acorde maior longo e aberto em ré, shimmer do sol, os triângulos como "ticks" harmônicos;
  s6 encaixada: acordes menores em blocos descendentes (cada camada mais grave), rumor do cenote no baixo; s7 selva:
  o cinzel volta **desacelerando** até parar (abandono), pássaros e vento; tema de "descoberta" em 1843 (cordas
  suaves), depois martelos de restauro em ostinato; s8 hoje: o motivo do cinzel vira um **sino deceleste** em sol
  maior, multidão, **silêncio em "Agora você sabe"** e um último acorde. Música a 0,5 e ducking para 0,17 sob a voz
  (como nas versões anteriores).
- **Legendas:** blocos ≤ 17 caracteres, 66 px, 900, palavra falada em destaque; palavras-chave coloridas (números
  amarelos; CHICHÉN/ITZÁ/MAIAS/YUCATÁN/CASTILLO/KUKULCÁN ciano; RIOS/ÁGUA/CENOTE(S)/POÇO/SAGRADO/CIDADE azul-água;
  CALCÁRIO/PEDRA/CAL/BRANCA/BLOCOS/ENTULHO creme; METAL/RODA/ANIMAIS vermelho; RAMPAS/CORDAS/GENTE laranja;
  CALENDÁRIO/TERRAÇOS/ESCADAS/DEGRAUS/SEÇÕES/PAINÉIS azul; EQUINÓCIO/SOL/SERPENTE/LUZ laranja; TRONO/JAGUAR/VERMELHO
  vermelho; ABANDONADA vermelho; SELVA/MORRO/MACIÇO/RESTAURAÇÃO verde; PATRIMÔNIO/MARAVILHA verde; SOBE vermelho;
  AGORA/SABE amarelo).

## 5. Critérios de aceite e notas de verificação

Checklist: gancho (número + três "sem" + duas perguntas nos 10 primeiros segundos — "Como? E por que ainda está lá?"
em W19–W24) ✔; **uma espinha só**: por que ali (s2) → como (s3–s6, em ordem: pedra → calendário → luz → camadas) →
por que ainda está lá (s7–s8); **nenhuma cena de curiosidade solta**; cada número da voz tem ≥ 2 fontes (§5.1) e
aparece em tela (badge/painel) com a forma exata; o mundo é **um só diorama** e nunca é desmontado; a pirâmide **se
constrói** na s3, **fica branca** até a s6, **é coberta pela selva** na s7 e **volta limpa** no fim da s7; "Agora você
sabe" fecha o vídeo com respiro; duração final 90,00 s; loudness −14 LUFS, pico ≤ −1 dBTP (regra da série).

### 5.1 Fontes (pesquisa de 2026-12-05) — cada fato da narração com ≥ 2 fontes

- **Wikipedia (EN) — El Castillo, Chichen Itza / Chichen Itza / Great Ballcourt** —
  https://en.wikipedia.org/wiki/El_Castillo,_Chichen_Itza e https://en.wikipedia.org/wiki/Chichen_Itza: 24 m + 6 m de
  templo; base 55,3 m; construída entre os séculos VIII e XII (última fase ~900–1000; subestrutura 600–800); ~91
  degraus por lado, 365 com a plataforma ("may produce"); 9 terraços; serpente de luz no equinócio na alfarda
  noroeste até as cabeças de serpente (intencionalidade desconhecida); pirâmide interior escavada nos anos 1930
  (trono de jaguar vermelho, Chac Mool); Stephens descreveu o templo em *Incidents of Travel in Yucatán* (1843);
  Catherwood ilustrou o templo coberto de vegetação; Carnegie 1924/27; governo mexicano restaurou El Castillo e o
  Jogo de Bola; UNESCO 1988; New7Wonders 2007; subida proibida após queda fatal em 2006 (formalizada em 2008);
  Jogo de Bola 168 × 70 m, muros de 8 m (fora do vídeo).
- **Lonely Planet — Pyramid of Kukulcán** — https://www.lonelyplanet.com/points-of-interest/el-castillo/501668: 9 níveis
  divididos pela escada = 18 terraços (18 meses de 20 dias); 4 escadas de 91 degraus + plataforma = 365; 52 painéis
  por fachada (Calendar Round); equinócio; pirâmide interior com trono de jaguar vermelho e chac-mool; cenote de
  ~20 m sob a pirâmide (2015); subida proibida após acidente fatal em 2006.
- **Britannica — Chichen Itza** — https://www.britannica.com/place/Chichen-Itza: 365 degraus; cidade entre os séculos
  IX e X; sítio de 10 km²; Jogo de Bola 545 × 223 pés (166 × 68 m).
- **7 Wonders — Chichen Itza** — https://7wonders.org/north-america/mexico/yucatan/chichen-itza/: 30 m / 24 m / base
  55,5 m; 365 degraus; UNESCO 1988; 2.182.034 visitas em 2025; proibido subir desde 2006 ( queda de Adeline Black,
  ~18 m); 32.872 pessoas no equinócio de março de 2025.
- **chichenitza.com — El Castillo** — https://www.chichenitza.com/chichen-itza-pyramid: base 55,5 m, 24 m de altura;
  91 degraus por lado + 1 = 365; sete triângulos de luz por volta das 15 h no equinócio; cabeças de serpente no pé da
  escada norte; cenote sob a pirâmide (2015, UNAM).
- **Itza Tour — El Castillo / Who built Chichen Itza** — https://www.itzatour.com/el-castillo-chichen-itza e
  …/who-built-chichen-itza: 24/30 m, 55 m; 9 terraços divididos em 18 seções por lado; 52 painéis (ciclo de 52 anos);
  calcário local; **sem ferramentas de metal, sem rodas, sem animais de carga** — pedra mais dura, cordas, troncos e
  gente; subida proibida desde 2006.
- **Art2fact — Chichen Itza** — https://art2fact.com/world-landmarks/chichen-itza/: 24 m / 55,3 m; blocos lavrados com
  ferramentas de pedra e movidos por equipes, rolos e trenós humanos; paredes revestidas de pedra assentada com
  argamassa e acabamento de reboco branco polido; El Castillo em fases ("pirâmides russas").
- **How Were Maya Pyramids Built Without Metal Tools?** — https://www.maya-civilization.xyz/art/how-were-maya-pyramids-built-without-metal-tools/:
  calcário local; cunhas de madeira inchadas com água; três partes — núcleo de entulho, pele de pedra lavrada,
  acabamento de estuque de cal (calcário queimado a 850–950 °C); sem roldanas/gindes: rampas e gente; ferramentas
  de pedra, sílex, obsidiana.
- **NSF / Gallareta Negrón et al. — Querying Quarries** — https://par.nsf.gov/servlets/purl/10327521 e **GSA (2018) —
  Sascab** — https://gsa.confex.com/gsa/2018AM/webprogram/Paper316503.html: sascab ("terra branca", calcário
  decomposto) como enchimento de paredes e estruturas maciças e para produzir cal; sascaberas ao longo dos sacbés em
  Chichén Itzá (Cobos & Winemiller 2001).
- **National Geographic — Stephens & Catherwood** — https://www.nationalgeographic.com/history/history-magazine/article/history-maya-archaeology-stephens-catherwood:
  "Chichén" = boca dos poços, "região sem rios"; cabeças de serpente de ~10 pés no pé da escada; *Incidents of Travel
  in Yucatán* em dois volumes, 120 gravuras, Nova York, 1843.
- **Chichén Itzá Guide — Sacred Cenote / History** — https://chichenitza-guide.com/what-to-see/sacred-cenote/ e
  …/history/: cenote de ~60 m, paredes de ~20 m até a água (total 33–40 m), sacbe de 300 m, oferendas de jade, ouro,
  cobre, turquesa, obsidiana, cerâmica e borracha a Chaac; secas (a partir de ~1020) e migração para Mayapán; declínio
  ~1200; Carnegie (permisso de 1923; Templo dos Guerreiros 1925–28) e governo mexicano em El Castillo e Jogo de Bola.
- **Mayan.org — Chichén Itzá / Cenotes** — https://mayan.org/ruins/chichen-itza/ e https://mayan.org/mysteries/cenotes/:
  cenote de 60 m, 22–27 m até a água; sacbe de 300 m; oferendas (jade do Motagua, ouro da América Central, cobre,
  copal) e restos humanos; Carnegie/Morley nos anos 1920; El Caracol (fora do vídeo).
- **AP News / UNAM (2015–2016)** — https://apnews.com/general-news-397e50a0648244bea4c4d4ac086d1277 e
  https://www.travelbymexico.com/blog/17850-hallan-un-cenote-bajo-la-piramide-de-kukulkan-en-chichen-itza/: cenote sob
  El Castillo detectado por tomografia elétrica 3D (20–25 m, até 30 m no eixo maior, ~20 m de profundidade, fora do
  centro, teto de calcário de ~5 m); estrutura de ~10 m dentro da pirâmide intermediária (2016).
- **Confinity / Chichen Itza Private Tour** — https://confinity.com/landmarks/chichen-itza e
  https://chichenitzaprivatetour.com/blog/chichen-itza-facts: UNESCO 11 dez 1988; New7Wonders 7 jul 2007 (Lisboa, >
  100 milhões de votos); ~2,2 milhões de visitas/ano (o mais visitado do México); proibido subir desde 2006/2008.
- **Xamanha Connections (boletim INAH 2026)** — https://xamanhaconnections.com/blog/chichen-itza/kukulcan-the-mysteries-of-chichen-itza/:
  janela de sete triângulos de 15 a 25 de março e ~22 de setembro; INAH pede cautela ao ler os 91 degraus atuais
  (reconstruídos) como intenção; Sprajc & Sánchez Nava questionam o alinhamento de equinócio.

### 5.2 Declarações e simplificações (declaradas em tela ou neste roteiro)

1. **Diorama esquemático:** 1 u3d = 1 m em toda a cena — a pirâmide (30 m no topo do templo), o Cenote Sagrado
   (60 m de boca, ~20 m até a água) a **300 m** da pirâmide e o sacbe de 300 m estão em **escala real** (as
   cotas em tela — 30 m, 24 m, 60 m, 20 m — são medidas no modelo). Simplificações declaradas: a mata ao redor é
   mais densa que a real, a praça tem menos estruturas que o sítio (só as casas ao sul), a pedreira e o forno de
   cal são "esquemáticos" (a jazida real ficava fora do sítio) e o interior do cenote (vines, ledges) é ilustrativo.
2. **"Há mil anos":** a última construção de El Castillo data de ~900–1000 d.C. (Wikipedia), com fases desde 600–800;
   fontes de divulgação dizem "séculos VIII–XII". "Há mil anos" é a forma arredondada.
3. **"El Castillo é um calendário":** leitura mais aceita (365 = Haab'; 18 seções = 18 meses; 52 painéis = Calendar
   Round), mas o INAH pede cautela (os degraus atuais são em parte reconstruídos) e a Wikipedia diz "may produce".
   Os badges mostram os números; a intencionalidade é declarada aqui.
4. **Serpente de luz:** o fenômeno é fato (sete triângulos na alfarda noroeste no fim da tarde dos equinócios);
   **se foi desenhada de propósito é desconhecido** (Wikipedia; Aveni: "descoberta, não desenhada"). A narração descreve
   só o fenômeno.
5. **"Sem roda, sem animais":** os maias conheciam o brinquedo de roda, mas não usaram roda nem animais de carga na
   construção (itzatour; art2fact); a narração usa a forma corrente.
6. **"Por volta de 1200":** o declínio é datado entre ~1100 e 1250 (seca, Mayapán); "abandonada" = perda da hegemonia
   e êxodo — o sítio continuou como local de peregrinação.
7. **"Em 1843":** ano da publicação de *Incidents of Travel in Yucatán* (Wikipedia; NatGeo); a visita de Stephens e
   Catherwood é datada 1841 por alguns e março de 1842 por outros — por isso a narração fala do livro, não da visita.
8. **"Nos anos 1920":** permissão Carnegie 1923/24 e restauração do Templo dos Guerreiros 1925–28; El Castillo e o
   Jogo de Bola foram restaurados pelo governo mexicano nos anos 1920–30. **Boa parte do que se vê hoje é
   reconstruída** (INAH) — dito no badge "Restauração anos 1920" e no README.
9. **"2 milhões de visitas por ano":** 2,18 milhões em 2025 (7 Wonders); ~2,2 milhões (Confinity).
10. **"Ninguém mais sobe, desde 2006":** a proibição veio após a queda fatal em janeiro de 2006 e foi formalizada em
    2008 — ambas as datas aparecem nas fontes; a narração usa 2006.
11. **Cenote sob a pirâmide:** detectado por tomografia elétrica 3D (UNAM/INAH, 2015), com ~20–25 m e fora do centro;
    a visualização em corte é esquemática.
12. **Oferendas:** o vídeo mostra jade, ouro e copal; os restos humanos do cenote (metade crianças; estudo
    *Nature* 2024) ficam de fora, de propósito, por tom.
13. **Imagens do storyboard são conceitos** no estilo do diorama, não quadros finais; o enquadramento definitivo é
    definido no diorama real (Fase 2, com `cam-probe.ts` e stills).
