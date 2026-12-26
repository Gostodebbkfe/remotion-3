import { interpolate, useCurrentFrame } from "remotion";
import { WorldLabel } from "../components/WorldLabel";
import { PALETTE } from "../theme";
import { NILE } from "../utils/world";
import { wordLocal } from "../utils/timing";
import type { SceneProps } from "./types";
import { usePose } from "./usePose";

// Cena 4: o Nilo como "estrada" — rótulo no rio e no percurso até a obra.

export const NileScene: React.FC<SceneProps> = () => {
  const frame = useCurrentFrame();
  const pose = usePose();
  const river = interpolate(frame, [wordLocal("s4", 4), wordLocal("s4", 4) + 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const route = interpolate(frame, [wordLocal("s4", 11), wordLocal("s4", 11) + 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <>
      <WorldLabel pose={pose} point={[-3.4, 0.1, NILE.z]} text="NILO" appear={river} accent={PALETTE.teal} size={34} offset={[0, -110]} />
      <WorldLabel pose={pose} point={[1.0, 0.4, -4.2]} text="~ 8 km até Gizé" appear={route} accent={PALETTE.gold} size={30} offset={[0, -90]} />
    </>
  );
};
