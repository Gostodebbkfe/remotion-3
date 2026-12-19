import { AbsoluteFill, Sequence } from "remotion";
import { MainSequenceC } from "./MainSequenceC";

export const ThumbnailStillB: React.FC<{ frame: number }> = ({ frame }) => (
  <AbsoluteFill>
    <Sequence from={-frame}>
      <MainSequenceC clean />
    </Sequence>
  </AbsoluteFill>
);
