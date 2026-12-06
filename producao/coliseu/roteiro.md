# Roteiro — Coliseu de Roma: como foi construído (e por que ainda está lá) — Short 90 s

> Vídeo 6 — Fase 1 (planejamento, 2026-12-06). Convenção de timestamps MM:SS a 30 fps; quadros em intervalo
> semiaberto [início, fim); 90 s = 2700 frames (0–2699). Status: **FASE 1 APROVADA (2026-12-06) · FASE 2 ENTREGUE (v1) · v2 = rodada de ajustes ENTREGUE (2026-12-06)** — os
> tempos de §2 são os planejados; os cortes reais estão em §3 ("Real"). O projeto em `producao/coliseu/` já tem o motor copiado do vídeo 5 (`tsc`/`eslint` limpos,
> `scene-plan.ts`/`scenes.ts` validados e sondados com o timing planejado), uma **prévia** do mundo 3D só para
> conferir escala, estado e enquadramento das câmeras (stills em meia resolução de 20 quadros-chave conferidos,
> `out/stills/sheet-a.png`, `sheet-b.png`, `sheet-c.png`) e a folha do storyboard (`storyboard/storyboard-sheet.png`,
> 8 quadros do diorama). Os tempos abaixo são estimativas até existir a narração real.

**Mesmo formato e processo dos vídeos 1–5:** Short vertical 1080 × 1920, 90 s, 30 fps, pt-BR, narração única,
diorama low-poly 3D (React Three Fiber) construído diante do espectador, painéis 2D esquemáticos, badges técnicos,
legendas palavra a palavra, fecho "Agora você sabe". **Uma espinha só** (lição da v1 do vídeo 3): **como os
romanos ergueram o maior anfiteatro do mundo sobre um lago — e por que metade dele ainda está de pé.** Cada cena
responde a um pedaço dessas duas perguntas; nada entra que não sirva a elas.

**Estrutura em 8 cenas (gancho → por que ali → 4 comos → por que ainda existe):**

| # | Pergunta | Resposta em uma linha |
| --- | --- | --- |
| 1 | Gancho | Roma, ano 80: o maior anfiteatro do mundo, 50 mil lugares, 48 m. O anel sul desabou; o resto aguenta há quase dois mil anos. Como? |
| 2 | **Por quê (ali)** | O vale era o lago do palácio de Nero: Vespasiano manda drenar e despeja um anel de concreto de 12 m. A base de tudo |
| 3 | **Como (1)** | Dez anos de obra: 100 mil m³ de travertino de Tívoli, tufo por dentro, concreto nas abóbadas, 300 t de ferro prendendo pedra em pedra |
| 4 | **Como (2)** | O segredo está no vazio: 80 arcos por andar; o peso desce pelos pilares e o prédio não racha; concreto com cinza vulcânica só endurece |
| 5 | **Como (3)** | 240 mastros erguem o velário, lona armada por mil marinheiros: sombra para 50 mil, sem colunas no meio |
| 6 | **Como (4)** | Embaixo da arena, outro mundo: dois andares de túneis e jaulas; guinchos fazem subir leões e cenário por alçapões |
| 7 | **Por que ainda está lá (1)** | Pedreira por séculos; em 1349 um terremoto derruba o anel sul (terreno mais mole); a pedra vira palácio; o norte aguenta |
| 8 | **Por que ainda está lá (2)** | Patrimônio (1980), Maravilha (2007), 15 milhões de visitas por ano; ninguém mais luta aqui. Agora você sabe |

**O que fica de fora (de propósito):** os gladiadores e os jogos em si (quem lutava, como morria, o polegar de
Nero/Constantino), a "lenda dos mártires" que salvou o prédio em 1749 (sem prova documental), o nome "Coliseu"
(vem do Colosso de Nero ao lado), as batalhas navais na arena (antes do hipogeu), as 76 entradas numeradas e a
entrada dos gladiadores (Porta Triumphalis), o véu de 24 t e as pedras de ancoragem, o terremoto de 443/847, a
fortaleza Frangipani, o uso como igreja (1749–século XIX), a limpeza Tod's (2013–16), o piso novo da arena (2023),
os cativos judeus como mão de obra (estimativa do DAI, disputada). Nada disso responde "como foi construído" ou
"por que ainda está lá" — ou pesaria demais no tom.

## 1. Briefing de produção

- **Tema/recorte:** **como o Coliseu foi construído e por que ainda está de pé.** Fatos (fontes na §5):
  **Por que ali** — o vale entre o Palatino, o Esquilino e o Célio tinha o **lago artificial da Domus Aurea** de
  Nero; Vespasiano manda **drenar** o lago, escavar até o leito de argila e despejar um **anel de concreto de 31 m
  de largura e mais de 12 m de espessura** sob o muro externo. **Como (1)** — **70–72 → 80 d.C.**, ~dez anos
  (Vespasiano → Tito): **100 mil m³ de travertino de Tívoli** (~30 km, estrada própria), a seco, presos por **300 t
  de grapas de ferro**; **tufo** nas paredes radiais e internas, **concreto** nas abóbadas, **mármore** na cavea.
  **Como (2)** — **80 arcos por andar**, três arcadas + ático, **48 m** de muro; o peso desce pelos **pilares** e
  pelas **80 paredes radiais**; abóbadas de concreto com **pozolana** (cinza vulcânica) que **endurece com a água**.
  **Como (3)** — o **velário**: **240 mastros** encaixados em consoles no ático, lona em 24 setores, armada por
  **~1.000 marinheiros da frota de Miseno**; sombra para ~50 mil, **sem colunas no meio** (o vazio dos arcos e as
  abóbadas sustentam a cavea). **Como (4)** — o **hipogeu** (Domiciano, 81–96): **dois andares** de túneis, jaulas
  e **~60 cabrestantes** que fazem subir leões e cenário por **alçapões**. **Por que ainda está lá** — os jogos
  acabam (século V); o prédio vira **pedreira**: as grapas de ferro são arrancadas (as marcas na fachada); em
  **1349** um terremoto derruba o **anel externo sul**, sobre **solo aluvial mais mole**; a pedra vai para os
  palácios de Roma (Venezia 1455, Cancelleria, Farnese, Barberini); em **1749 Bento XIV** proíbe o saque; os
  **contrafortes de Stern (1820) e Valadier (1826)** seguram o que resta. Hoje: **UNESCO 1980** (com Fórum e
  Palatino), **New7Wonders 2007**, **14,7 milhões de visitas em 2024** — e ninguém mais luta aqui.
- **Público/objetivo:** leigo, brasileiro; sair do vídeo sabendo responder **"como fizeram?"** (lago drenado → anel
  de concreto → travertino e ferro → arcos e abóbadas → velário → hipogeu) e **"por que ainda está lá?"** (pedreira +
  terremoto de 1349 no lado sul; contrafortes de 1820/26 no norte; hoje protegido). Fecho: "Agora você sabe".
- **Formato:** 90 s, 1080 × 1920 (9:16), 30 fps, 2700 frames, pt-BR. Narração ágil, direta; cadeia pergunta →
  resposta, sem desvios.
- **Sistema construído diante do espectador:** um **único diorama** do vale de Roma — o **lago** de Nero com a
  Domus Aurea na margem norte, o **Coliseu** no centro (herói: elipse 189 × 156 m, 48 m, 80 arcos × 3 + ático,
  cavea, arena 87 × 55 m, hipogeu de dois andares), a **pedreira de Tívoli** a nordeste com a estrada, a **cidade**
  ao redor, os **palácios** a sudeste. O Coliseu **se constrói por trilha** (`colosseum.build`: 0 = nada, 1 = ático;
  as arcadas sobem com atraso escalonado), a **lona abre** (`velarium.on`) com os **mastros** (`masts.on`), o
  **piso da arena corta** no raio-x (`floor.cut`) e o **elevador sobe** com a jaula do leão (`lift.on`, `show.on`),
  o **anel sul cai** no terremoto (`ruin.on` + `quake.on`), **mato** cresce na ruína (`weed.on`), o **piso
  moderno** e os **contrafortes** aparecem hoje (`modernFloor.on`, `buttress.on`), os **turistas** chegam
  (`today.on`); a **noite** cai no terremoto (`night.amount`). Painéis 2D esquemáticos (régua 48 m, ficha ROMA,
  rótulo DOMUS AUREA, cota 12 m, painel MATERIAIS, rótulo TÍVOLI · 30 KM, cota 189 m, rótulos 240 MASTROS / 1 000
  MARINHEIROS, painel HIPOGEU, rótulo ALÇAPÃO, rótulos TERRENO MAIS MOLE / PALÁCIOS DE ROMA, rótulo CONTRAFORTE ·
  1820) entram sobre o 3D e são declarados como esquemas.
- **Direção de arte:** mesma paleta didática (✖ vermelho / ✔ verde / ℹ azul / ❓ amarelo). Mundo: **dia claro** do
  começo ao fim, exceto a **noite curta do terremoto de 1349** (cena 7) e o **céu de hoje** no fecho. Materiais
  contam a história: travertino claro (bege) na arcada externa, tufo cinza-pardo nas paredes radiais e no hipogeu,
  tijolo vermelho-marrom no ático interno e nos contrafortes, concreto cinza, mármore creme na cavea, areia na arena,
  madeira das carroças e dos mastros, lona cru do velário, corda, ferro escuro das grapas, mato verde na ruína.
  Legendas: palavra falada em destaque; palavras-chave coloridas (§4).

## 2. Cena a cena

### Cena 1 · Gancho — 48 metros e cinquenta mil lugares (00:00,0–00:11,5 · 345 frames)
- **Narração (28 palavras):** "Roma, ano 80: o maior anfiteatro do mundo, cinquenta mil lugares, quarenta e oito
  metros. O anel sul desabou; o resto aguenta há quase dois mil anos. Como?"
- **Imagem:** o Coliseu **como hoje** (anel norte de pé, ático interno exposto, contraforte de Stern, piso moderno,
  turistas) visto do sudeste, alto; dolly-in lento (`todayFar → todayMid`, zoom 0,95 → 0,92). Régua 2D **48 M**
  ao lado do muro externo sobe em "quarenta e oito metros" (`ruler.reveal` W11→W14), com as marcas **34 m**
  (ático) e **ano 80 d.C.**; título 2D **COMO?** na pergunta final (W27).
- **Badge:** ℹ **COLOSEU · 48 M** — "Anfiteatro Flávio · inaugurado em 80 d.C." (W3+2 → fim−4).
- **Áudio:** whoosh de abertura; ambiente de hoje (multidão); badge; régua subindo; "question".

### Cena 2 · Por quê — um lago no meio de Roma (00:11,5–00:22,0 · 315 frames)
- **Narração (26):** "Tudo começa num lago: o lago do palácio de Nero. Vespasiano manda drenar e despejar um anel de
  concreto de doze metros. A base de tudo."
- **Imagem:** sem Coliseu (`colosseum.build 0`); o **lago** cheio com a **Domus Aurea** na margem norte e a cidade
  rala ao redor. A câmera desce para a margem (`lagoFar`), a **água baixa** (`lake.level` 1→0, W4→W11) e os
  **emissários** aparecem no leito (`drains.on` W12→W14); a câmera orbita para sudeste (`lagoRing`) e o **raio-x
  corta o quadrante sudeste** do solo (`ground.xray` W14→W16) mostrando a vala; o **anel de concreto** cresce de
  baixo para cima (`foundation.on` 0→1, W15→W22). Ficha 2D **ROMA** ("vale entre o Palatino, o Esquilino e o
  Célio") e rótulo **DOMUS AUREA** (W3); rótulo **ANEL DE CONCRETO** e cota 2D **12 M** no anel (W18).
- **Badges:** ❓ **UM LAGO NO MEIO DE ROMA** — "Lago artificial da Domus Aurea de Nero" (W3+2 → W10); ℹ **ANEL DE
  CONCRETO · 12 M** — "Vala de 31 m de largura no leito de argila" (W18+2 → fim−4).
- **Áudio:** whoosh-soft; água do lago; badge; ficha ROMA; drenagem (água descendo); brilho do raio-x; concreto
  despejado; badge.

### Cena 3 · Como (1) — dez anos de obra (00:22,0–00:33,5 · 345 frames)
- **Narração (28):** "Depois, dez anos de obra: cem mil metros cúbicos de travertino, de Tívoli. Tufa por dentro,
  concreto nas abóbadas e trezentas toneladas de ferro prendendo pedra em pedra."
- **Imagem:** a câmera sobe para um 3/4 alto do anel (`obraWide`) e o **Coliseu se constrói em timelapse**
  (`colosseum.build` 0→1, W4→W24): as arcadas externas de travertino sobem em ondas, depois o tufo das paredes
  radiais, o ático e a cavea; **carroças** circulam na estrada (`carts.on` 0→1,4) e operários no canteiro
  (`site.on`). Em "de Tívoli", corte para a **pedreira** a nordeste (`quarryView`): blocos cortados, carroças e a
  estrada para Roma; rótulo **TÍVOLI · 30 KM**. De volta ao anel (`obraWide2`), painel 2D **MATERIAIS** acende
  linhas com a voz: travertino (fachada) 100 mil m³ · tufo (paredes internas) · concreto (abóbadas) · ferro
  (grapas nas juntas) 300 t (W16→W27).
- **Badges:** ℹ **DEZ ANOS DE OBRA** — "70–72 → 80 d.C. · Vespasiano e Tito" (W1+1 → W5); ✔ **TRAVERTINO DE
  TÍVOLI** — "100 mil m³ · blocos a seco, presos por grapas de ferro" (W10+1 → fim−4).
- **Áudio:** whoosh-soft; carroça; rumor da obra subindo; badge; ranger de corda; cinzel; bloco caindo; badge;
  ticks do painel ×3; metálico (grapa).

### Cena 4 · Como (2) — oitenta arcos por andar (00:33,5–00:44,5 · 330 frames)
- **Narração (27):** "O segredo está no vazio: oitenta arcos por andar; o peso desce pelos pilares e o prédio não
  racha. Abóbadas de concreto com cinza vulcânica: só endurece."
- **Imagem:** **frontal da arcada externa norte** (`arcadeFront`): três fileiras de arcos + ático, a cota 2D **189 M**
  no eixo maior (W5); a câmera desliza para a lateral (`arcadeWide`) em "o peso desce pelos pilares" e, em
  "abóbadas de concreto", mergulha para dentro do anel (`arenaHigh`): as abóbadas de concreto dos corredores
  radiais e a cavea; a **multidão** começa a chegar (`crowd.on` W20→fim−2).
- **Badges:** ℹ **80 ARCOS POR ANDAR** — "3 arcadas + ático · 76 entradas numeradas" (W5+1 → W14); ✔ **PESO NOS
  PILARES** — "Abóbadas de concreto com pozolana · cinza vulcânica" (W16+1 → fim−4).
- **Áudio:** whoosh-soft; ticks nos três andares ×3; badge; rumor grave do peso; badge; murmúrio da multidão.

### Cena 5 · Como (3) — o velário de mil marinheiros (00:44,5–00:54,0 · 285 frames)
- **Narração (23):** "Lá em cima, duzentos e quarenta mastros erguem o velário: lona armada por mil marinheiros.
  Sombra para cinquenta mil, sem colunas no meio."
- **Imagem:** do alto do anel (`mastClose`) os **240 mastros** sobem nos consoles do ático (`masts.on` W3→W7) com
  marteladas; a câmera recua (`velarioWide`) e a **lona abre em 24 setores** (`velarium.on` W8→W14) sobre a
  multidão na cavea; rótulos 2D **240 MASTROS** e **1 000 MARINHEIROS**; a câmera desce para fora da fachada
  (`sailorClose`): **marinheiros** puxando as cordas junto aos arcos (`sailors.on` W11→W13), mastros e lona em
  cima.
- **Badges:** ℹ **VELÁRIO · 240 MASTROS** — "Lona em 24 setores · consoles de bronze no ático" (W6+1 → W12); ❓
  **1 000 MARINHEIROS** — "Da frota de Miseno · sombra para ~50 mil" (W13+1 → fim−4).
- **Áudio:** whoosh-soft; ranger de corda; martelo ×3; badge; lona batendo; vento; a multidão vibra; badge.

### Cena 6 · Como (4) — a arena é um palco (00:54,0–01:04,5 · 315 frames)
- **Narração (26):** "Embaixo da arena, outro mundo: dois andares de túneis e jaulas. Guinchos fazem subir leões e
  cenário por alçapões. A arena é um palco com armadilha."
- **Imagem:** do alto da arena (`arenaHigh`) o **piso de areia corta** no raio-x no quadrante sudeste (`floor.cut`
  0→1, W1→W5) e o **hipogeu** aparece: paredes de tufo e tijolo em dois níveis, jaulas, cabrestantes; a câmera
  desce para dentro (`hypoClose`, no alçapão do elevador). Painel 2D **HIPOGEU** (andares 2 · guinchos ~60 ·
  alçapões ~60, W5); em "guinchos fazem subir", o **elevador sobe com a jaula do leão** (`lift.on` W12→W18) pelo
  alçapão (rótulo **ALÇAPÃO**); a jaula abre, o **leão** sai para a arena (`show.on` W19→W22) e a multidão
  reage.
- **Badges:** ℹ **HIPOGEU · 2 ANDARES** — "Túneis, jaulas e ~60 cabrestantes (Domiciano)" (W5+1 → W11); ❓ **A
  ARENA É UM PALCO** — "Leões e cenários sobem por ~60 alçapões" (W19+1 → fim−4).
- **Áudio:** whoosh-soft; rumor grave; alçapão; badge; corrente; guincho; rugido de leão; multidão; baque; badge.

### Cena 7 · Por que ainda está lá (1) — pedreira e terremoto (01:04,5–01:18,5 · 420 frames)
- **Narração (35):** "Os jogos acabam; o prédio vira pedreira: arrancam o ferro das juntas. Em 1349, um terremoto
  derruba o anel sul, em terreno mais mole. A pedra vai para os palácios de Roma. O norte aguenta."
- **Imagem:** continua do close do hipogeu (`hypoClose`, onde a cena 6 terminou): em "Os jogos acabam" a **jaula do leão
  desce** (`lift.on` 1→0), os gladiadores saem (`show.on` 1→0), o **piso da arena fecha** (`floor.cut` 1→0, W1→W3) e a
  **multidão esvazia** (`crowd.on` 1→0, f2→W3); em "o prédio vira pedreira" a câmera **recua para o lado sul**
  (`ruinSouth`, W2→W7, soft) e fica lá até W12; em "1349" a **noite cai** (`night.amount` 0→0,45), a **terra treme** (`quake.on`) e o **anel
  externo sul desaba** (`ruin.on` 0→1: as arcadas do lado sul caem, fica a cavea exposta e o ático interno de
  tijolo); rótulo **TERRENO MAIS MOLE** sob o lado sul; a noite passa, o **mato cresce** na ruína (`weed.on` 0,6)
  e a câmera orbita para sudeste (`ruinWide`): os **palácios de Roma** crescem com a pedra (`palaces.on` W26→W32),
  rótulo **PALÁCIOS DE ROMA**; em "o norte aguenta", o **contraforte de Stern** aparece no anel norte
  (`buttress.on` W34→fim−4), rótulo **CONTRAFORTE · 1820**.
- **Badges:** ✖ **PEDREIRA** — "Séculos de saque: grapas de ferro arrancadas das juntas" (W5+1 → W12); ✖ **TERREMOTO
  DE 1349** — "O anel externo sul cai — solo aluvial mais mole" (W14+1 → W23); ❓ **A PEDRA VIROU PALÁCIO** —
  "Venezia · Cancelleria · Farnese · Barberini" (W26+1 → W32); ✔ **O NORTE AGUENTA** — "Contrafortes de Stern
  (1820) e Valadier (1826)" (W33+1 → fim−2).
- **Áudio:** vento seco; whoosh-soft no recuo (W2); badge; cinzel na grapa; metálico; badge; terremoto (rumble);
  estilhaço de pedra; desabamento; badge; rumor baixo; badge.

### Cena 8 · Por que ainda está lá (2) — hoje: ninguém mais luta aqui (01:18,5–01:30,0 · 345 frames)
- **Narração (23):** "Patrimônio da humanidade em 1980, maravilha do mundo em 2007, quinze milhões de visitas por
  ano. Ninguém mais luta aqui. Agora você sabe."
- **Imagem:** do sudeste (`todayMid`) o **mato sai**, o **piso moderno** cobre a arena e o **contraforte de
  Valadier** aparece no lado leste (`weed.on` → 0 em W0→W6, `modernFloor.on` em W0→W4); os **turistas**
  chegam à praça e ao piso (`today.on` W10→W16); selos em sequência; recuo final (`todayWest → todayEnd`) com o
  anel norte inteiro e brilho dourado suave em "Agora você sabe" (`shimmer` + acorde); fade para preto nos
  últimos 14 frames (`fade` fim−14 → fim−2).
- **Badges:** ✔ **PATRIMÔNIO · 1980** — "UNESCO · com o Fórum Romano e o Palatino" (W0+1 → W5); ✔ **MARAVILHA
  MUNDIAL · 2007** — "New7Wonders · voto global" (W5+1 → W9); ℹ **14,7 MILHÕES DE VISITAS** — "Em 2024 · monumento
  estatal mais visitado da Itália" (W10+1 → W15); ℹ **NINGUÉM MAIS LUTA AQUI** — "Os jogos acabaram; ficou a pedra"
  (W16+1 → fim−12).
- **Áudio:** whoosh-soft; multidão de hoje; 3 badges; clique de câmera; brilho; acorde final em "Agora você sabe".

## 3. Tempo

Planejado (s): 11,5 · 10,5 · 11,5 · 11 · 9,5 · 10,5 · 14 · 11,5 = 90 → frames 345 · 315 · 345 · 330 · 285 · 315 ·
420 · 345 = 2700. Primeira fala a 0,45 s; corte de cada cena 0,25 s antes da primeira sílaba; pausa de 0,45 s entre
falas. Com a narração real (216 palavras; vídeo 5 falou 212 em ~86 s), os cortes passam a ser derivados das durações
medidas (`utils/timing.ts`), como nos vídeos anteriores; se a fala passar de 89,6 s, ajusto `atempo` (máx. ~1,03)
ou corto palavras — sem mudar a estrutura. A última legenda de cada cena precisa caber antes do fim da cena (por isso
s1 = 11,5 s, s7 = 14 s e s8 = 11,5 s; s5 = 9,5 s e s6 = 10,5 s compensam).

**Real (voz `voice-02`, 2026-12-06):** a voz é mais lenta que a do vídeo 5 (108 s crus para 216 palavras) → `atempo`
1,139 (`prepare_vo_local.py --tail 1.0`); fala 85,47 s (11,47 · 9,50 · 11,61 · 10,57 · 9,13 · 10,25 · 13,35 · 9,58 s),
última palavra termina a 89,07 s. **Cortes reais: 0 · 364 · 662 · 1024 · 1355 · 1642 · 1963 · 2377 · 2700** (cenas de
11,47 · 9,93 · 12,07 · 11,03 · 9,57 · 10,70 · 13,80 · 10,77 s). Nenhuma legenda estoura o fim da cena (sondado com
`scripts/plan-probe.ts`). A cena 7 abre no close do hipogeu (ver §2).

## 4. Áudio, legendas e trilha

- **Narração:** pt-BR, voz `voice-02` (escolhida em audição para este vídeo; a do vídeo 5 não estava disponível nesta
  sessão), tom de documentário direto. Uma fala por cena.
- **Efeitos (72 cues no plano final; os 15 nomes novos abaixo foram gerados em `scripts/sfx.py`, que passou de 43 para 58 WAVs):** whoosh,
  whoosh-soft ×7, crowd-today ×2, badge ×17, ruler-rise, question, water-lap, drain, shimmer ×2, concrete-pour,
  cart-rattle, build-rumble, rope-creak ×2, chisel, chisel-2, stone-drop, tick ×6, clank ×2, deep-rumble ×2,
  crowd-murmur, hammer ×3, cloth-flap, wind, crowd-cheer ×2, trapdoor, chain-clank, winch, lion-roar, thud,
  wind-dry, quake, stone-crash, crumble, rumble-soft, camera-click, final. **Novos (15):** water-lap, drain,
  concrete-pour, cart-rattle, clank, cloth-flap, wind, crowd-cheer, trapdoor, chain-clank, winch, lion-roar, quake,
  stone-crash, crumble. **Correção mantida:** `sync-plan.py` marca narração e efeitos como `ready` (o Soundtrack só
  toca cues "ready"); `check-audio.py` confirma que todo WAV citado existe.
- **Trilha (`scripts/music.py`, 90 s, escrita para este tema; 92 bpm; grade de cortes calculada do `vo.json`):** motivo de **tambor militar + bronze**
  (toc curto de percussão em colcheias com acento em 2, resposta de "metal" na 4ª) apresentado no gancho sobre um
  **bojo grave** em ré menor com quinta aberta (o vale) — volta nas cenas 3, 4 e 7; s2 lago: gotas sintéticas em
  arpejo lento (pentatônica menor) e pad aberto, o bojo entra com o concreto; s3 obra: o tambor é a trilha (ostinato
  que acelera com o anel subindo), marteladas em contratempo; s4 arcos: **metais curtos** contam os três andares (3 ×
  "toc" → um acorde), o bojo volta; s5 velário: acorde maior longo e aberto em sol, "vento" de cordas, a multidão
  como pad; s6 hipogeu: acordes menores em blocos descendentes (cada andar mais grave), rumor grave no baixo, o leão
  como nota de metal; s7 ruína: o tambor volta **desacelerando** até parar (pedreira), silêncio curto → terremoto
  (rumble + cluster grave) → tema de "descoberta" (cordas suaves) nos palácios; s8 hoje: o motivo do tambor vira um
  **sino celeste** em sol maior, multidão, **silêncio em "Agora você sabe"** e um último acorde. Música a 0,5 e
  ducking para 0,17 sob a voz (como nas versões anteriores).
- **Legendas:** blocos ≤ 17 caracteres, 66 px, 900, palavra falada em destaque; palavras-chave coloridas (números
  amarelos; ROMA/NERO/VESPASIANO/TÍVOLI/ANFITEATRO/COLOSEU ciano; LAGO/DRENAR/BASE azul-água; TRAVERTINO/TUFA/
  CONCRETO/PEDRA/FERRO/OBRA creme; VAZIO/ARCOS/PILARES/ABÓBADAS/CINZA/VULCÂNICA/ENDURECE azul; VELÁRIO/MASTROS/LONA/
  MARINHEIROS/SOMBRA/COLUNAS laranja; ARENA/TÚNEIS/JAULAS/GUINCHOS/LEÕES/CENÁRIO/ALÇAPÕES/PALCO/ARMADILHA vermelho;
  JOGOS/PEDREIRA/TERREMOTO/DESABOU/DERRUBA/ARRANCAM/SUL vermelho; NORTE/AGUENTA verde; PALÁCIOS laranja;
  PATRIMÔNIO/HUMANIDADE/MARAVILHA/MUNDO verde; VISITAS amarelo; LUTA vermelho; AGORA/SABE amarelo).

## 5. Critérios de aceite e notas de verificação

Checklist: gancho (número + lugar + data + o contraste "desabou/aguenta" + "Como?" nos 10 primeiros segundos —
"Como?" em W27) ✔; **uma espinha só**: por que ali (s2) → como (s3–s6, em ordem: pedra → arcos → velário → hipogeu)
→ por que ainda está lá (s7–s8); **nenhuma cena de curiosidade solta**; cada número da voz tem ≥ 2 fontes (§5.1) e
aparece em tela (badge/painel) com a forma exata; o mundo é **um só diorama** e nunca é desmontado; o Coliseu **se
constrói** na s3, **fica inteiro** até a s6, **perde o anel sul** na s7 e **vira a ruína de hoje** (piso moderno,
contraforte, turistas) na s8; a cidade e as colinas não cobrem o monumento em nenhuma câmera (conferido em stills);
"Agora você sabe" fecha o vídeo com respiro; duração final 90,00 s; loudness −14 LUFS, pico ≤ −1 dBTP (regra da série).

### 5.1 Fontes (pesquisa de 2026-12-06) — cada fato da narração com ≥ 2 fontes

- **Wikipedia (EN) — Colosseum** — https://en.wikipedia.org/wiki/Colosseum: elipse **189 × 156 m**, muro externo
  **48 m**, perímetro 545 m, base 24.000 m²; arena **87 × 55 m** (nota: outra passagem da mesma página diz 83 × 48 m)
  com muro de 5 m; **50–80 mil** espectadores (estimativa moderna ~50 mil; Codex de 354: 87 mil); travertino, concreto
  e tufo; **>100.000 m³ de travertine** a seco, presos por **300 t de grapas de ferro**; grapas arrancadas →
  marcas na fachada; terremoto de **1349** derrubou o **anel externo sul**, "solo aluvial menos estável"; pedra
  reutilizada em palácios, igrejas e hospitais; **Bento XIV** (1749) consagrou como local sagrado (sem evidência
  histórica); cunhas de tijolo de 1807/1827; lado norte do muro perimetral ainda de pé.
- **Confinity — The Colosseum** — https://www.confinity.com/landmarks/the-colosseum (resumo da Wikipedia, checado em
  jul/2026): Vespasiano ~72 d.C., inauguração por Tito em **80 d.C.**; **oitenta entradas numeradas**; travertino de
  Tívoli ~100.000 m³; tufo nas paredes internas, concreto de tijolo nas abóbadas; **80 arcos** no térreo, três
  arcadas + ático; **velário em 240 consoles**; **hipogeu de dois níveis** adicionado por **Domiciano**, elevadores e
  alçapões; terremoto de 1349 → parede externa sul; pedra levada para igrejas e palácios.
- **thecolosseum.org — Architecture** — https://www.thecolosseum.org/architecture/: 70–80 d.C.; eixo principal 189 m,
  menor 156 m; travertino de Tívoli; ~**300 t de grapas**; **80 arcos nos três primeiros andares** (4,20 × 7,05 m no
  térreo; 6,45 m nos superiores); piso da arena em madeira com areia de Monte Mario; **muitos alçapões** no piso;
  hipogeu em **dois níveis**, **80 poços verticais** ligando à arena; arena 83 × 48 m (variante).
- **the-colosseum.net — Numbers / Foundations / The Site** — https://the-colosseum.net/wp/en/numbers/,
  …/foundations/, …/the-site/: eixo maior 188 m; altura 48,5 m; **80 arcos em todos os andares**; **300 t de metal**
  nas grapas; **>100.000 m³ de travertino** (45.000 só no muro externo); **estrada de ~20 km desde Tívoli**;
  **240 encaixes para mastros** de madeira (velário); capacidade 50–75 mil; anel de fundação escavado no leito de
  argila: **31 m de largura, 6 m de profundidade**, preenchido com concreto e socado; mais 6 m acima → **espessura
  >12 m (~13 m)**; drenagem prévia com emissários; lado S-O com argila menos firme.
- **ArcheoRoma — Colosseum (Flavian Amphitheatre)** — https://www.archeoroma.org/sites/colosseum/: lago (stagnus) da
  Domus Aurea no vale; drenagem com canais a 8 m; fundações concêntricas de concreto, **13 m sob o muro externo** e
  4 m sob a arena; anel escavado de **31 m × 6 m**, perímetro 530 m, elevado por mais 6 m (fundação >12 m); quatro
  grandes emissários; Domiciano reformou o hipogeu; altura 48,5 m; 188 × 156 m; oitenta paredes radiais.
- **Brewminate — Engineering of the Flavian Amphitheatre** — https://brewminate.com/engineering-of-the-flavian-ampitheatre-roman-colosseum/:
  fundação em anel sob o muro externo e a elipse interna; escavação até o leito de argila **31 m de largura e 6 m**
  + 6 m acima; **240 mastros** para o velário operados por marinheiros treinados; hipogeu de dois pavimentos com
  gaiolas, poços e roldanas.
- **Smithsonian Magazine — Secrets of the Colosseum (Hebestreit Beste)** — https://www.smithsonianmag.com/history/secrets-of-the-colosseum-75827047/:
  **60 cabrestantes** de dois andares no hipogeu (40 para jaulas, 20 para cenário em plataformas articuladas) + 28
  plataformas menores; velário armado por **marinheiros da frota de Miseno**; hipogeu de dois andares, 76 × 44 m.
- **Orbis Encyclopedia — Colosseum** — https://learnorbis.com/encyclopedia/colosseum: hipogeu de dois níveis com
  ~80 poços e elevadores movidos a cabrestantes, alçapões; velário em **240 mastros**, ~24 t, operado por **~mil
  marinheiros de Miseno**; Domiciano completou os andares superiores e o subsolo.
- **Italy Rome Tour — The velarium** — https://www.italyrometour.com/the-colosseum-was-covered-by-a-giant-awning-that-weighed-24-tons-and-was-operated-by-1000-expert-sailors/:
  velarium manejado por um destacamento da **Classis Misenensis**, **~1.000 marinheiros**, ~24 t, fixado em **240
  mastros**.
- **colosseum.info — The Earthquake of 1349** — https://colosseum.info/the-earthquake-of-1349/: >300 t de grapas
  arrancadas na Idade Média; terremoto de **1349** (M ~6,7–7) derrubou o **anel externo do lado sul**; escombro
  ("coxa do Coliseu") usado como pedreira até o século XVIII; 1439 San Giovanni, 1451–52 Vaticano e muralhas,
  **1455 Palazzo Venezia** (carro especial de Paulo II), séc. XVI **Cancelleria, Farnese**, Palazzi Senatorio e dei
  Conservatori, Ponte Rotto; séc. XVII **Palazzo Barberini** (Urban VIII); **Bento XIV** pôs fim ao saque;
  **1820 Stern** (contraforte NO) e **1826 Valadier** (lado oposto).
- **MythCairn — When Was the Colosseum Destroyed?** — https://mythcairn.com/when-was-the-colosseum-destroyed/: 1349,
  lado sul sobre **solo aluvial menos estável**; 1452: 2.522 carroções; lista de palácios (Cancelleria, Farnese,
  Senatorio, Conservatori, Ponte Emilio 1574, Barberini); **1749 Bento XIV** proíbe o saque; ~1/3 da estrutura
  original de pé; contrafortes de Stern 1820 e Valadier 1826.
- **thecolosseum.org — Entrances** — https://www.thecolosseum.org/visit/entrances/: Stern Abutment (NO, 1820) e
  Sperone Valadier (1826) ainda hoje são entradas; 1349 anel sul; Bento XIV declarou igreja.
- **Structurae — Colosseum (Rome, 80)** — https://structurae.net/en/structures/colosseum: 1807 cunha de tijolo,
  Valadier 1822–26, restaurações 1831/1846/1930; 1349 lado sul, "alluvial terrain"; Bento XIV 1749.
- **Ministero della cultura (MiC) — Top 30 dei luoghi della cultura 2024** — https://cultura.gov.it/comunicato/27590:
  Parco archeologico del Colosseo: **14.733.395 visitantes em 2024**, € 101.902.884 — **1º lugar da Itália**.
- **L'Identità — Visitare il Colosseo** — https://www.lidentita.it/visitare-il-colosseo/: Vespasiano 70–71 d.C.,
  inauguração por Tito em 80 d.C., 100 dias de festas; lago da Domus Aurea no local; travertino, tufo e concreto;
  **UNESCO 1980**; **2007 New7Wonders**; 14.733.395 visitantes em 2024.
- **Colosseum Arena Tour — History & Facts** — https://colosseum-arena-tour.com/articles/colosseum-history-and-facts:
  70–72 → 80 d.C.; 189 × 156 m, 48–50 m; UNESCO 1980; New7Wonders em **7 de julho de 2007** (>100 milhões de
  votos); 14,7 milhões em 2024 (vs ~12,2 milhões em 2023); Domiciano adicionou o hipogeu (81–96 d.C.).

### 5.2 Declarações e simplificações (declaradas em tela ou neste roteiro)

1. **Diorama esquemático:** 1 unidade 3D = 1 m em toda a cena — o Coliseu (189 × 156 × 48 m, arena 87 × 55 m, muro
   de 5 m, fundação de 31 m de largura e 12 m) e a distância Tívoli → Roma (~30 km, mostrada só como rótulo) estão em
   **escala real** no modelo; as cotas em tela (48 m, 34 m, 12 m, 189 m, 30 km) são medidas no diorama ou ditas pelo
   rótulo. Simplificações declaradas: o lago de Nero (110 × 85 m no modelo) é menor que o real (~4 ha); a cidade ao
   redor tem menos edifícios que a Roma de 80 d.C.; a jazida de Tívoli é "esquemática" (fica a 30 km, aparece a ~300 m para
   caber no quadro; os três terraços, o poço e a equipe são genéricos); as colinas são baixas para não fechar as câmeras; os
   palácios de Roma são blocos genéricos; na ruína, o anel externo sul cai inteiro e o anel interno perde o 3º andar e o ático
   no sul (a altura do que restou varia na realidade), com a cavea de mármore inteira; a praça moderna, a cerca, os totems e as
   bilheteiras são esquemáticos (v2).
2. **"Ano 80":** ano da inauguração por Tito (100 dias de jogos); as obras começaram sob Vespasiano entre 70 e 72
   d.C. (fontes variam) — "dez anos de obra" é a forma arredondada de 70/72 → 80. O hipogeu é de Domiciano (81–96),
   ou seja, depois dos "dez anos"; a cena 6 não data o hipogeu na voz, só no badge.
3. **"Cinquenta mil lugares":** estimativas modernas: 50–80 mil (Wikipedia), ~65 mil em média, 50–75 mil
   (the-colosseum.net); a narração usa o mínimo consensual.
4. **Arena 87 × 55 m:** Wikipedia e Confinity; thecolosseum.org e the-colosseum.net dão 83 × 48 m / 76 × 44 m
   (o piso de madeira foi reconstruído com medidas diferentes). O diorama usa 87 × 55 m; a arena não aparece cotada em
   tela.
5. **"Anel de concreto de doze metros":** espessura total da fundação em anel: ">12 m" (the-colosseum.net, Brewminate),
   "13 m" (ArcheoRoma, gatesofhistory) = 6 m escavados no leito de argila + 6 m acima do solo. Largura de 31 m (todas
   as fontes). O diorama mostra 12 m; o badge diz "vala de 31 m de largura".
6. **"Cem mil metros cúbicos de travertino":** ">100.000 m³" (Wikipedia, Confinity, thecolosseum.org, the-colosseum.net);
   45.000 m³ só no muro externo. "De Tívoli": jazidas de Tibur, ~20–30 km de Roma, com estrada própria.
7. **"Trezentas toneladas de ferro":** "300 t" (Wikipedia, thecolosseum.org, the-colosseum.net), "over 300 t"
   (colosseum.info, MythCairn). As grapas eram de ferro (algumas fontes dizem "bronze" para os consoles do velário,
   o que é outro elemento).
8. **"Tufa por dentro, concreto nas abóbadas":** Wikipedia/Confinity/thecolosseum.org: tufo nas paredes internas e
   radiais, concreto revestido de tijolo nas abóbadas; a "cinza vulcânica" é a pozolana — o badge diz "pozolana".
9. **"Oitenta arcos por andar":** 80 arcos nos três andares de arcadas (todas as fontes). O badge diz "76 entradas
   numeradas": a Wikipedia fala em 80 entradas, "a maioria numerada"; a forma corrente em divulgação é 76 numeradas
   (as 4 portas principais sem número) — aproximação declarada, só no badge, não na voz.
10. **"Duzentos e quarenta mastros… mil marinheiros":** 240 mastros/consoles (todas as fontes); ~1.000 marinheiros de
    Miseno (Orbis, Italy Rome Tour, Smithsonian "sailors from Misenum"). O peso (~24 t) e a lona em 24 setores não
    são ditos na voz; "24 setores" aparece no badge como simplificação.
11. **"Dois andares… ~60 cabrestantes… ~60 alçapões":** dois níveis (todas as fontes); 60 cabrestantes = modelo de
    Hebestreit-Beste (Smithsonian) — os "~60 alçapões" do badge/painel são aproximação didática (Beste fala em 40
    elevadores de jaulas + 20 de cenário + 28 plataformas); a voz só diz "alçapões". O elevador com a jaula do leão
    é ilustrativo.
12. **"Em 1349, um terremoto derruba o anel sul, em terreno mais mole":** Wikipedia ("less stable alluvial terrain"),
    colosseum.info, MythCairn, Structurae; a magnitude (6,7–7 / ~8) não é dita. Houve outros terremotos (443, 847,
    1349, 1703); a narração cita só o de 1349.
13. **"A pedra vai para os palácios de Roma":** Venezia (1455), Cancelleria, Farnese, Barberini (séc. XVII) — no
    badge; também igrejas (San Marco, São Pedro, Scala Santa) e hospitais — fora do vídeo por tom.
14. **"O norte aguenta":** o anel norte ficou de pé e foi escorado pelos contrafortes de Stern (1820) e Valadier
    (1826) — ditos no badge; hoje resta ~1/3 da estrutura original (MythCairn).
15. **"Patrimônio da humanidade em 1980":** o sítio inscrito é "Centro Histórico de Roma, bens da Santa Sé
    localizados em território italiano e extraterritoriais" (1980), que inclui o Coliseu com o Fórum e o Palatino — o
    badge diz "UNESCO · com o Fórum Romano e o Palatino".
16. **"Maravilha do mundo em 2007":** New7Wonders, 7 de julho de 2007, Lisboa, voto global (>100 milhões).
17. **"Quinze milhões de visitas por ano":** 14.733.395 em 2024 (MiC) — "quinze milhões" é a forma arredondada na voz;
    o badge dá o número exato e o ano. "Por ano" = dado de 2024.
18. **"Ninguém mais luta aqui":** os jogos de gladiadores terminaram no início do século V (404 d.C., Édito de
    Honório, tradicional); as caçadas duraram até ~523. A frase é o fecho, não uma data.
19. **Mão de obra judaica:** o DAI cita prisioneiros judeus como mão de obra — estimativa disputada; **não entra** no
    vídeo.
20. **Imagens do storyboard são quadros do diorama** em prévia (540 × 960, sem narração), não o render final; o
    enquadramento definitivo é conferido na Fase 2 com a narração real (os cortes de cena mudam).
