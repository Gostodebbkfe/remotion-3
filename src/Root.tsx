import React from "react";
import {Composition} from "remotion";
import {Natal} from "./Natal";
import {VIDEO} from "./theme";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="Natal2025"
      component={Natal}
      durationInFrames={VIDEO.durationInFrames}
      fps={VIDEO.fps}
      width={VIDEO.width}
      height={VIDEO.height}
    />
  );
};
