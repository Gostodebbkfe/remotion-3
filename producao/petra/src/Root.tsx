import { Composition } from "remotion";
import { MainSequence } from "./MainSequence";
import { ThumbnailStill } from "./Thumbnail";
import { FPS, HEIGHT, WIDTH } from "./utils/timing";
import { VIDEO } from "./data/scenes";

// Troque o id e mantenha durationInFrames = SECONDS × 30 (utils/timing.ts); scenes.ts valida a soma.
// Capa (thumbnail) do Short: o mundo 3D num quadro escolhido (cena 4: El Castillo rebocado, 3/4 da face norte)
// + título. Renderize com scripts/thumbnail.mjs (usa inputProps para trocar o quadro sem editar aqui).
const THUMB_FRAME = 60; // gancho: o Tesouro de Petra ao sair do Siq, acima do título da capa (y >= 1090) — quadro a definir na Fase 2

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="PetraShort" component={MainSequence} durationInFrames={VIDEO.durationInFrames} fps={FPS} width={WIDTH} height={HEIGHT} />
      <Composition id="Thumbnail" component={ThumbnailStill} defaultProps={{ frame: THUMB_FRAME }} durationInFrames={1} fps={FPS} width={WIDTH} height={HEIGHT} />
    </>
  );
};
