# Cristo Redentor — Short 90 s (Remotion + R3F, low-poly 3D)

Vídeo vertical (1080×1920, 30 fps, 2700 frames, ~90 s) em pt-BR sobre **como o Cristo Redentor foi
construído**, em 6 ciclos problema → solução, com narração (TTS), legendas palavra a palavra, badges
didáticos, trilha e efeitos sonoros 100% sintetizados. Visual 3D **esquemático** (não é uma reprodução
fiel do monumento nem do Corcovado; a escala do morro é comprimida).

## Entrega

| Arquivo | O que é |
| --- | --- |
| `out/cristo-redentor.mp4` | **Vídeo final** normalizado (−14 LUFS, −1,5 dBTP), H.264 + AAC |
| `out/cristo-redentor-short-raw.mp4` | Render direto do Remotion, antes da normalização de loudness |
| `out/sheet-final.png` | Folha de contato com 18 frames extraídos do MP4 final |
| `out/final-frames/` | Os mesmos frames em PNG |
| `roteiro.md` | Roteiro v1 aprovado (briefing, tabela, narração, fontes, critérios) |
| `production-status.md` | Registro de produção (versões, pendências, log) |

## Reproduzir

Pré-requisitos: Node 22, Python 3 com `numpy scipy soundfile pillow imageio-ffmpeg`. Não há GPU nem
Chromium de sistema no ambiente: o browser vem do pacote `@sparticuz/chromium` (inflado em `/tmp`),
e o WebGL roda por software (SwiftShader, `gl=swangle`). ~0,6 s/frame em 2 CPUs → ~27 min o vídeo.

```bash
cd producao/cristo-redentor
npm install
python3 scripts/prepare_vo_local.py --seconds 90 --gap 0.45 --tail 0.6 --max-tempo 1.3   # vo/*.wav + src/data/vo.json (precisa de public/audio/vo-raw/)
python3 scripts/sfx.py                                                                       # public/audio/sfx/*.wav
python3 scripts/music.py                                                                     # public/audio/music.wav
npx tsc --noEmit && npx eslint src
source scripts/chromium-env.sh            # prepara /tmp/chromium e exporta BROWSER/GL/LD_LIBRARY_PATH
node scripts/stills.mjs 30 300 600         # stills de revisão em out/stills (SCALE=0.5)
python3 scripts/sheet.py out/sheet.png     # folha de contato
node scripts/render.mjs out/cristo-redentor-short-raw.mp4 --concurrency=2
python3 scripts/loudnorm.py out/cristo-redentor-short-raw.mp4 out/cristo-redentor.mp4   # precisa de ffmpeg no PATH
python3 scripts/audiocheck.py out/cristo-redentor.mp4
```

`scripts/cam-probe.ts` (`npx tsx scripts/cam-probe.ts 300 440`) projeta pontos do mundo na tela para
depurar enquadramento sem renderizar.

## Estrutura

- `src/utils/timing.ts` — linha do tempo única: cortes das cenas e frames das palavras derivados de
  `src/data/vo.json` (voz real). `src/utils/camera.ts` — pose pura da câmera (interpolação esférica
  entre as chaves de todas as cenas; última pose de uma cena = primeira da seguinte).
- `src/data/scenes.ts` — contrato (do `scene-plan.ts` aprovado): 8 cenas com câmera, objetos, trilhas
  de animação (lidas no frame global por qualquer peça do mundo), badges, destaques, cues de áudio.
- `src/components/` — diorama persistente: `Mountain` (lathe low-poly com corte transversal), `Railway`
  (trilho CatmullRom, cremalheira, dormentes instanciados, trem com peças), `City` (baía, quarteirões,
  Pão de Açúcar, nuvens), `Statue` (pedestal, silhuetas-fantasma, esqueleto, moldes + guindaste, casca
  com shader de mosaico e recorte por altura, para-raios, alpinistas, lasca), `Storm`, `World`.
- `src/scenes/` — camadas 2D por cena (rótulos ancorados no mundo via `WorldLabel`, cotas, régua,
  título). `useSceneClock` converte o frame local do `<Sequence>` em global.
- `src/theme.ts` — paleta, materiais, luz, áreas seguras, cores de palavras-chave. Fonte Montserrat
  empacotada (`@fontsource/montserrat`), sem rede.

## Narração

Voz `voice-00` (ferramenta de TTS do ambiente). A voz é mais lenta que o planejado (116 s em bruto
para 243 palavras). Para caber em 90 s **sem cortar texto**: trim + compressão de pausas (−6,4 s) e
`atempo 1,2374`. O roteiro (§4) limita o rate a ≤ 1,12 — **este desvio precisa de aceite** ou de um
corte de ~15% do texto. Os tempos por palavra em `vo.json` são estimados (alinhamento por pausas e
sílabas), não forced alignment; as legendas podem adiantar/atrasar ~100 ms em algumas palavras.

## Medidas (arquivo final)

- Vídeo: 2700 frames, 1080×1920, h264 High yuv420p, 30 fps, 90,01 s.
- Áudio: AAC 48 kHz estéreo; −14,0 LUFS integrado, true peak −1,48 dBTP, LRA 1,9; 0 amostras ≥ −0,1 dBFS;
  RMS por segundo entre −12,5 (clímax da tempestade) e −19,2 dBFS.
- Legendas: 98 blocos, todos ≤ 17 caracteres.

## Limitações conhecidas

- O agente não ouve o áudio: só valores medidos são reportados. Mixagem (voz × trilha × efeitos) foi
  ajustada por números (trilha −8 dB sob a voz), não por escuta.
- Visual esquemático: proporções do morro comprimidas (20 u3d para 710 m), estátua simplificada em
  blocos; a "coroa de espinhos" como para-raios e os alpinistas são representações didáticas.
- Fatos verificados em fontes secundárias (listadas em `roteiro.md` §5); nenhum número não verificado
  aparece na narração.
- Nada foi publicado; a entrega é local.
