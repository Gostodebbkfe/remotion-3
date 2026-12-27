import { interpolate, useCurrentFrame } from "remotion";
import { WorldLabel } from "../components/WorldLabel";
import { KHUFU } from "../utils/world";
import { PALETTE } from "../theme";
import { wordLocal } from "../utils/timing";
import type { SceneProps } from "./types";
import { usePose } from "./usePose";

// Cena 9: rótulos da câmara do rei e das vigas de granito, ancorados no corte.

export const InteriorScene: React.FC<SceneProps> = () => {
  const frame = useCurrentFrame();
  const pose = usePose();
  const chamber = interpolate(frame, [wordLocal("s9", 1), wordLocal("s9", 1) + 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const beams = interpolate(frame, [wordLocal("s9", 13), wordLocal("s9", 13) + 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <>
      <WorldLabel pose={pose} point={[KHUFU.x, KHUFU.height * 0.3, KHUFU.z]} text="câmara do rei" appear={chamber} accent={PALETTE.gold} size={32} offset={[130, -70]} />
      <WorldLabel pose={pose} point={[KHUFU.x, KHUFU.height * 0.3 + 0.66, KHUFU.z]} text={"5 vigas de granito"} appear={beams} accent={PALETTE.teal} size={30} offset={[120, -150]} />
    </>
  );
};
