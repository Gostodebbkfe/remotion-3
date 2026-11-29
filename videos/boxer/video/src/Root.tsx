import { Composition } from "remotion";
import { MainSequence } from "./MainSequence";
import { DURATION, FPS, HEIGHT, WIDTH } from "./utils/timing";

// id, resolução e duração (SECONDS × 30) vêm de utils/timing.ts; scenes.ts valida a soma.
export const RemotionRoot: React.FC = () => (
  <Composition id="Boxer10s" component={MainSequence} durationInFrames={DURATION} fps={FPS} width={WIDTH} height={HEIGHT} />
);
