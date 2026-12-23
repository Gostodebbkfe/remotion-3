# Teste de movimento contínuo — Poço artesiano

Composição `PocoArtesiano`: vertical 1080×1920, 30 fps, 45 s (1350 frames), 8 cenas.
Este documento registra a análise da câmera original, o sistema contínuo aplicado sobre a
arquitetura existente (sem nova câmera paralela, sem mudar cenas, textos, narração ou luz)
e como reproduzir/validar a renderização.

## O que foi alterado

| Arquivo | Alteração |
| --- | --- |
| `src/utils/camera-motion.ts` (**novo**) | Trilha global de câmera: spline cúbica de Hermite **monotônica (PCHIP)** sobre alvo, distância-log, azimute desembrulhado, elevação e zoom-log; deriva senoidal limitada herdada do original. |
| `src/components/CameraController.tsx` | Passa a avaliar a trilha global (`createCameraTrack`) em vez de interpolar segmento a segmento com easing. API pública (`cameraPoseAt`, `projectPoint`, `usePose`, `sphericalToPosition`) preservada — rótulos 2D e tela dividida consomem a mesma pose. |
| `src/utils/animation.ts` | Curvas do guia de movimento contínuo (`peak`, `softPeak`, `longBrake`, `lateStart`, `geo`, vindas da branch `feature/continuous-motion-system`) e helpers `unwrapAngle(s)`/`lerpLog`. |
| `src/data/scenes.ts` | Cena 6: fim da parada total (ver tabela por cena). Comentário de `CameraKey`: easing por segmento não vale mais para a câmera. |
| `src/theme.ts` | Fonte Montserrat empacotada localmente (`@fontsource/montserrat`, mesmos pesos 700/800/900 e subsets latin/latin-ext) em vez do loader remoto do Google Fonts — sem rede, o render travava por 30 s no `delayRender` da fonte (necessidade técnica comprovada em tentativa de still). |
| `eslint.config.mjs` (**novo**) | O `package.json` declarava o script de lint, mas o arquivo de config não veio no ZIP e o ESLint nem iniciava. |
| `scripts/camera-motion-check.mjs` (**novo**) | Verificação numérica da trilha (pausas, aceleração, passagem pelas chaves, continuidade angular) sem renderizar. |
| `scripts/stills.mjs` | Aceita `CHROMIUM_PATH`/`STILLS_DIR` e não reutiliza a porta do servidor no `renderStill` (quebrava no 2º frame). |
| `.gitignore` | Áudios gerados em `public/audio/` fora do git (são saída de `scripts/*.py`). |

## Por que PCHIP (e não a abordagem anterior)

A branch `feature/continuous-motion-system` tentou trilhas **aditivas** com sobreposição
(próximo movimento começa 9–39 frames antes). Simulando numericamente esse algoritmo sobre
as chaves reais, ele: (a) mantém uma pausa de ~155 frames na cena 6 (o segmento de delta zero
não se move e a deriva linear é lenta demais em distância 14); (b) erra os enquadramentos
autorados em até **15,9%** nas chaves (a antecipação soma fração do movimento seguinte antes
de a câmera chegar à pose); (c) tem deriva angular linear sem limite (~9° ao fim do vídeo).

A spline PCHIP, ao contrário, **passa exatamente por todas as chaves**, tem velocidade
contínua (C1) — a próxima movimentação já se insinua na chegada, sem pular a pose — não
extrapola nenhum componente (sem overshoot de alvo/zoom) e, somada à deriva senoidal
limitada já existente (±0,012 rad de azimute ≈ 1,2% da distância, ±0,006 rad de elevação),
nunca fica parada.

## Análise por cena (chaves autoradas → problema → ajuste)

Distância/azimute/elevação orbitais das chaves (frames globais):

| Cena | Frames | Trajeto (resumo) | Movimento original | Problema encontrado | Ajuste |
| --- | --- | --- | --- | --- | --- |
| 1 intro | 0–123 | casa `dt17 30°/22°` → `dt14,5 @45` → mergulho `dt29 @105` → `dt28 @123` | `inOut`/`soft` por segmento | velocidade zero em cada chave (curva com tangente nula nas pontas) | spline atravessa as chaves com velocidade contínua |
| 2 aquífero | 123–273 | `dt28` → `dt27 @174` → `dt26 @213` → `dt13 @249` → `dt8,5 @273` | idem; segmento a partir de `213` com easing `linear` | salto de velocidade ao sair da chave `linear` (de 0 para velocidade cheia em 1 frame) | idem |
| 3 perfuração | 273–445 | 8 chaves densas (`dt21→20→15→13,5→12→11→10,5`) seguindo a broca | alternância `linear`/`soft` em chaves a 18–33 frames | picos de aceleração nas fronteiras `linear` (máx. global do vídeo) | idem — acompanhamento da broca fica suave |
| 4 pressão | 445–593 | `dt10,5` → recuo `dt31 @490` → `dt27 @593` | `inOut`/`soft` | parada instantânea na virada do recuo | idem |
| 5 água subindo | 593–775 | `dt27` → desce a `dt8,5 @659` (alvo y −3,3) → sobe a `jetWide dt14 @775` | `inOut` por segmento | paradas nas reversões (fundo/subida do jorro) | idem (tangente zero só no extremo, instantâneo) |
| 6 comparação | 775–991 | `jetWide dt14` → `dt14 @937` → `wellheadCut dt8,5 @991` | **parada total de 0 a 5,4 s** + chegada em 1,8 s | **principal pausa do vídeo** (~77–155 frames praticamente parados, só a deriva) e movimento final apressado | novas chaves: push-in gradual `dt12,5 az22° @877`, descida antecipada `dt10 @943` ("bomba"), chegada distribuída |
| 7 distribuição | 991–1193 | `dt8,5` → `dt8,8 az24° @1063` → `dt11 @1129` → `dt12 @1193` | `soft`/`inOut` | paradas por chave | spline contínua |
| 8 final | 1193–1350 | `dt12` → `dt56 @1259` → `dt54 @1350` (diorama) | `inOut`/`soft` | dolly-out enorme em 2,2 s seguido de quase-parada; splines comuns extrapolariam a distância aqui | PCHIP: desacelera sem extrapolar (`dt56` exato na chave) |

## Métricas (simulação numérica sobre as chaves reais, todos os frames)

| Sistema | Pausa ≥12f (<0,004 u/f) | Aceleração máx. | Desvio máx. nas chaves |
| --- | --- | --- | --- |
| Original (por segmento) | 77f + 19f (cena 6) | 0,466 u/f² | 1,28% (só a deriva) |
| Branch `feature/continuous-motion-system` (aditiva) | ~155f (cena 6) | 0,158 u/f² | **15,9%** |
| **Trilha PCHIP (este trabalho)** | **nenhuma** | **0,156 u/f²** | **1,28%** (alvo: 0,0000 u) |

Reproduza com `node scripts/camera-motion-check.mjs` (falha com exit 1 se qualquer
limiar for violado). As velocidades nas fronteiras de cena, antes/depois da mudança,
são vizinhas próximas (ex.: f775: 0,013 → 0,012 u/f) — sem degrau.

## Resultado desta renderização (ambiente de execução)

- `npm run lint` (ESLint + `tsc`): **exit 0**, sem erros.
- `node scripts/camera-motion-check.mjs`: **OK** — desvio máx. nas chaves 1,28% (só a deriva),
  alvo 0,0000 u, nenhuma pausa ≥ 12f, aceleração máx. 0,1562 u/f² @f299, salto angular
  máx. 0,0095 rad/frame.
- Stills antes/depois (f0000, f0060, f0122, f0123, f0200, f0445, f0775, f0880, f0990, f0991,
  f1193, f1349; mais f0850/f0947 na cena 6) inspecionados visualmente: enquadramentos das
  chaves idênticos, textos/rótulos legíveis, cena 6 sem parada e com push-in gradual;
  folhas de contato em `out/sheet-before.png`, `out/sheet-after.png`, `out/sheet-compare.png`.
- Studio (porta 3099) aberto e servindo a composição (HTTP 200, bundle construído) durante a revisão.
- Render de teste cronometrado (frames 780–809): 58 s para 30 frames (concurrency=2).
- Render completo: `npx remotion render PocoArtesiano out/poco-artesiano-motion-test.mp4
  --gl=angle --concurrency=2 --crf=17 --browser-executable=<chromium>` em ~26 min
  (concurrency=2 porque este ambiente tem 2 núcleos; em máquina com mais núcleos use 4).
  Saída conferida com ffprobe: H.264 1080×1920 @30fps, AAC 48 kHz estéreo, 45,013 s,
  **1350 frames** exatos (`nb_read_frames`).
- Loudnorm: entrada medida −20,01 LUFS → `out/poco-artesiano-final.mp4` medido em
  **−14,00 LUFS / −1,48 dBTP** (alvo −14/−1,5). Frames extraídos do MP4 final batem com os
  stills pós-mudança (diferença média < 2,1/255 em miniatura), ou seja, o arquivo final é
  a renderização nova, íntegra e reproduzível.

## Áudio nesta renderização de teste

O ZIP do projeto **não contém os WAVs de narração** (saída do pipeline ElevenLabs) nem
música/SFX. Trilha e efeitos foram regenerados pelos scripts do projeto
(`python scripts/music.py`, `python scripts/sfx.py` — síntese por código, determinística).
Para a narração foi usado **silêncio placeholder com a duração exata de cada fala**
(`src/data/vo.json`), preservando sincronia de legendas/badges/SFX; os arquivos originais
devem ser colocados em `public/audio/vo/s1..s8.wav` (mesmos nomes/tempos) e o vídeo
re-renderizado — nenhuma mudança de código é necessária.

## Como reproduzir

```bash
cd examples/poco-artesiano
npm install
npm run lint
node scripts/camera-motion-check.mjs
# stills de revisão (começo/meio/fim/fronteiras):
STILLS_DIR=out/stills node scripts/stills.mjs 0 60 122 123 200 445 775 880 991 1193 1349
# render completo:
npx remotion render PocoArtesiano out/poco-artesiano-motion-test.mp4 --gl=angle --concurrency=4 --crf=17
python scripts/loudnorm.py out/poco-artesiano-motion-test.mp4 out/poco-artesiano-final.mp4
```

Notas de ambiente: o download automático do Chromium do Remotion exige rede para
`remotion.media`; em ambientes restritos, instale um Chromium compatível e passe
`--browser-executable=<caminho>` (e `CHROMIUM_PATH` para o `stills.mjs`), com
`VK_ICD_FILENAMES` apontando para o ICD do SwiftShader quando aplicável.
`loudnorm.py` precisa de um `ffmpeg` no `PATH` (pode ser o do próprio Remotion:
`npx remotion ffmpeg …` ou um atalho para `@remotion/compositor-*/ffmpeg`).
