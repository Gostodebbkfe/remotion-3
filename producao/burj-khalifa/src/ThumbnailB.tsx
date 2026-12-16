import { AbsoluteFill, Sequence } from "remotion";
import { MainSequenceB } from "./MainSequenceB";

export const ThumbnailStillB: React.FC<{ frame: number }> = ({ frame }) => (
  <AbsoluteFill>
    <Sequence from={-frame}>
      <MainSequenceB clean />
    </Sequence>
  </AbsoluteFill>
);
