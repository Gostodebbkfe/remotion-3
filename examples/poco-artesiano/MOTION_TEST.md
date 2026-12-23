# Teste de movimento contínuo — Poço artesiano

O exemplo de referência deste projeto é `examples/poco-artesiano`, uma composição Remotion vertical com 8 cenas e 1.350 frames (45 segundos a 30 fps).

## Alteração aplicada

- `src/components/CameraController.tsx`: as coordenadas orbitais da câmera agora são avaliadas como trilhas aditivas. O movimento seguinte começa antes de o anterior terminar, com uma antecipação limitada a 0,3–1,3 s.
- `src/utils/animation.ts`: adicionadas as curvas do guia `movimento.md` (Pico, Pico suave, Freio longo, Arranque tardio e Geo).
- Distância e zoom são interpolados em escala logarítmica.
- Azimute é desembrulhado para evitar voltas longas ao cruzar o limite de -π/π.
- Uma deriva angular pequena mantém a câmera viva depois das últimas chaves.

## Como validar com render

Na pasta `examples/poco-artesiano`:

```bash
npm install
npm run lint
npx remotion render PocoArtesiano out/poco-artesiano-motion-test.mp4 --gl=angle --concurrency=4 --crf=17
```

O ZIP fornecido contém o projeto e as cenas, mas não contém um MP4 renderizado. Portanto, a integração foi aplicada ao projeto de teste; a renderização visual precisa ser executada com as dependências instaladas e uma GPU/ANGLE disponível.
