import { interpolate, useCurrentFrame } from "remotion";
import { WorldLabel } from "../components/WorldLabel";
import { HERO_BLOCK } from "../data/scenes";
import { QUARRY } from "../utils/world";
import { PALETTE } from "../theme";
import { wordLocal } from "../utils/timing";
import type { SceneProps } from "./types";
import { usePose } from "./usePose";

// Cena 3: rótulo de peso ancorado no bloco-herói e a pedreira marcada ao fundo.

export const WeightScene: React.FC<SceneProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const pose = usePose();
  const start = wordLocal("s3", 4) - 4;
  const appear = interpolate(frame, [start, start + 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const exit = interpolate(frame, [wordLocal("s3", 11), wordLocal("s3", 12) + 4], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const quarry = interpolate(frame, [wordLocal("s3", 12), wordLocal("s3", 12) + 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <>
      <WorldLabel pose={pose} point={[HERO_BLOCK[0], 0.55, HERO_BLOCK[2]]} text={"2,5 t\npor bloco"} appear={appear * exit} accent={PALETTE.warning} size={34} offset={[10, -150]} />
      <WorldLabel pose={pose} point={[QUARRY.x - 0.6, 1.05, QUARRY.z]} text="pedreira" appear={quarry} accent={PALETTE.gold} size={32} offset={[0, -120]} />
      {scene.id ? null : null}
    </>
  );
};
