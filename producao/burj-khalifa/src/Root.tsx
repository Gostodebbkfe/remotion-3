import { Composition } from "remotion";
import { MainSequenceB } from "./MainSequenceB";
import { ThumbnailStillB } from "./ThumbnailB";
import { FPS, HEIGHT, WIDTH } from "./utils/timing";
import { VIDEO } from "./data/scenesB";

const THUMB_FRAME = 250;

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="BurjShort1" component={MainSequenceB} durationInFrames={VIDEO.durationInFrames} fps={FPS} width={WIDTH} height={HEIGHT} />
    <Composition id="ThumbnailB1" component={ThumbnailStillB} defaultProps={{ frame: THUMB_FRAME }} durationInFrames={1} fps={FPS} width={WIDTH} height={HEIGHT} />
  </>
);
