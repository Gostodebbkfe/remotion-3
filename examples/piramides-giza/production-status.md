# Status de produção — Como as pirâmides foram construídas?

- **Fase atual:** Fase 2 — concluída (vídeo renderizado, áudio normalizado, revisão visual encerrada).
- **Formato:** 90 s, 1080×1920 (9:16), 30 fps, 2700 frames, h264 + AAC.
- **Aprovação:** roteiro e `scene-plan.ts` aprovados pelo usuário antes do início da Fase 2.

## Entregáveis

| Arquivo | O que é |
| --- | --- |
| `preview/piramides-giza.mp4` | vídeo final 1080×1920, 90,1 s, h264 + AAC — −14,08 LUFS / −1,25 dBTP (rodada da ordem da obra) |
| `preview/index.html` | página de prévia com `<video controls>` nativo (menu do navegador: salvar frame/vídeo, PiP, copiar endereço) |
| `preview/server.mjs` | servidor estático com `Range` (206) para a prévia, em `0.0.0.0:33289` |
| `out/stills/`, `out/check*.png`, `out/final-check.png`, `out/review-sheet.png` | stills e folhas de contato da revisão visual (não versionados) |
| `roteiro.md` | briefing, cronologia, narração integral, direção de arte, critérios de aceite |
| `scene-plan.ts` | contrato `VideoConfig` + 12 `ScenePlan` |
| `src/` | implementação Remotion + React Three Fiber (cel shading + low poly) |

## Pipeline executado

1. **Roteiro e plano (Fase 1):** `roteiro.md` (12 cenas, pt-BR didático) e `scene-plan.ts`; aprovados. O texto foi encurtado depois para 165 palavras, mantendo a ordem e os fatos.
2. **Narração:** voz neural pt-BR gerada no ambiente do agente (`voice/s1..s12.mp3`, versionados) — o `edge-tts` que a skill recomenda é um serviço de nuvem e o egress deste sandbox bloqueia `speech.platform.bing.com` e o Hugging Face, então o espeak-ng havia sido o único recurso offline (voz robótica). O roteiro foi encurtado de 218 para 165 palavras (–24%) para caber em 90 s com voz natural. `scripts/prepare_vo_neural.py` decodifica os clipes, ajusta nível e brilho, apara o silêncio e herda do espeak (`scripts/voiceover.py` → `scripts/out/vo-timings.json`) os tempos por palavra, reescalados para a duração real de cada fala → `public/audio/vo/<key>.wav` + `src/data/vo.json` (soma 75.43 s; respiro de 1,16 s entre cenas; última fala em 88,6 s; cauda de 1,4 s).
3. **Efeitos:** 28 WAVs sintetizados em `scripts/sfx.py` (`public/audio/sfx/`).
4. **Trilha:** `scripts/music.py` — 90,0 s, 84 BPM, Fá menor, com `FINAL_HIT` em 86,2 s; mixagem com ducking em `src/audio/Soundtrack.tsx`.
5. **Mundo 3D:** diorama persistente (`World.tsx`) com platô, rio, pedreira, vila, três pirâmides, trenó, rampas, interior em corte e equipes; cel shading por `MeshToonMaterial` + `gradientMap` de 4 degraus + `flatShading` + contorno por *inverted hull*; FOV 24°, luz dura, sombras.
6. **Câmera:** presets `orbit` por cena com 3–4 *keys* e `easing` (nenhum corte seco dentro da cena); cenas com alvo móvel (trenó, barco) usam as mesmas fórmulas das trilhas (`sledAt`/`boatAt`) com `easing: "linear"`.
7. **Texto:** legendas animadas palavra a palavra (`AnimatedCaptions.tsx`, âncoras de fala por cena) + badges (`TechnicalBadge`) + rótulos 3D (`WorldLabel`).
8. **Revisão visual:** 6 rodadas de stills (`out/stills/`) com folhas de contato (`out/check*.png`, `out/final-check.png`); correções de enquadramento, escala do mundo, palmeiras sobre o barco, chapéus dos trabalhadores, espiral contínua, rampa reta encostada na face leste, câmaras de alívio do rei e noite apenas na cena 8.
9. **Render:** `npx remotion render … --gl=swangle --concurrency=2` com Chromium do `@sparticuz/chromium` (o download do Chrome pelo Remotion falha nesta rede). Render completo em ~1h45 (2 vCPUs, SwiftShader).
10. **Repasse de cenas 2, 6 e 7:** após o render completo, três cenas foram re-renderizadas isoladamente (`--frames=188-399` e `--frames=1029-1459`) e costuradas por corte de frames (`-frames:v` + concat demuxer) mantendo o áudio original contínuo.
11. **Áudio final:** `loudnorm` de 2 passadas → −14 LUFS integrado, true peak −1,35 dBTP.

## Rodada de construção (obra visível)

Três pedidos do usuário, todos implementados:

1. **Textura piscando na base das pirâmides.** Era moiré: `magFilter: NearestFilter` com tile
   denso (juntas de 1 px) e sem anisotropia. Agora `LinearFilter` + `anisotropy = 16` + mipmap,
   textura de alvenaria em 512 px com junta de 2 px, `UV_SCALE` 0,85 → 1,55 (blocos maiores,
   menos juntas por pixel) e a face inferior da pirâmide deixou de ser gerada (ela ficava coplanar
   com o topo do platô e brigava por z-buffer na base). `shadow-bias`/`normalBias` reajustados.
2. **Rig dos trabalhadores.** `Worker` deixou de ser estátua: pernas com pivô no quadril, braços
   com pivô no ombro, tronco inclinando, cabeça girando e corpo subindo no compasso do passo —
   tudo função pura do frame (`useCurrentFrame`), com fase derivada da posição no mundo (a multidão
   não anda em sincronia). Poses: `walk`, `carry` (com bloco nas mãos), `pull` (puxada alternada),
   `stand` (respiração), `measure`, `raise`. Novo `BuildCrew`: gente no patamar, na rampa e no pé.
3. **Construção depois do gancho.** Nova trilha `build.khufu`: no gancho a pirâmide está pronta;
   no corte seguinte cai para 22% e cresce até fechar no fim da cena 9. A pirâmide incompleta usa
   **tronco de pirâmide com tampa** (`truncatedGeometry`) — topo plano onde a equipe assenta blocos —
   e a rampa reta sobe junto (mesma progressão). Na cena 7 a rampa reta recua para dar lugar à
   espiral. O interior em corte escala com a construção (a câmara nunca flutua acima do topo).

## Rodada de direção (crítica rigorosa)

Depois do corte com voz neural foi feita uma revisão de direção (frames amostrados a cada 2 s,
envelope de áudio a 20 ms, curva de movimento por cena e medição de sincronia das legendas). O
diagnóstico e o que cada correção resolve estão em **`critica-diretor.md`**. Resumo:

- Legendas: vão entre palavras, corpo e contorno reajustados (as palavras se fundiam), faixa
  movida de 74% para 63% da altura (dentro da área segura do Reels/TikTok) e véu de contraste.
- Mixagem: bed mais baixo, ducking mais fundo e ataque rápido → pico dos respiros caiu 3,7 dB.
- Câmara do rei a 30% da altura (era 56%; a real é ~29%), galeria e poços de ventilação junto.
- Noite da cena 8 passou a mudar a **luz** (novo `src/utils/sky.ts`), não só o céu.
- Sol com disco e coroa em vez do borrão bege; alvenaria com junta fina; revestimento de Tura
  polido e sem juntas; revelação da cena 10 em dois tempos (plano aberto + push-in).
- Fecho: fade de 4 → 33 frames e **cartão final** (`src/components/EndCard.tsx`) sobre o preto.
- Câmera da cena 6 reenquadrada; rótulos 3D não saem pela borda nem caem na faixa da legenda.
- Trabalhadores com ombros; juncos e margem irregular no Nilo; badge "ESPIRAL" (que nunca
  aparecia) corrigido.

## Correções relevantes da revisão visual

- Mundo reescalado (platô 16×12,5) porque em 9:16 a câmera fechava demais; distâncias recuadas em quase todas as cenas.
- Noite restrita à cena 8, entrando no verso das estrelas (não antes).
- Rampa reta: prisma espelhado para o lado alto encostar na face leste de Quéops; câmera quase frontal para ler o perfil.
- Rampa em espiral: fita contínua gerada por `BufferGeometry` (antes eram caixas soltas que pareciam uma cobra).
- Câmara do rei: sala oca com 5 lajes separadas por vãos (câmaras de alívio), parede frontal ausente no corte.
- Barco: vela latina no plano x-y (antes ficava de perfil para a câmera e parecia um obelisco).
- Cota de 147 m projetada a partir dos cantos reais da base; cota de 230 m ancorada na aresta frontal.

## Verificações técnicas

- `./node_modules/.bin/tsc --noEmit` limpo.
- `scripts/visual-review.mjs` e `scripts/camera-motion-check.mjs` (`FRAMES=2700`) executados sobre o plano de câmera.
- `ffprobe` do MP4 final: 1080×1920, 30 fps, **90,01 s**, h264 (yuvj420p) + AAC 48 kHz estéreo, 82,5 MB.
- `loudnorm` medido no arquivo final: **−14,16 LUFS** integrado, **−1,35 dBTP**.
- Conferência de emendas nos cortes 6,27 s / 13,33 s / 34,30 s / 48,67 s (`out/seam-check.png`).

## Recriação do ambiente (sandbox novo)

O sandbox não preserva `node_modules/`, `/tmp`, `public/audio/` (ignorado no git) nem o MP4 anterior. Para reproduzir:

```bash
npm install --no-audit --no-fund
npm install --no-save @sparticuz/chromium
AWS_EXECUTION_ENV=AWS_Lambda_nodejs22.x node -e "require('@sparticuz/chromium').default.executablePath()"
pip install --break-system-packages numpy scipy soundfile pillow
bash scripts/setup-espeak.sh          # compila o espeak-ng em /tmp
python3 scripts/voiceover.py && python3 scripts/prepare_vo.py
python3 scripts/sfx.py && python3 scripts/music.py
CHROMIUM_PATH=/tmp/chromium LD_LIBRARY_PATH=/tmp/al2023/lib \
  npx remotion render src/index.ts PiramidesGiza ../../preview/piramides-giza.mp4 \
  --gl=swangle --concurrency=2 --browser-executable=/tmp/chromium --crf=20 --x264-preset=veryfast
node ../../preview/server.mjs         # prévia em http://0.0.0.0:33289
```

Tempo: áudio ~2 min, render ~1h20 (2 vCPUs, SwiftShader).

## Troca de voz (espeak → neural)

- Os clipes neurais ficam em `voice/sX.mp3` e são **versionados** (324 KB no total), então a narração pode ser reconstruída sem depender de nenhum serviço externo.
- `scripts/prepare_vo_neural.py` substitui `prepare_vo.py` nessa etapa; `prepare_vo.py` continua no projeto para o fallback offline com espeak.
- O respiro entre cenas é calculado em `src/utils/timing.ts`: `(90 s − 1,4 s de cauda − 0,45 s de entrada − narração) ÷ 11`, então a timeline fecha em 90 s com qualquer duração de voz.
- `scripts/remap_anchors.py` traduz as âncoras de palavra (`W("s6", 13)`, `wordLocal("s8", 5)`) quando o texto muda — 156 referências remapeadas nesta troca.


## Rodada: a ordem da obra (pedido do usuário)

A construção passou a seguir a causalidade da narrativa, não o relógio:

| momento | o que está em cena |
| --- | --- |
| gancho (cena 1) | as três pirâmides prontas |
| cenas 2–4 | **nenhuma pirâmide**: o planalto tem só o canteiro demarcado (cordas, estacas, cotas de 147 m e 230 m, pilhas de blocos) |
| cena 5 | as pedras chegam (trenó) e a **rampa reta começa a ser levantada** |
| cena 6 | a rampa fecha em 100% e **só então** a pirâmide começa a subir |
| cenas 7–10 | obra e hipóteses; a pirâmide cresce de 30% a 100% e recebe o revestimento |

- `build.khufu` virou `1 → 0 → 0 → 0 → 0 → 0.30 → 0.55 → 0.75 → 0.92 → 1` (cenas 1..10).
- A rampa tem trilha própria: `0.02 → 0.5` na cena 5 e `0.5 → 1` no começo da cena 6. A obra só
  começa em `W("s6", 6)`, **depois** da rampa de pé — um segue o outro.
- Novo `SiteMark` (em `Plateau.tsx`): base demarcada com corda, estacas com placa, diagonais que
  marcam o ápice, pilhas de blocos e três trabalhadores medindo/carregando. Some quando a
  primeira fiada assenta.
- O corte (raio-x) agora vale também para a pirâmide em obras e pode abrir as faces de −z/−x
  (`cutFaces`), para a câmera poder contornar a obra pelo oeste sem ficar atrás da rampa.
- Câmeras recalibradas para a obra baixa: com FOV 24° a largura visível é ~0,24 × distância, então
  planos da pirâmide inteira precisam de 26–30 de distância (a 15 ela não cabe no quadro).

### Notas de render desta rodada

- Render completo (`out/final-v3.mp4`, 132 MB) e, depois dele, a cena 9 foi re-renderizada
  isolada (`--frames=1732-1987`) para tirar os poços de ventilação, que em close atravessavam a
  câmara como duas estacas. A costura foi feita em três segmentos (`-frames:v 1732` + segmento novo
  + `-ss 66.2667`) e concat demuxer, mantendo o áudio contínuo do render completo.
- Entrega: 63,2 MB · 5 416 kb/s · −14,03 LUFS · −1,24 dBTP · LRA 3,1.

### Render da rodada "ordem da obra"

- Render único (`out/final-v4.mp4`, 132,7 MB), sem costura.
- Entrega: 71,7 MB · 6 168 kb/s · −14,08 LUFS · −1,25 dBTP · LRA 3,2 · 90,10 s.

### Rodada "a rampa sobe junto, câmara do rei e recapitulação"

- **A rampa cresce na mesma velocidade da pirâmide**: `World.tsx` deriva a rampa de `build.khufu`
  (`rampProgress = build * (1 - ramp.collapse)`), então as duas sobem com a mesma fração. A trilha
  própria `ramp.straight` saiu; a cena 7 só tem `ramp.collapse`, para recolher a rampa reta quando as
  hipóteses entram. O topo da rampa (`rampTopY`) sobe com a obra mas para em `RAMP_HEIGHT` — com a
  altura inteira da pirâmide ela virava um paredão de 6,6 × 2,9 que tapava o quadro.
- `StraightRamp` reescrita: cunha, parapeito, 7 degraus e o bloco em **coordenadas diretas**
  (topo em `x = 0`, pé em `x = run`, `slope = -atan2(rise, run)`). Antes o parapeito e os degraus
  eram desenhados dentro do grupo espelhado (`rotationY = π`) e as escalas não uniformes
  (`scale=[sx, sy]`) transformavam tábuas em placas gigantes atravessando o quadro.
- **Câmara do rei**: câmara mais alta (`height × 0,17`), sala maior, 5 lajes finas de granito com
  calços no lugar dos montantes "pernas de mesa", sarcófago mais claro e câmara da rainha reduzida.
  O maciço de alvenaria em volta foi tentado e **rejeitado** (lia como caixa e escondia o interior);
  a leitura se resolveu por câmera: `interiorCut`/`interiorIn` mais próximos (5,6 e 4,1).
- **Recapitulação (cena 12) segue a fala**: blocos assentando na face sul (`RecapBlocks`, que saiu da
  face leste porque a rampa encosta nela e tapava os blocos), barco no Nilo, trenó deslizando, rampa
  e o plano final. Uma chave de câmera por palavra (bloco / rio / trenó / rampa / pirâmide).
- Chaves de câmera **fora da própria cena** (colhidas por um probe sobre `startFrame + at`) jogavam a
  câmera para dentro do volume da pirâmide — corrigidas nas cenas 2 e 11; a cena 7 ganhou uma chave
  intermediária para o giro de 150° até a cena 8 não acontecer em 3 frames.
- Revestimento branco menos emissivo (`0,14 + glow × 0,30`): a face de calcário voltou a ter sombreado
  em vez de ler como papel.

### Render da rodada "rampa, câmara e recapitulação"

- Render único (`out/final-v7.mp4`), sem costura: `crf 18`, `swangle`, concorrência 2, ~1h25.
- Entrega (`preview/piramides-giza.mp4`, reencode `crf 22` a partir do master normalizado):
  63,7 MB · 5 659 kb/s · −14,05 LUFS · −1,43 dBTP · LRA 3,2 · 90,00 s · 1080×1920 · 2700 frames.
