# Lua em 10 s — Remotion + Three.js (low-poly)

Vídeo vertical de **10 segundos** (1080 × 1920, 30 fps, 300 frames) explicando por que a Lua
sempre mostra a mesma face e por que ela se afasta ~3,8 cm por ano.

- `download/lua-10s.mp4` — vídeo final (H.264 + AAC, pronto para baixar)
- `roteiro.md` (na pasta mãe) — roteiro aprovado com tabela cronológica e direção de arte
- `scene-plan.ts` (na pasta mãe) — o plano de cenas da Fase 1 (o dado virou `src/data/scenes.ts`)

## Como assistir / renderizar

```bash
npm install
npm run studio            # Remotion Studio (precisa baixar o Chrome do Remotion)
npm run render            # npx remotion render Lua10s download/lua-10s.mp4
npx tsc --noEmit          # checagem de tipos
```

Com rede livre, o render oficial é `npx remotion render Lua10s download/lua-10s.mp4` (Chrome é
baixado por `@remotion/renderer`). Neste sandbox a saída do Remotion é bloqueada, então o MP4 foi
produzido pelo caminho alternativo abaixo — o projeto é o mesmo e os dois caminhos desenham o
mesmo vídeo.

### Caminho alternativo (usado para gerar o MP4 neste ambiente)

```bash
node scripts/serve-bundle.mjs          # empacota o preview e serve em :3999
node scripts/render-frames.mjs Lua10s out/frames --step 1     # 300 PNGs via CDP
python scripts/mix_audio.py            # narração + sfx + trilha -> public/audio/mix.wav
python scripts/mux.py                  # PNGs + mix.wav -> download/lua-10s.mp4
```

- `scripts/serve-bundle.mjs` empacota `src/preview-index.ts` com o `@remotion/bundler` e serve o
  bundle + `public/`. A página monta o `<Player>` e expõe `window.__remotionFrameApi__`.
- `scripts/render-frames.mjs` abre o Chromium embutido (`@sparticuz/chromium`, SwiftShader/WebGL
  por software), pede cada frame e captura `Page.captureScreenshot`.
- `scripts/frame-check.mts` imprime, antes de renderizar, onde Terra/Lua caem em pixels em cada
  cena — foi assim que os enquadramentos (badges em 262 px, legendas em ~1418 px) foram ajustados.

## Estrutura

```
src/
├── Root.tsx                 composição Lua10s (1080×1920, 30 fps, 300 frames)
├── MainSequence.tsx         canvas 3D + camadas 2D + legendas + áudio
├── theme.ts                 paleta, luz, câmera, áreas seguras, cores de palavras-chave
├── data/scenes.ts           5 cenas: narração, câmera, trilhas, badges, rótulos, cues
├── data/vo.json             falas medidas (duração + tempos por palavra)
├── utils/timing.ts          cortes derivados da VOZ real (FIRST_VO, LEAD, GAPS)
├── utils/animation.ts       trilhas, easing, órbita, random determinístico
├── components/              CameraController (projeção p/ rótulos), Background, Lighting,
│                            AnimatedCaptions, TechnicalBadge, WorldLabel, SceneLabels
├── world/                   World (persistente), Earth, Moon, Sun, OrbitRing, Tide,
│                            Observatory, Laser, RecessionArrow, Shapes
├── audio/Soundtrack.tsx      áudio no preview do Studio (narração/sfx/trilha)
└── preview.tsx               entrada de preview/render por frames (fora do Studio)
scripts/                      prep_vo.py, sfx.py, music.py, mix_audio.py, mux.py,
                              serve-bundle.mjs, render-frames.mjs, frame-check.mts, sheet.py
```

## Conteúdo (verificado)

- A Lua é travada de lado: rotação = período orbital ≈ 27,3 dias (NASA).
- O "lado oculto" existe e não é escuro: recebe Sol como o lado visível.
- A Lua se afasta ~3,8 cm/ano — medido por *lunar laser ranging* com refletores deixados pelas
  missões Apollo (NASA/JPL).

## Notas

- Voz: `voice-00` (Arena TTS). As falas foram medidas e as pausas calibradas para caber em 10 s
  (7,17 s de fala). O limite de geração de voz do turno exigiu cortar duas palavras no áudio já
  gerado (em limites de silêncio) e as legendas seguem o texto final.
- Os tempos das palavras em `vo.json` são estimados por sílaba (não há alinhamento forçado
  disponível offline); as legendas podem adiantar/atrasar ~0,1 s.
- Nada foi publicado; a entrega é o arquivo local.
