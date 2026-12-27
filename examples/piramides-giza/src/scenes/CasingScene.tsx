import { interpolate, useCurrentFrame } from "remotion";
import { WorldLabel } from "../components/WorldLabel";
import { KHUFU } from "../utils/world";
import { PALETTE } from "../theme";
import { wordLocal } from "../utils/timing";
import type { SceneProps } from "./types";
import { usePose } from "./usePose";

// Cena 10: rótulo do revestimento branco no corpo da pirâmide.

export const CasingScene: React.FC<SceneProps> = () => {
  const frame = useCurrentFrame();
  const pose = usePose();
  const start = wordLocal("s10", 1);
  const appear = interpolate(frame, [start, start + 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <WorldLabel
      pose={pose}
      point={[KHUFU.x + KHUFU.side * 0.24, KHUFU.height * 0.62, KHUFU.z + KHUFU.side * 0.26]}
      text={"calcário de Tura"}
      appear={appear}
      accent={PALETTE.casing}
      size={32}
      offset={[0, -120]}
    />
  );
};
