# Roteiro — A noite em que o Cristo acendeu (Short 90 s)

> Versão v1 — Fase 1 (planejamento). Convenção de timestamps MM:SS:FF a 30 fps; quadros em intervalo
> semiaberto [início, fim); 90 s = 2700 frames (0–2699). Status: **AGUARDANDO APROVAÇÃO** — nenhum código
> final, áudio ou render foi produzido. Os tempos abaixo são estimativas até existir a narração real.

**Vídeo 2 do tema "Cristo Redentor".** Complementar ao vídeo 1 ("Como ergueram o Cristo Redentor"):
enquanto aquele explicou a cadeia de decisões (acesso → silhueta → base → concreto → moldes → pedra-sabão →
raios), este mostra **como a obra foi de fato executada no alto do morro e como terminou** — a oficina de
Paris ampliada por quadrículas, a cabeça em 50 peças, o negativo de argamassa, os braços em balanço, os
andaimes sobre o abismo — e fecha com a inauguração de 12/10/1931 e a **controvérsia do sinal de rádio de
Marconi**, terminando na iluminação de hoje. Nenhum fato do vídeo 1 é reexplicado; os que reaparecem (30 m,
28 m, 12/10/1931) são só âncoras.

## 1. Briefing de produção

- **Tema/recorte:** a execução da obra e a inauguração. Fatos (fontes na §5): Landowski nunca pisou no Rio;
  modelo de gesso de 4 m ampliado por quadrículas (~8×); cabeça 3,75 m / 30 t, mãos 3,20 m; peças em ~50
  caixas numeradas; negativo de argamassa em São Gonçalo; 13 "andares" internos com lajes; braços "em
  balanço" (cálculos de Albert Caquot); andaimes sobre o precipício; Heitor Levy morou 5 anos no topo;
  montagem de cima para baixo (cabeça montada em 10/06/1930); inauguração 12/10/1931 com Getúlio Vargas e
  cardeal Leme; luzes acesas por rádio — versão oficial italiana (Marconi, Via Condotti, Roma, 22:20, via
  Coltano/Pisa; sinal de 3 traços de 5 s) **versus** versão de que mau tempo impediu e o acendimento foi
  local; iluminação atual: 142 refletores LED (antes 280), −68% de consumo, controle remoto por smartphone
  (2022).
- **Público/objetivo:** leigo, brasileiro; entender que o Cristo foi **montado**, não esculpido no lugar — e
  que uma história famosa sobre a inauguração tem duas versões.
- **Formato:** 90 s, 1080 × 1920 (9:16), 30 fps, 2700 frames, pt-BR. Narração ágil, curiosa, segunda pessoa.
- **Sistema construído diante do espectador:** o **mesmo diorama** do vídeo 1 (Corcovado, baía, trilho,
  plataforma do topo) + uma **oficina de Paris** como "quadro em quadro" na lateral (banco, modelo de
  gesso, quadrículas, caixas) que se conecta ao topo por uma linha pontilhada (viagem por navio + trem).
  A estátua no platô passa por: modelo de 4 m → cabeça em 50 peças → negativo de argamassa → corpo oco
  com 13 lajes e braços em balanço → andaimes e montagem de cima para baixo → noite de 1931 com refletores
  → refletores LED de hoje.
- **Direção de arte:** mesma paleta e regras do vídeo 1 (low-poly fosco, céu de fim de tarde → **noite** nas
  cenas 7–8; problema vermelho ✖ / solução verde ✔ / termo azul ℹ / pergunta amarelo ❓). Oficina de Paris
  em tons quentes (madeira, gesso branco, papel quadriculado creme); o "sinal de rádio" é uma onda
  animada ciano cruzando o mapa esquemático Roma → Atlântico → Rio (abstração declarada).
- **Escala (declarada):** estátua em escala relativa real (1 u3d = 3,75 m: figura 8 u3d, pedestal 2,1 u3d,
  braços 7,5 u3d); morro esquematizado em 20 u3d. O modelo de 4 m aparece como figura de ≈1,07 u3d ao lado
  da estátua-fantasma de 8 u3d (razão real ≈7,5×). Mapa Roma→Rio é esquemático, sem escala.
- **TTS planejado:** síntese pt-BR do ambiente (voz `voice-00`, já usada no vídeo 1 — mesma identidade
  sonora), sem custo. **Lição do vídeo 1:** a voz fala ~15% mais devagar que o planejado; por isso este
  roteiro tem **210 palavras** (vs 243) — estimativa de fala bruta ≈100 s → com compressão de pausas deve
  fechar em ≤ 90 s com **rate ≤ 1,12** (regra §4). Se ainda assim passar, corto frases acessórias (nova
  aprovação) antes de acelerar além de 1,12.

## 2. Tabela cronológica

Durações planejadas (s): 12 · 9 · 11 · 11 · 10,5 · 10,5 · 12 · 14 = **90 s** → 360 · 270 · 330 · 330 · 315 ·
315 · 360 · 420 = **2700 frames**. `W(sX, n)` = frame local em que começa a (n+1)-ª palavra da fala sX
(estimado a 155 wpm até o TTS; depois, tempo real). Índices de palavra contados a partir de 0.

| Timestamp (Início - Fim) | Quadro (Frame Inicial - Final) | Narração (Locução TTS) | Descrição da Cena & Câmera | Props & Elementos 3D/2D | Animações & Transições | Badges & Textos (Highlights) |
| --- | --- | --- | --- | --- | --- | --- |
| 00:00:00 – 00:12:00 | 0 – 360 | Você tem que fazer uma estátua de 30 metros. Mas o escultor está em Paris, e nunca vai pisar no Rio. Como ele esculpe algo que não vai ver pronto? | Plano aberto do diorama de dia; a silhueta-fantasma ciano da estátua (8 u3d) surge no platô (frame 0). Dolly-in até o platô (orbit([0,14,0], 110, 32°, 12°) → orbit([0,22,0], 50, 28°, 8°) em 4 s). Em "Paris" entra o **quadro em quadro** da oficina (lateral direita, 2D sobre 3D): mesa de madeira, modelo de gesso de 4 m e uma figura esquemática de Landowski; uma linha pontilhada Roma/Paris → Rio percorre o Atlântico no diorama. Termina em orbit([0,23,0], 42, 20°, 6°). | mountain, plateau, city, clouds, railway/train (parados), ghost (silhueta braços abertos, 8 u3d), parisBox (quadro 2D: mesa, modelo 4 m ciano-creme, quadrícula na parede), routeLine (arco pontilhado). | `ghost.opacity` spring 0→1 (−6→36, damping 12); `ghost.scale` spring 0,92→1 (−6→50); `parisBox.enter` spring 0→1 (W(s1,14)="Paris"−6→+24); `routeLine.progress` interpolate 0→1 (W(s1,14)→W(s1,20)), 1→0 (end−10→end−2); `clouds.drift` 0→1 (0→end). | ❓ COMO ESCULPIR DE LONGE? (warning, icon "?", entra W(s1,23)="esculpe", sai end−6). Rótulo 2D: "30 m" na silhueta (W(s1,7)="30"→W(s1,14)); "PARIS" no quadro (W(s1,14)→end); "RIO" no platô (W(s1,20)→end). Legenda: VOCÊ TEM QUE FAZER / UMA ESTÁTUA DE 30 / METROS. MAS O / ESCULTOR ESTÁ EM PARIS, / E NUNCA VAI PISAR / NO RIO. COMO ELE / ESCULPE ALGO QUE / NÃO VAI VER PRONTO? Destaques: ESTÁTUA, 30, METROS, ESCULTOR, PARIS, RIO, ESCULPE, PRONTO. |
| 00:12:00 – 00:21:00 | 360 – 630 | A resposta: um modelo de gesso de 4 metros, coberto de arames. Cada arame virou um desenho quadriculado, ampliado quase oito vezes. | Corte para dentro da oficina (o quadro 2D expande para tela cheia em 0,6 s; fundo continua o céu do diorama em degradê). O modelo de gesso de 4 m (≈1,07 u3d) no centro; arames surgem envolvendo-o dos pés às mãos (spring, 1 por 3 frames); em "quadriculado" a câmera aproxima da mão (orbit([0.3,1.0,0.4], 2.2, 15°, 6°)) e os arames se "achatam" num papel quadriculado com a curva da mão desenhada; em "ampliado" o papel é sobreposto à silhueta de 8 u3d no platô (transição: a grade cresce ×7,5 e encaixa na silhueta-fantasma). Termina em orbit([0,25,0], 40, 12°, 4°). | model4m (gesso, figura simplificada), wires (≈24 curvas CatmullRom), gridPaper (plano 2D com quadrícula + curva da mão), ghost (alvo da ampliação), plateau. | `office.zoom` interpolate 0→1 (0→18): quadro 2D → tela cheia; `wires.count` interpolate 0→24 (s(1,0)→W(s2,11)="arames"); `grid.reveal` interpolate 0→1 (W(s2,17)="quadriculado"→+18); `grid.scale` interpolate 1→7,5 (W(s2,18)="ampliado"→+24) com fade do modelo e fade-in do ghost; `office.zoom` 1→0 (end−18→end). | ✔ MODELO DE GESSO · 4 M (subtítulo "Ampliado por quadrículas · quase 8×", entra W(s2,7)="4", sai end−4). Rótulos: "ARAMES" (W(s2,9)→W(s2,12)); "QUADRÍCULA" (W(s2,17)→W(s2,18)); "×7,5" (W(s2,18)→end). Destaques: RESPOSTA, MODELO, GESSO, 4, METROS, ARAMES, DESENHO, QUADRICULADO, AMPLIADO, OITO, VEZES. |
| 00:21:00 – 00:32:00 | 630 – 960 | Só que a cabeça tinha 3 metros e meio e pesava 30 toneladas. Não subia inteira. Então veio em 50 peças numeradas, remontada lá em cima. | De volta ao diorama: a câmera está na estação do topo onde o trem descarrega caixas (orbit([1.6,20.6,2.2], 11, 32°, 14°)). Em "3" a cabeça de gesso (≈0,93 u3d) surge inteira sobre as caixas com cotas "3,75 m" e "30 t". Em "subia" ela treme e desliza para fora do quadro do trilho (tentativa fracassa, ✖). Em "50 peças" a cabeça se separa em blocos numerados (50 tags pequenas, legíveis só de perto — 3–4 números grandes) que se espalham em arco; em "remontada" os blocos voam em sequência para o topo da coluna e encaixam (cabeça completa em gesso no topo do esqueleto). Termina em orbit([0,28.6,0], 12, 15°, 8°). | headMold (gesso, 1 peça → 50 blocos = `head.pieces`), crates (caixas numeradas), skeleton (coluna já montada — herança do vídeo 1, aqui "já pronta"), train no topo, labels de cota. | `head.appear` spring 0→1 (W(s3,5)="3"→+18); `head.slide` interpolate 0→1 (W(s3,14)="subia"→+24) com shake; `head.split` interpolate 0→1 (W(s3,20)="50"→+20); `head.assemble` interpolate 0→1 (W(s3,23)="remontada"→end−10) — blocos interpolam para a posição final por índice; `ghost.opacity` 1→0 (W(s3,23)→+12). | ✖ NÃO SUBIA INTEIRA (entra W(s3,14)="subia", sai W(s3,20)−3) → ✔ 50 PEÇAS NUMERADAS (subtítulo "Remontada no topo · cabeça 3,75 m / 30 t", entra W(s3,20)="50", sai end−4). Rótulos: "3,75 m" + "30 t" na cabeça (W(s3,5)="3"→W(s3,20)); "Nº 1…50" em 3 blocos (W(s3,20)→end−12). Destaques: CABEÇA, 3, METROS, MEIO, 30, TONELADAS, INTEIRA, 50, PEÇAS, NUMERADAS, REMONTADA, CIMA. |
| 00:32:00 – 00:43:00 | 960 – 1290 | E como transformar gesso em concreto no topo de um morro? Cada peça entrou numa piscina de argamassa. Secou, quebrou-se o gesso, e o molde ficou pronto. | A oficina volta em tela cheia, agora com uma "piscina" de argamassa (tanque baixo, cinza-claro). A peça de gesso (um bloco da cabeça) desce e submerge (a superfície da argamassa ondula em 2D low-poly); relógio esquemático "secou" (sol gira 1 vez); a peça é retirada, o gesso quebra em cacos (partículas) revelando o **negativo** (forma côncava cinza). Em "molde ficou pronto" o negativo é sobreposto ao topo do morro (linha pontilhada), onde despejam concreto dentro dele. Termina em orbit([0,27,0], 14, 25°, 10°). | vat (tanque), mortar (superfície com ondas), plasterBlock, negative (casco côncavo), debris (cacos de gesso), sunDial, ghost/skeleton no topo. | `vat.fill` interpolate 0→1 (0→12); `block.dip` interpolate 0→1 (W(s4,13)="entrou"→+20); `dial.turn` interpolate 0→1 (W(s4,18)="Secou"→W(s4,19)); `block.lift` 0→1 (W(s4,19)→+10); `debris.burst` 0→1 (W(s4,19)="quebrou"→+14) e 1→0 (+14→+40); `negative.reveal` 0→1 (W(s4,19)+8→+20); `pour.progress` 0→1 (W(s4,25)−10→end−6). | ❓ GESSO → CONCRETO? (warning, icon "?", entra W(s4,5)="concreto", sai W(s4,13)−3) → ✔ MOLDE = NEGATIVO (subtítulo "Argamassa em vez de gesso · São Gonçalo", entra W(s4,25)="pronto", sai end−4). Rótulos: "PEÇA DE GESSO" (W(s4,12)="peça"→W(s4,13)); "ARGAMASSA" no tanque (W(s4,13)→W(s4,19)); "GESSO FORA" (W(s4,19)→+18); "NEGATIVO" (W(s4,25)→end). Destaques: GESSO, CONCRETO, TOPO, MORRO, PEÇA, PISCINA, ARGAMASSA, SECOU, FICOU, MOLDE, PRONTO. |
| 00:43:00 – 00:53:15 | 1290 – 1605 | Faltavam os braços: 28 metros, sem apoio nenhum embaixo. Um prédio de 13 andares por dentro, com lajes, sustenta os dois braços em balanço. | Corte transversal do corpo (metade frontal some): vê-se a coluna oca com **13 lajes** empilhadas (números 1–13 sobem como elevador) e as duas vigas dos braços saindo sem apoio (orbit([0,24,0], 40, 0°, 4°)). Em "sem apoio" as vigas balançam levemente e a cota "28 m" aparece sobre o vazio (✖). Em "13 andares" as lajes acendem uma a uma (tick) subindo; em "balanço" as vigas ficam rígidas (verde ✔) e setas de força mostram o momento na raiz. Termina em orbit([1.8,25,1.0], 22, 30°, 10°). | cut (seção do corpo), floors ×13 (lajes), beams (2 vigas dos braços), forceArrows, dimLines. | `cut.reveal` 0→1 (0→s(1,5)) e 1→0 (end−s(1,0)→end); `beams.wobble` interpolate 0→1→0 (W(s5,6)="apoio"→+20→+40); `floors.light` interpolate 0→13 (W(s5,12)="13"→W(s5,13)+20) — pisos acesos = floor(valor); `beams.lock` spring 0→1 (W(s5,23)="balanço"→+20); `arrows.reveal` 0→1 (+10→+24). | ✖ 28 M SOBRE O VAZIO (entra W(s5,6)="apoio", sai W(s5,12)−3) → ✔ BRAÇOS EM BALANÇO (subtítulo "13 andares de lajes · cálculos de Caquot", entra W(s5,12)="13", sai end−4). Rótulos: "28 m" (W(s5,3)="28"→W(s5,12)); "ANDAR 1…13" (seguem as lajes, W(s5,12)→end−s(1)); "SEM APOIO" sob a viga (W(s5,6)→W(s5,12)); "BALANÇO" (W(s5,23)→end). Destaques: BRAÇOS, 28, METROS, APOIO, PRÉDIO, 13, ANDARES, DENTRO, LAJES, SUSTENTA, BALANÇO. |
| 00:53:15 – 01:04:00 | 1605 – 1920 | Tudo isso em andaimes, sobre um abismo de 700 metros. O mestre de obras morou cinco anos no topo. A estátua nasceu de cima para baixo. | O corte fecha; agora é o **exterior** da obra em andamento: andaimes de madeira e ferro envolvem a silhueta (orbit([0,25,0], 36, 28°, 6°)); operários em pontos do andaime (figuras laranja, 6–8); um guindaste de cabos ergue uma peça da túnica. Em "abismo" (W(s6,6)) a câmera inclina para baixo mostrando a encosta caindo até a baía (el 6°→−18°) e um indicador de profundidade "700 m". Em "morou" uma casinha de obra no platô acende a janela (noite breve → dia). Em "cima" a casca de concreto cresce **da cabeça para os pés** (inverso do vídeo 1). Termina em orbit([0,26,0], 44, 20°, 6°). | scaffold (postes + pranchas em 3 níveis), workers (8), crane (mastro, lança, cabo), cabin (casinha), shell (cresce de cima para baixo), mountain/city, rods não. | `scaffold.build` interpolate 0→1 (0→s(1,8)); `crane.lift` 0→1 (s(1,0)→W(s6,6)); `cam.tilt` → chave de câmera el 6°→−18° (W(s6,6)="abismo"→+24) e volta (+24→+40); `cabin.light` 0→1→0→1 (W(s6,14)="morou"→+10→+30→+40); `shell.build` interpolate 0→1 (W(s6,23)="cima"→end−8) — recorte por altura **descendo**; `scaffold.remove` 0→1 (end−20→end−4). | ❓ SOBRE O ABISMO (warning, icon "?", entra W(s6,6)="abismo", sai W(s6,14)−3) → ✔ DE CIMA PARA BAIXO (subtítulo "Heitor Levy · 5 anos morando no topo", entra W(s6,23)="cima", sai end−4). Rótulos: "700 m" na encosta (W(s6,8)="700"→W(s6,14)); "MESTRE DE OBRAS" na casinha (W(s6,14)→W(s6,23)); "CABEÇA PRIMEIRO · 1930" (W(s6,23)→end). Destaques: ANDAIMES, ABISMO, 700, METROS, MESTRE, OBRAS, MOROU, CINCO, ANOS, TOPO, NASCEU, CIMA, BAIXO. |
| 01:04:00 – 01:16:00 | 1920 – 2280 | Na inauguração, 12 de outubro de 1931, as luzes teriam sido acesas por um sinal de rádio vindo de Roma. Outros dizem: mau tempo, e foi aceso no Rio. | **Noite.** Céu azul-escuro com estrelas, cidade luzindo na baía, multidão de pontos na cidade (orbit([0,24,0], 46, 20°, 4°)). A estátua completa, em silhueta escura, com os refletores apagados. Em "12" um banner de data; em "sinal" um **mapa esquemático** surge na parte inferior: Roma → traços ciano atravessando o Atlântico → Rio, com um pulso a cada traço (3 traços de 5 s, acelerados); ao chegar, os refletores acendem (flash + brilho quente). Em "Outros" o mapa é cruzado por nuvens de chuva e um ✖ cético; o caminho do sinal se interrompe; os refletores **apagam e reacendem a partir do Rio** (um ponto na cidade pulsa). Badge duplo: duas versões. Termina em orbit([0,26,0], 40, 26°, 6°). | night (céu, estrelas, luzes da cidade), statue completa (mosaico escuro → iluminada), floodlights (4 refletores na base, cones de luz), mapRomaRio (2D: 2 pontos, arco pontilhado, pulsos), rainClouds (no mapa), dateBanner. | `night.amount` 0→1 (0→s(1,2)); `signal.progress` 0→1 (W(s7,14)→W(s7,14)+s(2,0)); `lights.on` 0→1 (W(s7,14)+s(2,0)→+6) com flash; `signal.break` 0→1 (W(s7,20)="Outros"→+12); `lights.on` 1→0→1 (W(s7,26)="Rio"−6→−2→+4); `final.glow` 0→1 (W(s7,26)+4→end). | ℹ 12 · 10 · 1931 (entra W(s7,2)="12", fica até end−6) → ✔ VERSÃO 1: SINAL DE ROMA (subtítulo "Marconi · 22h20 · via Coltano, Pisa", entra W(s7,14)="sinal", sai end−4) → ❓ VERSÃO 2: ACESO NO RIO (warning, icon "?", entra W(s7,20)="Outros", sai end−4). Rótulos: "ROMA" e "RIO" no mapa (W(s7,14)→end); "≈10.000 km" no arco (W(s7,14)+20→W(s7,20)); "REFLETORES" na base (W(s7,14)+s(2,0)→end). Destaques: INAUGURAÇÃO, 12, OUTUBRO, 1931, LUZES, RÁDIO, ROMA, OUTROS, MAL, TEMPO, RIO. |
| 01:16:00 – 01:30:00 | 2280 – 2700 | Hoje são 142 refletores de LED, controlados até por celular. Quase cem anos depois, o Cristo continua aceso. Agora você sabe como ele foi feito. | Mesma noite, agora **dia atual**: os 4 refletores antigos viram uma fileira de refletores LED (contagem animada 280 → 142 no rótulo, consumo "−68%"); um ícone de smartphone no canto pulsa e a luz da estátua muda de tom (branco → verde-amarelo breve → branco). Em "depois" a câmera recua (dolly-out) para o diorama inteiro iluminado, baía refletindo; em "você sabe" a estátua ganha brilho suave e os 6 ciclos passam como mini-ícones ✔ na lateral (quadrícula · 50 peças · negativo · balanço · andaimes · luz). Fade final nos últimos 18 frames. | ledRow (142 refletores esquemáticos = 24 instâncias), phone icon, statue iluminada (material emissive), cityReflex, summaryIcons (6), tudo persistente. | `led.count` interpolate 280→142 (W(s8,2)="142"→+20) mostrado no rótulo; `phone.pulse` interpolate 0→1→0 (W(s8,9)="celular"→+16→+32); `lights.tint` 0→1→0 (W(s8,9)+8→+16→+28); `cam.dolly` → chaves orbit([0,26,0], 40, 26°, 6°) → orbit([0,21,0], 64, 30°, 10°) em "depois" (W(s8,13)) → orbit([0,14,0], 108, 42°, 16°) em "você" (W(s8,18)); `final.glow` 0→1 (W(s8,20)="sabe"→+20); `summary.reveal` 0→6 (W(s8,20)→+36); `fade` 0→1 (end−18→end). | ℹ 142 REFLETORES LED (subtítulo "Eram 280 · −68% de consumo · 2022", entra W(s8,2)="142", sai W(s8,20)−4) → ✔ CONTINUA ACESO (large, entra W(s8,17)="aceso", fica até o fim). Rótulos: "280 → 142" (W(s8,2)→W(s8,9)); "CONTROLE REMOTO" no celular (W(s8,9)→W(s8,13)); "DESDE 1931" (W(s8,13)→end). Destaques: HOJE, 142, REFLETORES, LED, CELULAR, CEM, ANOS, CRISTO, CONTINUA, ACESO, AGORA, SABE, FEITO. |

## 3. Estrutura de State / Props para Remotion

- **Mesmo motor** do vídeo 1 (`producao/cristo-redentor/src/`): `utils/timing.ts` (cortes derivados da voz
  real), `utils/animation.ts` (`evaluateTrack`, `orbit`, `spring`/`interpolate` com frames locais),
  `utils/camera.ts` (pose esférica global), `data/scenes.ts` (contrato `ScenePlan`), `components/`
  (Mountain, Railway, City, Statue com shader de mosaico e recorte por altura, Storm, World),
  `scenes/common.tsx` (`useSceneClock`, rótulos de mundo, cotas), `TechnicalBadge`, `AnimatedCaptions`,
  `WorldLabel`, `Soundtrack`. O projeto do vídeo 2 é uma **cópia** em `producao/cristo-redentor-2/` com
  `SECONDS = 90`, `VO_KEYS = s1…s8`, `PLANNED_SECONDS = [12, 9, 11, 11, 10.5, 10.5, 12, 14]`.
- **Novas peças 3D/2D (Fase 2):** `ParisOffice` (quadro em quadro → tela cheia: mesa, `Model4m`, `Wires`,
  `GridPaper`), `HeadPieces` (cabeça 1 ↔ 50 blocos com `split`/`assemble`), `Vat` (tanque de argamassa +
  `Negative` + `Debris`), `Floors` (13 lajes, `light`), `Scaffold` + `Workers` + `Cabin`, `Night` (céu
  estrelado, luzes da cidade, `Floodlights` com cones), `SignalMap` (2D: Roma→Rio, pulsos, ruptura),
  `LedRow` + `PhoneIcon`, `SummaryIcons`. Recurso de corte do `Mountain` e o recorte por altura do
  `Shell` (agora **descendo**) são reutilizados.
- **Trilhas novas:** `office.zoom`, `wires.count`, `grid.reveal`, `grid.scale`, `head.appear/slide/split/
  assemble`, `vat.fill`, `block.dip/lift`, `dial.turn`, `debris.burst`, `negative.reveal`, `pour.progress`,
  `beams.wobble/lock`, `floors.light`, `arrows.reveal`, `scaffold.build/remove`, `crane.lift`, `cabin.light`,
  `night.amount`, `lights.on/tint`, `signal.progress/break`, `led.count`, `phone.pulse`, `final.glow`,
  `summary.reveal`, `fade`.
- **Continuidade de estado entre cenas** (o mundo nunca é desmontado): `ghost` 1 na s1, fade na s3;
  `skeleton` presente da s3 em diante; `shell.build` 0 até s6 (cresce de cima para baixo) e 1 depois;
  `night.amount` 0 até s7, 1 na s7–s8 (s8 = "noite de hoje"); `lights.on` 0 → 1 na s7, 1 na s8.
- **Pose de câmera:** a última chave de cada cena é a primeira da seguinte (já validado pelo
  `validate_plan.py`: continuidade, ordem, trilhas dentro da cena).

## 4. Áudio e montagem

**Narração integral (210 palavras; 140 wpm nominais em 90 s; fala bruta estimada em ~100 s pela voz real →
compressão de pausas + atempo ≤ 1,12 → ~85 s, mais 0,45 s de abertura, 7 pausas de 0,45 s e ≥ 0,5 s de
respiro final):**

Você tem que fazer uma estátua de 30 metros. Mas o escultor está em Paris, e nunca vai pisar no Rio. Como
ele esculpe algo que não vai ver pronto? A resposta: um modelo de gesso de 4 metros, coberto de arames.
Cada arame virou um desenho quadriculado, ampliado quase oito vezes. Só que a cabeça tinha 3 metros e meio e
pesava 30 toneladas. Não subia inteira. Então veio em 50 peças numeradas, remontada lá em cima.
E como transformar gesso em concreto no topo de um morro? Cada peça entrou numa piscina de argamassa.
Secou, quebrou-se o gesso, e o molde ficou pronto. Faltavam os braços: 28 metros, sem apoio nenhum embaixo.
Um prédio de 13 andares por dentro, com lajes, sustenta os dois braços em balanço. Tudo isso em andaimes,
sobre um abismo de 700 metros. O mestre de obras morou cinco anos no topo. A estátua nasceu de cima para
baixo. Na inauguração, 12 de outubro de 1931, as luzes teriam sido acesas por um sinal de rádio vindo de
Roma. Outros dizem: mau tempo, e foi aceso no Rio. Hoje são 142 refletores de LED, controlados até por
celular. Quase cem anos depois, o Cristo continua aceso. Agora você sabe como ele foi feito.

- **Intenção de voz:** informal, ágil; "teriam sido" em tom de dúvida; "Outros dizem" com leveIronia.
  Provedor: síntese pt-BR do ambiente, voz `voice-00` (mesma do vídeo 1). Não ouço o resultado — reporto
  só durações medidas.
- **Tempos por palavra:** clips por oração, medição, distribuição por sílabas (como no vídeo 1;
  `scripts/prepare_vo_local.py`). Regra de rate ≤ 1,12 (roteiro §4 do vídeo 1, mantida): se a fala não
  couber, corto "Cada arame virou um desenho quadriculado" → "Cada arame virou uma quadrícula" e "com
  lajes" (≈ −8 palavras) **antes** de passar de 1,12 — mudança de conteúdo sujeita a nova aprovação.
- **Efeitos (`scripts/sfx.py`, já existentes; `status: planned`):** whoosh-soft ×8 (entradas de cena);
  badge ×10; tick ×24 em `wires.count`; shimmer ×2 (quadrícula encaixa, cabeça montada); clunk ×2 (caixas
  na estação); clank ×3 (peças encaixando); rumble-soft + fill (piscina de argamassa); crumble ×2 (gesso
  quebra); thud (negativo no topo); tick ×13 (lajes acendendo); pressure → hydraulic (balanço trava);
  rack ×4 + whoosh-big (andaimes/guindaste); wind (abismo); click (janela acende); **radio-beep** (novo
  timbre: 3 bipes curtos de 5 s acelerados para ~0,6 s) + thunder + zap (sinal interrompido) + **power-hum**
  (novo: zumbido grave subindo ao acender) + ding ×2 (refletores) + final (fecho).
- **Trilha (`scripts/music.py`, 90 s, 96 bpm, Fá maior → menor na s7):** s1 pad + motivo de pergunta;
  s2 marimba em arpejo "de oficina" + tique-taque; s3 baixo pulsante (peso da cabeça) + sinos no
  encaixe;  s4 groove leve (ofício); s5 drone tenso → acorde de resolução em "balanço"; s6 tema
  ascendente (montagem de cima para baixo) com percussão de obra; s7 **noite**: pad menor, quase só
  isso; bipes; swell e acorde maior quente ao acender; s8 tema completo em maior, acorde final longo.
- **Legendas:** blocos ≤ 17 caracteres, 66 px, 900, palavra falada em destaque; palavras-chave coloridas
  (números amarelo; PARIS/GESSO creme; CONCRETO/BALANÇO/NEGATIVO verde; RÁDIO/ROMA/RIO ciano;
  NÃO SUBIA/MAU TEMPO vermelho; LED/142 amarelo).

## 5. Critérios de aceite e notas de verificação

Checklist: gancho (ação + promessa nos 2 primeiros segundos, silhueta no frame 0, pergunta em W(s1,18))
✔; cadeia causal em 6 ciclos problema → solução (distância → modelo/quadrícula; peso → 50 peças; gesso →
negativo; braços sem apoio → balanço/13 lajes; abismo → andaimes/de cima para baixo; acender à distância →
rádio, com a dúvida) ✔; explicação antes do nome técnico ("balanço" só depois do braço sem apoio; "negativo"
só depois da argamassa secar) ✔; sistema visual persistente e conclusão com o monumento completo aceso ✔;
8 planos de 9–14 s somando 2700 ✔; narração de 210 palavras compatível com 90 s a ≤ 1,12 ✔ (estimativa;
confirmar com o TTS); `scene-plan.ts` consistente com a tabela (ids, ordem, timing, índices de palavra,
badges ≤ 24 chars, legendas ≤ 17) — verificar com `validate_plan.py` ✔; visual esquemático declarado
(mapa Roma→Rio, escala do morro, 50 blocos com 3 números legíveis) ✔.

**Rigor:** a história do acendimento por Marconi tem **duas versões** em fontes secundárias; o vídeo
apresenta as duas, sem decidir. "Teriam sido" na narração. Números usados só os que aparecem em ≥ 2 fontes
(4 m, ×~8, 3,75 m/30 t, 50 peças, 28 m, 13 andares, 700 m, 12/10/1931, 142/280, −68%). Não usados por
divergirem: peso total (635 vs 1.145 t), distância Roma–Rio (8.000 vs 9.000 vs 10.000 km → só "≈10.000 km"
no rótulo, com ≈), horário exato (22:20 só na versão italiana).

**Fontes consultadas (secundárias; nenhum arquivo primário acessado):**
- G1 (11/10/2021) "Como o Cristo foi construído?" — modelo de 4 m, arames/quadrículas, cabeça e mãos em
  tamanho real em ~50 caixas, "piscina" de argamassa em São Gonçalo, 4 vigas na rocha dinamitada, 13
  "andares", braços em balanço, Caquot, triângulos 3 mm × 4 cm colados por mulheres no Largo do Machado,
  Landowski nunca pisou no RJ. https://g1.globo.com/rj/rio-de-janeiro/noticia/2021/10/11/como-o-cristo-foi-construido.ghtml
- Superinteressante — cabeça em 50 peças, mãos 3,2 m, andaimes de madeira e ferro, cabos e roldanas,
  primeira parte pronta foi a cabeça (de cima para baixo). https://super.abril.com.br/mundo-estranho/como-foi-construido-o-cristo-redentor/
- Travessa Rio — Heitor Levy morou 5 anos no topo; pedra-sabão 3 cm; base 15 m; sem acidentes.
  https://travessario.wordpress.com/roteiros-sugeridos/cristo-redentor/
- Arquitetura do Impossível (2026, em inglês, com fontes do Santuário e Agência Brasil) — cabeça 3,75 m /
  30 t, mãos 3,20 m, 50 partes numeradas, cabeça montada em 10/06/1930, 12 plataformas internas,
  operários em andaimes sobre o precipício, concreto dosado no alto. https://arquiteturadoimpossivel.com/en/obras/cristo-redentor.html
- Ministério da Cultura (Itália) e Rai Cultura (2021) — versão oficial: 12/10/1931, 22:20, Via Condotti
  (Roma) → estação de Coltano (Pisa) → Rio; sinal de 3 traços de 5 s; "cerca de 8.000/9.000 km".
  https://cultura.gov.it/marconi90anniversariocristoredentore · https://www.raicultura.it/storia/articoli/2021/10/Guglielmo-Marconi-61362511-d3e7-4c78-9cc7-ca83041863f2.html
- O Homem Horizontal (blog, 2012) — versão alternativa: mau tempo impediu o sinal; acendimento no Rio;
  presença de Getúlio Vargas e cardeal Leme. https://ohomemhorizontal.blogspot.com/2009/10/cristo-redentor-quem-iluminou.html
- Agência Brasil (17/03/2022) e O Globo (conteúdo de marca Enel) — nova iluminação LED: 280 → 142
  refletores, 9.900 W, −68%, controle por smartphone. https://agenciabrasil.ebc.com.br/geral/noticia/2022-03/rio-monumento-do-cristo-recebe-nova-iluminacao
- Prefeitura do Rio / Rioluz (2014) — 300 projetores LED desde 2011, acendimento por tablet (contexto).
  http://www.rio.rj.gov.br/web/guest/exibeconteudo?id=4758140

**Riscos:** (1) voz real mais lenta que o planejado — mitigado pelo texto curto (210 palavras); (2) cena 7
tem muitos elementos 2D (mapa + badges duplos + rótulos) — risco de poluição; mitigação: mapa só na metade
inferior da área segura, badges empilhados no topo, rótulos limitados a 3; (3) "noite" exige material
emissivo + luzes pontuais — verificar custo de render (SwiftShader, ~0,6 s/frame no vídeo 1); (4) 50 blocos
numerados: usar InstancedMesh e só 3 tags de texto.
