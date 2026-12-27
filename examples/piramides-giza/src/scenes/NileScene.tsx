import { interpolate, useCurrentFrame } from "remotion";
import { WorldLabel } from "../components/WorldLabel";
import { PALETTE } from "../theme";
import { wordLocal } from "../utils/timing";
import type { SceneProps } from "./types";
import { usePose } from "./usePose";

// Cena 4: o Nilo como "estrada". O badge já nomeia o rio (RIO NILO), então o rótulo 3D
// ficou só com a informação que o badge não dá: a distância até a obra.

export const ROTULO_NILO = "~ 8 km até Gizé";

export const NileScene: React.FC<SceneProps> = () => {
  const frame = useCurrentFrame();
  const pose = usePose();
  const route = interpolate(frame, [wordLocal("s4", 10), wordLocal("s4", 10) + 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <WorldLabel pose={pose} point={[1.0, 0.4, -4.2]} text={ROTULO_NILO} appear={route} accent={PALETTE.gold} size={30} offset={[0, -90]} />;
};
