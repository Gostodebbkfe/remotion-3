import { interpolate, useCurrentFrame } from "remotion";
import { WorldLabel } from "../components/WorldLabel";
import { PALETTE } from "../theme";
import { pathPoint } from "../utils/world";
import { wordLocal } from "../utils/timing";
import type { SceneProps } from "./types";
import { usePose } from "./usePose";

// Cena 5: rótulo do trenó e da faixa de areia molhada.

export const SledScene: React.FC<SceneProps> = () => {
  const frame = useCurrentFrame();
  const pose = usePose();
  const sled = interpolate(frame, [wordLocal("s5", 5), wordLocal("s5", 5) + 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const water = interpolate(frame, [wordLocal("s5", 9), wordLocal("s5", 9) + 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const p = pathPoint(0.42, 0.75);
  return (
    <>
      <WorldLabel pose={pose} point={[p[0], p[1], p[2]]} text="trenó de madeira" appear={sled} accent={PALETTE.gold} size={30} offset={[0, -140]} />
      <WorldLabel pose={pose} point={[p[0] + 0.6, 0.02, p[2] + 1.1]} text="areia molhada" appear={water} accent={PALETTE.teal} size={30} offset={[70, -80]} />
    </>
  );
};
