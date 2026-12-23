# remotion-3

Projeto Remotion de vídeos educativos 3D (Shorts/Reels verticais).

- O projeto de exemplo/teste é [`examples/poco-artesiano`](examples/poco-artesiano/README.md)
  — composição `PocoArtesiano` (1080×1920, 30 fps, 45 s, 8 cenas). O código foi extraído do
  arquivo `remotion-problem-resolve-video.zip` para esta pasta (o ZIP é mantido como está).
- O sistema de **movimento contínuo de câmera** (spline monotônica global sobre as chaves das
  8 cenas, sem pausas nem saltos de velocidade) está documentado em
  [`examples/poco-artesiano/MOTION_TEST.md`](examples/poco-artesiano/MOTION_TEST.md), com
  análise por cena, verificação numérica (`scripts/camera-motion-check.mjs`) e os comandos
  de lint/stills/render/loudnorm.
- `assets/template/` guarda o template-base compartilhado e `references/` + `SKILL.md`
  documentam o pipeline de produção dos vídeos.

Render rápido de teste (dentro de `examples/poco-artesiano`):

```bash
npm install
npm run lint
node scripts/camera-motion-check.mjs
npx remotion render PocoArtesiano out/poco-artesiano-final.mp4 --gl=angle --concurrency=4 --crf=17
```
