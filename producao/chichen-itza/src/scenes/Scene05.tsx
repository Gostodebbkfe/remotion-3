import { PALETTE } from "../theme";
import { Tag, project, useSceneClock, type SceneProps } from "./common";
import { PYRAMID_HALF } from "../components/siteConstants";
import { STAIR } from "../components/Pyramid";

// Cena 5 · equinócio: etiquetas projetadas — "SERPENTE DE LUZ" nos triângulos da alfarda noroeste e "KUKULCÁN" na
// cabeça de pedra, quando ela acende.
export const EquinocioScene = {
  Overlay: ({ scene }: SceneProps) => {
    const { pose, at, vis, end } = useSceneClock(scene);
    const tri = project([-STAIR.half - 1.8, 9, -STAIR.mid + 4], pose);
    const head = project([-STAIR.half - 0.9, 2.5, -PYRAMID_HALF - 4], pose);
    return (
      <>
        {tri.visible ? <Tag x={Math.min(Math.max(tri.x, 230), 850)} y={Math.min(tri.y - 90, 1250)} text="SERPENTE DE LUZ" appear={vis(at(11) + 4, at(17))} accent={PALETTE.warning} size={32} /> : null}
        {head.visible ? <Tag x={Math.min(Math.max(head.x, 230), 850)} y={Math.min(head.y - 170, 1250)} text="KUKULCÁN" appear={vis(at(17) + 2, end - 6)} accent={PALETTE.warning} size={34} /> : null}
      </>
    );
  },
};
