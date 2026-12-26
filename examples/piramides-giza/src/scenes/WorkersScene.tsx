import { interpolate, useCurrentFrame } from "remotion";
import { WorldLabel } from "../components/WorldLabel";
import { VILLAGE } from "../utils/world";
import { PALETTE } from "../theme";
import { wordLocal } from "../utils/timing";
import type { SceneProps } from "./types";
import { usePose } from "./usePose";

// Cena 11: rótulo da aldeia dos trabalhadores (onde ficavam comida e ferramentas).

export const WorkersScene: React.FC<SceneProps> = () => {
  const frame = useCurrentFrame();
  const pose = usePose();
  const start = wordLocal("s11", 12);
  const appear = interpolate(frame, [start, start + 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <WorldLabel pose={pose} point={[VILLAGE.x, 0.5, VILLAGE.z]} text="aldeia dos trabalhadores" appear={appear} accent={PALETTE.positive} size={28} offset={[0, -130]} />;
};
