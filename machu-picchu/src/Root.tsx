import { Composition } from "remotion";
import { MainSequence } from "./MainSequence";
import { DURATION } from "./utils/timing";

// Machu Picchu — Short vertical 1080×1920, 30 fps, 90 s (2700 frames).
// durationInFrames = SECONDS × 30 (utils/timing.ts); scenes.ts valida a soma.
export const RemotionRoot: React.FC = () => {
  return <Composition id="MachuPicchuShort" component={MainSequence} durationInFrames={DURATION} fps={30} width={1080} height={1920} />;
};
