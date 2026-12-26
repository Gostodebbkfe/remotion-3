# Como as pirâmides foram construídas — vídeo 9:16

Projeto Remotion (React + Three.js), 1080×1920, 24 fps, 60 s, sem áudio.
Roteiro e fontes: `roteiro.md`.

## Estrutura
- `src/scenes/` — uma cena por arquivo (3D + câmera + legendas + selos).
- `src/three/` — materiais cel-shading (`shading.tsx`), modelos low poly (`models.tsx`), câmera e luz.
- `src/overlay/` — legendas e selos em 2D.
- `src/timeline.ts` — FPS, duração e helpers de tempo.

## Renderizar
```bash
npm install
npm run render   # gera ../entrega/piramides-9x16.mp4
```
`npm run render` usa `--gl=angle`. O navegador é lido de `REMOTION_BROWSER` (opcional) e
bibliotecas NSS podem precisar de `LD_LIBRARY_PATH` em ambientes sem Chrome instalado.
Fontes: Open Sans (OFL), em `public/fonts/`.

## Pré-visualizar
```bash
npm run dev
```
