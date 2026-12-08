# Roteiro — Taj Mahal: como foi construído (e por que ainda está de pé) — Short 90 s

Vídeo 8 da série. Mesmo formato e processo dos anteriores: **1080×1920 · 30 fps · ~90 s · pt-BR**, diorama low-poly em
Remotion + React Three Fiber, narração por palavra real (`W("sN", i)` sobre o `vo.json`), trilha e SFX gerados por código,
loudness −14 LUFS, folha de entrega e storyboard.

## 1. Briefing de produção

- **Pergunta do vídeo:** como se ergue um túmulo de mármore de 73 m num solo de rio — e por que ele continua de pé quase
  quatro séculos depois, com terremotos, enchentes e poluição?
- **Espinha:** gancho (o edifício e o rio) → por que ali (a morte de Mumtaz Mahal, a margem do Yamuna) → **como** (1) a fundação
  em poços e a plataforma, (2) o mármore de Makrana, o núcleo de tijolo e o domo duplo, (3) a decoração em pietra dura e
  caligrafia e os minaretes inclinados, (4) o charbagh, o espelho d'água e a simetria → **por que ainda está de pé** (domo duplo,
  minaretes que caem para fora, a água do rio na fundação) → **hoje** (poluição, lama de argila, 1983, visitas).
- **Tom:** mesmo dos vídeos anteriores — direto, documental, sem adjetivos vazios; cada número dito em voz alta aparece na tela.
- **Regra de ouro:** nada aparece ou some de repente; o mundo existe desde o quadro 0 e as cenas só **revelam** o que já está lá
  (a fundação é enterrada até a cena 3, o mármore é o revestimento até a cena 4, o domo é uma casca até a cena 7).

### 1.1 Estrutura em 8 cenas

| # | Cena | Pergunta | Duração | Palavras |
|---|---|---|---|---|
| 1 | Gancho — o mármore e o rio | o que é isso? | 11,5 s | 29 |
| 2 | Por que ali — Mumtaz Mahal e a margem do Yamuna | por que aqui? | 10,0 s | 25 |
| 3 | Como (1) — a fundação em poços e a plataforma | como se firma no solo do rio? | 13,0 s | 30 |
| 4 | Como (2) — o mármore, o núcleo de tijolo e o domo duplo | como se ergue 73 m? | 11,5 s | 32 |
| 5 | Como (3) — pietra dura, caligrafia e os minaretes | como se decora? | 11,0 s | 30 |
| 6 | Como (4) — o charbagh e o espelho d'água | como se faz o jardim? | 10,0 s | 26 |
| 7 | Por que ainda está de pé — domo duplo, minaretes inclinados, o rio | por que não caiu? | 12,0 s | 32 |
| 8 | Hoje — poluição, lama de argila, 1983 e as visitas | e hoje? | 11,0 s | 26 |

### 1.2 O que fica de fora (de propósito)

- O **"Taj Mahal negro"** (o suposto túmulo gêmeo de Shah Jahan do outro lado do rio) e a ponte que os ligaria: não passam de
  lenda turística, sem documento.
- A **mutilação dos artesãos** (mãos, polegares ou olhos arrancados para que nunca mais construíssem algo igual): não há
  registro — corte ou narrativa — em nenhuma fonte contemporânea. Fica declarado fora.
- A **lista de 37 artesãos** com nomes e origens (Bukhara, Shiraz, Lahore, Delhi): é o registro mais próximo de um "crédito" e
  aparece só no texto de apoio do roteiro, não na narração.
- A briga sobre **quem foi o arquiteto** (Ustad Ahmad Lahauri, Ustad Isa, Ismail Afandi): a resposta honesta é "uma equipe";
  a narração não nomina ninguém.
- Valores em **rupias de hoje** (o "custo de 32 milhões de rúpias" e as conversões em bilhões de dólares): nenhuma fonte
  institucional publica conversão; o número fica fora da narração.

### 1.3 Inventário do mundo 3D (um só diorama, 1 u = 1 m; tudo presente desde o quadro 0)

- **O rio Yamuna**, de leste a oeste, na frente norte do conjunto, com a água sempre presente.
- **A plataforma de arenito vermelho** (95 × 95 m, 7 m de altura) e o **pedestal de mármore** (100 × 100 m) sobre ela.
- **O túmulo**: planta quadrada com cantos chanfrados, **núcleo de tijolo** revestido de mármore, **domo duplo** (casca interna
  de 24 m e casca externa bulbosa sobre tambor, 73 m no topo do pináculo dourado), **quatro chhatris**, **quatro minaretes**
  (40 m) nos cantos, **portais com caligrafia**, **jalis** e **flores de pietra dura**.
- **O jardim charbagh** (300 × 300 m): quatro quadrantes, **espelho d'água** central, canais, canteiros e árvores.
- **O portão** (darwaza) ao sul, a **mesquita** a oeste e o **jawab** a leste do túmulo — os dois em arenito vermelho,
  idênticos, para manter a simetria.
- **A cidade de Agra** ao sul e a **ponte de terra** que liga o conjunto ao rio (a "rampa" da obra).
- **A obra**: poços de fundação, andaimes de madeira, operários, elefantes, blocos de mármore, a rampa de terra.
- **Hoje**: o mármore amarelado, **manchas de lama de argila** (mud pack) e turistas no jardim.

## 2. Cena a cena

> W(n) = quadro local da n-ésima palavra da fala (índice 0). Os badges aparecem 1 quadro após a palavra e somem `fim − 4`
> (ou na palavra indicada). Textos de badge ≤ 24 caracteres.

### Cena 1 · Gancho — o mármore e o rio (00:00,0–00:11,5 · 345 frames)
- **Narração (29):** "Agra, Índia: um túmulo de mármore de setenta e três metros na margem de um rio. Quatro séculos de
  enchentes, terremotos e poluição — e ele continua de pé. Como?"
- **Imagem:** câmera **no rio**, baixa, avanando até a base da plataforma; o reflexo do domo na água; em "setenta e três metros"
  (W8) **régua 2D "73 M"** sobe do pedestal ao pináculo; em "Quatro séculos" (W17) a câmera sobe em grua e mostra o conjunto
  inteiro (jardim, rio, cidade) com o domo no centro; em "Como?" (W28) título 2D **COMO?**.
- **Badge:** ℹ **TAJ MAHAL · 73 M** — "Mausoléu de Mumtaz Mahal · Agra, Índia · 1632–1653" (W2 → fim−4).
- **Áudio:** whoosh de abertura; água do rio; badge; régua subindo; "question".

### Cena 2 · Por que ali — Mumtaz Mahal e a margem do Yamuna (00:11,5–00:21,5 · 300 frames)
- **Narração (25):** "Em 1631, Mumtaz Mahal morre ao dar à luz o décimo quarto filho. Shah Jahan manda erguer o túmulo mais caro
  do império na margem do Yamuna."
- **Imagem:** corte para o **vale do rio** visto de alto (plano geral 600 m): Agra na margem sul, o palácio, o terreno vazio ao
  norte; em "1631" (W2) **selo 2D "1631"**; em "décimo quarto filho" (W9) a **câmara funerária** com o cenotáfio acende no
  ponto do terreno onde o túmulo será erguido; em "Shah Jahan" (W11) o **palácio** e a **rota do corpo** (Burhanpur → Agra) são
  desenhados no mapa; em "margem do Yamuna" (W20) o rio acende e o terreno da obra é marcado.
- **Badges:** ℹ **1631** — "Mumtaz Mahal morre em Burhanpur" (W2 → W8); ℹ **O LOCAL** — "Margem norte do jardim, em frente ao
  palácio" (W20 → fim−4).
- **Áudio:** whoosh-soft; selo; passo de elefante distante; badge; água.

### Cena 3 · Como (1) — a fundação em poços e a plataforma (00:21,5–00:34,5 · 390 frames)
- **Narração (30):** "O solo da margem é macio. Os engenheiros cavam poços até a camada firme, enchem-nos de pedra e cal e
  erguem uma plataforma de arenito vermelho; sobre ela, o pedestal de mármore."
- **Imagem:** corte para o **corte do terreno** (raio-x do solo): o lençol do rio, o silte mole; em "cavam poços" (W8) **poços**
  brotam em fileiras ao longo da margem (`foundation.wells` 0→1) e se enchem de pedra e cal (`foundation.fill`, W8→W15);
  em "plataforma de arenito" (W18) a **plataforma de arenito vermelho** sobe em fiadas (`terrace.build` 0→1, W18→W24); em
  "pedestal de mármore" (W26) o **pedestal** acende (`plinth.build`, W26→W29). Operários nos poços e na plataforma.
- **Badges:** ℹ **POÇOS DE ALVENARIA** — "Até a camada firme: pedra, cal e ferro" (W8 → W17); ✔ **PLATAFORMA · 95 M** — "Arenito
  vermelho, 7 m acima do rio" (W18 → W25); ℹ **PEDESTAL DE MÁRMORE** — "Base de todo o edifício" (W26 → fim−4).
- **Áudio:** whoosh-soft; terra e pedra caindo no poço; badge; blocos assentando; badge; mármore.

### Cena 4 · Como (2) — o mármore, o núcleo de tijolo e o domo duplo (00:34,5–00:46,0 · 345 frames)
- **Narração (32):** "O mármore vem de Makrana, a quatrocentos quilômetros: mil elefantes e uma rampa de terra de dezesseis
  quilômetros. O corpo do edifício é de tijolo; o mármore é só o revestimento."
- **Imagem:** corte para **Makrana** (pedreira a oeste) e a **rota** até Agra; em "mil elefantes" (W9) a **caravana de elefantes**
  caminha com blocos de mármore; em "rampa de terra" (W13) a **rampa** cresce até a obra (`ramp.build`, W13→W18); em "corpo do
  edifício é de tijolo" (W19) o **núcleo de tijolo** sobe (`core.build`, W19→W25); em "o mármore é só o revestimento" (W24) o
  **revestimento** sobe por fiadas (`veneer.build`, W24→W29) e, em raio-x, o tijolo aparece sob o mármore.
- **Badges:** ℹ **MAKRANA · 400 KM** — "Mármore branco levado por elefantes" (W3 → W12); ✔ **RAMPA DE TERRA · 16 KM** — "Para
  erguer os blocos até o domo" (W13 → W18); ℹ **NÚCLEO DE TIJOLO** — "O mármore é revestimento, não estrutura" (W19 → fim−4).
- **Áudio:** whoosh-soft; passos de elefante; roda d'água/creak; badge; tijolos; badge; mármore.

### Cena 5 · Como (3) — pietra dura, caligrafia e os minaretes (00:46,0–00:57,0 · 330 frames)
- **Narração (30):** "Nesse mármore, quarenta e três pedras diferentes viram flores. Versos do Alcorão em caligrafia contornam os
  portais. E quatro minaretes emolduram o domo."
- **Imagem:** close do **portal** com a caligrafia em relevo; em "quarenta e três pedras" (W6) **flores de pietra dura** nascem
  no mármore (`decor.flowers` 0→1, W6→W14) com as pedras acendendo uma a uma (lápis-lazúli, jade, turquesa, cornalina);
  em "Versos do Alcorão" (W15) a **caligrafia** preenche o arco (`decor.calligraphy`, W15→W21); em "quatro minaretes" (W22) os
  **minaretes** sobem em três trechos (`minarets.build`, W22→W28) com andaimes; no fim, a câmera recua e os quatro emolduram o domo.
- **Badges:** ℹ **PIETRA DURA · 43 PEDRAS** — "Lápis-lazúli, jade, turquesa, cornalina" (W6 → W14); ℹ **CALIGRAFIA** — "Versos
  do Alcorão em mármore negro" (W15 → W21); ✔ **4 MINARETES · 40 M** — "Afastados do túmulo" (W22 → fim−4).
- **Áudio:** whoosh-soft; cinzel fino; badge; pedra polindo; badge; andaimes de madeira; badge.

### Cena 6 · Como (4) — o charbagh e o espelho d'água (00:57,0–01:07,0 · 300 frames)
- **Narração (26):** "O jardim é um charbagh: quatro quadrantes cortados por um espelho d'água. A mesquita de um lado, o jawab do
  outro — a simetria vale mais que a função."
- **Imagem:** corte para **visto de alto** do jardim: em "charbagh" (W4) os **quatro quadrantes** se acendem e os **canais**
  correm (`garden.canals` 0→1, W4→W10); em "espelho d'água" (W9) o **tanque central** enche e o domo se reflete; em "mesquita"
  (W14) a **mesquita** acende a oeste; em "jawab" (W17) o **jawab** acende a leste — idêntico; em "simetria" (W21) um eixo 2D
  liga os dois edifícios e o túmulo.
- **Badges:** ℹ **CHARBAGH · 300 M** — "Quatro quadrantes, quatro canais" (W4 → W13); ℹ **MESQUITA + JAWAB** — "Idênticos dos
  dois lados: a simetria manda" (W14 → fim−4).
- **Áudio:** whoosh-soft; água correndo; badge; passos; badge; acorde.

### Cena 7 · Por que ainda está de pé — domo duplo, minaretes inclinados, o rio (01:07,0–01:19,0 · 360 frames)
- **Narração (32):** "O domo é duplo: duas cascas, uma dentro da outra. Os minaretes foram erguidos com uma leve inclinação para
  fora: se um terremoto os derrubar, caem longe do túmulo."
- **Imagem:** corte para o **domo em raio-x**: em "duas cascas" (W6) a casca externa fica translúcida e a **casca interna**
  aparece (`dome.xray`, W6→W14); em "inclinados para fora" (W17) os quatro minaretes acendem com **linhas de prumo** que
  mostram a inclinação (`minarets.tilt`); em "terremoto" (W24) um **tremor** percorre o conjunto, os minaretes se inclinam
  ainda mais e **caem para fora**, longe do túmulo (`quake.on`, W24→W30); o túmulo fica intacto.
- **Badges:** ℹ **DOMO DUPLO** — "Casca interna de 24 m e casca externa de 73 m" (W6 → W16); ✔ **MINARETES INCLINADOS** — "Se
  caírem, caem longe do túmulo" (W17 → W23); ✔ **RESISTIU** — "Terremotos e enchentes: o túmulo fica" (W24 → fim−4).
- **Áudio:** whoosh-soft; badge; vento; rumble grave; pedra caindo; badge.

### Cena 8 · Hoje — poluição, lama de argila, 1983 e as visitas (01:19,0–01:30,0 · 330 frames)
- **Narração (26):** "Hoje, a poluição amarela o mármore e uma lama de argila o limpa. Patrimônio da humanidade em 1983, sete
  milhões de visitas por ano. Agora você sabe."
- **Imagem:** o conjunto **hoje**: em "poluição" (W2) a cor do mármore **amarela** (`pollution.tint` 0→1, W2→W8); em "lama de
  argila" (W8) **manchas de lama** cobrem o domo e os minaretes (`mudpack.on`, W8→W14) e depois saem, revelando o mármore
  claro; em "1983" (W15) **selo 1985/2007 → 1983** (UNESCO); em "sete milhões" (W18) **contador de visitas** sobe até 7 MILHÕES
  com turistas no jardim; em "Agora você sabe" (W23) o fecho no jardim, com o rio atrás.
- **Badges:** ℹ **POLUIÇÃO** — "O mármore branco vira amarelo" (W2 → W8); ✔ **LAMA DE ARGILA** — "Mud pack: a limpeza tradicional
  do Taj" (W8 → W14); ℹ **PATRIMÔNIO 1983** — "UNESCO · 7 milhões de visitas por ano" (W15 → fim−4).
- **Áudio:** whoosh-soft; multidão; badge; pincel/água; badge; acorde final; silêncio em "Agora você sabe".

## 3. Tempo

Planejado (s): 11,5 · 10 · 13 · 11,5 · 11 · 10 · 12 · 11 = 90 → frames 345 · 300 · 390 · 345 · 330 · 300 · 360 · 330 = 2700.
Primeira fala a 0,45 s; corte de cada cena 0,25 s antes da primeira sílaba; pausa de 0,45 s entre falas. **~220 palavras**.
Cada duração foi escolhida para a última palavra caber a 155 palavras/min (margem ≥ 0,25 s); a s3 (fundação) e a s7 (por que
está de pé) são as mais longas. Com a narração real, os cortes passam a ser derivados das durações medidas (`utils/timing.ts`),
como nos vídeos anteriores.

## 4. Áudio, legendas e trilha

- **Narração:** pt-BR, mesma voz da série (`voice-04`, escolhida em audição no vídeo 7). Uma fala por cena.
- **Efeitos** (`scripts/sfx.py`, herdado do vídeo 7 + novos): whoosh, whoosh-soft ×7, badge ×n, question, ruler-rise, water-lap,
  water-flow, stone-drop ×n, elephant-step ×n, wood-beam, rope-creak, chisel, chisel-fine, rubble, quake, stone-crash, crowd-today,
  brush, final.
- **Trilha** (`scripts/music.py`, 90 s, escrita para este tema): **raga Bhupali** (pentatônica: sa ré ga pa dha) para o clima
  mogol; 72 bpm; sitar (corda sintetizada) + tabla + sarangi (corda); bordão em ré; s1 cascata de sitar no domo; s2 melodia
  larga; s3 percussão de obra (machado e pedra) em ostinato; s4 groove de caravana (elefantes); s5 ornamentos rápidos (pietra
  dura); s6 água (harpas); s7 tensão (tabla grave) e silêncio no terremoto; s8 acorde final com "sino" e silêncio em "Agora você
  sabe". Música a 0,5 e ducking para 0,17 sob a voz.
- **Legendas:** blocos ≤ 17 caracteres, 66 px, 900, palavra falada em destaque; palavras-chave coloridas (números amarelos;
  TAJ MAHAL/AGRA/MUMTAZ/SHAH JAHAN/YAMUNA/MAKRANA ciano; FUNDAÇÃO/POÇOS/PLATAFORMA/PEDESTAL laranja; MÁRMORE/TIJOLO/DOMO/
  CASCA azul-claro; PIETRA DURA/CALIGRAFIA/MINARETES rosa; CHARBAGH/ESPÊLHO/MESQUITA/JAWAB creme; TERREMOTO/CAEM vermelho;
  RESISTIU/FICA verde; POLUIÇÃO/LAMA areia; 1983/PATRIMÔNIO/7 MILHÕES amarelo; AGORA/SABE amarelo).
- **Capa:** `Thumbnail.tsx` com o **Taj Mahal de frente, do jardim** (domo central, reflexo no espelho d'água), selo
  "73 M · 1632–1653 — Agra, Índia", título "COMO O TAJ MAHAL FOI CONSTRUÍDO — e por que ele ainda está de pé", selo
  "AGORA VOCÊ SABE".

## 5. Critérios de aceite e notas de verificação

1. **2700 quadros** (90,00 s), 1080×1920, 30 fps, H.264 + AAC 48 kHz, **−14 LUFS** (±0,5), pico ≤ −1,5 dBTP, 0 amostras ≥ −0,1 dBFS.
2. **Narração e legendas**: cada palavra dita aparece na legenda no tempo certo; a última legenda de cada cena termina antes do
   fim da cena (`plan-probe.ts`).
3. **Nada pisca**: varredura `flicker-probe.py` sem deltas A→B→A acima do ruído fora dos cortes declarados.
4. **Câmera nunca dentro de rocha/edifício**: `camera-probe.ts` com 0 quadros em sólido (o Taj tem maciços de arenito e mármore
   além do terreno).
5. **Folha de entrega** (`delivery-sheet.py`) com ≥ 30 quadros-chave + 7 cortes, **capa** e **storyboard** de 8 quadros com os
   tempos reais.
6. **Fontes**: cada número da narração com ≥ 2 fontes (§5.1); simplificações declaradas (§5.2).

### 5.1 Fontes (pesquisa de 2026-12-08) — cada fato da narração com ≥ 2 fontes

| Fato | Fontes |
|---|---|
| 1631: morte de Mumtaz Mahal; 1632–1653: construção (mausoléu 1648) | HISTORY [history.com/articles/taj-mahal](https://www.history.com/articles/taj-mahal); ASI/Governo de UP [tajmahal.gov.in/creation-history-of-taj-mahal.aspx](https://www.tajmahal.gov.in/creation-history-of-taj-mahal.aspx) |
| ~20 000 trabalhadores; ~1 000 elefantes | HISTORY; ASI (creation-history) |
| Mármore de Makrana (~400 km); rampa de terra (~16 km) | Tourinza ["35 Taj Mahal Facts"](https://www.tourinza.com/blogs/taj-mahal-facts/); ThoughtCo [thoughtco.com/the-taj-mahal-1434536](https://www.thoughtco.com/the-taj-mahal-1434536) |
| Domo de 73 m (240 ft); domo duplo (casca interna 24,35 m) | HISTORY; ArchitectureLab/ASI [architecturelab.net](https://www.architecturelab.net/architecture/landmark/taj-mahal/) |
| Corpo de tijolo em cal; mármore e arenito como revestimento | ArchitectureLab/ASI; ThoughtCo (marble-covered brick) |
| 43 tipos de pedras preciosas/semipreciosas | ThoughtCo; HISTORY (lista parcial: jade, cristal, lápis-lazúli, ametista, turquesa) |
| Caligrafia do Alcorão; Amanat Khan (calígrafo-chefe) | ASI (creation-history); HISTORY |
| 4 minaretes de ~40 m (130–137 ft); inclinação para fora | New Scientist [newscientist.com/article/1919299](https://www.newscientist.com/article/1919299-concerns-over-tilting-taj-mahal-dismissed/) (levantamento ASI 1941: 3,8–7,6 cm; SW 21,6 cm); ArchitectureLab/ASI |
| Fundação em poços de alvenaria junto ao rio | ArchitectureLab/ASI ("masonry well foundations"); New Scientist (poços sob o lado norte) |
| Jardim charbagh de ~300 × 300 m (~17 ha) | ArchitectureLab/ASI; HISTORY (jardim em quadrantes com tanques) |
| 1983: Patrimônio Mundial UNESCO | BBC [bbc.com/news/world-asia-india-27753788](https://www.bbc.com/news/world-asia-india-27753788); UNESCO/ArchitectureLab |
| ~7 milhões de visitas por ano | The Express [express.co.uk](https://www.express.co.uk/news/world/1909589); Spokesman [spokesman.com](https://www.spokesman.com/stories/2018/may/27/) |
| Lama de argila (mud pack) para limpar o mármore amarelado | BBC; The Indian Express [indianexpress.com](https://indianexpress.com/article/india/india-news-india/a-day-in-the-life-of-m-k-bhatnagar-asi-officer-in-charge-of-the-mud-pack-therapy-at-taj-mahal-2904161/) |

### 5.2 Declarações e simplificações

- **Fundação:** as fontes institucionais falam em **poços de alvenaria** ao longo da margem; a tradição oral e parte da imprensa
  falam em **madeira de sál** dentro dos poços, mantida úmida pelo rio. O vídeo mostra os poços de alvenaria e **não** afirma a
  madeira; o papel do rio aparece na cena 7 apenas como "o rio mantém o terreno firme" (sem afirmar a teoria da madeira).
- **Minaretes:** o levantamento do ASI (1941) mediu inclinações de 3,8–7,6 cm (e 21,6 cm no sudoeste); o ASI admite que a
  inclinação pode ser **de projeto** (para caírem longe do túmulo) **ou** assentamento. O vídeo declara a versão do projeto
  porque é a interpretação oficial do ASI, e a declaração está aqui.
- **"43 pedras"**: as fontes dizem **43 tipos de pedras** de várias origens (lápis-lazúli, jade, turquesa, cornalina, malaquita).
- **Arquiteto:** não nomina ninguém (a resposta honesta é "uma equipe").
- **"O túmulo mais caro do império"**: o custo (32 milhões de rúpias) não tem fonte institucional; a frase é qualitativa.
- **Cenotáfios**: o vídeo mostra a câmara superior com o cenotáfio e não entra na cripta.
- **Hoje**: a limpeza com lama de argila é real (mud pack, aplicada em 1994, 2001, 2008, 2018 e outras); o vídeo mostra uma
  aplicação genérica, não uma data específica.
