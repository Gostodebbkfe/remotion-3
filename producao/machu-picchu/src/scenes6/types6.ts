import type { ScenePlan } from "../data/scenesV6";

/** v6: cada cena fornece o SET 3D (mini-mundo fechado) e a camada 2D (rótulos, fichas, títulos). */
export type SceneProps6 = { scene: ScenePlan };

export type SceneModule6 = {
  Set: React.FC;
  Overlay?: React.FC<SceneProps6>;
};
