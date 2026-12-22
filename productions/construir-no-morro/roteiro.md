# Roteiro — Como construir no morro (versão 1.0)

> **Status:** AGUARDANDO APROVAÇÃO — implementação e renderização não iniciadas.
> **Formato:** 1080×1920 (9:16 vertical), 30 fps, 90 s (2700 frames, de 0 a 2699).
> **Timestamps:** MM:SS:FF (FF de 00 a 29). **Frames:** intervalos semiabertos [início, fim) — o frame final de uma cena é o primeiro da próxima; começa em 0, sem lacunas nem sobreposições.
> **Plano de dados:** `scene-plan.ts` (nesta pasta), com os mesmos tipos do contrato da skill.

## 1. Briefing de produção

- **Tema:** como construir uma casa no morro sem que ela desça com a chuva.
- **Recorte técnico:** um único diorama 3D low-poly (um bloco de terreno cortado no plano frontal), com 9 cenas e um ciclo problema → solução: a tentativa ingênua (cortar, aplainar, levantar) desaba na chuva; a solução é construída em etapas — sondagem, casa em degraus, muro de arrimo em L, drenagem, estacas, canaletas e grama — e testada na mesma tempestade.
- **Público:** leigo, assistindo no celular (Shorts/Reels).
- **Objetivo educativo:** explicar, na ordem em que a obra acontece, por que a terra solta escorrega, o que é sondagem, por que o corte alto é perigoso, como o muro em L se firma, por que a água presa dobra o empurrão, por que a casa precisa de estacas e para onde vai a água do telhado — e fechar com o limite legal: em alguns morros não se pode construir.
- **Duração:** 90 s, 9 cenas (10.5, 9.2, 8.8, 9.1, 9.2, 10.1, 9.8, 10.5 e 12.8 s), 241 palavras de narração (161 palavras/min, dentro da faixa de 145–170 da skill).
- **Tom:** didático e direto, uma ideia por cena, nome técnico sempre depois da explicação.
- **Direção de arte:** 3D low-poly com materiais foscos (`flatShading`), céu claro que escurece na tempestade, badges vermelhos para o problema, verdes para a solução, azul para informação e amarelo para pergunta; legendas palavra a palavra com a palavra falada em destaque e palavras-chave em ciano.
- **Voz planejada:** Piper `pt_BR-faber-medium` (gratuita, local, a mesma do vídeo de demonstração "poço artesiano"). A voz ainda não foi escolhida pelo usuário; os tempos abaixo assumem essa voz e serão recalculados com a voz final. Nenhum serviço pago será usado sem autorização.
- **Premissas do desenho (escala de referência: 1 u3d ≈ 3,5 m):** o morro tem inclinação de 47% (25°); a camada de terra solta tem 0,9 u3d (≈3,2 m) sobre o chão firme (1,6 u3d ≈ 5,6 m) e a rocha abaixo. O corte gigante tem 1,51 u3d (≈5,3 m) de altura; cada degrau tem 0,75 u3d (≈2,6 m), metade do gigante. Os muros em L têm ≈3,5 m e ≈3,3 m de altura, com a base toda no chão firme. As estacas (Ø ≈ 0,63 m) atravessam a camada solta e entram 1,0 u3d (≈3,5 m) no chão firme. O segundo morro da cena 9 tem inclinação de 1,19 (≈50°), acima dos 45° da lei. As medidas são do desenho, não recomendação de obra — ver "Premissas e limitações" no item 5.

## 2. Tabela cronológica completa

| Timestamp (Início - Fim) | Quadro (Frame Inicial - Final a 30 fps) | Narração (Locução TTS) | Descrição da Cena & Câmera | Props & Elementos 3D/2D | Animações & Transições (Remotion Props / Spring / Interpolate) | Badges & Textos (Highlights) |
| --- | --- | --- | --- | --- | --- | --- |
| 00:00:00 - 00:10:15 | 0 - 315 | Quer construir no morro? Parece fácil: corta o barranco, aplaina e levanta a casa. Só que uma chuva forte pode trazer tudo abaixo. | Morro intacto com a escavadeira já em quadro no frame 0. Em "Parece" (72) ela avança enquanto o corte abre; sai em "aplaina" (131). A casa brota em "levanta" (151). Em "Só" (197) o céu escurece; em "chuva" (215) chove; a massa escorrega (246–286) e a casa é empurrada e inclina (263–290).<br>Câmera: frame local 0: alvo [0.75, -0.15, 0.9], distância 21, azimute 32°, elevação 17°<br>frame local 133: alvo [-0.25, 0.25, 1.2], distância 17.8, azimute 26°, elevação 14° (soft)<br>frame local 215: alvo [-0.2, 0.25, 1.3], distância 17.4, azimute 22°, elevação 12° (linear)<br>frame local 315: alvo [-0.25, 0.2, 1.6], distância 17.4, azimute 15°, elevação 9° (soft) | Escavadeira (entra em cena → sai pela direita antes da chuva); casa simples de um andar (ausente → empurrada e torta, sem ninguém em cena); massa de terra solta (parada → desceu sobre o platô); nuvens e chuva (sol → tempestade). | `excavator.in` de 0 a 1 (0-1), spring, damping 13, frames locais -180–33<br>`naive.cut` de 0 a 1 (0-1), interpolate linear, frames locais 72–131<br>`excavator.x` de 2.0 a -0.95 (u3d), interpolate linear, frames locais 72–131<br>`excavator.in` de 1 a 0 (0-1), interpolate in, frames locais 131–154<br>`naiveHouse.scale` de 0 a 1 (0-1), spring, damping 11, frames locais 151–187<br>`sky.storm` de 0 a 1 (0-1), interpolate inOut, frames locais 197–226<br>`rain.on` de 0 a 1 (0-1), interpolate inOut, frames locais 215–227<br>`slide.progress` de 0 a 1 (0-1), interpolate in, frames locais 246–286<br>`naiveHouse.push` de 0 a 0.75 (u3d), interpolate out, frames locais 263–290<br>`naiveHouse.tilt` de 0 a 13 (deg), interpolate out, frames locais 265–290 | CASA NO MORRO? (warning com ícone "?"), frames locais 18–193<br>DESLIZAMENTO (negative + subtítulo "Barranco cortado + chuva forte"), frames locais 268–311<br>Legenda: Blocos provisórios de até 17 caracteres; palavras-chave em ciano: MORRO, CORTA, CASA, CHUVA, ABAIXO. |
| 00:10:15 - 00:19:21 | 315 - 591 | Por quê? Este morro tem terra solta por cima e chão firme por baixo. A chuva encharca a camada solta, e ela escorrega. | Replay em câmera lenta: a casa volta ao lugar e a massa rebobina para cima (0–21). Rótulos TERRA SOLTA e CHÃO FIRME acendem (64–116). A chuva volta (163–173), a camada encharca (171–211), a linha de escorregamento aparece (211–228) e a massa escorrega de novo, agora pela linha do chão firme (231–276).<br>Câmera: frame local 0: alvo [-0.25, 0.2, 1.6], distância 17.4, azimute 15°, elevação 9°<br>frame local 67: alvo [-1.35, 0.2, 2.0], distância 13, azimute 12°, elevação 6° (soft)<br>frame local 167: alvo [-1.7, 0.28, 2.0], distância 11.6, azimute 10°, elevação 6° (linear)<br>frame local 276: alvo [-2.0, 0.3, 2.0], distância 10.2, azimute 9°, elevação 5° (soft) | Casa simples (torta no fim da cena 1 → de volta ao lugar); massa de terra solta (rebobina para cima → volta a escorregar pela linha do chão firme); nuvens e chuva (tempestade → chuva entrando na camada solta); rótulos 2D TERRA SOLTA e CHÃO FIRME. | `slide.progress` de 1 a 0 (0-1), interpolate inOut, frames locais 0–21<br>`naiveHouse.push` de 0.75 a 0 (u3d), interpolate inOut, frames locais 0–21<br>`naiveHouse.tilt` de 13 a 0 (deg), interpolate inOut, frames locais 0–21<br>`rain.on` de 1 a 0.15 (0-1), interpolate inOut, frames locais 0–15<br>`layers.loose` de 0 a 1 (0-1), interpolate out, frames locais 64–76<br>`layers.firm` de 0 a 1 (0-1), interpolate out, frames locais 104–116<br>`rain.on` de 0.15 a 1 (0-1), interpolate inOut, frames locais 163–173<br>`soil.wet` de 0 a 1 (0-1), interpolate linear, frames locais 171–211<br>`slip.line` de 0 a 1 (0-1), interpolate out, frames locais 211–228<br>`slide.progress` de 0 a 0.5 (0-1), interpolate in, frames locais 231–276 | TERRA ENCHARCADA (negative + subtítulo "Perde a aderência e escorrega"), frames locais 178–272<br>Legenda: Blocos provisórios; palavras-chave: SOLTA, FIRME, CHUVA, ENCHARCA, ESCORREGA. |
| 00:19:21 - 00:28:15 | 591 - 855 | Então, antes de cavar, um tubo desce no terreno, traz amostras de cada camada e mostra onde começa o chão firme. É a sondagem. | Tudo da cena anterior se apaga nos primeiros 24 frames (corte, casa, deslizamento, umidade, linhas, chuva, nuvens). O tripé entra (25–72) e o tubo desce até a rocha em duas etapas (59–130). As três amostras saem do tubo (99–149) com rótulos TERRA SOLTA, CHÃO FIRME e ROCHA. A linha do chão firme acende em verde (145–189).<br>Câmera: frame local 0: alvo [-2.0, 0.3, 2.0], distância 10.2, azimute 9°, elevação 5°<br>frame local 24: alvo [-0.15, 0.2, 1.9], distância 15.6, azimute 22°, elevação 12°<br>frame local 59: alvo [-0.1, 0.1, 1.9], distância 15.4, azimute 20°, elevação 11° (linear)<br>frame local 99: alvo [0.25, -0.62, 2.0], distância 16.4, azimute 9°, elevação 5° (soft)<br>frame local 264: alvo [0.2, -0.56, 2.0], distância 16.8, azimute 6°, elevação 5° (linear) | Tripé, martelo e tubo de sondagem (fora de cena → tubo parado na rocha); três amostras do terreno (dentro do tubo → alinhadas e com nome); linha do chão firme (invisível → verde, acesa). | `naive.cut` de 1 a 0 (0-1), interpolate inOut, frames locais 0–21<br>`naiveHouse.scale` de 1 a 0 (0-1), interpolate in, frames locais 0–14<br>`slide.progress` de 0.5 a 0 (0-1), interpolate inOut, frames locais 0–15<br>`soil.wet` de 1 a 0 (0-1), interpolate inOut, frames locais 0–21<br>`slip.line` de 1 a 0 (0-1), interpolate inOut, frames locais 0–12<br>`layers.loose` de 1 a 0 (0-1), interpolate inOut, frames locais 0–12<br>`layers.firm` de 1 a 0 (0-1), interpolate inOut, frames locais 0–12<br>`rain.on` de 1 a 0 (0-1), interpolate inOut, frames locais 0–15<br>`sky.storm` de 1 a 0 (0-1), interpolate inOut, frames locais 0–24<br>`probe.drop` de 0 a 1 (0-1), spring, damping 11, frames locais 25–72<br>`probe.depth` de 0 a -0.9 (u3d), interpolate linear, frames locais 59–90<br>`probe.depth` de -0.9 a -2.5 (u3d), interpolate linear, frames locais 90–130<br>`samples.show` de 0 a 1 (0-1), interpolate linear, frames locais 99–149<br>`firm.line` de 0 a 1 (0-1), interpolate out, frames locais 145–189 | O QUE TEM EMBAIXO? (warning com ícone "?"), frames locais 30–141<br>SONDAGEM (positive + subtítulo "Mostra as camadas do terreno"), frames locais 227–260<br>Legenda: Blocos provisórios; palavras-chave: TUBO, AMOSTRAS, CHÃO, FIRME, SONDAGEM. |
| 00:28:15 - 00:37:18 | 855 - 1128 | Um corte só, bem alto, vira um paredão sem apoio. Por isso a casa desce em degraus: dois cortes baixos no lugar de um gigante. | O contorno vermelho do corte gigante aparece (12–41) e some (110–131). A casa translúcida em dois níveis mostra a ideia (123–173). A escavadeira entra (154–186), desce o degrau de cima (171–193), marca a altura (193–203), volta (193–210), desce o degrau de baixo (210–229) e sai (229–243). As duas setas de altura acendem (193–239) e o contorno gigante volta para comparar (227–237).<br>Câmera: frame local 0: alvo [0.2, -0.56, 2.0], distância 16.8, azimute 6°, elevação 5°<br>frame local 35: alvo [-0.3, 0.2, 1.7], distância 17, azimute 20°, elevação 12°<br>frame local 152: alvo [-0.25, 0.2, 1.7], distância 16.4, azimute 26°, elevação 13° (linear)<br>frame local 273: alvo [-0.35, 0.18, 1.8], distância 15.8, azimute 21°, elevação 11° (linear) | Contorno vermelho do corte gigante (invisível → volta no fim, para comparar); casa translúcida em dois níveis (invisível → apagada, depois de mostrar a descida); setas com a altura de cada degrau (invisíveis → acesas ao lado do corte gigante); escavadeira (fora de cena → corta o degrau de cima, depois o de baixo); dois degraus no terreno (morro inteiro → abertos, cada um com metade da altura do corte gigante); linha do chão firme (verde, acesa → discreta). | `probe.drop` de 1 a 0 (0-1), interpolate in, frames locais 0–18<br>`samples.show` de 1 a 0 (0-1), interpolate inOut, frames locais 0–12<br>`firm.line` de 1 a 0.35 (0-1), interpolate inOut, frames locais 0–24<br>`ghost.bigCut` de 0 a 1 (0-1), interpolate out, frames locais 12–41<br>`ghost.bigCut` de 1 a 0 (0-1), interpolate inOut, frames locais 110–131<br>`ghost.house` de 0 a 1 (0-1), interpolate out, frames locais 123–142<br>`ghost.house` de 1 a 0 (0-1), interpolate inOut, frames locais 161–173<br>`excavator.in` de 0 a 1 (0-1), spring, damping 13, frames locais 154–186<br>`excavator.x` de 0.65 a -0.95 (u3d), interpolate linear, frames locais 171–193<br>`steps.upper` de 0 a 1 (0-1), interpolate linear, frames locais 171–193<br>`steps.markUpper` de 0 a 1 (0-1), interpolate out, frames locais 193–203<br>`excavator.x` de -0.95 a 2.25 (u3d), interpolate inOut, frames locais 193–210<br>`excavator.x` de 2.25 a 0.65 (u3d), interpolate linear, frames locais 210–229<br>`steps.lower` de 0 a 1 (0-1), interpolate linear, frames locais 210–229<br>`excavator.in` de 1 a 0 (0-1), interpolate in, frames locais 229–243<br>`steps.markLower` de 0 a 1 (0-1), interpolate out, frames locais 229–239<br>`ghost.bigCut` de 0 a 0.6 (0-1), interpolate out, frames locais 227–237 | CORTE ALTO (negative + subtítulo "Paredão sem apoio"), frames locais 28–125<br>CASA EM DEGRAUS (positive + subtítulo "Cada corte com metade da altura"), frames locais 152–269<br>Legenda: Blocos provisórios; palavras-chave: ALTO, PAREDÃO, DEGRAUS, BAIXOS, GIGANTE. |
| 00:37:18 - 00:46:24 | 1128 - 1404 | Só que a terra empurra de lado. Quem segura é um muro em L: a própria terra pesa na base e ajuda a firmar. É o muro de arrimo. | As marcas e o contorno somem (0–12) e a linha do chão firme apaga (0–18). Setas vermelhas mostram a terra empurrando (28–62). A base do muro em L nasce (103–110) e o corpo sobe (110–131). Setas verdes mostram o peso da terra na base (154–186) e as setas vermelhas diminuem (178–200).<br>Câmera: frame local 0: alvo [-0.35, 0.18, 1.8], distância 15.8, azimute 21°, elevação 11°<br>frame local 38: alvo [-1.75, 0.62, 2.0], distância 9.8, azimute 14°, elevação 8° (soft)<br>frame local 154: alvo [-1.95, 0.72, 2.0], distância 8.6, azimute 12°, elevação 8° (linear)<br>frame local 276: alvo [-2.08, 0.7, 2.0], distância 7.9, azimute 9°, elevação 6° (soft) | Dois degraus no terreno (terra exposta, soltando torrões → protegidos pelos muros); setas vermelhas: a terra empurrando (ausentes → menores, vencidas pelo muro); dois muros de concreto em L (ausentes → prontos, com a base no chão firme); setas verdes: o peso da terra na base (ausentes → acesas). | `firm.line` de 0.35 a 0 (0-1), interpolate inOut, frames locais 0–18<br>`steps.markUpper` de 1 a 0 (0-1), interpolate inOut, frames locais 0–12<br>`steps.markLower` de 1 a 0 (0-1), interpolate inOut, frames locais 0–12<br>`ghost.bigCut` de 0.6 a 0 (0-1), interpolate inOut, frames locais 0–12<br>`push.arrows` de 0 a 0.7 (0-1), spring, damping 10, frames locais 28–62<br>`walls.base` de 0 a 1 (0-1), interpolate out, frames locais 103–110<br>`walls.stem` de 0 a 1 (0-1), interpolate out, frames locais 110–131<br>`weight.arrows` de 0 a 1 (0-1), spring, damping 9, frames locais 154–186<br>`push.arrows` de 0.7 a 0.35 (0-1), interpolate out, frames locais 178–200 | TERRA EMPURRANDO (negative), frames locais 32–108<br>MURO DE ARRIMO (positive + subtítulo "O peso da terra ajuda a firmar"), frames locais 229–272<br>Legenda: Blocos provisórios; palavras-chave: EMPURRA, MURO, L, PESA, ARRIMO. |
| 00:46:24 - 00:56:27 | 1404 - 1707 | Aí chove, e a água presa atrás do muro pode até dobrar o empurrão. Com brita e um tubo furado, ela escapa e a pressão cai. É a drenagem. | As setas verdes somem (0–15); o céu escurece (0–27) e chove (8–20). A água se acumula atrás do muro (26–88); as setas vermelhas dobram (88–120) e o muro inclina (88–103). A brita aparece (143–165), o tubo furado (163–180), a água escapa (187–200) e o nível cai (194–237), com as setas e a inclinação voltando (209–237). Rótulos BRITA e TUBO FURADO.<br>Câmera: frame local 0: alvo [-2.08, 0.7, 2.0], distância 7.9, azimute 9°, elevação 6°<br>frame local 88: alvo [-2.12, 0.68, 2.0], distância 7.6, azimute 5°, elevação 5° (linear)<br>frame local 165: alvo [-2.0, 0.62, 2.0], distância 7.4, azimute 12°, elevação 7° (soft)<br>frame local 303: alvo [-1.7, 0.55, 2.0], distância 9.4, azimute 18°, elevação 9° (soft) | Dois muros de concreto em L (prontos → protegidos, sem água presa); água acumulada atrás do muro (ausente → escoada); setas vermelhas: terra e água empurrando (pequenas → dobram e voltam a cair); coluna de brita, tubo furado e saídas no muro (ausente → funcionando); nuvens e chuva (sol → chuva). | `weight.arrows` de 1 a 0 (0-1), interpolate inOut, frames locais 0–15<br>`sky.storm` de 0 a 0.7 (0-1), interpolate inOut, frames locais 0–27<br>`rain.on` de 0 a 0.8 (0-1), interpolate inOut, frames locais 8–20<br>`wallWater.level` de 0 a 1 (0-1), interpolate linear, frames locais 26–88<br>`push.arrows` de 0.35 a 1 (0-1), spring, damping 9, frames locais 88–120<br>`walls.strain` de 0 a 1 (0-1), interpolate out, frames locais 88–103<br>`drain.gravel` de 0 a 1 (0-1), interpolate linear, frames locais 143–165<br>`drain.pipe` de 0 a 1 (0-1), interpolate out, frames locais 163–180<br>`drain.flow` de 0 a 1 (0-1), interpolate inOut, frames locais 187–200<br>`wallWater.level` de 1 a 0 (0-1), interpolate inOut, frames locais 194–237<br>`push.arrows` de 1 a 0.3 (0-1), interpolate out, frames locais 209–237<br>`walls.strain` de 1 a 0 (0-1), interpolate out, frames locais 209–237 | ÁGUA PRESA (negative + subtítulo "Pode dobrar o empurrão"), frames locais 37–139<br>DRENAGEM (positive + subtítulo "Brita, tubo e saídas no muro"), frames locais 258–299<br>Legenda: Blocos provisórios; palavras-chave: CHOVE, ÁGUA, DOBRAR, BRITA, TUBO, ESCAPA, DRENAGEM. |
| 00:56:27 - 01:06:21 | 1707 - 2001 | Falta apoiar a casa. Na terra solta, ela pode afundar torta. Então as estacas atravessam essa camada e só param no chão firme. | Chuva e nuvens somem (0–30). A casa translúcida aparece (19–41), a camada solta é destacada (67–77) e a casa afunda torta (105–133), depois some (151–168). As estacas descem (167–239) e a linha do chão firme acende (229–249). Rótulo CHÃO FIRME.<br>Câmera: frame local 0: alvo [-1.7, 0.55, 2.0], distância 9.4, azimute 18°, elevação 9°<br>frame local 33: alvo [0.0, 0.25, 1.8], distância 17.6, azimute 21°, elevação 10°<br>frame local 121: alvo [0.05, 0.2, 1.8], distância 17, azimute 18°, elevação 9° (linear)<br>frame local 192: alvo [0.0, -0.98, 2.0], distância 16.8, azimute 12°, elevação 5° (soft)<br>frame local 294: alvo [0.0, -0.9, 2.0], distância 16.3, azimute 7°, elevação 5° (linear) | Dois muros de concreto em L (prontos → prontos); coluna de brita, tubo furado e saídas no muro (funcionando → funcionando); casa translúcida (ausente → afunda torta e some); três linhas de estacas de concreto (ausentes → apoiadas no chão firme); linha do chão firme (invisível → verde, acesa); nuvens e chuva (chuva → sol). | `rain.on` de 0.8 a 0 (0-1), interpolate inOut, frames locais 0–18<br>`sky.storm` de 0.7 a 0 (0-1), interpolate inOut, frames locais 0–30<br>`drain.flow` de 1 a 0.2 (0-1), interpolate inOut, frames locais 0–30<br>`push.arrows` de 0.3 a 0 (0-1), interpolate inOut, frames locais 0–18<br>`ghost.house` de 0 a 1 (0-1), interpolate out, frames locais 19–41<br>`layers.loose` de 0 a 1 (0-1), interpolate inOut, frames locais 67–77<br>`ghost.sink` de 0 a 1 (0-1), interpolate in, frames locais 105–133<br>`ghost.house` de 1 a 0 (0-1), interpolate inOut, frames locais 151–168<br>`layers.loose` de 1 a 0 (0-1), interpolate inOut, frames locais 213–225<br>`piles.depth` de 0 a 1 (0-1), interpolate linear, frames locais 167–239<br>`firm.line` de 0 a 1 (0-1), interpolate out, frames locais 229–249 | APOIO NA TERRA SOLTA (negative), frames locais 67–165<br>ESTACAS (positive + subtítulo "Apoiam a casa no chão firme"), frames locais 167–290<br>Legenda: Blocos provisórios; palavras-chave: SOLTA, TORTA, ESTACAS, CHÃO, FIRME. |
| 01:06:21 - 01:17:06 | 2001 - 2316 | A casa sobe sem encostar no muro: arrimo não é parede. E a chuva do telhado? As canaletas levam até a rua, e a grama protege o barranco da erosão. | A linha do chão firme apaga (0–15); as vigas ligam as estacas (0–21). A casa sobe em três partes (10–60). A marca verde do vão entre muro e casa aparece (35–45) e some (121–131). O céu escurece (121–141), chove (121–133), a água do telhado escoa (137–153), as canaletas são instaladas (176–200) e levam a água até a rua (200–226). A grama cresce nos degraus (231–271).<br>Câmera: frame local 0: alvo [0.0, -0.9, 2.0], distância 16.3, azimute 7°, elevação 5°<br>frame local 19: alvo [-0.08, 0.5, 1.3], distância 18.2, azimute 24°, elevação 12°<br>frame local 88: alvo [-0.22, 0.52, 1.4], distância 17.4, azimute 21°, elevação 11° (linear)<br>frame local 188: alvo [1.2, -0.45, 0.2], distância 27, azimute 38°, elevação 23° (soft)<br>frame local 231: alvo [1.05, -0.4, 0.2], distância 26, azimute 42°, elevação 23° (linear)<br>frame local 315: alvo [-0.25, 0.05, 1.2], distância 21, azimute 26°, elevação 13° (soft) | Dois muros de concreto em L (prontos → prontos); coluna de brita, tubo furado e saídas no muro (funcionando → funcionando); estacas e vigas de ligação (só estacas → ligadas por vigas); casa em dois níveis, sobre as estacas (ausente → pronta, solta dos muros); marca verde do vão entre muro e casa (ausente → apagada); canaletas e escada d'água até a rua (ausentes → levando a chuva); nuvens e chuva (sol → chuva). | `firm.line` de 1 a 0 (0-1), interpolate inOut, frames locais 0–15<br>`piles.beams` de 0 a 1 (0-1), interpolate out, frames locais 0–21<br>`house.lower` de 0 a 1 (0-1), spring, damping 12, frames locais 10–42<br>`house.upper` de 0 a 1 (0-1), spring, damping 12, frames locais 19–51<br>`house.roof` de 0 a 1 (0-1), spring, damping 12, frames locais 28–60<br>`gap.mark` de 0 a 1 (0-1), interpolate out, frames locais 35–45<br>`gap.mark` de 1 a 0 (0-1), interpolate inOut, frames locais 121–131<br>`sky.storm` de 0 a 0.6 (0-1), interpolate inOut, frames locais 121–141<br>`rain.on` de 0 a 0.7 (0-1), interpolate inOut, frames locais 121–133<br>`roof.flow` de 0 a 1 (0-1), interpolate inOut, frames locais 137–153<br>`channels.install` de 0 a 1 (0-1), interpolate out, frames locais 176–200<br>`channels.flow` de 0 a 1 (0-1), interpolate linear, frames locais 200–226<br>`grass.grow` de 0 a 1 (0-1), spring, damping 12, frames locais 231–271 | CASA SOLTA DO MURO (positive + subtítulo "Arrimo não é parede"), frames locais 35–123<br>CANALETAS (positive + subtítulo "Levam a chuva até a rua"), frames locais 180–311<br>GRAMA (positive + subtítulo "Protege da erosão"), frames locais 231–311<br>Legenda: Blocos provisórios; palavras-chave: CASA, ENCOSTAR, PAREDE, CHUVA, CANALETAS, RUA, GRAMA. |
| 01:17:06 - 01:30:00 | 2316 - 2700 | Mesma chuva, outro final: a água sai, o muro segura, a casa fica firme. Mas cada morro é um caso, e em alguns não se pode construir. Por isso, antes da obra: prefeitura e engenheiro. | A tempestade volta (0–24). A drenagem escoa (52–69), o muro segura (72–89) e as luzes da casa acendem (97–114). Em "Mas" (145) a chuva para (145–187), o muro volta ao normal (145–161) e o segundo morro aparece (145–161). O ângulo de 50° é desenhado (194–213) e o X vermelho marca a proibição (207–241). Os nomes das partes acendem (273–306) e o vídeo fecha com fade (368–384). Rótulos: CANALETAS, MURO DE ARRIMO, DRENAGEM, ESTACAS, GRAMA e MAIS DE 45°.<br>Câmera: frame local 0: alvo [-0.25, 0.05, 1.2], distância 21, azimute 26°, elevação 13°<br>frame local 81: alvo [-0.25, 0.0, 1.2], distância 19.6, azimute 21°, elevação 11° (linear)<br>frame local 176: alvo [0, -1.3, 0], distância 47, azimute 32°, elevação 18° (soft)<br>frame local 187: alvo [0.3, -1.3, 0], distância 46.5, azimute 31°, elevação 18° (linear)<br>frame local 200: alvo [15, -0.75, 0], distância 44, azimute 24°, elevação 13° (soft)<br>frame local 266: alvo [15, -0.75, 0], distância 42.5, azimute 28°, elevação 13° (linear)<br>frame local 290: alvo [0, -1.3, 0], distância 47, azimute 34°, elevação 18° (soft)<br>frame local 384: alvo [0, -1.3, 0], distância 48, azimute 40°, elevação 19° (linear) | Dois muros de concreto em L (segurando → segurando); coluna de brita, tubo furado e saídas no muro (escoando → escoando); estacas e vigas (apoiando → apoiando); casa em dois níveis (firme na chuva → firme, luzes acesas); canaletas e escada d'água até a rua (cheias → escoando até a rua); nuvens e chuva (a mesma tempestade da cena 1 → sol voltando); segundo morro, íngreme e com mata (ausente → marcado com um X); nomes das partes (ausentes → todos acesos). | `sky.storm` de 0.6 a 1 (0-1), interpolate inOut, frames locais 0–24<br>`rain.on` de 0.7 a 1 (0-1), interpolate inOut, frames locais 0–15<br>`drain.flow` de 0.2 a 1 (0-1), interpolate inOut, frames locais 52–69<br>`walls.hold` de 0 a 1 (0-1), interpolate out, frames locais 72–89<br>`house.lights` de 0 a 1 (0-1), interpolate out, frames locais 97–114<br>`walls.hold` de 1 a 0 (0-1), interpolate inOut, frames locais 145–161<br>`rain.on` de 1 a 0 (0-1), interpolate inOut, frames locais 145–174<br>`sky.storm` de 1 a 0 (0-1), interpolate inOut, frames locais 145–187<br>`steepHill.show` de 0 a 1 (0-1), interpolate out, frames locais 145–161<br>`steepHill.angle` de 0 a 1 (0-1), interpolate out, frames locais 194–213<br>`steepHill.cross` de 0 a 1 (0-1), spring, damping 10, frames locais 207–241<br>`final.labels` de 0 a 1 (0-1), interpolate linear, frames locais 273–306<br>`fade` de 0 a 1 (0-1), interpolate in, frames locais 368–384 | MESMA CHUVA (info + subtítulo "Agora a água tem saída"), frames locais 19–143<br>CADA MORRO É UM CASO (warning), frames locais 152–189<br>AQUI NÃO PODE (negative + subtítulo "Acima de 45°, é área protegida"), frames locais 207–271<br>CASA NO MORRO (positive + subtítulo "Só com prefeitura e engenheiro" (grande)), frames locais 282–384<br>Legenda: Blocos provisórios; palavras-chave: CHUVA, ÁGUA, MURO, CASA, CASO, NÃO, PREFEITURA, ENGENHEIRO. |

## 3. Estrutura de State / Props para Remotion

O contrato de dados está em `scene-plan.ts` (nesta pasta) e segue `references/scene-plan-contract.md` da skill: `VideoConfig` (width 1080, height 1920, fps 30, durationInFrames 2700, theme "low-poly-3d-morro", language "pt-BR") e `ScenePlan` (id, startFrame, durationInFrames, voKey, narration, camera com chaves, objects com ids estáveis, animations com alvo "objeto.propriedade" e unidade, badges problem/solution/neutral, highlights, captions provisórias e audioCues com status). Na Fase 2, o arquivo vira `src/data/scenes.ts` sem tradução de formato: o bloco de tempo passa a ser importado de `utils/timing.ts` e `utils/animation.ts`, e os cortes passam a ser derivados da duração real da narração.

- **Linha do tempo determinística:** tudo é função pura do frame atual — sem timers, `Date.now`, efeitos que incrementam estado ou `Math.random` não semeado (o Remotion `random(seed)` é usado onde há aleatoriedade). Dentro de cada `Sequence`, os componentes usam frames locais.
- **Camada 3D:** `@remotion/three` + Three.js/React Three Fiber, um único `World` persistente; cada objeto lê o seu estado de `evaluateTrack(scenes, "alvo.propriedade", frameGlobal)`. Câmera única com poses-chave em coordenadas orbitais (alvo, distância, azimute, elevação), interpoladas entre chaves.
- **Camada 2D:** badges, legendas e rótulos ancorados a pontos 3D (projetados com a mesma pose da câmera do frame). Não é 2.5D: o mundo é 3D real.
- **Unidades das trilhas:** `u3d` (unidades do mundo 3D), `deg`, `0-1` (progresso). Frames de câmera, animações, badges, legendas e áudio são locais à cena; `startFrame` é global.
- **Âncoras de palavra:** `W("s4", 13, "casa")` = frame local em que a palavra "casa" da fala s4 começa (estimativa calibrada com as 8 falas medidas do vídeo "poço artesiano": erro médio 0,25 s por fala, máximo 0,44 s). O `expected` protege contra mudança de texto: se a palavra não for a esperada, o plano lança erro ao importar. Depois do TTS real, as âncoras passam a ler os tempos medidos de `vo.json`.

## 4. Áudio e montagem

### Narração integral (idêntica à tabela)

**s1** (23 palavras): Quer construir no morro? Parece fácil: corta o barranco, aplaina e levanta a casa. Só que uma chuva forte pode trazer tudo abaixo.

**s2** (23 palavras): Por quê? Este morro tem terra solta por cima e chão firme por baixo. A chuva encharca a camada solta, e ela escorrega.

**s3** (24 palavras): Então, antes de cavar, um tubo desce no terreno, traz amostras de cada camada e mostra onde começa o chão firme. É a sondagem.

**s4** (25 palavras): Um corte só, bem alto, vira um paredão sem apoio. Por isso a casa desce em degraus: dois cortes baixos no lugar de um gigante.

**s5** (29 palavras): Só que a terra empurra de lado. Quem segura é um muro em L: a própria terra pesa na base e ajuda a firmar. É o muro de arrimo.

**s6** (29 palavras): Aí chove, e a água presa atrás do muro pode até dobrar o empurrão. Com brita e um tubo furado, ela escapa e a pressão cai. É a drenagem.

**s7** (23 palavras): Falta apoiar a casa. Na terra solta, ela pode afundar torta. Então as estacas atravessam essa camada e só param no chão firme.

**s8** (30 palavras): A casa sobe sem encostar no muro: arrimo não é parede. E a chuva do telhado? As canaletas levam até a rua, e a grama protege o barranco da erosão.

**s9** (35 palavras): Mesma chuva, outro final: a água sai, o muro segura, a casa fica firme. Mas cada morro é um caso, e em alguns não se pode construir. Por isso, antes da obra: prefeitura e engenheiro.

**Total: 241 palavras, 161 por minuto.** Duração estimada da fala: 73,9 ms por letra + 0,65 s após cada pontuação final dentro da fala (calibração do vídeo "poço artesiano"). Com essa estimativa, a fala mais apertada é a s8 (folga de 0,67 s no fim da cena) e a s9 tem 1,35 s de folga. Depois do TTS, os cortes são derivados da voz real: cada fala começa 0,25 s após o corte da sua cena (a primeira, 0,45 s após o som de abertura) e as falas se encadeiam com pausas de 0,5–0,7 s; se a narração não couber em 90 s, o texto é encurtado antes de acelerar a voz.

### Voz

Piper `pt_BR-faber-medium` (gratuita, local). Intenção: leitura didática, frases curtas, pausas nas vírgulas e pontos. A voz ainda não foi escolhida pelo usuário — se ele preferir outra (inclusive paga, com autorização), os tempos são recalculados.

### Efeitos (sintetizados por código, sem direitos de terceiros)

whoosh-soft (s1, frame local 0, vol 0.32)
badge (s1, frame local 18, vol 0.28)
hydraulic (s1, frame local 72, vol 0.24)
crumble (s1, frame local 102, vol 0.22)
pop (s1, frame local 151, vol 0.28)
rain (s1, frame local 215, vol 0.2)
slide (s1, frame local 246, vol 0.34)
thud (s1, frame local 274, vol 0.34)
buzz (s1, frame local 268, vol 0.24)
rewind (s2, frame local 0, vol 0.3)
tick (s2, frame local 67, vol 0.18)
tick (s2, frame local 107, vol 0.18)
rain (s2, frame local 163, vol 0.2)
bubbles (s2, frame local 178, vol 0.18)
badge (s2, frame local 178, vol 0.26)
slide (s2, frame local 231, vol 0.26)
rewind (s3, frame local 0, vol 0.22)
badge (s3, frame local 30, vol 0.24)
thud (s3, frame local 50, vol 0.28)
hammer (s3, frame local 59, vol 0.26)
pop (s3, frame local 99, vol 0.24)
pop (s3, frame local 121, vol 0.22)
pop-high (s3, frame local 143, vol 0.2)
glow (s3, frame local 145, vol 0.24)
badge (s3, frame local 227, vol 0.3)
whoosh-soft (s4, frame local 0, vol 0.24)
buzz (s4, frame local 28, vol 0.24)
glow (s4, frame local 123, vol 0.24)
badge (s4, frame local 152, vol 0.3)
whoosh (s4, frame local 154, vol 0.24)
hydraulic (s4, frame local 171, vol 0.24)
crumble (s4, frame local 176, vol 0.22)
crumble (s4, frame local 210, vol 0.22)
ding (s4, frame local 227, vol 0.2)
whoosh-soft (s5, frame local 0, vol 0.22)
pressure (s5, frame local 28, vol 0.28)
buzz (s5, frame local 32, vol 0.2)
crumble (s5, frame local 52, vol 0.2)
clunk (s5, frame local 103, vol 0.28)
hydraulic (s5, frame local 110, vol 0.22)
thud (s5, frame local 154, vol 0.26)
badge (s5, frame local 229, vol 0.3)
whoosh-soft (s6, frame local 0, vol 0.2)
rain (s6, frame local 8, vol 0.2)
water-rise (s6, frame local 26, vol 0.24)
buzz (s6, frame local 37, vol 0.22)
pressure (s6, frame local 84, vol 0.3)
crumble (s6, frame local 147, vol 0.24)
clunk (s6, frame local 165, vol 0.26)
flow (s6, frame local 194, vol 0.26)
badge (s6, frame local 258, vol 0.3)
whoosh (s7, frame local 0, vol 0.24)
buzz (s7, frame local 67, vol 0.22)
rumble-soft (s7, frame local 105, vol 0.24)
badge (s7, frame local 167, vol 0.3)
drill (s7, frame local 167, vol 0.24)
thud (s7, frame local 233, vol 0.3)
ding (s7, frame local 249, vol 0.22)
whoosh (s8, frame local 0, vol 0.24)
pop (s8, frame local 10, vol 0.28)
pop (s8, frame local 19, vol 0.26)
pop-high (s8, frame local 28, vol 0.24)
badge (s8, frame local 35, vol 0.28)
rain (s8, frame local 121, vol 0.18)
clunk (s8, frame local 176, vol 0.24)
badge (s8, frame local 180, vol 0.26)
flow (s8, frame local 200, vol 0.24)
shimmer (s8, frame local 231, vol 0.24)
whoosh-soft (s9, frame local 0, vol 0.22)
rain (s9, frame local 0, vol 0.22)
badge (s9, frame local 19, vol 0.26)
flow (s9, frame local 55, vol 0.24)
clunk (s9, frame local 81, vol 0.24)
glow (s9, frame local 97, vol 0.26)
whoosh-big (s9, frame local 145, vol 0.26)
badge (s9, frame local 152, vol 0.26)
whoosh (s9, frame local 187, vol 0.24)
buzz (s9, frame local 207, vol 0.24)
whoosh (s9, frame local 266, vol 0.22)
badge (s9, frame local 282, vol 0.3)
final (s9, frame local 345, vol 0.32)

### Trilha

Trilha instrumental sintetizada por código (`scripts/music.py`), com seções por cena e momentos de virada nos cortes; abaixa sob a voz e é normalizada para -14 LUFS / -1 dBTP. A trilha exata (seções e momentos) é definida na Fase 2, a partir dos cortes reais da voz.

### Legendas

Antes do TTS, blocos provisórios de até 17 caracteres (coluna "Legenda" da tabela). Depois do alinhamento com o áudio, legendas palavra a palavra: a palavra falada cresce e se destaca, palavras-chave em ciano, blocos curtos estilo Shorts. Correção em relação ao template: `columnGap` maior que 22 px para palavras vizinhas não se tocarem.

## 5. Critérios de aceite e notas de verificação

### Conferido no plano (Fase 1)

- Gancho imediato: a pergunta "Quer construir no morro?" com a tentativa ingênua já em andamento.
- Cadeia causal compreensível: corte alto → terra solta encharcada → deslizamento → sondagem → degraus → muro em L → drenagem → estacas → casa solta do muro → canaletas e grama → mesma chuva, outro final.
- Explicação antes do nome técnico: "um tubo desce no terreno... É a sondagem"; "a própria terra pesa na base... É o muro de arrimo"; "com brita e um tubo furado, ela escapa... É a drenagem".
- Sistema visual persistente: um único bloco de terreno, com as mesmas camadas, muros, estacas e casa em todas as cenas; o que muda é o estado (chuva, água presa, casa pronta).
- Conclusão mostrando o funcionamento: a mesma tempestade da cena 1, agora com a água saindo e a casa firme; e o limite legal (morro acima de 45°).
- Leitura em celular: badges na área segura superior (a partir de 262 px), legendas centradas em 1418 px, nenhum badge estoura a largura de 1080 px (verificado nos painéis do storyboard).
- Tabela completa: 9 linhas, do frame 0 ao 2699, sem lacunas nem sobreposições; soma exata de 2700 frames.
- Narração compatível com o tempo: 241 palavras a 161/min; folga mínima estimada de 0,67 s por cena.
- Array consistente com a tabela: `scene-plan.ts` é gerado a partir desta tabela (mesmos ids, ordem, narração, problemas, soluções e encerramento) e valida a si mesmo ao importar (contiguidade, soma exata, âncoras de palavra).
- Nenhum asset alegado como existente: não há áudio, render, build ou audição nesta fase. O storyboard (18 painéis + folhas de contato) foi gerado a partir do plano com o mesmo construtor de mundo da Fase 2, mas é uma prévia de enquadramento, não o vídeo.

### Premissas e limitações (para a aprovação)

1. **O desenho é esquemático.** Na escala de referência (1 u3d ≈ 3,5 m), a casa fica a ≈2,1 m do muro de cima e ≈1,2 m do muro de baixo, e quase na borda de baixo do degrau. A Defesa Civil do Espírito Santo indica 3 m como mínimo geral da casa para o talude acima e para a borda abaixo, e cada caso pede análise técnica. O vídeo não dá medidas de afastamento; o fechamento ("prefeitura e engenheiro") cobre o assunto. Se o usuário quiser, os degraus podem ser alargados na Fase 2.
2. **O morro desenhado tem 47% de inclinação (25°).** A Lei 6.766/1979, art. 3º, III, veda o parcelamento do solo urbano em terrenos com declividade igual ou superior a 30%, salvo se atendidas exigências específicas das autoridades competentes. A narração não cita os 30%; o dado fica registrado aqui.
3. **Estacas não são sempre a solução.** Em encosta com solo residual firme perto da superfície, sapata costuma bastar. O vídeo mostra estacas porque, no desenho, a camada solta é espessa (3,2 m) — e a cena 3 (sondagem) é justamente o que decide. A narração diz "as estacas atravessam essa camada", sem apresentar como regra universal.
4. **Sem trabalhadores em cena.** O plano não tem personagens; a escavadeira é o único "ator" além da casa translúcida. Se o usuário quiser operários, entram na Fase 2.
5. **A voz ainda não foi escolhida.** Os tempos assumem a Piper `pt_BR-faber-medium`. Com outra voz, os cortes mudam (derivados da voz real) e as animações/badges são reamarrados às palavras.

### Fontes consultadas

- Defesa Civil de Juiz de Fora, "Orientações técnicas" (cortes, muros, drenagem, vegetação): https://www.pjf.mg.gov.br/subsecretarias/sspdc/orientacoes_tecnicas.php
- Serviço Geológico do Brasil (CPRM), cartilha "Comunidade mais segura" (2007) — distâncias da borda, sinais de alerta, Defesa Civil 199: https://defesacivil.es.gov.br/Media/Capacitacao/CBPRG2018/COMUNIDADE%20SEGURA_CPRM.pdf
- Defesa Civil do Espírito Santo, slides "Estabilização de taludes" (2017) — cortes em degraus, mínimo geral de 3 m: https://defesacivil.es.gov.br/Media/Capacitacao/Material%20Did%C3%A1tico/CBPRG%20-%202017/Estabiliza%C3%A7%C3%A3o_de_Taludes.pdf
- CPRM, relatório de Capivari (SP, 2018) — a água entre o solo e a rocha encharca a camada e ela desliza: https://capivari.sp.gov.br/portal/wp-content/uploads/2023/03/MAPEAMENTO-CPRM-SERVICO-GEOLOGICO-DO-BRASIL.pdf
- Gerscovich (2010), "Muros de Arrimo", via TCC da UFSC (Joinville) — muros de flexão em L usam o peso do maciço sobre a base para o equilíbrio; água acumulada pode duplicar o empuxo: https://repositorio.ufsc.br/xmlui/bitstream/handle/123456789/253181/Trabalho%20de%20Conclus%C3%A3o%20de%20Curso%20-%20Jessica%20Falc%C3%A3o%20Gon%C3%A7alves.pdf
- UniRV, estudo de desempenho de muros de gabião e concreto ciclópico (drenagem atrás do muro): https://www.unirv.edu.br/conteudos/fckfiles/files/Desempenho%20de%20Muros%20de%20Conten%C3%A7%C3%A3o%20de%20Gabi%C3%A3o%20e%20Concreto%20Cicl%C3%B3pico%20Com%20Avalia%C3%A7%C3%A3o%20de%20Seus%20Respectivos%20Sistemas%20de%20Drenagem.pdf
- ABNT NBR 6484 (sondagem SPT) e NBR 6122 (fundações), via Estude Engenharia: https://estudeengenharia.com/sondagem-spt/
- Othávio Amorim (Otech Engenharia), "Radier, sapata ou estaca" (estaca atravessa camadas fracas até a resistente; sapata basta em solo residual firme): https://otech.eng.br/blog/radier-sapata-ou-estaca/
- Lei 12.651/2012 (Código Florestal), art. 4º, V — encostas com declividade superior a 45° (100%) são Área de Preservação Permanente, em zonas rurais ou urbanas: https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2012/lei/l12651.htm
- Lei 6.766/1979, art. 3º, parágrafo único, III — vedado o parcelamento urbano em terrenos com declividade igual ou superior a 30%, salvo exigências específicas das autoridades: https://www.planalto.gov.br/ccivil_03/leis/l6766.htm
