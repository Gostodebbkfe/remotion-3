import { Composition } from "remotion";
import { MainSequenceC } from "./MainSequenceC";
import { ThumbnailStillB } from "./ThumbnailC";
import { FPS, HEIGHT, WIDTH } from "./utils/timing";
import { VIDEO } from "./data/scenesC";

const THUMB_FRAME = 250;

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="CasaShort1" component={MainSequenceC} durationInFrames={VIDEO.durationInFrames} fps={FPS} width={WIDTH} height={HEIGHT} />
    <Composition id="ThumbnailC1" component={ThumbnailStillB} defaultProps={{ frame: THUMB_FRAME }} durationInFrames={1} fps={FPS} width={WIDTH} height={HEIGHT} />
  </>
);
