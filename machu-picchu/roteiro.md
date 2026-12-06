# Roteiro — Machu Picchu: como construíram uma cidade no topo dos Andes? (YouTube Shorts)

> **Fase 1 — aguardando aprovação.** Implementação, TTS, stills e renderização **não** iniciados.
> Convenção: timestamps `MM:SS:FF` a 30 fps; frames em intervalo semiaberto `[início, fim)` —
> o frame final listado de uma cena é o primeiro da próxima (ex.: cena 1 = `[0, 210)`, último frame exibido 209).
> Formato: **90 s · 1080×1920 (9:16) · 30 fps · 2700 frames · pt-BR**, público leigo, narração didática, informal e ágil.
> Arquivos desta fase: `machu-picchu/roteiro.md` (este), `machu-picchu/scene-plan.ts`, `machu-picchu/production-status.md`.

## 1. Briefing de produção

- **Tema/recorte:** Machu Picchu (Peru) como problema de engenharia, não só paisagem — como os incas
  acessaram, transportaram/cortaram granito, encaixaram pedras sem argamassa e estabilizaram a encosta
  para erguer uma cidade a 2.430 m, e por que ela sobreviveu sem ser conquistada pelos espanhóis.
- **Sistema construído diante do espectador (diorama persistente único):** a crista de Machu Picchu com o
  pico Huayna Picchu ao fundo, o vale do Urubamba abaixo, os terraços na encosta, o Caminho Inca com
  escadas de pedra e a cidade de granito (setor agrícola + setor urbano/templos). O mesmo mundo permanece
  entre todos os cortes; cada solução instalada fica visível nas cenas seguintes.
- **Cadeia problema → solução (5 ciclos):**
  1. *Como chegar?* Sem estrada, a 2.430 m → **Caminho Inca** com escadas de pedra.
  2. *Como construir sem ferro, roda ou animais de carga?* → corte do granito com martelos de pedra,
     bronze e areia; transporte com cordas, alavancas e trabalho coletivo.
  3. *Como as pedras ficam de pé sem argamassa?* → **encaixe preciso** bloco a bloco (com leve flexibilidade em tremores).
  4. *Como a encosta não desmorona com a chuva?* → **terraços** com muros de contenção e drenagem.
  5. *Por que ela não foi destruída/conquistada e por que só foi "revelada" em 1911?* → nunca conquistada
     pelos espanhóis; Bingham foi guiado por moradores locais; hoje Patrimônio UNESCO com visitas limitadas.
- **Público/objetivo:** leigo em celular; ao fim, entender Machu Picchu como obra de engenharia inca em
  equilíbrio com a montanha (não como mistério sobrenatural nem só "foto bonita").
- **Tom da narração:** segunda pessoa, frases curtas, conectores causais ("só que", "mas", "por isso",
  "então/depois"); sem introdução de canal, sem pedidos de engajamento, sem jargão sem explicação.
  Termo técnico só depois de mostrar a necessidade (ex.: "terraços" aparece quando a encosta precisa ser segurada).
- **Direção de arte (template low-poly 3D, `@remotion/three` + React Three Fiber):** materiais foscos
  (`flatShading`), FOV 24°, luz suave com sombras; montanha verde-acinzentada e Huayna Picchu em cinza,
  cidade em granito claro/bege, terraços verde-mais-vivo, Caminho Inca em pedra clara, rio azul no vale.
  Céu andino claro que fecha em nuvens na cena de altitude/chuva. Problema = vermelho + ✖; solução = verde + ✔;
  termo/neutro = azul + i; pergunta = amarelo + ?. Margens seguras 1080×1920: nada importante acima de ~250 px
  nem abaixo de ~1540 px; badges a partir de ~262 px; legenda centrada em ~1418 px.
- **TTS planejado (Fase 2, sujeito à aprovação):** provedor gratuito **edge-tts**, voz masculina
  `pt-BR-AntonioNeural` (alternativa feminina `pt-BR-ThalitaMultilingualNeural`). ElevenLabs (ex.: "Liam")
  **só** com autorização específica de uso/custo — não está autorizada neste briefing.
- **Premissas factuais (resumo; detalhes na seção 5):** altitude 2.430 m; construção por volta de 1450
  (tradição; datação recente sugere ocupação desde c. 1420) por ordem de Pachacuti, imperador inca, como
  propriedade/refúgio real — interpretação consensual, sem registros escritos contemporâneos; espanhóis
  nunca conquistaram o sítio; Hiram Bingham o apresentou internacionalmente em 1911, guiado pelo morador
  Melchor Arteaga (moradores locais já o conheciam e cultivavam os terraços); UNESCO desde 1983.
  Transporte/corte de pedras e flexibilidade sísmica são apresentados de forma esquemática/didática.

## 2. Tabela cronológica completa

| Timestamp (Início - Fim) | Quadro (Frame Inicial - Final a 30 fps) | Narração (Locução TTS) | Descrição da Cena & Câmera | Props & Elementos 3D/2D | Animações & Transições (Remotion Props / Spring / Interpolate) | Badges & Textos (Highlights) |
| --- | --- | --- | --- | --- | --- | --- |
| 00:00:00 – 00:07:00 | 0 – 210 | Você vê Machu Picchu no topo da montanha e pensa: como construíram uma cidade ali? | Plano aberto do vale e da montanha (pose `wideFar`: alvo [0,1.2,0], d=56, az 32°, el 20°); dolly-in com leve órbita até o cartão-postal (`postcard`: d=52, az 18°, el 14°), Huayna Picchu atrás da cidade; a cidade já aparece parcialmente no frame 0. | `mountain`, `huayna`, `city` (emergindo), `vegetation`, `river` no vale, `clouds` baixa. | `city.build` spring 0→1 (local −3→45, damping 11, unit 0-1); `mountain.reveal` interpolate 0→1 (local 0→75, easing out, 0-1); câmera `wideFar→postcard` (keys local 0 e `end(0)`, easing soft). | ❓ COMO CONSTRUÍRAM ISTO AQUI? (warning, `appearAt W(s1,9)` "pensa" → `end(0)-6`). Highlights: MACHU, PICCHU, MONTANHA, CIDADE. |
| 00:07:00 – 00:14:15 | 210 – 435 | Só que não há estrada até lá: 2.430 metros de altitude, ar rarefeito e encostas íngremes nos Andes. | Câmera aproxima e sobe (`postcard→altitude`: alvo [0,2.2,-0.5], d=30, az 26°, el 16°); a cidade encolhe no quadro, nuvens envolvem a crista e o vale aprofunda abaixo — sensação de isolamento. | `mountain`, `huayna`, `city` (longe), `clouds` (fechando), `river` lá embaixo, `vegetation`. | `clouds.opacity` interpolate 0→1 (`W(s2,7)`→`W(s2,7)+30`, out, 0-1); câmera com keys local 0 / `s(4.0)` / `end(1)` (soft). | ✖ SEM ESTRADA (negative, `W(s2,4)` "estrada" → `W(s2,11)-3`); ℹ 2.430 M DE ALTITUDE (info, `W(s2,7)` → `end(1)-6`). Highlights: ESTRADA, ALTITUDE, ANDES. |
| 00:14:15 – 00:22:15 | 435 – 675 | Os incas resolveram o acesso: criaram o Caminho Inca, com escadas de pedra subindo a montanha passo a passo. | Câmera desce para a encosta e acompanha a linha do caminho subindo (`altitude→trailLow` alvo [-2.5,0.2,1.5] d=24 az 24° el 15° em `s(2.0)`, depois `trailHigh` alvo [-1,1.8,1] d=16 az 20° el 12° no fim) — movimento vertical/tracking. | `mountain`, `trail` (caminho + escadas crescendo degrau a degrau), `city` (destino no alto), `vegetation`. | `trail.build` interpolate 0→1 (`W(s3,5)`→`W(s3,16)`, out, 0-1); `trail.glow` interpolate 0→1 (`W(s3,7)`→`W(s3,7)+12`, out, 0-1). | ✔ CAMINHO INCA (positive, `W(s3,7)` "Caminho" → `end(2)-6`). Highlights: ACESSO, CAMINHO, INCA, ESCADAS, PEDRA. Rótulo 3D: CAMINHO INCA. |
| 00:22:15 – 00:30:00 | 675 – 900 | Mas como erguer casas e templos de pedra sem ferro, sem roda e sem animais de carga? | Órbita curta até a pedreira em primeiro plano (`trailHigh→quarry` alvo [-3,1,2] d=14 az 18° el 10° em `s(2.5)`, deriva até `quarryClose` d=13 az 16° el 9° no fim); blocos brutos grandes ocupam o quadro, cidade fica ao fundo. | `quarry`, `stones` (blocos brutos aparecendo), `workers` (pequenos, parados olhando os blocos), `mountain`, `city` ao fundo. | `stones.appear` spring 0→1 (`W(s4,2)`→`W(s4,2)+42`, damping 10, 0-1); câmera keys local 0 / `s(2.5)` / `end(3)` (soft). | ❓ SEM FERRO, SEM RODA (warning, `W(s4,1)` "como" → `W(s4,13)-3`); ✖ PEDRAS ENORMES (negative, `W(s4,7)` "pedra" → `end(3)-6`). Highlights: FERRO, RODA, ANIMAIS, CARGA. |
| 00:30:00 – 00:37:15 | 900 – 1125 | Cortavam o granito com martelos de pedra, bronze e areia — e arrastavam os blocos com cordas e alavancas. | Tracking lateral acompanhando um bloco sendo arrastado da pedreira em direção à cidade (`quarryClose→transport` alvo [-1.5,1.2,1.5] d=19 az 22° el 12°, fim em `transportEnd` alvo [0,1.6,1.8] d=15 az 20° el 10°); trabalhadores empurram com cordas/alavancas (esquemático, sem rostos). | `stones` (bloco em movimento), `workers`, `ropes` (cordas/alavancas), `quarry`, `trail`, `city` (destino). | `stones.move` interpolate 0→1 linear (`W(s5,11)`→`end(4)-12`, 0-1, progresso no trajeto); `workers.carry` interpolate 0→1 linear (mesma janela); `ropes.highlight` interpolate 0→1 (`W(s5,15)`→`+12`, out, 0-1). | ℹ GRANITO (info, `W(s5,2)` → `W(s5,10)-3`); ✔ CORTE + TRANSPORTE (positive, `W(s5,11)` "arrastavam" → `end(4)-6`). Highlights: GRANITO, MARTELOS, BRONZE, AREIA, BLOCOS, CORDAS, ALAVANCAS. |
| 00:37:15 – 00:45:00 | 1125 – 1350 | Depois, ajustavam cada bloco até encaixar sem argamassa — um encaixe que cede um pouco nos tremores. | Plano de detalhe de uma parede sendo montada (`transportEnd→wall` alvo [1.5,2,2] d=11 az 15° el 8° em `s(2.0)`, pull-back órbita até `wallWide` alvo [1.2,2,1.5] d=14 az 24° el 11° no fim); blocos deslizam e param rente; micro-oscilação esquemática na palavra "tremores". | `city` (parede em detalhe), `stones` (blocos do encaixe), `temple` ao fundo, `workers` (ajustando). | `stones.fit` interpolate 0→1 (`W(s6,5)`→`s(6.0)`, out, 0-1); `wall.glow` interpolate 0→1 (`W(s6,13)`→`+14`, out, 0-1); `wall.flex` interpolate 0→1 (`W(s6,14)`→`+18`, soft, 0-1; oscilação ±2° esquemática do componente). | ✔ ENCAIXE SEM ARGAMASSA (positive, `W(s6,5)` "encaixar" → `end(5)-6`). Highlights: BLOCO, ENCAIXAR, ARGAMASSA, TREMORES. Rótulo 3D: ENCAIXE SECO (sem argamassa). |
| 00:45:00 – 00:52:15 | 1350 – 1575 | Mas cidade na encosta tem outro problema: a chuva lava o solo e a montanha pode desmoronar. | Dolly-out para a encosta inteira (`wallWide→slope` alvo [0,1,0] d=36 az 20° el 13° em `s(3.0)`, deriva até `slopeHold` d=34 az 16° el 12°); chuva cai, partículas de solo escorrem e um deslizamento esquemático aparece na encosta sem terraços. | `mountain` (encosta nua), `rain`, `clouds` (escuras), `erosion` (solo escorrendo/deslizamento), `city` no alto. | `rain.intensity` interpolate 0→1 (`W(s7,8)`→`+20`, out, 0-1); `clouds.dark` interpolate 0→1 (`W(s7,8)`→`+24`, out, 0-1); `erosion.slide` interpolate 0→1 linear (`W(s7,11)`→`s(6.5)`, 0-1). | ✖ CHUVA LAVA O SOLO (negative, `W(s7,8)` "chuva" → `end(6)-6`). Highlights: ENCOSTA, PROBLEMA, CHUVA, SOLO, DESMORONAR. |
| 00:52:15 – 01:00:15 | 1575 – 1815 | Por isso fizeram terraços com muros de contenção e drenagem, que seguram a encosta e escoam a chuva. | Dolly-in na encosta (`slopeHold→terraces` alvo [0,0.8,1] d=17 az 20° el 10° em `s(2.5)`, deriva até `terracesHold` d=15 az 18° el 9°); terraços crescem degrau a degrau, canais de drenagem brilham em azul e a chuva diminui. | `terraces` (crescendo), `mountain`, `drainage` (canais em destaque), `rain` (sumindo), `city` no alto. | `terraces.build` interpolate 0→1 (`W(s8,3)`→`W(s8,10)`, out, 0-1); `drainage.glow` interpolate 0→1 (`W(s8,9)`→`+16`, out, 0-1); `rain.intensity` interpolate 1→0 (`W(s8,15)`→`end(7)-8`, out, 0-1, continua a trilha da cena 7). | ✔ TERRAÇOS (positive, `W(s8,3)` "terraços" → `W(s8,10)-3`); ℹ CONTENÇÃO + DRENAGEM (info, `W(s8,7)` "contenção" → `end(7)-6`). Highlights: TERRAÇOS, CONTENÇÃO, DRENAGEM, ENCOSTA, CHUVA. Rótulos 3D: TERRAÇO / MURO DE CONTENÇÃO / DRENAGEM. |
| 01:00:15 – 01:07:15 | 1815 – 2025 | Por volta de 1450, Pachacuti, imperador inca, mandou construir tudo como refúgio real — não só fortaleza. | Pull-back revelando a cidade completa sobre os terraços (`terracesHold→city` alvo [0,1.8,0] d=28 az 24° el 15° em `s(2.5)`, leve push até `temple` alvo [1,2.2,1] d=13 az 18° el 10° no fim); templo acende ao fundo. | `city` completa, `temple`, `terraces`, `mountain`, `huayna`, `trail`. | `city.highlight` interpolate 0→1 (`W(s9,8)`→`+14`, out, 0-1); `temple.glow` interpolate 0→1 (`W(s9,11)`→`+16`, out, 0-1); câmera keys local 0 / `s(2.5)` / `end(8)` (soft). | ℹ PACHACUTI · c.1450 (info, `W(s9,4)` "Pachacuti" → `W(s9,10)-3`); ✔ REFÚGIO REAL (positive, `W(s9,11)` "refúgio" → `end(8)-6`). Highlights: PACHACUTI, IMPERADOR, REFÚGIO, REAL, FORTALEZA. |
| 01:07:15 – 01:15:00 | 2025 – 2250 | Os espanhóis nunca a conquistaram. Em 1911, Hiram Bingham a revelou ao mundo, guiado por moradores locais. | Órbita que retorna ao cartão-postal mais próximo (`temple→discovery` alvo [0,1.4,0] d=32 az 8° el 12° em `s(3.0)`, deriva até `discoveryEnd` d=28 az 14° el 13°); névoa se dissipa, vegetação clareia ao redor das ruínas e duas figuras esquemáticas (explorador + morador local) sobem o caminho. | `city`, `mountain`, `huayna`, `fog` (dissipando), `vegetation` (clareando), `trail`, figuras `bingham`/`guide` (esquemáticas). | `fog.opacity` interpolate 1→0 (`W(s10,6)`→`+36`, out, 0-1); `vegetation.clear` interpolate 0→1 (`W(s10,10)`→`s(6.2)`, out, 0-1); câmera keys local 0 / `s(3.0)` / `end(9)` (soft). | ❓ NUNCA CONQUISTADA? (warning, `W(s10,4)` "conquistaram" → `W(s10,9)-3`); ℹ 1911 · BINGHAM (info, `W(s10,8)` "Bingham" → `end(9)-6`). Highlights: ESPANHÓIS, CONQUISTARAM, BINGHAM, MUNDO, MORADORES. |
| 01:15:00 – 01:23:00 | 2250 – 2490 | Hoje é Patrimônio Mundial da UNESCO, desde 1983. Por isso visitas são limitadas: proteger a cidade é essencial. | Dolly-out (`discoveryEnd→city` em `s(3.0)`, fim em `finalApproach` alvo [0,1.3,0] d=44 az 28° el 17°); pequenos visitantes em fila na entrada, lhamas pastando nos terraços — escala humana atual, sem logotipos. | `city`, `terraces`, `mountain`, `huayna`, `visitors` (fila na entrada), `llamas`, `trail`. | `visitors.glow` interpolate 0→1 (`W(s11,12)`→`+14`, out, 0-1); `llamas.appear` spring 0→1 (`W(s11,13)`→`+36`, damping 11, 0-1); `city.highlight` continua (sem nova animação; brilho persiste da cena 9). | ℹ PATRIMÔNIO UNESCO · 1983 (info, `W(s11,5)` "UNESCO" → `W(s11,11)-3`); ❓ VISITAS LIMITADAS (warning, `W(s11,12)` "limitadas" → `end(10)-6`). Highlights: PATRIMÔNIO, MUNDIAL, UNESCO, VISITAS, LIMITADAS. |
| 01:23:00 – 01:30:00 | 2490 – 2700 | Pronto: agora você entende como Machu Picchu ficou de pé — engenharia inca em equilíbrio com a montanha. | Órbita final de revelação (`finalApproach→final` alvo [0,1.2,0] d=54 az 36° el 19°); diorama completo: caminho, terraços, cidade e Huayna no mesmo quadro; rótulos ancorados surgem escalonados e fade final nos últimos frames. | Mundo completo: `mountain`, `huayna`, `trail`, `terraces`, `city`, `temple`, `river`, `llamas`, `vegetation`. | `final.glow` interpolate 0→1 (`W(s12,10)`→`+18`, out, 0-1); `final.labels` spring 0→1 (`W(s12,6)`→`+42`, damping 12, 0-1; `WorldLabel` escalona cada rótulo); `fade` interpolate 0→1 (`end(11)-18`→`end(11)`, in, 0-1). | ✔ MACHU PICCHU (positive, `size: "large"`, `W(s12,6)` "Picchu" → `end(11)`, subtítulo "Engenharia inca nos Andes"). Highlights: ENTENDE, PICCHU, ENGENHARIA, INCA, EQUILÍBRIO, MONTANHA. Rótulos finais: HUAYNA PICCHU / CIDADE / TERRAÇOS / CAMINHO INCA. |

> Notas da tabela: (a) `W(sX,n)` = frame local em que a palavra de índice `n` (0-based) da fala `sX` começa
> (`utils/timing.ts: wordLocal`) — antes do TTS é estimativa a ~155 palavras/min; depois do TTS vira o instante real.
> (b) `s(seg)` e `end(cena)` idem. (c) Cada cena tem ≥1 movimento de câmera; a última chave de uma cena é a
> primeira da seguinte (continuidade). (d) Legenda provisória de cada cena = texto da narração, de `voLocal(sX)`
> até o fim da cena; na Fase 2 vira legenda palavra a palavra de `vo.json` (blocos ≤ ~17 caracteres/linha).

## 3. Estrutura de State / Props para Remotion

O arquivo **`machu-picchu/scene-plan.ts`** é o contrato completo: define `VideoConfig` (`VIDEO`: 1080×1920,
30 fps, 2700 frames, `theme: "low-poly-3d"`, `language: "pt-BR"`) e o array `scenes: ScenePlan[]` com as 12
cenas da tabela — `id`, `startFrame`/`durationInFrames` (via `sc(i)` de `utils/timing.ts`), `voKey`
(`s1`…`s12`, uma fala por cena), `narration`, `camera` (perspective, `movement` + `keys` orbitais via
`orbit(alvo, distância, azimute°, elevação°)`), `objects` (ids estáveis persistentes com `visible` e
`state.start/end`), `animations` (trilhas `"objeto.propriedade"`, `type` interpolate/spring, frames locais,
`from/to`, `easing`/`damping`, `unit`), `badges` (`positive/negative/info/warning`, `appearAt/disappearAt`
locais, `size:"large"` só no título final), `highlights`, `captions` provisórias e `audioCues`
(`narration/sfx`, `src` em `public/`, `at` local, `volume`, `status:"planned"` — nenhum áudio existe ainda).

- **Determinismo:** a linha do tempo é função pura do frame atual (`track(alvo, frameGlobal)`, `evaluateTrack`
  do template). Sem timers, sem `Date.now`, sem estado incremental, sem `Math.random` não semeado
  (partículas/vegetação usam `random(seed)` do Remotion via `rand/randRange` do template).
- **Camadas:** 3D real com `@remotion/three` (`ThreeCanvas` 1080×1920, `<Sequence layout="none">` para o
  `Stage` de cada cena) + camada 2D por cima (badges `BadgeLayer`, legendas `AnimatedCaptions`, rótulos
  `WorldLabel` projetados com a pose da câmera do frame). **Não** é 2.5D. O `World.tsx` persistente lê as
  trilhas no frame global; extras de uma cena (chuva, figuras de Bingham/guia, visitantes) vão em
  `scenes/<Cena>.tsx` (`Stage`/`Overlay`); efeitos que cruzam o corte (ex.: `fade`, `rain.intensity`) moram no `World`.
- **Pré-requisito de Fase 2 (registrado para não quebrar o contrato):** ao copiar o template, ajustar
  `src/utils/timing.ts` para `SECONDS=90`, `VO_KEYS=["s1"…"s12"]`, `PLANNED_SECONDS=[7,7.5,8,7.5,7.5,7.5,7.5,8,7,7.5,8,7]`
  (soma 90) e `GAPS` com 11 pausas de 0,55–0,65 s; então `scene-plan.ts` vira `src/data/scenes.ts` sem tradução
  e a checagem de integridade ao importar (contíguo, começa em 0, soma 2700) passa a valer no projeto.
- **Objetos persistentes (ids estáveis):** `mountain`, `huayna`, `city`, `temple`, `terraces`, `trail`,
  `quarry`, `stones`, `workers`, `ropes`, `rain`, `clouds`, `fog`, `erosion`, `drainage`, `vegetation`,
  `river`, `llamas`, `visitors`, `bingham`, `guide`. O `World` monta/desmonta por `isVisible(id, frame)`;
  soluções instaladas (`trail.build`, `terraces.build`, `stones.fit`) permanecem visíveis depois de prontas.

## 4. Áudio e montagem

**Narração integral (206 palavras faladas — os 4 travessões não contam como palavra; idêntica à tabela):**

> Você vê Machu Picchu no topo da montanha e pensa: como construíram uma cidade ali? Só que não há estrada até lá: 2.430 metros de altitude, ar rarefeito e encostas íngremes nos Andes. Os incas resolveram o acesso: criaram o Caminho Inca, com escadas de pedra subindo a montanha passo a passo. Mas como erguer casas e templos de pedra sem ferro, sem roda e sem animais de carga? Cortavam o granito com martelos de pedra, bronze e areia — e arrastavam os blocos com cordas e alavancas. Depois, ajustavam cada bloco até encaixar sem argamassa — um encaixe que cede um pouco nos tremores. Mas cidade na encosta tem outro problema: a chuva lava o solo e a montanha pode desmoronar. Por isso fizeram terraços com muros de contenção e drenagem, que seguram a encosta e escoam a chuva. Por volta de 1450, Pachacuti, imperador inca, mandou construir tudo como refúgio real — não só fortaleza. Os espanhóis nunca a conquistaram. Em 1911, Hiram Bingham a revelou ao mundo, guiado por moradores locais. Hoje é Patrimônio Mundial da UNESCO, desde 1983. Por isso visitas são limitadas: proteger a cidade é essencial. Pronto: agora você entende como Machu Picchu ficou de pé — engenharia inca em equilíbrio com a montanha.

- **Compatibilidade de tempo:** 206 palavras a ~155 palavras/min ≈ **79,7 s de fala**; somando abertura
  (0,45 s), 11 pausas entre falas (0,55–0,65 s ≈ 6,6 s) e respiro final (≥0,8 s) ≈ **87,6 s < 90 s** — cabe
  com ~2,4 s de margem. Se o TTS real vier mais lento (≈145 palavras/min ⇒ ~85 s de fala), a Fase 2 reduz
  primeiro os `GAPS` (mín. 0,5 s) e/ou sobe a taxa do edge-tts discretamente (+8%); **encurtar o texto exige
  nova aprovação**. Os cortes finais serão derivados da voz real (`SCENE_FRAMES` em `timing.ts`), e badges/
  ações amarrados a `W(sX,n)` — ajuste de sincronização que preserva o conteúdo, a ser relatado na entrega.
- **Voz:** masculina, curiosa e enérgica, didática (edge-tts `pt-BR-AntonioNeural`, conforme seção 1;
  `scripts/voiceover.py --provider edge` + `prepare_vo.py` → `public/audio/vo/s1..s12.wav` + `vo.json`).
- **Efeitos (sintetizados por `scripts/sfx.py`, sem direitos de terceiros; status `planned` até existirem):**
  `whoosh-soft` na abertura (0,30), `badge` em cada badge (0,28), `thud`/`clunk` no arrastar e no encaixe
  das pedras (0,26–0,32), `shimmer` no encaixe justo (0,22), `rain` na cena 7 (0,30) com fade na 8,
  `rumble-soft` no deslizamento/tremores (≤0,30), `ding`/`final` no encerramento (0,28).
- **Trilha (sintetizada por `scripts/music.py`, modelo do template a adaptar):** instrumental discreta,
  intenção por cena — abertura curiosa (dedilhado leve) → altitude (esparsa, tensa) → caminho (pulso que
  sobe) → pedreira (percussão de pedra) → encaixe (respiro) → chuva (tensa) → terraços (alívio) →
  cidade/1911 (descoberta) → final (resolução em acorde cheio). Volume-base ~0,5 com ducking para ~0,17
  sob a voz; normalização final −14 LUFS / −1,5 dBTP (`scripts/loudnorm.py`) na Fase 2.
- **Legendas:** provisórias agora (`captions` por cena); definitivas só após o alinhamento palavra a palavra
  do TTS — estilo Shorts (blocos ≤ ~17 caracteres/linha, 66 px, peso 900, contorno escuro), palavra falada
  em destaque, palavras-chave de `highlights` coloridas.

## 5. Critérios de aceite e notas de verificação

- [x] Gancho imediato nos primeiros 7 s ("como construíram uma cidade ali?") com promessa visual (cidade no topo).
- [x] Cadeia causal problema → obstáculo visível → consequência → solução → nome técnico (Caminho Inca,
      encaixe sem argamassa, terraços/contenção/drenagem), sem lista de definições nem obstáculo artificial.
- [x] Sistema visual persistente: um único diorama (montanha + terraços + caminho + cidade) construído/
      revelado diante do espectador; soluções permanecem visíveis; conclusão mostra o sistema completo.
- [x] Tabela completa (7 colunas, 12 planos de 7–8 s), frames contíguos `[0,2700)`, soma exata de 2700 frames.
- [x] Narração de 206 palavras compatível com 90 s a ~155 palavras/min (79,7 s de fala estimada + pausas).
- [x] `scene-plan.ts` consistente com a tabela (mesmas falas, ordem, badges, câmeras e trilhas; sem reticências).
- [x] Nenhum asset alegado como existente: todos os `audioCues` estão `planned`; não houve TTS, build, still
      ou render nesta fase — nada disso é afirmado como feito.
- [x] Leitura em celular prevista: assunto entre badges (~262 px) e legendas (~1360–1480 px), câmera nunca
      parada >~2 s (deriva lenta em todas as chaves), FOV 24° com distâncias calculadas (~4516/distância px por unidade).

**Premissas e fontes.** Altitude 2.430 m, construção no século XV por ordem de Pachacuti como propriedade/
refúgio real, abandono após a conquista espanhola, revelação internacional por Bingham em 1911 guiado por
morador local (Melchor Arteaga) e inscrição UNESCO em 1983: UNESCO World Heritage Centre, "Historic Sanctuary
of Machu Picchu" (whc.unesco.org/en/list/274) e verbete "Machu Picchu" (Wikipedia, com datações c. 1420–1530
por radiocarbono e a nota de que Agustín Lizárraga já registrara o sítio em 1902). Ressalvas didáticas:
(a) "por volta de 1450" segue a cronologia tradicional de Rowe; a ocupação pode começar c. 1420 — a narração
diz "por volta de", sem cravar o ano; (b) função de refúgio real é consenso interpretativo, sem escrita
contemporânea — a narração a afirma de forma simples, como faz o material divulgativo da UNESCO;
(c) corte com bronze/areia, arraste com cordas/alavancas e "ceder um pouco nos tremores" são simplificações
esquemáticas do mecanismo (o componente 3D deve rotulá-las como esquemáticas em stills); (d) "visitas são
limitadas" é qualitativo — nenhum número/cota atual é afirmado; (e) nenhum número universal de peso de pedras,
tempos de obra ou inclinações é inventado.

**Pendências para a Fase 2 (após aprovação):** scaffold Remotion + dependências (`@remotion/three`, `@remotion/media`,
`@remotion/google-fonts`, `three`, `@react-three/fiber`, `@react-three/drei`), cópia do template, TTS edge,
`prepare_vo.py`, construção do `World`/cenas, SFX/trilha sintetizados, stills + folha de contato revisados
visualmente, render MP4 (1080×1920, 30 fps, H.264/AAC) com `ffprobe`, medição de áudio e loudnorm.
O agente não ouve o áudio: a qualidade sonora será reportada apenas por medições, como manda o pipeline.

---

**Você aprova este roteiro para eu implementar e renderizar o vídeo? Pode trocar o modelo antes de confirmar; retomarei pelos arquivos salvos.**
