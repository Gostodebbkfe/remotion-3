# Como o avião consegue voar?

Projeto Remotion da versão revisada. O vídeo é 1080 × 1920, 30 fps, 90 segundos. A composição `Aviao` usa o áudio master em `public/audio/master.wav` e legendas em `src/data/captions.json`.

Para instalar e verificar, execute `npm install` e `npm run typecheck`. Para renderizar: `COMP=Aviao npm run render -- out/aviao-raw.mp4`. O script usa Chromium compatível e configurações de renderização descritas em `scripts/render.mjs`. O arquivo bruto pode precisar de conversão de cor para BT.709 antes da publicação.

Para remontar a narração a partir dos quatro arquivos em `../audio/`, use `python scripts/audio.py` com NumPy, SciPy e SoundFile instalados e FFmpeg disponível (ou defina `FFMPEG_BINARY`). Ele recria o master e os intervalos aproximados de legenda. As fontes científicas e referência visual estão no roteiro ao lado do projeto.
