# Roteiro — Como nasceu a internet? (cel shading + low poly)

> Versão 1.0 — Fase 1 (planejamento). Convenção: timestamps MM:SS:FF a 30 fps; frames em intervalo
> semiaberto [início, fim). Duração total 90 s = 2700 frames (0–2699). Narração em pt-BR, 199 palavras.

## 1. Briefing de produção

- **Tema/recorte:** o nascimento da internet como *sistema*: a primeira mensagem da ARPANET (1969), a
  comutação por pacotes, o roteamento sem centro, o acordo TCP/IP (1983), o DNS, a web (1989) e os cabos
  submarinos de hoje. Recorte esquemático e didático: explica a ideia (pacotes + endereços + rotas),
  não a história de cada empresa ou país.
- **Público/objetivo:** leigo; entender por que uma mensagem chega inteira por um caminho que ninguém
  escolheu de antemão, e por que a rede não tem dono nem centro.
- **Formato:** 90 s, 1080 × 1920 (9:16), 30 fps, pt-BR. Mesmo formato do vídeo das pirâmides: diorama 3D
  cel-shading, badges técnicos, legendas palavra a palavra, voz neural, trilha e efeitos sintetizados.
- **Premissas:** duração, formato e estilo herdados do vídeo anterior (escolhidos pelo usuário); tema
  "Como nasceu a internet" também escolhido pelo usuário.
- **Direção de arte — cel shading + low poly:** o diorama é um **mapa-mesa**: uma placa de continentes
  low-poly sobre o oceano, com cidades-nó como prédios pequenos com antena, cabos como tubos e
  **pacotes como cubos luminosos com etiqueta**. Materiais `MeshToonMaterial` + `flatShading`, contorno
  por inverted hull; paleta fria de sala de máquinas (fundo azul-noite #10182e → #1d2b52), continente
  areia-esverdeada (#cfd9b0), água #1f6fb2, cabo #f2b03d, pacote #7ef0c8 com brilho emissivo, nós
  ativos #59d1ff, erro #ff5a5a, acordo/sucesso #57d98a. Luz-chave dura e sombras em degraus.
- **Sistema construído/revelado:** o mesmo mapa-mesa é construído diante do espectador: dois prédios e
  um cabo → várias redes-ilha → pacotes → roteadores → nós sem centro → camadas TCP/IP → agenda de nomes
  → páginas e links → cabos submarinos → globo. Objetos mantêm posição, escala e identidade entre planos;
  o que foi instalado continua visível nas cenas seguintes.
- **Cadeia causal (problema → solução):** gancho (a mensagem chega inteira) → problema 1 (computadores
  incompatíveis) → solução 1 (pacotes com endereço) → problema 2 (quem escolhe a rota?) → solução 2
  (roteadores) → novo obstáculo (e se um nó cair?) → solução 3 (rede sem centro) → problema 3 (pacotes
  chegam fora de ordem e por caminhos diferentes) → solução 4 (TCP/IP) → problema 4 (ninguém decora
  números) → solução 5 (DNS) → problema 5 (a rede só fala para máquinas) → solução 6 (web, 1989) → hoje
  (cabos submarinos, wi-fi) → quem manda nisso? (ninguém: acordos abertos) → sistema completo.
- **TTS planejado (Fase 2, só após aprovação):** provedor **voz neural da plataforma** (a mesma usada no
  vídeo das pirâmides; `edge-tts` está bloqueado neste ambiente e Piper não está disponível). Voz
  masculina pt-BR, velocidade padrão. A Fase 2 começa audicionando duas vozes candidatas com um trecho
  deste roteiro, para o usuário escolher.
- **Áudio planejado:** narração + efeitos sintetizados por código (`scripts/sfx.py`: whoosh, badge, blip,
  data, clunk, shimmer, final) + trilha sintetizada (`scripts/music.py`) com ducking sob a voz. Nenhum
  asset de terceiros.

## 2. Tabela cronológica completa

| Timestamp (Início - Fim) | Quadro (Frame Inicial - Final a 30 fps) | Narração (Locução TTS) | Descrição da Cena & Câmera | Props & Elementos 3D/2D | Animações & Transições (Remotion Props / Spring / Interpolate) | Badges & Textos (Highlights) |
| --- | --- | --- | --- | --- | --- | --- |
| 00:00:00 – 00:07:15 | 0 – 225 | Uma mensagem sai do seu celular e chega inteira. Em 1969, a primeira viagem parou na segunda letra. | Plano aberto do mapa-mesa com dois prédios-nó ligados por um cabo (alvo [0,1,0], d=34, az 24°, el 20°); push-in até d=18 enquanto um pacote tenta sair; a etiqueta trava em "LO". | Mapa-mesa, dois prédios (UCLA, SRI), cabo, pacote etiquetado, teclado de teleimpressor, sol frio. | `packet.travel` 0→0.45 (−10→40, linear); `link.fail` 0→1 (45→80, out); `camera.push` 0→1 (0→225, linear). | ❓ COMO ISSO CHEGA INTEIRO? (warning, 18→120) → ⚠ "LO" — CAIU NA 2ª LETRA (negative, 125→210). Highlights: MENSAGEM, INTEIRA, 1969, SEGUNDA LETRA. |
| 00:07:15 – 00:15:00 | 225 – 450 | Computadores de marcas diferentes falavam línguas diferentes: cada rede era uma ilha fechada. | Dolly-out revelando quatro ilhas de rede isoladas (alvo [0,1,0], d=26, az −16°, el 18°); cada ilha tem seu próprio padrão e um "X" entre elas. | Quatro ilhas (UCLA, SRI, UCSB, Utah + uma rede comercial), cabos que não se tocam, placas de padrão incompatível. | `islands.spread` 0→1 (20→150, inOut); `islands.walls` 0→1 (80→170, out). | ✖ CADA REDE, UMA LÍNGUA (negative, 25→150) → ✖ NINGUÉM SE FALA (negative, 155→215). Highlights: MARCAS, LÍNGUAS, REDE, ILHA. |
| 00:15:00 – 00:22:15 | 450 – 675 | A saída foi picar a mensagem em pacotes pequenos, cada um com o endereço de destino. | Close do bloco de mensagem que se parte em 8 cubos numerados (alvo [0.6,0.8,0.8], d=16, az 34°, el 16°); cada cubo ganha etiqueta e entra no cabo. | Bloco de mensagem, 8 pacotes numerados, etiqueta de endereço, cabo, fila de envio. | `message.split` 0→1 (25→90, inOut); `packet.label` 0→1 (90→130, out); `packet.launch` 0→1 (130→200, linear). | ✔ PACOTES DE DADOS (positive, 30→150) → ℹ CADA UM COM ENDEREÇO (info, 155→215). Highlights: PICAR, PACOTES, PEQUENOS, ENDEREÇO, DESTINO. |
| 00:22:15 – 00:30:00 | 675 – 900 | Mas quem escolhe o caminho? Um roteador olha a vizinhança e manda cada pacote pelo lado mais livre. | Corte para o nó central (alvo [1.2,0.6,1.2], d=18, az 0°, el 26°); a rede ganha bifurcações e um roteador acende; pacotes passam por rotas diferentes, uma delas congestionada. | Roteador (caixa com setas), mapa de rotas, pacotes em três caminhos, fila congestionada em vermelho. | `router.on` 0→1 (30→80, out); `route.pick` 0→1 (80→150, linear); `route.congest` 0→1 (100→170, out). | ❓ QUEM ESCOLHE O CAMINHO? (warning, 15→85) → ✔ ROTEADOR (positive, 90→215). Highlights: CAMINHO, ROTEADOR, VIZINHANÇA, LIVRE. |
| 00:30:00 – 00:37:15 | 900 – 1125 | E se um nó cair? A rede não tem centro: cada ponto fala com os vizinhos e o pacote contorna. | Órbita sobre a malha (alvo [0,1.2,0], d=24, az 40°, el 22°); um nó apaga em vermelho e os pacotes desviam pelos vizinhos; a malha se reorganiza. | Malha de nós, nó apagado, pacotes desviando, setas de vizinhança, trecho de cabo rompido. | `node.drop` 0→1 (40→70, out); `packet.detour` 0→1 (70→150, linear); `mesh.reroute` 0→1 (90→170, out). | ✖ UM NÓ CAIU (negative, 20→85) → ✔ SEM CENTRO (positive, 90→215). Highlights: CAIR, CENTRO, VIZINHOS, CONTORNA. |
| 00:37:15 – 00:45:00 | 1125 – 1350 | Duas regras fecham o acordo: o IP dá o endereço, o TCP confere e remonta fora de ordem. | Plano da torre de camadas (alvo [0,1.4,0], d=13, az 10°, el 10°); pacotes chegam fora de ordem e são remontados na bancada; as duas placas (IP e TCP) descem e se encaixam. | Pilha de 4 camadas (cabo, IP, TCP, aplicação), bancada de remontagem, pacotes numerados, carimbo "1º JAN 1983". | `stack.build` 0→1 (20→100, inOut); `packet.reorder` 0→1 (90→160, inOut); `stack.stamp` spring (170→205, damping 11). | ✔ IP + TCP (positive, 25→140) → ℹ 1º JAN 1983 — A REDE INTEIRA TROCOU (info, 145→215). Highlights: REGRAS, IP, ENDEREÇO, TCP, FORA DE ORDEM. |
| 00:45:00 – 00:52:15 | 1350 – 1575 | Faltava o nome. Ninguém decora quatro números, então uma agenda distribuída traduz nomes em endereços: o DNS. | Push-in numa agenda gigante que se desdobra em milhares de fichas (alvo [0,1.2,0], d=15, az −8°, el 12°); uma ficha é puxada: "exemplo.com" → "192.0.2.1". | Livro/agenda HOSTS.TXT, fichas em cascata, ficha destacada com nome e número, nuvem de cópias da agenda. | `book.flip` 0→1 (20→80, out); `book.explode` 0→1 (70→130, inOut); `dns.lookup` 0→1 (130→195, out). | ✖ NINGUÉM DECORA NÚMEROS (negative, 20→120) → ✔ DNS (positive, 125→215). Highlights: NOME, NÚMEROS, AGENDA, ENDEREÇOS, DNS. |
| 00:52:15 – 01:00:00 | 1575 – 1800 | Em 1989, páginas com links deram rosto à rede: a web, e o primeiro clique. | A malha escurece e sobem painéis de página (alvo [0,1.3,0], d=16, az 22°, el 14°); um link acende e a câmera atravessa para a página seguinte. | Painéis de página (página 1, página 2), link aceso, cursor/clique, etiqueta "WWW — CERN 1989". | `web.rise` 0→1 (20→90, out); `link.highlight` 0→1 (95→130, out); `web.click` spring (135→170, damping 12). | ✔ A WEB (positive, 25→150) → ℹ WWW — CERN, 1989 (info, 155→215). Highlights: PÁGINAS, LINKS, ROSTO, WEB, CLIQUE. |
| 01:00:00 – 01:07:15 | 1800 – 2025 | Hoje, quase todo o tráfego entre continentes viaja em cabos no fundo do mar. | Mergulho lateral no oceano (alvo [0,0.4,0], d=18, az −30°, el 24°); o cabo submarino acende do litoral ao outro continente, com repetidores pulsando. | Oceano em corte, leito marinho, cabo submarino, repetidores, navio-cabo na superfície, pacotes no cabo. | `cable.grow` 0→1 (20→120, linear); `cable.glow` 0→1 (100→170, out); `ship.track` 0→1 (30→200, linear). | ℹ CABOS SUBMARINOS (info, 25→150) → ✔ ~99% ENTRE CONTINENTES (positive, 155→215). Highlights: HOJE, TRÁFEGO, CONTINENTES, CABOS, MAR. |
| 01:07:15 – 01:15:00 | 2025 – 2250 | O wi-fi só troca o cabo por rádio; por baixo, os mesmos pacotes e as mesmas regras. | Plano médio de uma casa/celular com ondas de rádio até a antena (alvo [0,0.9,0], d=12, az 44°, el 16°); as ondas saem e o pacote reaparece idêntico do outro lado. | Celular, ondas de rádio (anéis), antena, cabo, pilha TCP/IP em miniatura, pacote. | `radio.waves` 0→1 (20→110, linear); `packet.hop` 0→1 (80→160, linear); `stack.echo` 0→1 (140→200, out). | ℹ WI-FI = OUTRO CABO (info, 25→215). Highlights: WI-FI, CABO, RÁDIO, PACOTES, REGRAS. |
| 01:15:00 – 01:22:15 | 2250 – 2475 | Não existe um dono nem um botão central: são acordos abertos, mantidos por quem usa a rede. | Dolly-out até o mapa inteiro (alvo [0,1.6,0], d=26, az 20°, el 24°); um "botão central" aparece e se desfaz em fumaça; os nós continuam trocando pacotes. | Mapa completo, botão central fantasma riscado, nós ativos, selo "protocolos abertos", etiqueta IETF. | `center.appear` 0→1 (20→70, out); `center.vanish` 0→1 (70→120, in); `network.alive` 0→1 (120→200, linear). | ✖ SEM DONO, SEM BOTÃO CENTRAL (negative, 25→120) → ✔ ACORDOS ABERTOS (positive, 125→215). Highlights: DONO, BOTÃO, CENTRAL, ACORDOS, ABERTOS. |
| 01:22:15 – 01:30:00 | 2475 – 2700 | Pacote, rota, TCP/IP, DNS e web: ninguém mandou, todos concordaram. É a maior máquina já construída. | Dolly-out final para o globo com cabos e pacotes orbitando (alvo [0,1.8,0], d=38, az 26°, el 26°); cada elemento da recapitalação acende na ordem da fala; fade nos últimos 19 frames. | Globo low-poly, cabos, pacotes, nós acesos, painel de página, agenda DNS em miniatura. | `recap.packet` 0→1 (W "pacote"); `recap.route` (W "rota"); `recap.stack` (W "TCP/IP"); `recap.dns` (W "DNS"); `recap.web` (W "web"); `final.glow` 0→1 (190→230, out). | ℹ A MAIOR MÁQUINA JÁ CONSTRUÍDA (large, 30→215). Highlights: PACOTE, ROTA, TCP/IP, DNS, WEB, CONCORDARAM. |

## 3. Estrutura de State / Props para Remotion

O arquivo `scene-plan.ts` (nesta pasta) é o contrato de dados da Fase 1 e vira `src/data/scenes.ts` na
Fase 2 sem tradução, seguindo `references/scene-plan-contract.md`:

- `VideoConfig`: `width 1080`, `height 1920`, `fps 30`, `durationInFrames 2700`,
  `theme "cel-low-poly-internet"`, `language "pt-BR"`.
- `ScenePlan` (12 cenas, `voKey` s1–s12): `startFrame` global, `durationInFrames` 225 (via
  `PLANNED_SECONDS` → `SCENE_FRAMES`), `narration` idêntica à tabela, `camera` com
  `orbit(alvo, distância, azimute°, elevação°)` e chave final igual à inicial da cena seguinte,
  `objects` (ids estáveis: `map`, `nodeUcla`, `nodeSri`, `nodeUcsb`, `nodeUtah`, `wire`, `packet`,
  `router`, `mesh`, `stack`, `book`, `dns`, `web`, `submarine`, `globe`), `animations`
  (`target "objeto.propriedade"`, frames locais, `from`/`to`, `easing`, `unit`), `badges`
  (positive/negative/info/warning), `highlights` em MAIÚSCULAS, `captions` provisórias e `audioCues`
  (`narration` + `sfx`, `status "planned"`).
- Linha do tempo determinística: tudo é função pura do frame (`track("alvo.prop", frameGlobal)`); sem
  timers nem `Math.random` não semeado (usar `random(seed)` do Remotion).
- Camadas: 3D real com `@remotion/three` + R3F (`ThreeCanvas`, `CameraController`, `World` persistente
  lendo trilhas no frame global) + 2D (`TechnicalBadge`, `AnimatedCaptions`, `WorldLabel`).
- Cel shading: `theme.ts` centraliza paleta, `TOON` (gradientMap 4 degraus), `OUTLINE` (inverted hull),
  luz-chave/hemisfério e `CAMERA { fov: 24 }`; `Config.setChromiumOpenGlRenderer("swangle")` no ambiente
  deste sandbox (o `angle` não sobe WebGL aqui).

## 4. Áudio e montagem

- **Narração integral (199 palavras):**

Uma mensagem sai do seu celular e chega inteira. Em 1969, a primeira viagem parou na segunda letra.
Computadores de marcas diferentes falavam línguas diferentes: cada rede era uma ilha fechada. A saída
foi picar a mensagem em pacotes pequenos, cada um com o endereço de destino. Mas quem escolhe o caminho?
Um roteador olha a vizinhança e manda cada pacote pelo lado mais livre. E se um nó cair? A rede não tem
centro: cada ponto fala com os vizinhos e o pacote contorna. Duas regras fecham o acordo: o IP dá o
endereço, o TCP confere e remonta fora de ordem. Faltava o nome. Ninguém decora quatro números, então uma
agenda distribuída traduz nomes em endereços: o DNS. Em 1989, páginas com links deram rosto à rede: a web,
e o primeiro clique. Hoje, quase todo o tráfego entre continentes viaja em cabos no fundo do mar. O wi-fi
só troca o cabo por rádio; por baixo, os mesmos pacotes e as mesmas regras. Não existe um dono nem um botão
central: são acordos abertos, mantidos por quem usa a rede. Pacote, rota, TCP/IP, DNS e web: ninguém mandou,
todos concordaram. É a maior máquina já construída.

- **Reajuste após TTS:** gerar as falas com a voz neural aprovada, normalizar (−17 dB RMS), aparar
  silêncio, gravar `public/audio/vo/sX.wav` + `src/data/vo.json` com tempos por palavra; `utils/timing.ts`
  deriva os cortes da voz real (cada fala ~0,25 s após o corte). Se a fala não couber em 90 s, encurtar o
  texto (exige nova aprovação se mudar conteúdo) antes de mexer na velocidade.
- **Efeitos (sintetizados, momentos planejados):** whoosh (cortes), badge (entrada de badges), blip
  (pacote saindo), data (pacote trafegando), clunk (nó caindo / carimbo), shimmer (web/cabo acendendo),
  final (encerramento). Volumes de partida: badge 0,24–0,3; whoosh 0,2–0,35; graves ≤ 0,3; trilha 0,30
  com ducking sob a voz.
- **Legendas:** palavra a palavra a partir de `vo.json`, ≤ ~17 caracteres/linha, 54–66 px, peso 900,
  contorno escuro, palavras-chave coloridas; nada importante acima de ~250 px nem abaixo de ~1540 px.

## 5. Critérios de aceite e notas de verificação

- [x] Gancho imediato (a primeira mensagem e o "LO") e cadeia causal completa: ilhas → pacotes →
      roteadores → sem centro → TCP/IP → DNS → web → hoje → sem dono.
- [x] Tabela com 12 planos de 7,5 s (dentro de 3–8 s); frames contíguos 0–2700 sem lacunas
      (12 × 225 = 2700); narração compatível com o tempo (199 palavras, ~133 palavras/min).
- [x] Nenhum asset alegado como existente: áudio `planned`, sem TTS, stills ou render nesta fase.
- **Rigor:** fatos apresentados de forma aproximada e verificável — 29/10/1969, UCLA → Stanford Research
  Institute, mensagem "LOGIN" que caiu após as letras "L" e "O" (relato do próprio Leonard Kleinrock);
  quatro nós da ARPANET em 1969 (UCLA, SRI, UCSB, Utah); comutação por pacotes proposta por Paul Baran
  (RAND, 1964) e Donald Davies (NPL, que cunhou "packet"); TCP de Cerf e Kahn (1974) e adoção de TCP/IP
  em 1º de janeiro de 1983; DNS de 1983 substituindo a lista única `HOSTS.TXT`; proposta da web no CERN
  em 1989 e primeiro site em 1991; cabos submarinos carregando a esmagadora maioria do tráfego
  internacional (ordem de 99%). Sem URLs inventadas; na Fase 2, confirmar cada número antes de exibir.
- **Não afirmado:** que o espectador "construiu" ou "consertou" uma rede; que exista um único inventor
  da internet; que a web seja a internet.
- **Status:** AGUARDANDO APROVAÇÃO — implementação e renderização não iniciadas.
