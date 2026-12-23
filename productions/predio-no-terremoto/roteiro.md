# Roteiro — Por que o prédio não cai no terremoto (versão 1.0)

> **Status:** AGUARDANDO APROVAÇÃO — implementação e renderização não iniciadas.
> **Formato:** 1080×1920 (9:16 vertical), 30 fps, 115 s (3450 frames, de 0 a 3449).
> **Timestamps:** MM:SS:FF (FF de 00 a 29). **Frames:** intervalos semiabertos [início, fim) — o frame final de uma cena é o primeiro da próxima; começa em 0, sem lacunas nem sobreposições.
> **Plano de dados:** `scene-plan.ts` (nesta pasta), com os mesmos tipos do contrato da skill.

## 1. Briefing de produção

- **Tema:** por que um prédio resiste a um terremoto — e o que acontece com quem não se prepara.
- **Recorte técnico:** um único diorama 3D low-poly (um quarteirão em corte, com a camada mole do antigo leito de lago visível), com 10 cenas e um ciclo problema → solução: o prédio de tijolo balança e desaba na cena de abertura; a solução é construída em etapas — ductilidade, parede de cisalhamento e contraventamento em X, amortecedores, isolamento de base e fosso sísmico — e testada no mesmo tremor final.
- **Público:** leigo, assistindo no celular (Shorts/Reels).
- **Objetivo educativo:** explicar que o terremoto empurra de lado (inércia), que solo mole amplifica o tranco (caso da Cidade do México em 1985), o que é ductilidade, como paredes de cisalhamento, X e núcleo seguram o empurrão, como amortecedores e isoladores de base dissipam a energia, o que é o fosso sísmico — e fechar com o Brasil (NBR 15421) e a mensagem "terremoto não se prevê: se projeta".
- **Duração:** 115 s, 10 cenas (11.9, 12.6, 11.0, 11.0, 12.4, 10.2, 11.2, 12.3, 13.9 e 8.5 s), 237 palavras de narração. O ritmo segue a voz aprovada no vídeo anterior: com a estimativa calibrada (0,0947 s/letra + 0,833 s por pausa), a fala mais apertada fica com 0,48 s de folga.
- **Tom:** didático e direto, uma ideia por cena, nome técnico sempre depois da explicação.
- **Direção de arte:** 3D low-poly com materiais foscos (`flatShading`), céu claro, solo em corte com a camada mole destacada em âmbar, badges vermelhos para o problema, verdes para a solução, azul para informação e amarelo para pergunta; legendas palavra a palavra com a palavra falada em destaque e palavras-chave em ciano.
- **Voz planejada:** `voice-00` (a mesma escolhida pelo usuário no vídeo "construir no morro"; Piper foi rejeitado por erros de português). Nenhum serviço pago será usado sem autorização.
- **Premissas do desenho (escala de referência: 1 u3d ≈ 3,5 m):** o terreno é plano e fica em corte no plano frontal; a camada mole (antigo leito de lago) tem 1,8 u3d (≈6,3 m) sobre a camada firme (1,6 u3d ≈ 5,6 m) e a rocha. O prédio antigo tem 5 pavimentos de 0,62 u3d (≈2,2 m cada) com fundação rasa; o moderno tem 6 pavimentos de 0,66 u3d (≈2,3 m cada), laje de fundação e mancais isoladores de 0,22 u3d (≈0,77 m), com folga perimetral (fosso) de 0,24 u3d (≈0,84 m). As medidas são do desenho, não recomendação de obra — ver "Premissas e limitações" no item 5.

## 2. Tabela cronológica completa

| Timestamp (Início - Fim) | Quadro (Frame Inicial - Final a 30 fps) | Narração (Locução TTS) | Descrição da Cena & Câmera | Props & Elementos 3D/2D | Animações & Transições (Remotion Props / Spring / Interpolate) | Badges & Textos (Highlights) |
| --- | --- | --- | --- | --- | --- | --- |
| 00:00:00 - 00:11:27 | 0 - 357 | Um terremoto não derruba o prédio pelo peso: ele empurra de lado. O chão corre, o topo fica parado, e a estrutura inteira sente o tranco. | O tremor começa em "empurra" (quake.amp 0→1): o solo oscila e setas de inércia mostram o topo ficando para trás enquanto a base acompanha o chão — o prédio balança lateralmente. Badge amarelo EMPURRO DE LADO. As frentes de onda ficam visíveis no subsolo.<br>Câmera: frame local 0: alvo [-0.5, 1.2, 0.4], distância 24, azimute 26°, elevação 13°<br>frame local 125: alvo [-1.6, 1.5, 0.8], distância 16, azimute 20°, elevação 10° (soft)<br>frame local 357: alvo [-2.3, 1.6, 0.9], distância 13.5, azimute 16°, elevação 9° (linear) | Solo em corte (asfalto, camada mole, camada firme, rocha); frentes de onda sísmicas; prédio antigo de 5 pavimentos em pé; setas de inércia (ausentes → acesas apontando o atraso do topo). | `quake.amp` de 0 a 1 (0-1), interpolate out, frames locais 117–135<br>`inertia.arrows` de 0 a 1 (0-1), spring, damping 11, frames locais 229–257 | EMPURRO DE LADO (warning + subtítulo "O sismo não empurra pra baixo"), frames locais 125–357<br>Legenda: Blocos provisórios; palavras-chave em ciano: PESO, LADO, CHÃO, TOPO, TRANCANCO. |
| 00:11:27 - 00:24:15 | 357 - 735 | Quanto mais alto, mais o prédio chicoteia. E se o solo for mole, como leito de lago, o tranco cresce. Foi o caso da Cidade do México, em 1985. | Em "mole" a camada do antigo leito de lago acende em destaque (softSoil.glow) e as ondas ganham força (waves.show). Em "cresce" as ondas amplificam e o prédio chicoteia; em "México" entra o rumo forte do caso de 1985. Badges: SOLO MOLE CRESCE (vermelho) e RESSONÂNCIA (azul).<br>Câmera: frame local 0: alvo [-2.3, 1.6, 0.9], distância 13.5, azimute 16°, elevação 9°<br>frame local 161: alvo [-2.4, -0.6, 1.5], distância 12, azimute 10°, elevação 3° (soft)<br>frame local 218: alvo [-2.4, 1.8, 1.0], distância 12.5, azimute 14°, elevação 12° (soft)<br>frame local 378: alvo [-2.5, 1.4, 1.1], distância 12, azimute 18°, elevação 9° (linear) | Solo em corte com a camada mole destacada; ondas ativas; prédio antigo balançando cada vez mais (amplificação); setas de inércia maiores. | `softSoil.glow` de 0 a 1 (0-1), interpolate out, frames locais 157–177<br>`softSoil.glow` de 1 a 0.35 (0-1), interpolate inOut, frames locais 249–370<br>`waves.show` de 0 a 1 (0-1), interpolate out, frames locais 153–173<br>`inertia.arrows` de 1 a 1.35 (0-1), interpolate inOut, frames locais 73–97 | SOLO MOLE CRESCE (negative + subtítulo "O leito do lago amplifica o tranco"), frames locais 161–239<br>RESSONÂNCIA (info + subtítulo "Solo e prédio no mesmo ritmo"), frames locais 235–378<br>Legenda: Blocos provisórios; palavras-chave: CHICOTEIA, MOLE, LAGO, TRANCANCO, MÉXICO, 1985. |
| 00:24:15 - 00:35:15 | 735 - 1065 | O prédio de tijolo não aguenta: ele é frágil, racha de forma bruta e desaba. Falta nele a capacidade de se dobrar sem quebrar. | Em "frágil" aparece o badge vermelho TIJOLO É FRÁGIL; em "racha" as fissuras abrem na fachada (old.crack) e em "desaba" os pavimentos despencam em efeito sanfona até virar ruína (old.collapse). As setas de inércia somem e o tremor cai a zero no fim da cena.<br>Câmera: frame local 0: alvo [-2.5, 1.4, 1.1], distância 12, azimute 18°, elevação 9°<br>frame local 107: alvo [-3.6, 1.5, 1.6], distância 12.5, azimute 34°, elevação 10° (soft)<br>frame local 167: alvo [-3.2, 0.8, 1.8], distância 13.5, azimute 30°, elevação 8° (soft)<br>frame local 330: alvo [-2.6, 0.9, 1.6], distância 14, azimute 26°, elevação 9° (linear) | Prédio de tijolo (em pé → fissurado → ruína); setas de inércia (acesas → apagadas); ondas no subsolo permanecem. | `inertia.arrows` de 1.35 a 0 (0-1), interpolate inOut, frames locais 0–21<br>`old.crack` de 0 a 1 (0-1), interpolate out, frames locais 103–127<br>`old.collapse` de 0 a 1 (0-1), interpolate in, frames locais 157–193<br>`quake.amp` de 1 a 0 (0-1), interpolate inOut, frames locais 316–330 | TIJOLO É FRÁGIL (negative + subtítulo "Racha de forma bruta e desaba"), frames locais 90–330<br>Legenda: Blocos provisórios; palavras-chave: FRÁGIL, RACHA, BRUTA, DESABA, DOBRAR, QUEBRAR. |
| 00:35:15 - 00:46:15 | 1065 - 1395 | Aí entra a ductilidade. O aço dentro do concreto estica, cede e volta. O prédio balança, racha um pouco, mas não cai. | No lote vazio o pórtico de 6 pavimentos monta por partes: colunas em "aço" (new.columns), vigas em "concreto" (new.beams) e lajes em "volta" (new.slabs). Tremor curto em "balança" com brilho do aço (ductile.glow): o prédio flexiona, racha um pouco e não cai. Badge azul DUCTILIDADE.<br>Câmera: frame local 0: alvo [-2.6, 0.9, 1.6], distância 14, azimute 26°, elevação 9°<br>frame local 31: alvo [1.9, 1.6, 1.1], distância 13, azimute 16°, elevação 9° (soft)<br>frame local 217: alvo [2.0, 1.9, 1.0], distância 11.5, azimute 14°, elevação 8° (soft)<br>frame local 330: alvo [2.0, 2.0, 1.1], distância 11.8, azimute 15°, elevação 8° (linear) | Lote vazio → pórtico de concreto com aço; ruína do prédio antigo ao lado; brilho do aço durante a flexão. | `new.columns` de 0 a 1 (0-1), spring, damping 12, frames locais 90–120<br>`new.beams` de 0 a 1 (0-1), spring, damping 12, frames locais 121–147<br>`new.slabs` de 0 a 1 (0-1), spring, damping 12, frames locais 175–199<br>`quake.amp` de 0 a 0.4 (0-1), interpolate out, frames locais 230–246<br>`ductile.glow` de 0 a 1 (0-1), interpolate out, frames locais 230–248<br>`ductile.glow` de 1 a 0 (0-1), interpolate inOut, frames locais 313–324<br>`quake.amp` de 0.4 a 0 (0-1), interpolate inOut, frames locais 313–324 | DUCTILIDADE (info + subtítulo "Deforma, mas não quebra"), frames locais 31–330<br>Legenda: Blocos provisórios; palavras-chave: DUCTILIDADE, AÇO, ESTICA, CEDE, NÃO CAI. |
| 00:46:15 - 00:58:27 | 1395 - 1767 | Para não virar tabuleiro, ele ganha parede de cisalhamento e contraventamento em X. As diagonais prendem o quadro; o núcleo segura o centro. | Em "parede" a parede de cisalhamento surge no vão esquerdo (wall.show); em "contraventamento" as diagonais em X preenchem os demais vãoos (braces.show); em "núcleo" o núcleo central acende (core.show). Tremor leve durante as diagonais prova o conjunto. Badges azuis PAREDE DE CISALHAMENTO e CONTRAVENTAMENTO.<br>Câmera: frame local 0: alvo [2.0, 2.0, 1.1], distância 11.8, azimute 15°, elevação 8°<br>frame local 150: alvo [1.4, 2.3, 1.5], distância 12, azimute 8°, elevação 9° (soft)<br>frame local 303: alvo [2.4, 2.4, 1.2], distância 10.5, azimute 22°, elevação 7° (soft)<br>frame local 372: alvo [2.3, 2.3, 1.3], distância 10.8, azimute 20°, elevação 7° (linear) | Pórtico → com parede de cisalhamento, X e núcleo; tremor leve; rótulo do X. | `wall.show` de 0 a 1 (0-1), spring, damping 12, frames locais 90–116<br>`braces.show` de 0 a 1 (0-1), spring, damping 11, frames locais 150–178<br>`core.show` de 0 a 1 (0-1), spring, damping 12, frames locais 303–329<br>`quake.amp` de 0 a 0.35 (0-1), interpolate out, frames locais 223–243<br>`quake.amp` de 0.35 a 0 (0-1), interpolate inOut, frames locais 348–364 | PAREDE DE CISALHAMENTO (info + subtítulo "Segura o empurrão lateral"), frames locais 90–149<br>CONTRAVENTAMENTO (info + subtítulo "As diagonais prendem o quadro"), frames locais 150–372<br>Legenda: Blocos provisórios; palavras-chave: PAREDE, X, DIAGONAIS, QUADRO, NÚCLEO, CENTRO. |
| 00:58:27 - 01:09:03 | 1767 - 2073 | Sobra energia? Os amortecedores pegam: pistões de óleo viram o balanço em calor, igual ao amortecedor do carro. | Em "amortecedores" as diagonais com pistões de óleo aparecem nos três pavimentos superiores (dampers.show). Tremor médio comprime os pistões; em "calor" o brilho vermelho (damper.heat) mostra a dissipação. O tremor cai no fim. Badge azul AMORTECEDOR.<br>Câmera: frame local 0: alvo [2.3, 2.3, 1.3], distância 10.8, azimute 20°, elevação 7°<br>frame local 73: alvo [2.9, 2.6, 1.0], distância 8.5, azimute 26°, elevação 5° (soft)<br>frame local 203: alvo [3.0, 2.7, 0.9], distância 7.6, azimute 28°, elevação 4° (soft)<br>frame local 306: alvo [2.9, 2.6, 1.0], distância 8.0, azimute 26°, elevação 5° (linear) | Pórtico com amortecedores viscosos nos pavimentos 3–5; brilho de calor nos pistões; ruína ao lado. | `dampers.show` de 0 a 1 (0-1), spring, damping 11, frames locais 73–99<br>`quake.amp` de 0 a 0.5 (0-1), interpolate out, frames locais 69–87<br>`damper.heat` de 0 a 1 (0-1), interpolate out, frames locais 197–219<br>`quake.amp` de 0.5 a 0 (0-1), interpolate inOut, frames locais 280–300<br>`damper.heat` de 1 a 0.3 (0-1), interpolate inOut, frames locais 280–300 | AMORTECEDOR (info + subtítulo "Balanço vira calor"), frames locais 73–306<br>Legenda: Blocos provisórios; palavras-chave: ENERGIA, AMORTECEDORES, PISTÕES, CALOR, CARRO. |
| 01:09:03 - 01:20:09 | 2073 - 2409 | O pulo do gato é isolar a base. Mancais de borracha, aço e chumbo ficam entre a fundação e o prédio: o chão corre, o prédio desliza. | Em "isolar" a laje de fundação se afasta e os mancais isoladores montam entre fundação e colunas (isolators.show): camadas de borracha e aço com núcleo de chumbo. Tremor forte em "chão": o solo corre e o prédio desliza desacoplado do chão. Badge azul ISOLAMENTO DE BASE.<br>Câmera: frame local 0: alvo [2.9, 2.6, 1.0], distância 8.0, azimute 26°, elevação 5°<br>frame local 42: alvo [2.1, 0.15, 1.3], distância 8.5, azimute 16°, elevação 5° (soft)<br>frame local 255: alvo [2.0, 0.0, 1.4], distância 7.2, azimute 12°, elevação 3° (soft)<br>frame local 336: alvo [2.0, 0.1, 1.4], distância 7.6, azimute 14°, elevação 4° (linear) | Laje de fundação e mancais LRB (camadas borracha/aço, núcleo de chumbo); tremor forte; prédio deslizando sobre a base. | `isolators.show` de 0 a 1 (0-1), spring, damping 12, frames locais 42–74<br>`quake.amp` de 0 a 0.7 (0-1), interpolate out, frames locais 249–269<br>`quake.amp` de 0.7 a 0 (0-1), interpolate inOut, frames locais 324–336 | ISOLAMENTO DE BASE (info + subtítulo "O chão corre, o prédio desliza"), frames locais 42–336<br>Legenda: Blocos provisórios; palavras-chave: PULO, ISOLAR, BASE, MANCAIS, CHUMBO, DESLIZA. |
| 01:20:09 - 01:32:18 | 2409 - 2778 | Em volta, o fosso sísmico dá folga para não bater no vizinho. No terremoto de Northridge, o hospital sobre isoladores continuou atendendo. | Em "fosso" a folga perimetral é marcada ao redor da laje (fosso.mark) — badge verde FOSSO SÍSMICO. Em "Northridge" tremor de teste (quake.amp 0→0,6): o prédio isolado segue estável e a ruína fica ao lado — badge verde CONTINUOU ATENDENDO. Os rótulos das partes começam a acender.<br>Câmera: frame local 0: alvo [2.0, 0.1, 1.4], distância 7.6, azimute 14°, elevação 4°<br>frame local 31: alvo [2.0, 0.6, 1.6], distância 11, azimute 18°, elevação 7° (soft)<br>frame local 175: alvo [-0.2, 1.5, 1.2], distância 21, azimute 24°, elevação 12° (soft)<br>frame local 369: alvo [-0.3, 1.4, 1.2], distância 20.5, azimute 23°, elevação 11° (linear) | Fosso sísmico marcado ao redor da laje; prédio isolado estável durante o tremor; ruína do prédio antigo; rótulos 2D acendendo. | `fosso.mark` de 0 a 1 (0-1), spring, damping 12, frames locais 31–57<br>`quake.amp` de 0 a 0.6 (0-1), interpolate out, frames locais 169–191<br>`quake.amp` de 0.6 a 0 (0-1), interpolate inOut, frames locais 355–369 | FOSSO SÍSMICO (positive + subtítulo "Folga para não bater no vizinho"), frames locais 31–124<br>CONTINUOU ATENDENDO (positive + subtítulo "Hospital sobre isoladores, em Northridge"), frames locais 303–369<br>Legenda: Blocos provisórios; palavras-chave: FOSSO, FOLGA, VIZINHO, NORTHRIDGE, HOSPITAL, ATENDENDO. |
| 01:32:18 - 01:46:15 | 2778 - 3195 | No Brasil, a NBR 15421 divide o país em cinco zonas: quase tudo é zona 0. O risco é baixo, mas projeto sério não se ignora. Terremoto não se prevê: se projeta. | Badge azul NBR 15421 durante a parte do Brasil. Em "Terremoto" entra o tremor final forte (quake.amp 0→1): o prédio moderno desliza sobre os isoladores enquanto a ruína permanece — "terremoto não se prevê: se projeta". Badge verde grande PRÉDIO SEGURO e rótulos finais acesos (final.labels).<br>Câmera: frame local 0: alvo [-0.3, 1.4, 1.2], distância 20.5, azimute 23°, elevação 11°<br>frame local 34: alvo [0, 1.3, 0.6], distância 22, azimute 28°, elevação 14° (soft)<br>frame local 322: alvo [0, 1.2, 0.5], distância 23, azimute 31°, elevação 15° (soft)<br>frame local 417: alvo [0, 1.1, 0.5], distância 23.5, azimute 33°, elevação 15° (linear) | Quarteirão inteiro com rótulos acesos; tremor final; prédio isolado deslizando; ruína estática como lembrete. | `quake.amp` de 0 a 1 (0-1), interpolate out, frames locais 314–338<br>`final.labels` de 0 a 1 (0-1), spring, damping 12, frames locais 382–412<br>`quake.amp` de 1 a 0 (0-1), interpolate inOut, frames locais 401–417 | NBR 15421 (info + subtítulo "Cinco zonas; quase tudo é zona 0"), frames locais 34–280<br>PRÉDIO SEGURO (positive + subtítulo "Do projeto, não da sorte" (grande)), frames locais 322–417<br>Legenda: Blocos provisórios; palavras-chave: NBR, ZONA, RISCO, TERREMOTO, PREVÊ, PROJETA. |
| 01:46:15 - 01:55:00 | 3195 - 3450 | É assim que o prédio resiste ao terremoto. Gostou? Comenta 10 pro próximo vídeo! | Plano final do quarteirão com todos os rótulos e o prédio isolado em evidência; fade preto no fim. As legendas fecham com o CTA palavra a palavra: "É ASSIM QUE O PRÉDIO RESISTE. GOSTOU? COMENTA 10 PRÓXIMO VÍDEO!"<br>Câmera: frame local 0: alvo [0, 1.1, 0.5], distância 23.5, azimute 33°, elevação 15°<br>frame local 255: alvo [0.3, 1.3, 0.8], distância 21, azimute 37°, elevação 14° (soft) | Cena final congelada com rótulos; fade de encerramento. | `fade` de 0 a 1 (0-1), interpolate in, frames locais 233–255 | <br>Legenda: Blocos CTA palavra a palavra; palavras-chave: COMENTA, 10, PRÓXIMO. |

## 3. Estrutura de State / Props para Remotion

O contrato de dados está em `scene-plan.ts` (nesta pasta) e segue `references/scene-plan-contract.md` da skill: `VideoConfig` (width 1080, height 1920, fps 30, durationInFrames 3450, theme "low-poly-3d-terremoto", language "pt-BR") e `ScenePlan` (id, startFrame, durationInFrames, voKey, narration, camera com chaves, objects com ids estáveis, animations com alvo "objeto.propriedade" e unidade, badges problem/solution/neutral, highlights, captions provisórias e audioCues com status). Na Fase 2, o arquivo vira `src/data/scenes.ts` sem tradução de formato: o bloco de tempo passa a ser importado de `utils/timing.ts` e `utils/animation.ts`, e os cortes passam a ser derivados da duração real da narração.

- **Linha do tempo determinística:** tudo é função pura do frame atual — sem timers, `Date.now`, efeitos que incrementam estado ou `Math.random` não semeado (o Remotion `random(seed)` é usado onde há aleatoriedade). Dentro de cada `Sequence`, os componentes usam frames locais.
- **Camada 3D:** `@remotion/three` + Three.js/React Three Fiber, um único `World` persistente; cada objeto lê o seu estado de `evaluateTrack(scenes, "alvo.propriedade", frameGlobal)`. Câmera única com poses-chave em coordenadas orbitais (alvo, distância, azimute, elevação), interpoladas entre chaves. A chave final de cada cena é idêntica à primeira da seguinte (pose `SH.a`…`SH.i`), verificado na importação.
- **Camada 2D:** badges, legendas e rótulos ancorados a pontos 3D (projetados com a mesma pose da câmera do frame). Não é 2.5D: o mundo é 3D real.
- **Unidades das trilhas:** `u3d` (unidades do mundo 3D), `deg`, `0-1` (progresso). Frames de câmera, animações, badges, legendas e áudio são locais à cena; `startFrame` é global.
- **Âncoras de palavra:** `W("s7", 5, "isolar")` = frame local em que a palavra "isolar" da fala s7 começa (estimativa calibrada com as 10 falas medidas da voz `voice-00` no vídeo "construir no morro": 0,0947 s por letra + 0,833 s após pontuação final). O `expected` protege contra mudança de texto: se a palavra não for a esperada, o plano lança erro ao importar. Depois do TTS real, as âncoras passam a ler os tempos medidos de `vo.json`.
- **Trilhas persistentes entre cenas:** `quake.amp` (0–1) é o tremor global — sobe na cena 1, cai após o desabamento, dá pulos demonstrativos nas cenas 4–7, e sobe a 1 no teste final da cena 9. `waves.show` e `old.crack`/`old.collapse` permanecem; os demais (`new.columns`, `braces.show`, `dampers.show`, `isolators.show`, `fosso.mark`, `final.labels`) acendem uma vez e ficam.

## 4. Áudio e montagem

### Narração integral (idêntica à tabela)

**s1** (26 palavras): Um terremoto não derruba o prédio pelo peso: ele empurra de lado. O chão corre, o topo fica parado, e a estrutura inteira sente o tranco.

**s2** (29 palavras): Quanto mais alto, mais o prédio chicoteia. E se o solo for mole, como leito de lago, o tranco cresce. Foi o caso da Cidade do México, em 1985.

**s3** (24 palavras): O prédio de tijolo não aguenta: ele é frágil, racha de forma bruta e desaba. Falta nele a capacidade de se dobrar sem quebrar.

**s4** (22 palavras): Aí entra a ductilidade. O aço dentro do concreto estica, cede e volta. O prédio balança, racha um pouco, mas não cai.

**s5** (23 palavras): Para não virar tabuleiro, ele ganha parede de cisalhamento e contraventamento em X. As diagonais prendem o quadro; o núcleo segura o centro.

**s6** (18 palavras): Sobra energia? Os amortecedores pegam: pistões de óleo viram o balanço em calor, igual ao amortecedor do carro.

**s7** (27 palavras): O pulo do gato é isolar a base. Mancais de borracha, aço e chumbo ficam entre a fundação e o prédio: o chão corre, o prédio desliza.

**s8** (22 palavras): Em volta, o fosso sísmico dá folga para não bater no vizinho. No terremoto de Northridge, o hospital sobre isoladores continuou atendendo.

**s9** (32 palavras): No Brasil, a NBR 15421 divide o país em cinco zonas: quase tudo é zona 0. O risco é baixo, mas projeto sério não se ignora. Terremoto não se prevê: se projeta.

**s10** (14 palavras): É assim que o prédio resiste ao terremoto. Gostou? Comenta 10 pro próximo vídeo!

**Total: 237 palavras.** Duração estimada da fala: 94,7 ms por letra + 0,833 s após cada pontuação final dentro da fala (calibração da voz `voice-00` no vídeo "construir no morro"). Com essa estimativa, a folga mínima no fim de uma cena é de 0,48 s (s1) e a média fica em 0,54 s. Depois do TTS, os cortes são derivados da voz real: cada fala começa 0,25 s após o corte da sua cena (a primeira, 0,45 s após o som de abertura) e as falas se encadeiam com pausas de 0,5–0,7 s; se a narração não couber em 115 s, o texto é encurtado antes de acelerar a voz.

### Voz

`voice-00` — a voz escolhida pelo usuário no vídeo "construir no morro" (Piper foi rejeitado por erros de português). Intenção: leitura didática, frases curtas, pausas nas vírgulas e pontos. Nenhum serviço pago sem autorização explícita.

### Efeitos (sintetizados por código, sem direitos de terceiros)

whoosh-soft (s1, frame local 0, vol 0.3)
rumble-soft (s1, frame local 119, vol 0.32)
badge (s1, frame local 125, vol 0.28)
tick (s1, frame local 190, vol 0.18)
pressure (s1, frame local 229, vol 0.24)
thud (s1, frame local 326, vol 0.32)
rewind (s2, frame local 0, vol 0.26)
badge (s2, frame local 161, vol 0.28)
rumble-soft (s2, frame local 161, vol 0.3)
bubbles (s2, frame local 203, vol 0.18)
badge (s2, frame local 235, vol 0.26)
buzz (s2, frame local 235, vol 0.22)
rumble-soft (s2, frame local 351, vol 0.34)
rewind (s3, frame local 0, vol 0.24)
badge (s3, frame local 90, vol 0.28)
crumble (s3, frame local 107, vol 0.34)
crumble (s3, frame local 165, vol 0.36)
thud (s3, frame local 175, vol 0.36)
buzz (s3, frame local 294, vol 0.24)
rewind (s4, frame local 0, vol 0.24)
badge (s4, frame local 31, vol 0.3)
clunk (s4, frame local 90, vol 0.26)
clunk (s4, frame local 121, vol 0.24)
pop (s4, frame local 175, vol 0.24)
rumble-soft (s4, frame local 234, vol 0.24)
glow (s4, frame local 234, vol 0.26)
tick (s4, frame local 305, vol 0.2)
rewind (s5, frame local 0, vol 0.24)
clunk (s5, frame local 90, vol 0.28)
badge (s5, frame local 90, vol 0.26)
clunk (s5, frame local 150, vol 0.3)
badge (s5, frame local 150, vol 0.28)
pop-high (s5, frame local 201, vol 0.24)
glow (s5, frame local 303, vol 0.26)
rumble-soft (s5, frame local 229, vol 0.2)
rewind (s6, frame local 0, vol 0.24)
badge (s6, frame local 73, vol 0.28)
hydraulic (s6, frame local 79, vol 0.3)
tick (s6, frame local 124, vol 0.18)
glow (s6, frame local 203, vol 0.26)
pressure (s6, frame local 73, vol 0.22)
rewind (s7, frame local 0, vol 0.24)
badge (s7, frame local 42, vol 0.3)
whoosh (s7, frame local 50, vol 0.26)
clunk (s7, frame local 98, vol 0.26)
tick (s7, frame local 158, vol 0.18)
rumble-soft (s7, frame local 255, vol 0.32)
whoosh-soft (s7, frame local 300, vol 0.26)
rewind (s8, frame local 0, vol 0.24)
badge (s8, frame local 31, vol 0.28)
glow (s8, frame local 45, vol 0.24)
rumble-soft (s8, frame local 175, vol 0.3)
badge (s8, frame local 303, vol 0.3)
ding (s8, frame local 328, vol 0.26)
rewind (s9, frame local 0, vol 0.24)
badge (s9, frame local 34, vol 0.28)
tick (s9, frame local 150, vol 0.18)
rumble-soft (s9, frame local 316, vol 0.36)
badge (s9, frame local 322, vol 0.3)
whoosh-big (s9, frame local 382, vol 0.26)
glow (s9, frame local 382, vol 0.26)
whoosh-soft (s10, frame local 0, vol 0.22)
badge (s10, frame local 130, vol 0.26)
final (s10, frame local 240, vol 0.32)

### Trilha

Música instrumental original gerada por código (mesma linha do vídeo anterior): abertura em suspensão para o tranco, tensão no desabamento, ostinato construtivo nas soluções, pulso na dissipação, brilho na revelação do isolamento, clímax contido no teste final e resolução no CTA. Nível de narração com duck automático (mesma receita aprovada).

### Legendas

Blocos provisórios de até 17 caracteres; depois do TTS saem palavra a palavra, com a palavra falada em destaque e as palavras-chave em ciano: PESO, LADO, TRANCANCO, CHICOTEIA, MOLE, MÉXICO, FRÁGIL, DESABA, DUCTILIDADE, AÇO, X, NÚCLEO, AMORTECEDORES, CALOR, ISOLAR, DESLIZA, FOSSO, NORTHRIDGE, NBR, PROJETA, COMENTA, 10.

## 5. Critérios de aceite e notas de verificação

### Conferido no plano (Fase 1)

- `tsc --strict` passa sem erros em `scene-plan.ts`.
- Importação do plano executa todas as verificações internas: 10 cenas, soma exata de 3450 frames, sem buracos nem sobreposições, primeira cena em 0 e última terminando em 3450.
- Câmera cobre cada cena inteira (primeira chave em 0, última no fim da cena) e a última pose de cada cena é idêntica à primeira da seguinte (`SH.a`…`SH.i`) — sem cortes secos de câmera.
- Todas as âncoras de palavra `W(...)` batem com o texto da narração (a importação falharia se alguma palavra mudasse de índice).
- Badges com `appearAt` dentro da cena e `disappearAt` depois do aparecimento; animações com `endFrame ≥ startFrame`.
- Folga estimada de fala em todas as cenas: mínima 0,48 s, média 0,54 s (estimativa voice-00); se a voz real sair diferente, os cortes são recalculados na Fase 2.

### Premissas e limitações (para a aprovação)

- O desenho é ilustrativo: as medidas do prédio, dos mancais e do fosso são do desenho, não uma recomendação de projeto.
- O comportamento do solo mole está simplificado (amplificação do tranco mostrada como ondas maiores); a ressonância aparece como conceito no badge, sem cálculo de período.
- O prédio antigo desaba por completo na cena 3 e vira ruína permanente — é o contraponto visual do teste final (mesmo tremor, prédio novo de pé).
- A NBR 15421 aparece como informação (cinco zonas, quase tudo zona 0); o vídeo não dá cálculo nem projeto de engenharia.
- Nenhuma pessoa em cena ("palito"); materiais opacos; superfícies não coplanares; legendas e badges só com fade.

### Fontes consultadas

- Feynmanpedia, "How do buildings survive earthquakes?" — inércia e forças horizontais; sistemas laterais (parede de cisalhamento, contraventamento, núcleo); ductilidade vs. frágil; amortecedores; LRB (borracha-aço-chumbo) reduz 70–90% a aceleração.
- El País Brasil (17/09/2017, entrevista com Eduardo Benavent) — projeto sísmico combina resistência lateral e ductilidade; aceita dano (rachaduras), nunca colapso; coluna forte–viga fraca.
- Britannica — terremoto da Cidade do México (19/09/1985): edificado sobre o leito drenado do Lago Texcoco; sedimentos lacustres soltos amplificaram as ondas até 5×; prédios de 5 a 15 andares atingidos por ressonância harmônica; mais de 400 colapsos.
- UAI (11/11/2026, 27/11/2026, 21–22/09/2026) — isolamento de base: LRB reduz até 80% a aceleração; período de 0,5 s para 2,5–3,5 s; núcleo de chumbo cede a ≈10 MPa; deslocamentos de 300–600 mm; fosso sísmico de 0,5–1,2 m; Taipei 101 (amortecedor de 660 t); hospital da USC no terremoto de Northridge (1994) seguiu atendendo sobre isoladores; NBR 15421.
- g1 (03/04/2025) — quatro estratégias de proteção sísmica (isolamento de base, amortecedores etc.); Suprema Corte dos EUA reformada em 2011 com isoladores.
- IFRN — "Perigo sísmico no Brasil": Brasil em zona 0 (quase todo o território, ag 0,025 g, nenhum requisito sísmico exigido); baixa sismicidade brasileira (ex.: Serra do Tombador-MT 1955, M 6,2; João Câmara-RN 1986).
- NBR 15421:2023 (consulta) — cinco zonas sísmicas 0–4 (ag de 0,025 g a 0,15 g), período de retorno de 475 anos.
- civil.ist.utl.pt — primeiro LRB: William Clayton Building, Wellington, 1981 (80 apoios); San Francisco City Hall com mais de 500 isoladores; retrofit do prédio da Universidade do Texas após Loma Prieta (1989).
