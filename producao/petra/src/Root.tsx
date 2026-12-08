import { Composition } from "remotion";
import { MainSequence } from "./MainSequence";
import { ThumbnailStill } from "./Thumbnail";
import { FPS, HEIGHT, WIDTH } from "./utils/timing";
import { VIDEO } from "./data/scenes";

// Troque o id e mantenha durationInFrames = SECONDS × 30 (utils/timing.ts); scenes.ts valida a soma.
// Capa (thumbnail) do Short: o mundo 3D num quadro escolhido (cena 4: El Castillo rebocado, 3/4 da face norte)
// + título. Renderize com scripts/thumbnail.mjs (usa inputProps para trocar o quadro sem editar aqui).
const THUMB_FRAME = 1780; // cena 5 abrindo (dia, cidade de pé, Tesouro entalhado, sem água nem raio-x): o Tesouro de frente na câmera fixa da capa

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="PetraShort" component={MainSequence} durationInFrames={VIDEO.durationInFrames} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="Thumbnail" component={ThumbnailStill} defaultProps={{ frame: THUMB_FRAME }} durationInFrames={1} fps={FPS} width={WIDTH} height={HEIGHT} />
    </>
  );
};
