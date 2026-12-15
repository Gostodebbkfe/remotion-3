import { Composition } from "remotion";
import { MainSequence } from "./MainSequence";
import { MainSequenceV6 } from "./MainSequenceV6";
import { MainSequenceV7 } from "./MainSequenceV7";
import { MainSequenceV8 } from "./MainSequenceV8";
import { ThumbnailStill } from "./Thumbnail";
import { ThumbnailStill6 } from "./ThumbnailV6";
import { FPS, HEIGHT, WIDTH } from "./utils/timing";
import { VIDEO } from "./data/scenes";

// Troque o id e mantenha durationInFrames = SECONDS × 30 (utils/timing.ts); scenes.ts valida a soma.
// Capa (thumbnail) do Short: o mundo 3D num quadro escolhido (cena 6: o Taj pelo eixo do espelho d'água, obra concluída)
// + título. Renderize com scripts/thumbnail.mjs (usa inputProps para trocar o quadro sem editar aqui).
const THUMB_FRAME = 400; // cena 1 (hold do gancho: cidade construída, turistas, sem chuva): o quadro de fundo da capa

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="TajShort" component={MainSequence} durationInFrames={VIDEO.durationInFrames} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="Thumbnail" component={ThumbnailStill} defaultProps={{ frame: THUMB_FRAME }} durationInFrames={1} fps={FPS} width={WIDTH} height={HEIGHT} />
      {/* v6 — sets fechados por cena + crossfades (o vídeo corrente); v5 fica registrado como MachuShort/Thumbnail */}
      <Composition id="MachuShort6" component={MainSequenceV6} durationInFrames={VIDEO.durationInFrames} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="MachuShort7" component={MainSequenceV7} durationInFrames={VIDEO.durationInFrames} fps={FPS} width={WIDTH} height={HEIGHT} />
      {/* v8 — "A jornada de uma pedra": projeto novo (roteiro, sets, câmera) */}
      <Composition id="MachuShort8" component={MainSequenceV8} durationInFrames={VIDEO.durationInFrames} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="Thumbnail6" component={ThumbnailStill6} defaultProps={{ frame: THUMB_FRAME }} durationInFrames={1} fps={FPS} width={WIDTH} height={HEIGHT} />
    </>
  );
};
