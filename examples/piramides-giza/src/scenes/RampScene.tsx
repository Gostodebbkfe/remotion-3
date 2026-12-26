import { interpolate, useCurrentFrame } from "remotion";
import { WorldLabel } from "../components/WorldLabel";
import { KHUFU } from "../utils/world";
import { PALETTE } from "../theme";
import { wordLocal } from "../utils/timing";
import type { SceneProps } from "./types";
import { usePose } from "./usePose";

// Cena 6: rótulo da rampa reta ancorado no meio do aterro.

export const RampScene: React.FC<SceneProps> = () => {
  const frame = useCurrentFrame();
  const pose = usePose();
  const start = wordLocal("s6", 10);
  const appear = interpolate(frame, [start, start + 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <WorldLabel
      pose={pose}
      point={[KHUFU.x, 0.7, KHUFU.z + KHUFU.side / 2 + 1.5]}
      text={"rampa de terra\ne tijolos"}
      appear={appear}
      accent={PALETTE.warning}
      size={32}
      offset={[0, -130]}
    />
  );
};
