import { Composition } from "remotion";
import { MainSequence } from "./MainSequence";
import { ThumbnailStill } from "./Thumbnail";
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
    </>
  );
};
