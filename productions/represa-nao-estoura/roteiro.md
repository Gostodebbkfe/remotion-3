# Roteiro — Por que a represa não estoura (versão 1.0)

> **Status:** AGUARDANDO APROVAÇÃO — implementação e renderização não iniciadas.
> **Formato:** 1080×1920 (9:16 vertical), 30 fps, 115 s (3450 frames, de 0 a 3449).
> **Timestamps:** MM:SS:FF (FF de 00 a 29). **Frames:** intervalos semiabertos [início, fim) — o frame final de uma cena é o primeiro da próxima; começa em 0, sem lacunas nem sobreposições.
> **Plano de dados:** `scene-plan.ts` (nesta pasta), com os mesmos tipos do contrato da skill.

## 1. Briefing de produção

- **Tema:** por que uma represa não estoura — e o que impede cada forma de falha.
- **Recorte técnico:** um único diorama 3D low-poly de um vale cortado (reservatório à esquerda, barragem de gravidade em seção no centro, rio a jusante), com 10 cenas e um ciclo problema → solução: a abertura mostra o empuxo crescer com a profundidade; as soluções são construídas em etapas — peso e atrito (deslizamento), seção triangular (tombamento), cortina de grout e drenagem (subpressão), drenos e filtros (piping), vertedouro e borda livre (galgamento) — e a represa é testada e monitorada nos casos reais.
- **Público:** leigo, assistindo no celular (Shorts/Reels).
- **Objetivo educativo:** explicar que a pressão cresce com a profundidade, como peso e atrito impedem o deslizamento, por que a seção triangular impede o tombamento, o que são subpressão e piping e como cortina de grout, drenagem e filtros os resolvem, o que fazem vertedouro e borda livre na cheia, como piezômetros e inclinômetros vigiam a obra — e fechar com os casos brasileiros (Itaipu e Tucuruí), a Lei 12.334 e a mensagem "represa segura não é sorte: é projeto e margem".
- **Duração:** 115 s, 10 cenas (10,6; 11,2; 12,5; 12,9; 11,3; 11,2; 12,3; 13,3; 11,2 e 8,5 s), 240 palavras de narração. O ritmo segue a voz aprovada no vídeo anterior: com a estimativa calibrada (0,0947 s/letra + 0,833 s por pausa), a fala mais apertada fica com 0,38 s de folga (s8) e a média em 0,60 s.
- **Tom:** didático e direto, uma ideia por cena, nome técnico sempre depois da explicação.
- **Direção de arte:** 3D low-poly com materiais foscos (`flatShading`), céu claro, vale em corte com aluvião em âmbar sobre rocha cinza, barragem de concreto clara, água azul; badges vermelhos para o problema, verdes para a solução, azul para informação e amarelo para atenção; legendas palavra a palavra com a palavra falada em destaque e palavras-chave em ciano.
- **Voz planejada:** `voice-00` (a mesma escolhida pelo usuário no vídeo "construir no morro"; Piper foi rejeitado por erros de português). Nenhum serviço pago será usado sem autorização.
- **Premissas do desenho (escala de referência: 1 u3d ≈ 20 m na seção da barragem):** o vale é plano e fica em corte no plano frontal; a barragem tem 3,6 u3d de altura (≈72 m — barragem média, didática; Itaipu, citada na s8, tem 196 m), face de montante vertical, coroamento e talude de jusante; o aluvião tem 0,6 u3d sobre a rocha de fundação; o nível normal fica a 2,0 u3d, a cheia de projeto a 2,4 u3d e o coroamento a 2,7 u3d (borda livre visível de 0,3 u3d); a soleira do vertedouro fica em 2,15 u3d. As medidas são do desenho, não recomendação de obra — ver "Premissas e limitações" no item 5.

## 2. Tabela cronológica completa

| Timestamp (Início - Fim) | Quadro (Frame Inicial - Final a 30 fps) | Narração (Locução TTS) | Descrição da Cena & Câmera | Props & Elementos 3D/2D | Animações & Transições (Remotion Props / Spring / Interpolate) | Badges & Textos (Highlights) |
| --- | --- | --- | --- | --- | --- | --- |
| 00:00:00 - 00:10:18 | 0 - 318 | Um lago inteiro empurra contra a represa, e a pressão só cresce com a profundidade. Por que essa parede não estoura? | A pressão cresce com a profundidade: o triângulo de empuxo acende na face (pressure.tri) e as setas ficam mais longas no fundo. Badge amarelo ÁGUA EMPURRA. A palavra "estoura" fecha com thud.<br>Câmera: frame local 0: alvo [0, 1.0, 0.5], distância 23, azimute 26°, elevação 13°<br>frame local 51: alvo [-1.8, 1.1, 1.3], distância 10.5, azimute 12°, elevação 6° (soft)<br>frame local 318: alvo [-1.2, 0.6, 1.4], distância 11, azimute 14°, elevação 6° (linear) | Vale em corte (aluvião sobre rocha); barragem de gravidade em seção; reservatório cheio; triângulo de pressão na face de montante (ausente → acende). | `pressure.tri` de 0 a 1 (0-1), spring, damping 11, frames locais 112–142 | ÁGUA EMPURRA (warning + subtítulo "Quanto mais fundo, mais força"), frames locais 116–318<br>Legenda: Blocos provisórios; palavras-chave em ciano: EMPURRA, PRESSÃO, PROFUNDIDADE. |
| 00:10:18 - 00:21:24 | 318 - 654 | A água tenta escorregar a represa rio abaixo. Não vai: o peso do concreto e o atrito na rocha seguram, com margem de segurança. | A força amarela de escorregamento tenta empurrar a barragem rio abaixo (slide.force); em "atrito" o atrito acende na base (friction) e a força cai com margem de segurança. Badges: DESLIZAMENTO (vermelho) e PESO + ATRITO (azul).<br>Câmera: frame local 0: alvo [-1.2, 0.6, 1.4], distância 11, azimute 14°, elevação 6°<br>frame local 36: alvo [0.2, -0.1, 1.5], distância 9.5, azimute 16°, elevação 4° (soft)<br>frame local 203: alvo [0.4, -0.2, 1.5], distância 8.5, azimute 20°, elevação 4° (soft)<br>frame local 336: alvo [0, 0.8, 1.5], distância 11.5, azimute 12°, elevação 7° (linear) | Barragem em pé com seta de escorregamento; marca de atrito na base; peso do concreto. | `pressure.tri` de 1 a 0 (0-1), interpolate inOut, frames locais 0–21<br>`slide.force` de 0 a 1 (0-1), spring, damping 11, frames locais 34–64<br>`friction` de 0 a 1 (0-1), spring, damping 12, frames locais 203–229<br>`slide.force` de 1 a 0.25 (0-1), interpolate inOut, frames locais 240–254 | DESLIZAMENTO (negative + subtítulo "A água tenta escorregar"), frames locais 36–157<br>PESO + ATRITO (info + subtítulo "Concreto e rocha seguram com folga"), frames locais 158–336<br>Legenda: Blocos provisórios; palavras-chave: ESCORREGAR, ATRITO, MARGEM. |
| 00:21:24 - 00:34:09 | 654 - 1029 | E tentar tombar? O empuxo puxa o pé de jusante para frente. A seção triangular alarga a base e põe o centro de gravidade no lugar certo. | Em "tombar" a seta de tombamento aparece e a barragem pende sutilmente para jusante (overturn.show, dam.tilt); em "triangular" a seção alarga e endireita com a base larga e o centro de gravidade no lugar. Badges: TOMBAMENTO (vermelho) e SEÇÃO TRIANGULAR (azul).<br>Câmera: frame local 0: alvo [0, 0.8, 1.5], distância 11.5, azimute 12°, elevação 7°<br>frame local 28: alvo [0.1, 1.1, 1.5], distância 12, azimute 8°, elevação 8° (soft)<br>frame local 206: alvo [0.3, 1.3, 1.5], distância 10, azimute 8°, elevação 10° (soft)<br>frame local 375: alvo [0, 0.2, 1.5], distância 10.5, azimute 15°, elevação 5° (linear) | Barragem com seta de tombamento; rotação sutil; seção triangular em destaque; centro de gravidade. | `slide.force` de 0.25 a 0 (0-1), interpolate inOut, frames locais 0–18<br>`friction` de 1 a 0 (0-1), interpolate inOut, frames locais 0–18<br>`overturn.show` de 0 a 1 (0-1), spring, damping 11, frames locais 26–54<br>`dam.tilt` de 0 a 0.045 (rad), interpolate out, frames locais 71–91<br>`dam.tilt` de 0.045 a 0 (rad), interpolate inOut, frames locais 202–226<br>`overturn.show` de 1 a 0 (0-1), interpolate inOut, frames locais 204–222 | TOMBAMENTO (negative + subtítulo "Roda sobre o pé de jusante"), frames locais 28–191<br>SEÇÃO TRIANGULAR (info + subtítulo "Base larga, centro na hora certa"), frames locais 192–375<br>Legenda: Blocos provisórios; palavras-chave: TOMBAR, TRIANGULAR. |
| 00:34:09 - 00:47:06 | 1029 - 1416 | O pior vem de baixo: a água infiltra na fundação e tenta levantar a barragem. A cortina de grout fecha a rocha, e a galeria de drenagem alivia a pressão. | A subpressão tenta levantar a barragem (uplift.arrows); em "grout" a cortina injeta na rocha (curtain.show); em "galeria" a galeria e os drenos abrem e aliviam a pressão (gallery.show, drains.show). Badges: SUBPRESSÃO (vermelho) e CORTINA + DRENAGEM (azul).<br>Câmera: frame local 0: alvo [0, 0.2, 1.5], distância 10.5, azimute 15°, elevação 5°<br>frame local 133: alvo [-0.1, -0.9, 1.5], distância 9.5, azimute 14°, elevação 3° (soft)<br>frame local 209: alvo [-0.5, -0.7, 1.4], distância 8, azimute 18°, elevação 5° (soft)<br>frame local 286: alvo [-0.2, -0.5, 1.4], distância 7.5, azimute 20°, elevação 5° (soft)<br>frame local 387: alvo [-0.3, -0.5, 1.5], distância 9.5, azimute 16°, elevação 4° (linear) | Setas de subpressão na fundação; cortina de grout a montante; galeria de drenagem com drenos. | `uplift.arrows` de 0 a 1 (0-1), spring, damping 11, frames locais 131–159<br>`curtain.show` de 0 a 1 (0-1), spring, damping 12, frames locais 235–265<br>`gallery.show` de 0 a 1 (0-1), spring, damping 12, frames locais 286–314<br>`drains.show` de 0 a 1 (0-1), spring, damping 12, frames locais 294–318<br>`uplift.arrows` de 1 a 0.2 (0-1), interpolate out, frames locais 332–352 | SUBPRESSÃO (negative + subtítulo "A água tenta levantar a barragem"), frames locais 133–208<br>CORTINA + DRENAGEM (info + subtítulo "Fecha a rocha e alivia a pressão"), frames locais 209–387<br>Legenda: Blocos provisórios; palavras-chave: INFILTRA, CORTINA, DRENAGEM. |
| 00:47:06 - 00:58:15 | 1416 - 1755 | Se a água achar um caminho por dentro, leva terra junto e abre um túnel: é o piping. Drenos e filtros deixam sair a água, não o solo. | Em "caminho" o caminho de percolação abre na fundação (piping.path) e as partículas são arrastadas (piping.flow); em "Drenos" a zona filtro e os drenos capturam as partículas e o fluxo cai (filter.show). Badges: PIPING (vermelho) e DRENOS + FILTROS (azul).<br>Câmera: frame local 0: alvo [-0.3, -0.5, 1.5], distância 9.5, azimute 16°, elevação 4°<br>frame local 48: alvo [0.4, -0.7, 1.5], distância 8.5, azimute 20°, elevação 4° (soft)<br>frame local 215: alvo [0.5, -0.5, 1.5], distância 7.5, azimute 22°, elevação 5° (soft)<br>frame local 339: alvo [0.2, -0.2, 1.5], distância 10, azimute 18°, elevação 6° (linear) | Caminho de percolação com partículas de solo; drenos; zona filtro. | `piping.path` de 0 a 1 (0-1), spring, damping 11, frames locais 46–74<br>`piping.flow` de 0 a 1 (0-1), interpolate out, frames locais 93–113<br>`filter.show` de 0 a 1 (0-1), spring, damping 12, frames locais 215–241<br>`piping.flow` de 1 a 0.15 (0-1), interpolate out, frames locais 255–271<br>`piping.path` de 1 a 0.3 (0-1), interpolate inOut, frames locais 255–271 | PIPING (negative + subtítulo "Erosão por dentro leva o solo"), frames locais 173–214<br>DRENOS + FILTROS (info + subtítulo "Deixa sair a água, não o solo"), frames locais 215–339<br>Legenda: Blocos provisórios; palavras-chave: TÚNEL, PIPING, FILTROS. |
| 00:58:15 - 01:09:21 | 1755 - 2091 | Na cheia, o nível sobe. O vertedouro libera o excedente pela cima, e a borda livre dá folga. Transbordar seria o fim. | Em "sobe" o nível do reservatório sobe até a cheia (water.level); em "vertedouro" o fluxo abre pela soleira e pelo talude (spill.flow); em "borda" a folga entre o nível e o coroamento é marcada (freeboard.mark). Badges: VERTEDOURO (azul) e BORDA LIVRE (amarelo).<br>Câmera: frame local 0: alvo [0.2, -0.2, 1.5], distância 10, azimute 18°, elevação 6°<br>frame local 45: alvo [-0.4, 2.1, 1.4], distância 9, azimute 12°, elevação 10° (soft)<br>frame local 186: alvo [-0.6, 2.3, 1.4], distância 8, azimute 10°, elevação 12° (soft)<br>frame local 336: alvo [-0.2, 1.6, 1.5], distância 10, azimute 14°, elevação 9° (linear) | Reservatório com nível subindo; vertedouro descarregando; marca da borda livre. | `piping.path` de 0.3 a 0 (0-1), interpolate inOut, frames locais 0–21<br>`piping.flow` de 0.15 a 0 (0-1), interpolate inOut, frames locais 0–21<br>`filter.show` de 1 a 0 (0-1), interpolate inOut, frames locais 0–21<br>`water.level` de 0 a 1 (0-1), interpolate out, frames locais 27–57<br>`spill.flow` de 0 a 1 (0-1), interpolate out, frames locais 82–108<br>`freeboard.mark` de 0 a 1 (0-1), spring, damping 12, frames locais 186–210 | VERTEDOURO (info + subtítulo "Libera a cheia pela cima"), frames locais 84–185<br>BORDA LIVRE (warning + subtítulo "Folga até o topo: transbordar é o fim"), frames locais 186–336<br>Legenda: Blocos provisórios; palavras-chave: CHEIA, VERTEDOURO, BORDA. |
| 01:09:21 - 01:22:00 | 2091 - 2460 | E como sabemos que está tudo bem? Piezômetros medem a pressão lá dentro, inclinômetros medem o movimento. Leituras o tempo todo. | Em "Piezômetros" os piezômetros acendem na fundação e o inclinômetro na barragem (instr.show); em "Leituras" os pontos pulsam o tempo todo (instr.pulse). Badges azuis PIEZÔMETRO e INCLINÔMETRO.<br>Câmera: frame local 0: alvo [-0.2, 1.6, 1.5], distância 10, azimute 14°, elevação 9°<br>frame local 107: alvo [0.1, 0.5, 1.4], distância 8.5, azimute 22°, elevação 6° (soft)<br>frame local 198: alvo [0.3, 0.8, 1.4], distância 7.5, azimute 24°, elevação 7° (soft)<br>frame local 369: alvo [0.1, 0.9, 1.4], distância 11, azimute 20°, elevação 8° (linear) | Piezômetros na fundação; inclinômetro na barragem; leituras pulsando; rótulos das partes. | `water.level` de 1 a 0 (0-1), interpolate inOut, frames locais 0–30<br>`spill.flow` de 1 a 0 (0-1), interpolate inOut, frames locais 0–24<br>`freeboard.mark` de 1 a 0 (0-1), interpolate inOut, frames locais 0–24<br>`instr.show` de 0 a 1 (0-1), spring, damping 12, frames locais 105–137<br>`instr.pulse` de 0 a 1 (0-1), interpolate out, frames locais 302–322 | PIEZÔMETRO (info + subtítulo "Mede a pressão lá dentro"), frames locais 107–197<br>INCLINÔMETRO (info + subtítulo "Mede o movimento, o tempo todo"), frames locais 198–369<br>Legenda: Blocos provisórios; palavras-chave: PIEZÔMETROS, INCLINÔMETROS. |
| 01:22:00 - 01:35:09 | 2460 - 2859 | Itaipu tem 196 metros de concreto, um prédio de 65 andares. Tucuruí despeja 110 mil metros cúbicos por segundo e vigia tudo com mais de 1.800 instrumentos. | Em "196" a barragem ganha brilhos de destaque (case.show) — prédio de 65 andares; em "Tucuruí" o fluxo do vertedouro e a instrumentação completam a cena. Badges verdes ITAIPIU 196 M e MAIS DE 1.800.<br>Câmera: frame local 0: alvo [0.1, 0.9, 1.4], distância 11, azimute 20°, elevação 8°<br>frame local 34: alvo [0, 1.2, 0.7], distância 24, azimute 28°, elevação 14° (soft)<br>frame local 167: alvo [0.4, 1.4, 0.9], distância 20, azimute 32°, elevação 12° (soft)<br>frame local 399: alvo [0, 1.1, 0.8], distância 20, azimute 26°, elevação 12° (linear) | Barragem com brilhos; vertedouro em fluxo; instrumentos; rótulos dos números. | `case.show` de 0 a 1 (0-1), spring, damping 12, frames locais 32–60 | ITAIPIU 196 M (positive + subtítulo "Um prédio de 65 andares de concreto"), frames locais 34–166<br>MAIS DE 1.800 (positive + subtítulo "Tucuruí vigia o tempo todo"), frames locais 167–399<br>Legenda: Blocos provisórios; palavras-chave: ITAIPIU, TUCURUÍ. |
| 01:35:09 - 01:46:15 | 2859 - 3195 | No Brasil, toda represa segue a Lei 12.334 e é projetada para a cheia de mil anos. Represa segura não é sorte: é projeto e margem. | Badge azul LEI 12.334 durante a parte do Brasil. Em "cheia" o reservatório sobe para a cheia de projeto e o vertedouro entra em ação (water.level, spill.flow); em "projeto" os rótulos finais acendem (final.labels). Badge verde grande REPRESA SEGURA.<br>Câmera: frame local 0: alvo [0, 1.1, 0.8], distância 20, azimute 26°, elevação 12°<br>frame local 79: alvo [0, 1.3, 0.5], distância 23, azimute 31°, elevação 15° (soft)<br>frame local 147: alvo [0, 1.4, 0.6], distância 22, azimute 33°, elevação 15° (soft)<br>frame local 336: alvo [0, 1.2, 0.6], distância 22.5, azimute 30°, elevação 14° (linear) | Reservatório na cheia; vertedouro ativo; rótulos finais das partes. | `case.show` de 1 a 0 (0-1), interpolate inOut, frames locais 0–21<br>`water.level` de 0 a 1 (0-1), interpolate out, frames locais 141–177<br>`spill.flow` de 0 a 1 (0-1), interpolate out, frames locais 157–181<br>`final.labels` de 0 a 1 (0-1), spring, damping 12, frames locais 277–307 | LEI 12.334 (info + subtítulo "Toda represa é monitorada"), frames locais 79–211<br>REPRESA SEGURA (positive + subtítulo "Projeto e margem, não sorte" (grande)), frames locais 212–336<br>Legenda: Blocos provisórios; palavras-chave: LEI, PROJETO, MARGEM. |
| 01:46:15 - 01:55:00 | 3195 - 3450 | É assim que a represa segura o lago. Gostou? Comenta 10 pro próximo vídeo! | Plano final com todos os rótulos e o vertedouro em repouso; fade de encerramento. As legendas fecham com o CTA palavra a palavra: "É ASSIM QUE A REPRESA SEGURA O LAGO. GOSTOU? COMENTA 10 PRÓXIMO VÍDEO!"<br>Câmera: frame local 0: alvo [0, 1.2, 0.6], distância 22.5, azimute 30°, elevação 14°<br>frame local 255: alvo [0.3, 1.4, 0.8], distância 21, azimute 37°, elevação 14° (soft) | Cena congelada com rótulos; fade de encerramento. | `water.level` de 1 a 0 (0-1), interpolate inOut, frames locais 0–36<br>`spill.flow` de 1 a 0 (0-1), interpolate inOut, frames locais 0–30<br>`fade` de 0 a 1 (0-1), interpolate in, frames locais 233–255 | <br>Legenda: Blocos CTA palavra a palavra; palavras-chave: COMENTA, 10. |

## 3. Estrutura de State / Props para Remotion

O contrato de dados está em `scene-plan.ts` (nesta pasta) e segue `references/scene-plan-contract.md` da skill: `VideoConfig` (width 1080, height 1920, fps 30, durationInFrames 3450, theme "low-poly-3d-represa", language "pt-BR") e `ScenePlan` (id, startFrame, durationInFrames, voKey, narration, camera com chaves, objects com ids estáveis, animations com alvo "objeto.propriedade" e unidade, badges problem/solution/neutral, highlights, captions provisórias e audioCues com status). Na Fase 2, o arquivo vira `src/data/scenes.ts` sem tradução de formato: o bloco de tempo passa a ser importado de `utils/timing.ts` e `utils/animation.ts`, e os cortes passam a ser derivados da duração real da narração.

- **Linha do tempo determinística:** tudo é função pura do frame atual — sem timers, `Date.now`, efeitos que incrementam estado ou `Math.random` não semeado (o Remotion `random(seed)` é usado onde há aleatoriedade). Dentro de cada `Sequence`, os componentes usam frames locais.
- **Camada 3D:** `@remotion/three` + Three.js/React Three Fiber, um único `World` persistente; cada objeto lê o seu estado de `evaluateTrack(scenes, "alvo.propriedade", frameGlobal)`. Câmera única com poses-chave em coordenadas orbitais (alvo, distância, azimute, elevação), interpoladas entre chaves. A chave final de cada cena é idêntica à primeira da seguinte (pose `SH.a`…`SH.i`), verificado na importação.
- **Geometria base (u3d, z-fighting já lição aprendida):** vale em corte no plano frontal `zf = 1,6` com `z0 = −3,0`; camadas `alluvTop = 0` / `alluvBottom = −0,6` / `rockBottom = −5,0` **nunca coplanares** (a camada firme vai de `bottom` até `alluvBottom` exatamente); barragem em seção com `xUp = −1,2`, coroamento `−1,2…−0,5` em `y = 2,7`, pé de jusante `xToe = 1,7` em `y = −0,9` (chaveada na rocha); reservatório `x0 = −5,5` até a face; galeria em `(−0,55; 0,35)`; cortina em `x = −0,95`. Setas, triângulo de pressão, partículas e fluxos ficam **deslocados em `zf + 0,02…0,06`** (sem superfícies coplanares).
- **Áudio:** `audioCues` com `kind: narration | sfx`, `src`, `at` (frame global), `volume` e `status: "planned" | "ready"`; na Fase 2 o mix soma as faixas respeitando `Sequence`.
- **Câmera:** poses em `orbit(alvo, distância, azimute°, elevação°)`; `az = 0` de frente para o corte (+z), positivo vindo da direita; keys com `easing: soft | linear | inOut | out | in`; as chaves cobrem 0 até `durationInFrames` e as âncoras usam `W(cena, índice, palavra)` (a importação falha se o texto mudar).
- **Ciclo problema → solução:** o empuxo abre a ameaça (s1) e cada mecanismo de proteção é apresentado como resposta — peso+atrito (s2), seção triangular (s3), cortina+drenagem (s4), drenos+filtros (s5), vertedouro+borda livre (s6) — antes da instrumentação (s7), dos casos reais (s8), da lei e da cheia de projeto (s9) e do CTA final (s10).

## 4. Áudio e montagem

### Narração integral (idêntica à tabela)

**s1** (21 palavras): Um lago inteiro empurra contra a represa, e a pressão só cresce com a profundidade. Por que essa parede não estoura?

**s2** (24 palavras): A água tenta escorregar a represa rio abaixo. Não vai: o peso do concreto e o atrito na rocha seguram, com margem de segurança.

**s3** (27 palavras): E tentar tombar? O empuxo puxa o pé de jusante para frente. A seção triangular alarga a base e põe o centro de gravidade no lugar certo.

**s4** (30 palavras): O pior vem de baixo: a água infiltra na fundação e tenta levantar a barragem. A cortina de grout fecha a rocha, e a galeria de drenagem alivia a pressão.

**s5** (28 palavras): Se a água achar um caminho por dentro, leva terra junto e abre um túnel: é o piping. Drenos e filtros deixam sair a água, não o solo.

**s6** (22 palavras): Na cheia, o nível sobe. O vertedouro libera o excedente pela cima, e a borda livre dá folga. Transbordar seria o fim.

**s7** (21 palavras): E como sabemos que está tudo bem? Piezômetros medem a pressão lá dentro, inclinômetros medem o movimento. Leituras o tempo todo.

**s8** (27 palavras): Itaipu tem 196 metros de concreto, um prédio de 65 andares. Tucuruí despeja 110 mil metros cúbicos por segundo e vigia tudo com mais de 1.800 instrumentos.

**s9** (26 palavras): No Brasil, toda represa segue a Lei 12.334 e é projetada para a cheia de mil anos. Represa segura não é sorte: é projeto e margem.

**s10** (14 palavras): É assim que a represa segura o lago. Gostou? Comenta 10 pro próximo vídeo!

**Total: 240 palavras.** Duração estimada da fala: 94,7 ms por letra + 0,833 s após cada pontuação final dentro da fala (calibração da voz `voice-00` no vídeo "construir no morro"). Com essa estimativa, a folga mínima no fim de uma cena é de 0,38 s (s8) e a média fica em 0,60 s. Depois do TTS, os cortes são derivados da voz real: cada fala começa 0,25 s após o corte da sua cena (a primeira, 0,45 s após o som de abertura) e as falas se encadeiam com pausas de 0,5–0,7 s; se a narração não couber em 115 s, o texto é encurtado antes de acelerar a voz.

### Voz

`voice-00` — a voz escolhida pelo usuário no vídeo "construir no morro" (Piper foi rejeitado por erros de português). Intenção: leitura didática, frases curtas, pausas nas vírgulas e pontos. Nenhum serviço pago sem autorização explícita.

### Efeitos (sintetizados por código, sem direitos de terceiros)

whoosh-soft (s1, frame local 0, vol 0.3)
water-rise (s1, frame local 20, vol 0.26)
pressure (s1, frame local 116, vol 0.24)
badge (s1, frame local 116, vol 0.28)
tick (s1, frame local 142, vol 0.18)
thud (s1, frame local 283, vol 0.32)
rewind (s2, frame local 0, vol 0.24)
slide (s2, frame local 36, vol 0.3)
badge (s2, frame local 36, vol 0.28)
clunk (s2, frame local 175, vol 0.26)
badge (s2, frame local 158, vol 0.26)
rumble-soft (s2, frame local 240, vol 0.3)
glow (s2, frame local 269, vol 0.24)
rewind (s3, frame local 0, vol 0.24)
badge (s3, frame local 28, vol 0.3)
pressure (s3, frame local 73, vol 0.24)
badge (s3, frame local 192, vol 0.26)
clunk (s3, frame local 206, vol 0.28)
thud (s3, frame local 254, vol 0.24)
glow (s3, frame local 302, vol 0.24)
rewind (s4, frame local 0, vol 0.24)
pressure (s4, frame local 65, vol 0.26)
badge (s4, frame local 133, vol 0.3)
badge (s4, frame local 209, vol 0.26)
drill (s4, frame local 235, vol 0.3)
glow (s4, frame local 286, vol 0.24)
flow (s4, frame local 334, vol 0.28)
rewind (s5, frame local 0, vol 0.24)
clunk (s5, frame local 105, vol 0.22)
gush (s5, frame local 153, vol 0.3)
badge (s5, frame local 173, vol 0.3)
badge (s5, frame local 215, vol 0.26)
fill (s5, frame local 235, vol 0.24)
tick (s5, frame local 309, vol 0.18)
rewind (s6, frame local 0, vol 0.24)
water-rise (s6, frame local 45, vol 0.3)
badge (s6, frame local 84, vol 0.3)
gush (s6, frame local 113, vol 0.3)
badge (s6, frame local 186, vol 0.26)
shimmer (s6, frame local 220, vol 0.2)
whoosh-soft (s6, frame local 260, vol 0.26)
rewind (s7, frame local 0, vol 0.24)
badge (s7, frame local 107, vol 0.3)
tick (s7, frame local 155, vol 0.18)
badge (s7, frame local 198, vol 0.26)
click (s7, frame local 302, vol 0.22)
glow (s7, frame local 342, vol 0.24)
rewind (s8, frame local 0, vol 0.24)
badge (s8, frame local 34, vol 0.3)
whoosh-big (s8, frame local 93, vol 0.26)
badge (s8, frame local 167, vol 0.3)
ding (s8, frame local 269, vol 0.24)
glow (s8, frame local 343, vol 0.26)
shimmer (s8, frame local 354, vol 0.2)
rewind (s9, frame local 0, vol 0.24)
badge (s9, frame local 79, vol 0.3)
pressure (s9, frame local 147, vol 0.24)
badge (s9, frame local 212, vol 0.3)
glow (s9, frame local 277, vol 0.26)
whoosh-big (s9, frame local 300, vol 0.26)
whoosh-soft (s10, frame local 0, vol 0.22)
badge (s10, frame local 113, vol 0.26)
final (s10, frame local 223, vol 0.32)

### Trilha

Música instrumental original gerada por código (mesma linha dos vídeos anteriores): abertura em suspensão para a pergunta, tensão nas ameaças (escorregamento e tombamento), alívio na drenagem, correnteza na cheia do vertedouro, pulso de medição na instrumentação, brilho nos casos brasileiros, clímax contido na cheia de projeto e resolução no CTA. Nível de narração com duck automático (mesma receita aprovada).

### Legendas

Blocos provisórios de até 17 caracteres; depois do TTS saem palavra a palavra, com a palavra falada em destaque e as palavras-chave em ciano: EMPURRA, PRESSÃO, PROFUNDIDADE, ESCORREGAR, ATRITO, MARGEM, TOMBAR, TRIANGULAR, INFILTRA, CORTINA, DRENAGEM, TÚNEL, PIPING, FILTROS, CHEIA, VERTEDOURO, BORDA, PIEZÔMETROS, INCLINÔMETROS, ITAIPIU, TUCURUÍ, LEI, PROJETO, COMENTA, 10.

## 5. Critérios de aceite e notas de verificação

### Conferido no plano (Fase 1)

- `tsc --strict` passa sem erros em `scene-plan.ts`.
- Importação do plano executa todas as verificações internas: 10 cenas, soma exata de 3450 frames, sem buracos nem sobreposições, primeira cena em 0 e última terminando em 3450.
- Câmera cobre cada cena inteira (primeira chave em 0, última no fim da cena) e a última pose de cada cena é idêntica à primeira da seguinte (`SH.a`…`SH.i`) — sem cortes secos de câmera.
- Todas as âncoras de palavra `W(...)` batem com o texto da narração (a importação falharia se alguma palavra mudasse de índice) e caem dentro da duração da sua cena.
- Badges com `appearAt` dentro da cena e `disappearAt` depois do aparecimento; animações com `endFrame ≥ startFrame`.
- Folga estimada de fala em todas as cenas: mínima 0,38 s (s8), média 0,60 s (estimativa voice-00); se a voz real sair diferente, os cortes são recalculados na Fase 2.
- 63 efeitos de áudio mapeados em 10 falas, todos com `sfx` da biblioteca existente (`public/audio/sfx/`).

### Premissas e limitações (para a aprovação)

- O desenho é ilustrativo: as medidas da barragem, do reservatório e da fundação são do desenho, não uma recomendação de projeto.
- A hidrostática aparece como triângulo de pressão crescente com a profundidade — conceito correto, sem números de cálculo.
- O piping é ilustrativo (túnel e partículas); a erosão interna real depende de gradiente, gradiente crítico e filtro — aqui o conceito basta.
- Os números de Itaipu e Tucuruí são os oficiais arredondados para a fala (196 m ≈ prédio de 65 andares; 110 mil m³/s; "mais de 1.800 instrumentos" para os 1.837 de Tucuruí).
- "Cheia de mil anos" é a didática usual do projeto; a norma real usa cheia decamilenar/PMF conforme a classe da barragem.
- Nenhuma pessoa em cena ("palito"); materiais opacos; superfícies não coplanares (lição do z-fighting do vídeo anterior — camadas com `bottom` exatos e elementos gráficos deslocados em `zf + 0,02…0,06`); legendas e badges só com fade.

### Fontes consultadas

- uai.com.br (2026), "Por que barragens desabam" — modos de falha (deslizamento, tombamento, erosão); fator de segurança ≥ 1,5; seção triangular alinha o centro de gravidade com a linha de impulso; Lei 12.334/2010 (ANA), NBR 13028, piezômetros e instrumentação.
- PUCRS/revistaseletricas e material de apoio — hidrostática: pressão P = γ·h, resultante F = γ·h²/2 agindo a 1/3 da altura; verificações de flutuação (subpressão) na base.
- snirh.gov.br (manual de pequenas barragens) — soleira do vertedouro no nível máximo normal; borda livre ≥ 1 m entre o nível máximo e o coroamento.
- 1001ferramentas (2026) — vertedouro tipo ogee (Creager), cheia decamilenar/PMF, vazão Q = C·L·H^1,5, riscos de cavitação e transbordamento.
- linkedin/modos de falha de barragens — galgamento (overtopping) e piping (erosão interna) entre as principais causas históricas; a brecha cresce rapidamente depois do início.
- itaipu.gov.br — Itaipu: 196 m de altura, 7.919 m de extensão, barragem de gravidade aliviada, 12,3 milhões de m³ de concreto, mais de 30 anos de dados de instrumentação.
- gazetacarajas e noticiamarajo (2026), Tucuruí — vertedouro com capacidade de 110 mil m³/s; 1.837 instrumentos de monitoramento; manutenção preventiva de drenos; tremores de 2026 monitorados.
- fractaleng e erg (2026) — colmatação de drenos como problema de monitoramento; PSB/PAE; Lei 12.334/2010 e 14.066/2020.
