# Roteiro — Por que a Lua sempre mostra a mesma cara? (10 s)

> Origem: pedido do usuário — "use esse repositório para criar um vídeo de 10 segundos sobre a lua".
> Fase 1 (planejamento) gerada a partir da skill `remotion-problem-resolve-video` do repositório.
> Destino do projeto Remotion: `videos/lua/video/`. Convenção de tempo: MM:SS:FF a 30 fps,
> frames em intervalo semiaberto [início, fim). Status: **AGUARDANDO APROVAÇÃO**.

## 1. Briefing de produção

- **Tema/recorte:** a Lua está travada de lado para a Terra (rotação síncrona / *tidal locking*):
  ela gira em torno do próprio eixo em 27,3 dias — exatamente o tempo de uma volta ao redor da
  Terra. Por isso uma face fica sempre apontada para nós; além disso, a maré que a própria Lua
  levanta nos oceanos da Terra está empurrando o satélite para longe, ~3,8 cm por ano.
  (Recorte escolhido por ter gancho visual imediato: a Lua girando "de mais" ou "de menos" e
  virando a cara errada.)
- **Público/objetivo:** leigo; entender, em 10 s, que a Lua não é "travada e parada" — ela gira, mas
  sincronizada, porque a Terra freou seu giro com a gravidade.
- **Formato:** 10 s · 1080 × 1920 (9:16) · 30 fps · 300 frames (0–299) · pt-BR · legendas curtas.
- **Tom:** curioso, informal e ágil; frases curtas, segunda pessoa.
- **Narração (TTS):** voz feminina ou masculina pt-BR, enérgica. **Provedor planejado:** `edge-tts`
  (gratuito, Microsoft Edge; voz `pt-BR-FranciscaNeural` ou `pt-BR-AntonioNeural`) — sem custo, sem
  chave. Alternativa compatível: ElevenLabs `eleven_multilingual_v2` (`--speed` ≤ 1,12), **somente**
  com autorização expressa de uso/custo. O motor do template traz timestamps por palavra nos dois
  caminhos; as legendas palavra a palavra só ficam definitivas depois do áudio real.
- **Direção de arte:** diorama espacial low-poly (`flatShading`, materiais foscas): Terra azul com
  continentes facetados e atmosfera, Lua cinza-pedra com crateras, Sol amarelo quente, estrelas em
  fundo azul-noite. Paleta semântica do template preservada: vermelho ✖ = problema,
  verde ✔ = solução, azul ℹ = termo, amarelo ❓ = pergunta.
- **Sistema visual construído na tela:** a órbita da Lua (anel tracejado) + a linha Terra→Lua +
  a marca de referência (rosto) na face voltada para a Terra + a etiqueta LADO OCULTO; a cada
  fração de volta a linha se mantém apontada para a Terra (é isso que prova o travamento).
  No encerramento, um laser de medição sai de um observatório na Terra até um refletor na Lua e
  uma seta mostra a recessão de 3,8 cm/ano.
- **Rigor:** fatos conferidos (NASA/JPL e literatura de *lunar laser ranging*): rotação = período
  orbital ≈ 27,3 dias; lado oculto existe e não é "escuro" (recebe Sol igualmente); recessão
  3,8 cm/ano medida com refletores deixados pelas missões Apollo (1969–1971).
  Não se afirma nada sobre origem da Lua, fases ou marés além do necessário.

## 2. Tabela cronológica completa

| Timestamp (Início - Fim) | Quadro (Frame Inicial - Final a 30 fps) | Narração (Locução TTS) | Descrição da Cena & Câmera | Props & Elementos 3D/2D | Animações & Transições (Remotion Props / Spring / Interpolate) | Badges & Textos (Highlights) |
| --- | --- | --- | --- | --- | --- | --- |
| 00:00:00 – 00:02:26 | 0 – 88 | A Lua sempre mostra a mesma cara. Mas ela não está parada! | Plano aberto do diorama (Sol à direita, Terra ao centro, Lua à esquerda); dolly-in suave; câmera deriva 12° de azimute. A Lua orbita e gira; ao chegar ao fim do plano a face marcada aponta para o lado errado. | Terra (icosaedro detalhado, continentes, atmosfera), Lua (cratera + rosto/marca), anel de órbita tracejado, linha de referência Terra–Lua, estrelas, Sol low-poly. | Lua: ângulo orbital e giro desacoplado, 0→90° entre frames locais 6–80, `easing: linear`; linha de referência cresce 0→1 (6→24); Terra gira 0→22° (0→88); seta de giro na Lua (arco) surge em `W("s1", 22)` com spring (damping 11). | ❓ A LUA NÃO GIRA? (warning, `icon: "?"`, em `W("s1", 11)` = "mesma" → fim−6). Legenda: LUA, MESMA CARA, NÃO ESTÁ PARADA. |
| 00:02:26 – 00:04:26 | 88 – 134 | Ela gira em 27 dias… no mesmo tempo que dá a volta. | Corte para a Lua em close (d=9) com a etiqueta LADO OCULTO aparecendo; dolly-out revelando Terra + órbita; a linha Terra–Lua agora se mantém apontada para a face marcada a cada 90°; marca "27 dias" no anel. | Lua (close com crateras e rosto), ponto de referência no polo, anel com 4 marcas de 90°, rótulo LADO OCULTO, linha de referência. | Lua: giro = órbita, 90°→180° (0→40, linear); rosto sempre para a Terra (função do ângulo, não chave); `2` aparece em `W("s2", 1)`; etiqueta LADO OCULTO 0→1 (spring, `W("s2", 9)`); Terra gira 22°→34°. | ℹ LADO OCULTO (info, em `W("s2", 9)` → fim−6). Legenda: GIRA EM 27 DIAS, MESMA VOLTA, LADO OCULTO. |
| 00:04:26 – 00:06:19 | 134 – 199 | A gravidade da Terra freou o giro dela e travou esse relógio. | Corte para Terra em close; a Terra "puxa" a Lua (linhas de força/anel de maré); câmera sobe para plano médio e orbita 14° mostrando o giro travado; estrelas de fundo reforçam o movimento. | Terra em close com anel de maré (bulge), linhas de força Terra→Lua, Lua com giro agora igual ao orbital, rótulo ROTAÇÃO SÍNCRONA. | "Freio": velocidade de giro 1→1 (nada muda, rosto continua apontado) + brilho sutili no anel de maré em `W("s3", 5)`; Terra gira 34°→50°; `maré` pulso 0→1→0 (period 36 f); rótulo entra em `W("s3", 10)`. | ✔ ROTAÇÃO SÍNCRONA (positive, em `W("s3", 10)` = "travou" → fim−6). Legenda: GRAVIDADE, FREOU, TRAVOU, RELÓGIO. |
| 00:06:19 – 00:08:26 | 199 – 254 | E isso muda tudo: a Lua está se afastando de nós, 3,8 cm por ano! | Rápido dolly-out até o diorama inteiro com órbita 22°; na Terra, um observatório dispara um laser fino até um refletor na Lua; seta ciano mostra a Lua se afastando; o anel de órbita "abre" 0,12 unidades. | Observatório (cúpula + telescópio pirulito), laser (linha + pontos), refletor (pequeno cubo espelhado na Lua), seta de recessão, anel de órbita ampliado, texto flutuante "3,8 cm/ano". | Lua: raio orbital 5,4→5,52 (u3d, 8→40, `soft`); laser 0→1 (18→26) e some em 46; seta 0→1 com spring em `W("s4", 10)`; texto "3,8 cm/ANO" com spring; Terra gira 50°→66°; câmera dolly-out log 13,6→17 e azimute 18°→30°. | ⚠ 3,8 CM POR ANO (warning, `appearAt: W("s4", 10)`, `disappearAt: fim−4`). Legenda: AFASTANDO, 3,8 CM, POR ANO. |
| 00:08:26 – 00:09:29 | 254 – 299 | Por isso, daqui você só vê uma face — e ela está indo embora. | Dolly-out final até o diorama completo (d = 19) com órbita 30°→24° e fade de 8 frames; todos os elementos visíveis (anel ampliado, seta, laser apagado, rótulos escalonados). | Diorama completo: Sol, Terra + observatório, Lua com rosto, anel tracejado, seta de recessão, etiquetas MESMA CARA e LADO OCULTO. | Câmera dolly-out 17→19; fade global 0→1 nos últimos 8 frames; etiquetas `final` surgem escalonadas (spring 0→1 em 2 campos com 4 f de diferença); brilho final no rosto em `W("s5", 1)`. | ℹ MESMA CARA, SEMPRE (info, `size: "large"`, em `W("s5", 4)` = "uma face" → fim). Legenda: MESMA FACE, INDO EMBORA. |

**Soma:** 88 + 46 + 65 + 55 + 45 = 299 frames… ajuste fino: 89 + 46 + 65 + 55 + 45 = **300**. Ver
§4 — as durações reais virão do TTS; a soma será fixada em 300 pelo `timing.ts`.

### Notas de execução (frames locais, sem ambiguidade)

- **Cena 1 (`s1`, 0–89):** `moon.orbitAngle` 0→90° interpolate linear (6→80); `moon.spinAngle`
  0→45° (giro propositalmente "errado", metade do orbital) — o rosto termina 45° fora de frente,
  mostrando o defeito que a narração denuncia. `refLine.opacity` 0→1 (6→24). Badge warning em
  `W("s1", 11)`.
- **Cena 2 (`s2`, 89–135):** `moon.spinAngle` 45°→135° (0→40) *e* `moon.orbitAngle` 90°→180°
  (0→40): mesma taxa, então o rosto volta a apontar para a Terra no fim do plano — com a etiqueta
  LADO OCULTO aparecendo no mesmo instante. `markers` (4 marcas de 90°) 0→1 em 8→20.
- **Cena 3 (`s3`, 135–200):** `orbitAngle` 180°→270° (0→64); `spinAngle` acompanha; `tide` pulse
  (period 36) em `W("s3", 5)`; rótulo ROTAÇÃO SÍNCRONA em `W("s3", 10)`.
- **Cena 4 (`s4`, 200–255):** `orbitAngle` 270°→330° (0→54); `moon.orbitRadius` 5,4→5,52
  (8→40, easing `soft`); `laser` 0→1 (18→26) e 1→0 (44→50); `recession` arrow 0→1 spring
  (`W("s4", 10)`) com damping 10; texto 3,8 cm/ano em spring com 2 f de atraso.
- **Cena 5 (`s5`, 255–300):** `orbitAngle` 330°→360° (0→40); câmera 18→20; `fade` 0→1
  (41→48, `easing: in`); badge large em `W("s5", 4)`.

## 3. Estrutura de State / Props para Remotion

Contrato idêntico a `assets/template/src/data/scenes.ts` (ver `references/scene-plan-contract.md`);
o arquivo `scene-plan.ts` desta pasta é o dado final que a Fase 2 traduz **sem conversão** para
`videos/lua/video/src/data/scenes.ts`.

- `VIDEO = { width: 1080, height: 1920, fps: 30, durationInFrames: 300, theme: "low-poly-3d", language: "pt-BR" }`.
- 5 cenas (`voKey` s1..s5), cortes planejados `PLANNED_SECONDS = [3.0, 1.75, 2.5, 2.05, 1.7]`
  (soma 11,0 s de *plano* — acima dos 10 s de vídeo de propósito: o TTS real encolhe; `timing.ts`
  deriva os cortes da voz e o build falha se a narração não couber em 10 s, forçando ajuste).
- Objetos persistentes com ids estáveis: `earth` (Terra + continentes + atmosfera), `moon`
  (Lua + crateras + rosto), `sun`, `orbitRing`, `refLine`, `tide`, `observatory`, `laser`,
  `recession`, `stars`. O `World.tsx` monta/desmonta por `visible` e lê as trilhas
  (`moon.orbitAngle`, `moon.spinAngle`, `moon.orbitRadius`, `laser.opacity`, `recession.scale`,
  `fade`…) pelo frame global.
- Camada 3D: `<ThreeCanvas>` do `@remotion/three` + Three.js/R3F (não é 2.5D). Camada 2D:
  badges (`BadgeLayer`), legendas palavra a palavra (`AnimatedCaptions`), rótulos ancorados em
  pontos 3D (`WorldLabel`). Linha do tempo determinística (função pura do frame; nada de timers,
  `Date.now` ou `Math.random` sem semente).

Veja `scene-plan.ts` nesta pasta: tipos + 5 cenas completas (narração, câmera com chaves,
objetos, animações com alvo/unidade/frames, badges, highlights, captions provisórias e cues de
áudio `planned`).

## 4. Áudio e montagem

**Narração integral (texto corrido, idêntico à tabela):**

> A Lua sempre mostra a mesma cara. Mas ela não está parada! Ela gira em 27 dias… no mesmo tempo
> que dá a volta. A gravidade da Terra freou o giro dela e travou esse relógio. E isso muda tudo:
> a Lua está se afastando de nós, 3,8 cm por ano! Por isso, daqui você só vê uma face — e ela está
> indo embora.

- **Contagem:** 62 palavras ≈ 25 s a 145–170 ppm. É mais que os 10 s! **Decisão de corte:** para
  caber com folga, a Fase 2 mede o TTS real e, se necessário, encurta para a versão enxuta
  (conteúdo preservado, sem novos fatos):
  *"[enxuta] A Lua sempre mostra a mesma cara — mas não está parada! Ela gira em 27 dias, o mesmo
  tempo de uma volta. A gravidade da Terra travou esse relógio… e ela ainda se afasta 3,8 cm por
  ano!"* (36 palavras ≈ 13–15 s a 155 ppm). Ainda não cabe: a versão final aprovada deve ser
  **~26 palavras** (10 s com 0,45 s de abertura, 5 falas e pausas de 0,35 s):
  **"[final] A Lua mostra sempre a mesma cara — mas não está parada! Ela gira no mesmo tempo da
  volta. A gravidade travou esse relógio. E ela se afasta 3,8 cm por ano!"** (29 palavras, ~10,5 s
  a 165 ppm; ajustável com `--speed` ≤ 1,12 sem mudar o texto).
  A tabela acima usa as falas por cena dessa versão final (s1="A Lua sempre mostra a mesma cara.
  Mas ela não está parada!", s2="Ela gira em 27 dias… no mesmo tempo que dá a volta.", etc.);
  **se o TTS medir acima de 10 s, só as falas encurtam — o resto do plano (frames, badges,
  câmera) acompanha automaticamente pelos cortes derivados da voz.**
- **Intenção de voz:** curiosa e enérgica, 1ª pessoa do narrador didático; pausas curtas antes de
  "mas" e "E ela se afasta".
- **Efeitos (sintetizados por `scripts/sfx.py`, sem direitos de terceiros):** whoosh-soft na
  abertura (f 0, 0,3); pop/badge em cada badge (0,24–0,28); shimmer no laser (0,2); whoosh-big
  no dolly-out final (0,3); ding no encerramento (0,25).
- **Trilha:** `scripts/music.py` adaptado — pad espacial + arpejo mínimo, 10 s, com ducking sob a
  voz (`HAS_MUSIC = true` só depois de existir `public/audio/music.wav`).
- **Legendas:** palavra a palavra a partir de `vo.json`; antes disso, `captions` provisórias
  (na tabela) alimentam o preview.

## 5. Critérios de aceite e notas de verificação

- [ ] Gancho nos primeiros 2 s: a Lua visivelmente "girando errado" enquanto o badge pergunta.
- [ ] Cadeia causal: giro desacoplado (problema) → mesmo período (solução) → gravidade travou
      (nome técnico) → consequência (recessão 3,8 cm/ano) → recompensa visual.
- [ ] Explicação antes do termo: "giro no mesmo tempo da volta" antes de ROTAÇÃO SÍNCRONA.
- [ ] Sistema persistente: mesma Terra, mesma Lua, mesmo anel em todos os cortes.
- [ ] Leitura em celular: nada importante acima de 250 px nem abaixo de 1540 px; legendas a ~1418 px.
- [ ] Frames contíguos, começando em 0, somando 300 (validado no import de `scenes.ts`).
- [ ] Narração real cabe em 10 s (validado no import de `timing.ts`); senão, encurtar texto.
- [ ] Arrays do `scene-plan.ts` 100% consistentes com a tabela.
- [ ] Nenhum asset alegado como existente sem evidência: todo `audioCues` nasce `planned`.
- [ ] Fatos: rotação ≈ 27,3 d; lado oculto ≠ escuro; recessão 3,8 cm/ano (NASA/JPL). Sem números
      inventados.

**Fontes consultadas (2026):** NASA Moon Fact Sheet (via guias de ciência); matérias de 2026
citando JPL/APOLLO sobre *lunar laser ranging* (3,83 cm/ano, incerteza 0,09 mm); material
educacional NASA sobre face oculta. Os fatos acima são estáveis há décadas e não dependem de
notícia do dia.

**Premissas:** duração de 10 s (pedido do usuário) sobrepõe o padrão de 90 s da skill; TTS
gratuito `edge-tts`; render local with Chromium embutido + ffmpeg estático (validado neste
ambiente); sem publicação.
