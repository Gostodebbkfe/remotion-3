Links simbólicos para o ffmpeg/ffprobe que vêm dentro de `@remotion/compositor-linux-x64-gnu`.
Úteis só para medir o MP4:

```bash
LD_LIBRARY_PATH=node_modules/@remotion/compositor-linux-x64-gnu ./bin/ffprobe -v error \
  -show_entries stream=codec_name,width,height,nb_frames out/feliz-natal-2025.mp4
```
